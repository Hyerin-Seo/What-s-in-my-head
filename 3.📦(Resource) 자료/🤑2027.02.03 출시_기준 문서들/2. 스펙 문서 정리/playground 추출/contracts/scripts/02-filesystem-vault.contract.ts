/**
 * 02. FileSystem & Vault / FileManager Contract
 *  - Layer A: vibe.contract.filesystem (v1.0.0) — VS Code IFileService / IFileSystemProvider
 *  - Layer B: vibe.contract.vault-file-manager (v1.0.0) — Obsidian [OBS] Vault / FileManager
 * 정본 문서: ../02. filesystem-vault-contract.md
 */

import {
  ContractError,
  DisposableStore,
  Emitter,
  Uri,
  throwIfCancelled,
  toDisposable,
  type CancellationToken,
  type Event,
  type IDisposable,
  type URI,
} from "./01-base-primitives.contract.ts";

// ── 2. Capabilities ─────────────────────────────────────────────────────────

export const FileSystemProviderCapabilities = {
  None: 0,
  FileReadWrite: 1 << 1,
  FileOpenReadWriteClose: 1 << 2,
  PathCaseSensitive: 1 << 3,
  Readonly: 1 << 4,
  Trash: 1 << 5,
  AtomicProcess: 1 << 6,
  Watch: 1 << 7,
} as const;

export type FileSystemProviderCapabilities = number;

// ── 3. Entities & Types ─────────────────────────────────────────────────────

export const FileType = {
  Unknown: 0,
  File: 1,
  Directory: 2,
  SymbolicLink: 64,
} as const;

export type FileType = (typeof FileType)[keyof typeof FileType];

export interface FileStat {
  readonly type: FileType;
  readonly ctime: number;
  readonly mtime: number;
  readonly size: number;
  readonly etag?: string;
  readonly readonly?: boolean;
}

export const FileChangeType = {
  Updated: 0,
  Added: 1,
  Deleted: 2,
} as const;

export type FileChangeType = (typeof FileChangeType)[keyof typeof FileChangeType];

export type FileChangeOrigin = "local" | "external";

export interface FileChangeEvent {
  readonly type: FileChangeType;
  readonly resource: URI;
  readonly origin?: FileChangeOrigin;
}

export interface FileWriteOptions {
  readonly create: boolean;
  readonly overwrite: boolean;
  readonly expectedEtag?: string;
}

export interface FileDeleteOptions {
  readonly recursive: boolean;
  readonly useTrash?: boolean;
}

// ── 6. Error Taxonomy ───────────────────────────────────────────────────────

export const FileSystemErrorCode = {
  FileNotFound: "FS_FILE_NOT_FOUND",
  FileExists: "FS_FILE_EXISTS",
  IsADirectory: "FS_IS_A_DIRECTORY",
  NotADirectory: "FS_NOT_A_DIRECTORY",
  DirectoryNotEmpty: "FS_DIRECTORY_NOT_EMPTY",
  NoPermissions: "FS_NO_PERMISSIONS",
  Readonly: "FS_READONLY",
  Conflict: "FS_CONFLICT",
  PathTraversal: "FS_PATH_TRAVERSAL",
  FileTooLarge: "FS_FILE_TOO_LARGE",
  Unavailable: "FS_UNAVAILABLE",
  Unsupported: "FS_UNSUPPORTED",
} as const;

export type FileSystemErrorCode =
  (typeof FileSystemErrorCode)[keyof typeof FileSystemErrorCode];

export class FileSystemError extends ContractError<FileSystemErrorCode> {
  readonly resource?: URI;

  constructor(code: FileSystemErrorCode, message: string, resource?: URI) {
    const retryable =
      code === FileSystemErrorCode.Conflict || code === FileSystemErrorCode.Unavailable;
    super(code, message, retryable);
    this.name = "FileSystemError";
    this.resource = resource;
  }
}

// ── 4.1 Layer A — IFileSystemProvider & IFileService ────────────────────────

