/**
 * 구현체 #1: MemoryFileSystemProvider (테스트 · 인메모리 가상 볼트용)
 * IFileSystemProvider 계약을 100% 준수한다.
 */

import { createHash } from "node:crypto";
import {
  Emitter,
  Uri,
  throwIfCancelled,
  toDisposable,
  type CancellationToken,
  type Event,
  type IDisposable,
  type URI,
} from "./01-base-primitives.contract.ts";
import {
  FileChangeType,
  FileSystemError,
  FileSystemErrorCode,
  FileSystemProviderCapabilities,
  FileType,
  type FileChangeEvent,
  type FileDeleteOptions,
  type FileStat,
  type FileWriteOptions,
  type IFileSystemProvider,
} from "./02-filesystem-vault.contract.ts";

interface MemFile {
  readonly kind: "file";
  content: Uint8Array;
  ctime: number;
  mtime: number;
  etag: string;
}

interface MemDir {
  readonly kind: "dir";
  ctime: number;
  mtime: number;
  readonly children: Map<string, MemNode>;
}

type MemNode = MemFile | MemDir;

function computeEtag(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex").slice(0, 16);
}

export class MemoryFileSystemProvider implements IFileSystemProvider {
  readonly capabilities: FileSystemProviderCapabilities;
  private readonly _root: MemDir;
  private readonly _onDidChangeFile = new Emitter<readonly FileChangeEvent[]>();
  private readonly _watchers = new Set<{
    readonly prefix: string;
    readonly recursive: boolean;
  }>();

  readonly onDidChangeFile: Event<readonly FileChangeEvent[]> = this._onDidChangeFile.event;

  constructor(options?: { readonly readOnly?: boolean }) {
    const baseCaps =
      FileSystemProviderCapabilities.FileReadWrite |
      FileSystemProviderCapabilities.PathCaseSensitive |
      FileSystemProviderCapabilities.Watch |
      FileSystemProviderCapabilities.AtomicProcess;
    this.capabilities = options?.readOnly
      ? baseCaps | FileSystemProviderCapabilities.Readonly
      : baseCaps;

    const now = Date.now();
    this._root = { kind: "dir", ctime: now, mtime: now, children: new Map() };
  }

  private _segments(resource: URI): string[] {
    return resource.path.split("/").filter(Boolean);
  }

  private _lookup(resource: URI): MemNode | null {
    let cur: MemNode = this._root;
    for (const seg of this._segments(resource)) {
      if (cur.kind !== "dir") return null;
      const next = cur.children.get(seg);
      if (!next) return null;
      cur = next;
    }
    return cur;
  }

  private _lookupParent(resource: URI): { readonly parent: MemDir; readonly name: string } {
    const segs = this._segments(resource);
    if (segs.length === 0) {
      throw new FileSystemError(FileSystemErrorCode.NoPermissions, "Cannot mutate root", resource);
    }
    let cur: MemNode = this._root;
    for (let i = 0; i < segs.length - 1; i += 1) {
      if (cur.kind !== "dir") {
        throw new FileSystemError(FileSystemErrorCode.NotADirectory, "Parent is not a directory", resource);
      }
      const next = cur.children.get(segs[i]);
      if (!next) {
        throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Parent directory not found: ${segs[i]}`, resource);
      }
      cur = next;
    }
    if (cur.kind !== "dir") {
      throw new FileSystemError(FileSystemErrorCode.NotADirectory, "Parent is not a directory", resource);
    }
    return { parent: cur, name: segs[segs.length - 1] };
  }

  private _emit(type: FileChangeType, resource: URI): void {
    if (this._watchers.size === 0) return;
    const p = resource.path;
    for (const w of this._watchers) {
      if (w.prefix === "/" || p === w.prefix || p.startsWith(`${w.prefix}/`)) {
        this._onDidChangeFile.fire([{ type, resource, origin: "local" }]);
        return;
      }
    }
  }

  private _toStat(node: MemNode): FileStat {
    if (node.kind === "dir") {
      return { type: FileType.Directory, ctime: node.ctime, mtime: node.mtime, size: 0 };
    }
    return {
      type: FileType.File,
      ctime: node.ctime,
      mtime: node.mtime,
      size: node.content.byteLength,
      etag: node.etag,
    };
  }

  async stat(resource: URI, token?: CancellationToken): Promise<FileStat> {
    throwIfCancelled(token);
    const node = this._lookup(resource);
    if (!node) {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${resource}`, resource);
    }
    return this._toStat(node);
  }