export interface IFileSystemProvider {
  readonly capabilities: FileSystemProviderCapabilities;
  readonly onDidChangeFile: Event<readonly FileChangeEvent[]>;

  stat(resource: URI, token?: CancellationToken): Promise<FileStat>;
  readDirectory(resource: URI, token?: CancellationToken): Promise<readonly [string, FileType][]>;
  createDirectory(resource: URI): Promise<void>;

  readFile(resource: URI, token?: CancellationToken): Promise<Uint8Array>;
  writeFile(resource: URI, content: Uint8Array, opts: FileWriteOptions): Promise<FileStat>;

  delete(resource: URI, opts: FileDeleteOptions): Promise<void>;
  rename(from: URI, to: URI, opts: { readonly overwrite: boolean }): Promise<void>;
  copy?(from: URI, to: URI, opts: { readonly overwrite: boolean }): Promise<void>;

  watch(
    resource: URI,
    opts: { readonly recursive: boolean; readonly excludes: readonly string[] }
  ): IDisposable;
}

export interface IFileService extends IDisposable {
  readonly onDidFilesChange: Event<readonly FileChangeEvent[]>;

  registerProvider(scheme: string, provider: IFileSystemProvider): IDisposable;
  hasProvider(resource: URI): boolean;
  hasCapability(resource: URI, capability: FileSystemProviderCapabilities): boolean;

  exists(resource: URI, token?: CancellationToken): Promise<boolean>;
  stat(resource: URI, token?: CancellationToken): Promise<FileStat>;
  readDirectory(resource: URI, token?: CancellationToken): Promise<readonly [string, FileType][]>;
  createDirectory(resource: URI): Promise<void>;

  readFile(resource: URI, token?: CancellationToken): Promise<Uint8Array>;
  readTextFile(resource: URI, token?: CancellationToken): Promise<string>;
  writeFile(resource: URI, content: Uint8Array, opts?: Partial<FileWriteOptions>): Promise<FileStat>;
  writeTextFile(resource: URI, content: string, opts?: Partial<FileWriteOptions>): Promise<FileStat>;

  delete(resource: URI, opts?: Partial<FileDeleteOptions>): Promise<void>;
  rename(from: URI, to: URI, opts?: { readonly overwrite?: boolean }): Promise<void>;
  copy(from: URI, to: URI, opts?: { readonly overwrite?: boolean }): Promise<void>;

  watch(
    resource: URI,
    opts?: { readonly recursive?: boolean; readonly excludes?: readonly string[] }
  ): IDisposable;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8");

export class FileService implements IFileService {
  private readonly _providers = new Map<string, IFileSystemProvider>();
  private readonly _providerSubs = new Map<string, IDisposable>();
  private readonly _onDidFilesChange = new Emitter<readonly FileChangeEvent[]>();
  private readonly _disposables = new DisposableStore();

  readonly onDidFilesChange: Event<readonly FileChangeEvent[]> = this._onDidFilesChange.event;

  constructor() {
    this._disposables.add(this._onDidFilesChange);
  }

  registerProvider(scheme: string, provider: IFileSystemProvider): IDisposable {
    const key = scheme.toLowerCase();
    this._providerSubs.get(key)?.dispose();
    this._providers.set(key, provider);
    const sub = provider.onDidChangeFile((events) => this._onDidFilesChange.fire(events));
    this._providerSubs.set(key, sub);

    return toDisposable(() => {
      if (this._providers.get(key) === provider) {
        this._providers.delete(key);
        this._providerSubs.get(key)?.dispose();
        this._providerSubs.delete(key);
      }
    });
  }

  hasProvider(resource: URI): boolean {
    return this._providers.has(resource.scheme);
  }

  hasCapability(resource: URI, capability: FileSystemProviderCapabilities): boolean {
    const p = this._providers.get(resource.scheme);
    return p ? (p.capabilities & capability) !== 0 : false;
  }

  private _getProvider(resource: URI): IFileSystemProvider {
    const p = this._providers.get(resource.scheme);
    if (!p) {
      throw new FileSystemError(
        FileSystemErrorCode.Unsupported,
        `No FileSystemProvider registered for scheme "${resource.scheme}"`,
        resource
      );
    }
    return p;
  }

  private _assertWritable(provider: IFileSystemProvider, resource: URI): void {
    if ((provider.capabilities & FileSystemProviderCapabilities.Readonly) !== 0) {
      throw new FileSystemError(
        FileSystemErrorCode.Readonly,
        `Provider for "${resource.scheme}" is read-only`,
        resource
      );
    }
  }

  async exists(resource: URI, token?: CancellationToken): Promise<boolean> {
    throwIfCancelled(token);
    try {
      await this.stat(resource, token);
      return true;
    } catch (err) {
      if (err instanceof FileSystemError && err.code === FileSystemErrorCode.FileNotFound) {
        return false;
      }
      throw err;
    }
  }

  async stat(resource: URI, token?: CancellationToken): Promise<FileStat> {
    throwIfCancelled(token);
    return this._getProvider(resource).stat(resource, token);
  }

  async readDirectory(resource: URI, token?: CancellationToken): Promise<readonly [string, FileType][]> {
    throwIfCancelled(token);
    return this._getProvider(resource).readDirectory(resource, token);
  }

  async createDirectory(resource: URI): Promise<void> {
    const p = this._getProvider(resource);
    this._assertWritable(p, resource);
    await p.createDirectory(resource);
  }

  async readFile(resource: URI, token?: CancellationToken): Promise<Uint8Array> {
    throwIfCancelled(token);
    return this._getProvider(resource).readFile(resource, token);
  }

  async readTextFile(resource: URI, token?: CancellationToken): Promise<string> {
    const bytes = await this.readFile(resource, token);
    return decoder.decode(bytes);
  }

  async writeFile(
    resource: URI,
    content: Uint8Array,
    opts?: Partial<FileWriteOptions>
  ): Promise<FileStat> {
    const p = this._getProvider(resource);
    this._assertWritable(p, resource);
    const fullOpts: FileWriteOptions = {
      create: opts?.create ?? true,
      overwrite: opts?.overwrite ?? true,
      expectedEtag: opts?.expectedEtag,
    };
    return p.writeFile(resource, content, fullOpts);
  }

  async writeTextFile(
    resource: URI,
    content: string,
    opts?: Partial<FileWriteOptions>
  ): Promise<FileStat> {
    return this.writeFile(resource, encoder.encode(content), opts);
  }

  async delete(resource: URI, opts?: Partial<FileDeleteOptions>): Promise<void> {
    const p = this._getProvider(resource);
    this._assertWritable(p, resource);
    await p.delete(resource, {
      recursive: opts?.recursive ?? false,
      useTrash: opts?.useTrash ?? false,
    });
  }

  async rename(from: URI, to: URI, opts?: { readonly overwrite?: boolean }): Promise<void> {
    const p = this._getProvider(from);
    this._assertWritable(p, from);
    if (from.scheme !== to.scheme) {
      throw new FileSystemError(
        FileSystemErrorCode.Unsupported,
        `Cross-scheme rename not supported (${from.scheme} -> ${to.scheme})`,
        from
      );
    }
    await p.rename(from, to, { overwrite: opts?.overwrite ?? false });
  }

  async copy(from: URI, to: URI, opts?: { readonly overwrite?: boolean }): Promise<void> {
    const p = this._getProvider(from);
    this._assertWritable(p, to);
    if (p.copy && from.scheme === to.scheme) {
      await p.copy(from, to, { overwrite: opts?.overwrite ?? false });
      return;
    }
    const content = await this.readFile(from);
    await this.writeFile(to, content, { create: true, overwrite: opts?.overwrite ?? false });
  }

  watch(
    resource: URI,
    opts?: { readonly recursive?: boolean; readonly excludes?: readonly string[] }
  ): IDisposable {
    const p = this._getProvider(resource);
    return p.watch(resource, {
      recursive: opts?.recursive ?? true,
      excludes: opts?.excludes ?? [],
    });
  }