  async readDirectory(
    resource: URI,
    token?: CancellationToken
  ): Promise<readonly [string, FileType][]> {
    throwIfCancelled(token);
    const node = this._lookup(resource);
    if (!node) {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${resource}`, resource);
    }
    if (node.kind !== "dir") {
      throw new FileSystemError(FileSystemErrorCode.NotADirectory, `Not a directory: ${resource}`, resource);
    }
    const entries: [string, FileType][] = [];
    for (const [name, child] of node.children) {
      entries.push([name, child.kind === "dir" ? FileType.Directory : FileType.File]);
    }
    return entries;
  }

  async createDirectory(resource: URI): Promise<void> {
    const segs = this._segments(resource);
    let cur: MemDir = this._root;
    const now = Date.now();
    for (const seg of segs) {
      const existing = cur.children.get(seg);
      if (existing) {
        if (existing.kind !== "dir") {
          throw new FileSystemError(FileSystemErrorCode.FileExists, `File exists at ${seg}`, resource);
        }
        cur = existing;
      } else {
        const created: MemDir = { kind: "dir", ctime: now, mtime: now, children: new Map() };
        cur.children.set(seg, created);
        cur = created;
      }
    }
    this._emit(FileChangeType.Added, resource);
  }

  async readFile(resource: URI, token?: CancellationToken): Promise<Uint8Array> {
    throwIfCancelled(token);
    const node = this._lookup(resource);
    if (!node) {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${resource}`, resource);
    }
    if (node.kind === "dir") {
      throw new FileSystemError(FileSystemErrorCode.IsADirectory, `Is a directory: ${resource}`, resource);
    }
    return new Uint8Array(node.content);
  }

  async writeFile(
    resource: URI,
    content: Uint8Array,
    opts: FileWriteOptions
  ): Promise<FileStat> {
    // 부모 디렉터리 자동 보장은 create: true일 때만 필요 시 상위 존재 검증
    const existing = this._lookup(resource);
    if (existing) {
      if (existing.kind === "dir") {
        throw new FileSystemError(FileSystemErrorCode.IsADirectory, `Is a directory: ${resource}`, resource);
      }
      if (!opts.overwrite) {
        throw new FileSystemError(FileSystemErrorCode.FileExists, `Already exists: ${resource}`, resource);
      }
      if (opts.expectedEtag !== undefined && existing.etag !== opts.expectedEtag) {
        throw new FileSystemError(
          FileSystemErrorCode.Conflict,
          `ETag mismatch (expected ${opts.expectedEtag}, actual ${existing.etag})`,
          resource
        );
      }
      existing.content = new Uint8Array(content);
      existing.mtime = Date.now();
      existing.etag = computeEtag(existing.content);
      this._emit(FileChangeType.Updated, resource);
      return this._toStat(existing);
    }

    if (!opts.create) {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${resource}`, resource);
    }

    // 부모 폴더가 없으면 자동 생성
    const parentUri = Uri.dirname(resource);
    if (!this._lookup(parentUri)) {
      await this.createDirectory(parentUri);
    }
    const { parent, name } = this._lookupParent(resource);
    const now = Date.now();
    const bytes = new Uint8Array(content);
    const created: MemFile = {
      kind: "file",
      content: bytes,
      ctime: now,
      mtime: now,
      etag: computeEtag(bytes),
    };
    parent.children.set(name, created);
    this._emit(FileChangeType.Added, resource);
    return this._toStat(created);
  }

  async delete(resource: URI, opts: FileDeleteOptions): Promise<void> {
    const { parent, name } = this._lookupParent(resource);
    const target = parent.children.get(name);
    if (!target) {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${resource}`, resource);
    }
    if (target.kind === "dir" && target.children.size > 0 && !opts.recursive) {
      throw new FileSystemError(
        FileSystemErrorCode.DirectoryNotEmpty,
        `Directory not empty: ${resource}`,
        resource
      );
    }
    parent.children.delete(name);
    this._emit(FileChangeType.Deleted, resource);
  }

  async rename(from: URI, to: URI, opts: { readonly overwrite: boolean }): Promise<void> {
    const src = this._lookupParent(from);
    const node = src.parent.children.get(src.name);
    if (!node) {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${from}`, from);
    }
    const destParentUri = Uri.dirname(to);
    if (!this._lookup(destParentUri)) {
      await this.createDirectory(destParentUri);
    }
    const dest = this._lookupParent(to);
    if (dest.parent.children.has(dest.name) && !opts.overwrite) {
      throw new FileSystemError(FileSystemErrorCode.FileExists, `Target exists: ${to}`, to);
    }
    src.parent.children.delete(src.name);
    dest.parent.children.set(dest.name, node);
    this._emit(FileChangeType.Deleted, from);
    this._emit(FileChangeType.Added, to);
  }

  watch(
    resource: URI,
    opts: { readonly recursive: boolean; readonly excludes: readonly string[] }
  ): IDisposable {
    const entry = { prefix: resource.path, recursive: opts.recursive };
    this._watchers.add(entry);
    return toDisposable(() => {
      this._watchers.delete(entry);
    });
  }
}