  dispose(): void {
    for (const sub of this._providerSubs.values()) sub.dispose();
    this._providerSubs.clear();
    this._providers.clear();
    this._disposables.dispose();
  }
}

// ── 4.3 Layer B — [OBS] IVaultService & IFileManagerService ─────────────────

export type VaultEntryKind = "file" | "folder";

export interface VaultEntry {
  readonly uri: URI;
  readonly path: string;
  readonly name: string;
  readonly parentPath: string;
  readonly kind: VaultEntryKind;
  readonly stat: FileStat;
  readonly extension?: string;
  readonly stem?: string;
  readonly folderKind?: string;
}

export interface VaultPathMapping {
  readonly oldUri: URI;
  readonly newUri: URI;
}

export interface VaultRenameResult {
  readonly oldUri: URI;
  readonly newUri: URI;
  readonly affectedMap: readonly VaultPathMapping[];
  readonly rewrittenFiles: readonly URI[];
  readonly totalLinkUpdates: number;
}

export type TrashMode = "vault-trash" | "system-trash" | "permanent";
export type LinkFormatStyle = "shortest" | "relative" | "absolute";

export interface IVaultService extends IDisposable {
  readonly vaultId: string;
  readonly rootUri: URI;
  readonly onDidChange: Event<readonly FileChangeEvent[]>;

  getEntry(uri: URI): Promise<VaultEntry | null>;
  listEntries(folderUri?: URI): Promise<readonly VaultEntry[]>;
  isSystemPath(uri: URI): boolean;
  processText(uri: URI, fn: (current: string) => string): Promise<FileStat>;
}

export type VaultRenameRewriter = (ctx: {
  readonly fileService: IFileService;
  readonly oldUri: URI;
  readonly newUri: URI;
}) => Promise<{ readonly updatedUris: readonly URI[]; readonly replacements: number }>;

export interface IFileManagerService extends IDisposable {
  registerRenameRewriter(id: string, rewriter: VaultRenameRewriter): IDisposable;
  renameFile(
    oldUri: URI,
    newUri: URI,
    opts?: { readonly overwrite?: boolean }
  ): Promise<VaultRenameResult>;
  trashFile(uri: URI, mode?: TrashMode): Promise<void>;
  processFrontMatter(
    uri: URI,
    fn: (frontmatter: Record<string, unknown>) => void
  ): Promise<FileStat>;
  generateLink(
    targetUri: URI,
    sourceUri: URI,
    opts?: { readonly subpath?: string; readonly alias?: string }
  ): string;
  getAvailableAttachmentUri(fileName: string, sourceUri?: URI): Promise<URI>;
}

const SYSTEM_DIRS = new Set([".vibe", ".trash", ".git", ".obsidian"]);

function detectFolderKind(name: string): string | undefined {
  if (name.endsWith(".vclip")) return "vclip";
  if (name.endsWith(".vproj")) return "vproj";
  if (name.endsWith(".kdeck")) return "kdeck";
  return undefined;
}

export class VaultService implements IVaultService {
  readonly vaultId: string;
  readonly rootUri: URI;
  private readonly _fileService: IFileService;
  private readonly _onDidChange = new Emitter<readonly FileChangeEvent[]>();
  private readonly _disposables = new DisposableStore();

  readonly onDidChange: Event<readonly FileChangeEvent[]> = this._onDidChange.event;

  constructor(vaultId: string, rootUri: URI, fileService: IFileService) {
    this.vaultId = vaultId;
    this.rootUri = rootUri;
    this._fileService = fileService;
    this._disposables.add(this._onDidChange);
    this._disposables.add(
      fileService.onDidFilesChange((events) => {
        const visible = events.filter((ev) => !this.isSystemPath(ev.resource));
        if (visible.length > 0) this._onDidChange.fire(visible);
      })
    );
  }

  private _relativePath(uri: URI): string {
    const root = this.rootUri.path.endsWith("/") ? this.rootUri.path : `${this.rootUri.path}/`;
    if (uri.path === this.rootUri.path) return "";
    if (uri.path.startsWith(root)) return uri.path.slice(root.length);
    return uri.path.replace(/^\/+/, "");
  }

  isSystemPath(uri: URI): boolean {
    const rel = this._relativePath(uri);
    const segments = rel.split("/").filter(Boolean);
    return segments.some((seg) => SYSTEM_DIRS.has(seg));
  }

  async getEntry(uri: URI): Promise<VaultEntry | null> {
    if (this.isSystemPath(uri)) return null;
    try {
      const stat = await this._fileService.stat(uri);
      return this._toEntry(uri, stat);
    } catch (err) {
      if (err instanceof FileSystemError && err.code === FileSystemErrorCode.FileNotFound) {
        return null;
      }
      throw err;
    }
  }

  async listEntries(folderUri: URI = this.rootUri): Promise<readonly VaultEntry[]> {
    const raw = await this._fileService.readDirectory(folderUri);
    const results: VaultEntry[] = [];
    for (const [name] of raw) {
      const childUri = Uri.joinPath(folderUri, name);
      if (this.isSystemPath(childUri)) continue;
      const stat = await this._fileService.stat(childUri);
      results.push(this._toEntry(childUri, stat));
    }
    return results;
  }

  async processText(uri: URI, fn: (current: string) => string): Promise<FileStat> {
    const beforeStat = await this._fileService.stat(uri);
    const current = await this._fileService.readTextFile(uri);
    const next = fn(current);
    return this._fileService.writeTextFile(uri, next, {
      create: false,
      overwrite: true,
      expectedEtag: beforeStat.etag,
    });
  }

  private _toEntry(uri: URI, stat: FileStat): VaultEntry {
    const rel = this._relativePath(uri);
    const name = Uri.basename(uri);
    const idx = rel.lastIndexOf("/");
    const parentPath = idx > 0 ? rel.slice(0, idx) : "";
    if (stat.type === FileType.Directory) {
      return {
        uri,
        path: rel,
        name,
        parentPath,
        kind: "folder",
        stat,
        folderKind: detectFolderKind(name),
      };
    }
    const ext = Uri.extname(uri);
    const stem = ext ? name.slice(0, -(ext.length + 1)) : name;
    return {
      uri,
      path: rel,
      name,
      parentPath,
      kind: "file",
      stat,
      extension: ext,
      stem,
    };
  }

  dispose(): void {
    this._disposables.dispose();
  }
}

export class FileManagerService implements IFileManagerService {
  private readonly _fileService: IFileService;
  private readonly _vault: IVaultService;
  private readonly _rewriters = new Map<string, VaultRenameRewriter>();
  private readonly _attachmentFolder: string;
  private readonly _linkStyle: LinkFormatStyle;

  constructor(
    fileService: IFileService,
    vault: IVaultService,
    options?: { readonly attachmentFolder?: string; readonly linkStyle?: LinkFormatStyle }
  ) {
    this._fileService = fileService;
    this._vault = vault;
    this._attachmentFolder = options?.attachmentFolder ?? "attachments";
    this._linkStyle = options?.linkStyle ?? "shortest";
  }

  registerRenameRewriter(id: string, rewriter: VaultRenameRewriter): IDisposable {
    this._rewriters.set(id, rewriter);
    return toDisposable(() => {
      if (this._rewriters.get(id) === rewriter) {
        this._rewriters.delete(id);
      }
    });
  }

  async renameFile(
    oldUri: URI,
    newUri: URI,
    opts?: { readonly overwrite?: boolean }
  ): Promise<VaultRenameResult> {
    await this._fileService.rename(oldUri, newUri, { overwrite: opts?.overwrite ?? false });

    const updatedSet = new Map<string, URI>();
    let totalLinkUpdates = 0;

    for (const rewriter of this._rewriters.values()) {
      const res = await rewriter({
        fileService: this._fileService,
        oldUri,
        newUri,
      });
      for (const u of res.updatedUris) updatedSet.set(u.toString(), u);
      totalLinkUpdates += res.replacements;
    }

    return {
      oldUri,
      newUri,
      affectedMap: [{ oldUri, newUri }],
      rewrittenFiles: Array.from(updatedSet.values()),
      totalLinkUpdates,
    };
  }

  async trashFile(uri: URI, mode: TrashMode = "vault-trash"): Promise<void> {
    if (mode === "permanent") {
      await this._fileService.delete(uri, { recursive: true, useTrash: false });
      return;
    }
    if (mode === "system-trash") {
      await this._fileService.delete(uri, { recursive: true, useTrash: true });
      return;
    }
    // vault-trash: .trash/<basename> (충돌 시 타임스탬프 접미사)
    const trashDir = Uri.joinPath(this._vault.rootUri, ".trash");
    if (!(await this._fileService.exists(trashDir))) {
      await this._fileService.createDirectory(trashDir);
    }
    const baseName = Uri.basename(uri);
    let dest = Uri.joinPath(trashDir, baseName);
    if (await this._fileService.exists(dest)) {
      dest = Uri.joinPath(trashDir, `${Date.now()}-${baseName}`);
    }
    await this._fileService.rename(uri, dest, { overwrite: false });
  }

  async processFrontMatter(
    uri: URI,
    fn: (frontmatter: Record<string, unknown>) => void
  ): Promise<FileStat> {
    return this._vault.processText(uri, (raw) => {
      const normalized = raw.replace(/\r\n/g, "\n");
      const fm: Record<string, unknown> = {};
      let body = normalized;

      if (normalized.startsWith("---\n")) {
        const endIdx = normalized.indexOf("\n---\n", 4);
        const endAtEof = endIdx === -1 && normalized.endsWith("\n---") ? normalized.length - 4 : -1;
        const splitIdx = endIdx !== -1 ? endIdx : endAtEof;
        if (splitIdx !== -1) {
          const yamlBlock = normalized.slice(4, splitIdx);
          body = endIdx !== -1 ? normalized.slice(endIdx + 5) : "";
          for (const line of yamlBlock.split("\n")) {
            const sep = line.indexOf(":");
            if (sep <= 0) continue;
            const k = line.slice(0, sep).trim();
            const v = line.slice(sep + 1).trim();
            fm[k] = v.replace(/^"(.*)"$/, "$1");
          }
        }
      }

      fn(fm);

      const yamlLines = Object.entries(fm).map(([k, v]) => {
        if (typeof v === "string" && v.includes(": ")) return `${k}: "${v}"`;
        return `${k}: ${String(v ?? "")}`;
      });
      return `---\n${yamlLines.join("\n")}\n---\n${body}`;
    });
  }

  generateLink(
    targetUri: URI,
    _sourceUri: URI,
    opts?: { readonly subpath?: string; readonly alias?: string }
  ): string {
    const ext = Uri.extname(targetUri);
    const name = Uri.basename(targetUri);
    const targetText =
      this._linkStyle === "shortest"
        ? ext === "md"
          ? name.slice(0, -3)
          : name
        : targetUri.path.replace(/^\/+/, "");
    const sub = opts?.subpath ? `#${opts.subpath}` : "";
    const alias = opts?.alias ? `|${opts.alias}` : "";
    return `[[${targetText}${sub}${alias}]]`;
  }

  async getAvailableAttachmentUri(fileName: string, _sourceUri?: URI): Promise<URI> {
    const folder = Uri.joinPath(this._vault.rootUri, this._attachmentFolder);
    const dot = fileName.lastIndexOf(".");
    const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
    const ext = dot > 0 ? fileName.slice(dot) : "";

    let candidate = Uri.joinPath(folder, fileName);
    let seq = 1;
    while (await this._fileService.exists(candidate)) {
      candidate = Uri.joinPath(folder, `${stem} ${seq}${ext}`);
      seq += 1;
    }
    return candidate;
  }

  dispose(): void {
    this._rewriters.clear();
  }
}
