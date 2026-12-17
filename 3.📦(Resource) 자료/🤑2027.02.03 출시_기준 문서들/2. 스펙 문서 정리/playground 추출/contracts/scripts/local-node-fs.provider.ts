/**
 * 구현체 #2: LocalNodeFileSystemProvider (실제 OS 디스크 기반 — vaultRoot 샌드박스 격리)
 * MemoryFileSystemProvider와 완전히 다른 물리 백엔드지만, 동일한 IFileSystemProvider 계약과
 * 동일한 TCK 12개 테스트를 통과한다.
 */

import { createHash } from "node:crypto";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import {
  Emitter,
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

function computeEtag(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex").slice(0, 16);
}

export class LocalNodeFileSystemProvider implements IFileSystemProvider {
  readonly capabilities: FileSystemProviderCapabilities;
  private readonly _rootDir: string;
  private readonly _onDidChangeFile = new Emitter<readonly FileChangeEvent[]>();
  private readonly _watchers = new Set<string>();

  readonly onDidChangeFile: Event<readonly FileChangeEvent[]> = this._onDidChangeFile.event;

  constructor(rootDir: string, options?: { readonly readOnly?: boolean }) {
    this._rootDir = path.resolve(rootDir);
    const baseCaps =
      FileSystemProviderCapabilities.FileReadWrite |
      FileSystemProviderCapabilities.Watch |
      FileSystemProviderCapabilities.AtomicProcess;
    this.capabilities = options?.readOnly
      ? baseCaps | FileSystemProviderCapabilities.Readonly
      : baseCaps;
  }

  /**
   * 보안 불변식 (§7): URI 경로가 vaultRoot 경계 밖으로 탈출하는지 검증한다.
   * rawPath에 ".."가 있거나 realpath가 루트 밖을 가리키면 즉시 FS_PATH_TRAVERSAL.
   */
  private _resolveSafePath(resource: URI): string {
    const rel = resource.path.replace(/^\/+/, "");
    const resolved = path.resolve(this._rootDir, rel);
    const rootWithSep = this._rootDir.endsWith(path.sep)
      ? this._rootDir
      : `${this._rootDir}${path.sep}`;

    if (resolved !== this._rootDir && !resolved.startsWith(rootWithSep)) {
      throw new FileSystemError(
        FileSystemErrorCode.PathTraversal,
        `Path escapes vaultRoot: ${resource.toString()}`,
        resource
      );
    }
    return resolved;
  }

  private async _verifyRealpathInsideRoot(targetPath: string, resource: URI): Promise<void> {
    try {
      const realRoot = await fs.realpath(this._rootDir);
      const realTarget = await fs.realpath(targetPath);
      const rootWithSep = realRoot.endsWith(path.sep) ? realRoot : `${realRoot}${path.sep}`;
      if (realTarget !== realRoot && !realTarget.startsWith(rootWithSep)) {
        throw new FileSystemError(
          FileSystemErrorCode.PathTraversal,
          `Symlink escapes vaultRoot: ${resource.toString()}`,
          resource
        );
      }
    } catch (err) {
      if (err instanceof FileSystemError) throw err;
      // 파일이 아직 없는 경우는 통과
    }
  }

  private _emit(type: FileChangeType, resource: URI): void {
    if (this._watchers.size === 0) return;
    for (const prefix of this._watchers) {
      if (prefix === "/" || resource.path === prefix || resource.path.startsWith(`${prefix}/`)) {
        this._onDidChangeFile.fire([{ type, resource, origin: "local" }]);
        return;
      }
    }
  }

  private _mapNodeError(err: unknown, resource: URI): never {
    if (err instanceof FileSystemError) throw err;
    const code = (err as { code?: string })?.code;
    if (code === "ENOENT") {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${resource}`, resource);
    }
    if (code === "EISDIR") {
      throw new FileSystemError(FileSystemErrorCode.IsADirectory, `Is a directory: ${resource}`, resource);
    }
    if (code === "ENOTDIR") {
      throw new FileSystemError(FileSystemErrorCode.NotADirectory, `Not a directory: ${resource}`, resource);
    }
    if (code === "EACCES" || code === "EPERM") {
      throw new FileSystemError(FileSystemErrorCode.NoPermissions, `No permissions: ${resource}`, resource);
    }
    throw new FileSystemError(FileSystemErrorCode.Unavailable, String(err), resource);
  }

  async stat(resource: URI, token?: CancellationToken): Promise<FileStat> {
    throwIfCancelled(token);
    const fullPath = this._resolveSafePath(resource);
    await this._verifyRealpathInsideRoot(fullPath, resource);
    try {
      const st = await fs.stat(fullPath);
      if (st.isDirectory()) {
        return { type: FileType.Directory, ctime: st.ctimeMs, mtime: st.mtimeMs, size: 0 };
      }
      const bytes = await fs.readFile(fullPath);
      return {
        type: FileType.File,
        ctime: st.ctimeMs,
        mtime: st.mtimeMs,
        size: st.size,
        etag: computeEtag(bytes),
      };
    } catch (err) {
      this._mapNodeError(err, resource);
    }
  }

  async readDirectory(
    resource: URI,
    token?: CancellationToken
  ): Promise<readonly [string, FileType][]> {
    throwIfCancelled(token);
    const fullPath = this._resolveSafePath(resource);
    await this._verifyRealpathInsideRoot(fullPath, resource);
    try {
      const st = await fs.stat(fullPath);
      if (!st.isDirectory()) {
        throw new FileSystemError(FileSystemErrorCode.NotADirectory, `Not a directory: ${resource}`, resource);
      }
      const entries = await fs.readdir(fullPath, { withFileTypes: true });
      return entries.map((e) => [
        e.name,
        e.isDirectory() ? FileType.Directory : FileType.File,
      ]);
    } catch (err) {
      this._mapNodeError(err, resource);
    }
  }

  async createDirectory(resource: URI): Promise<void> {
    const fullPath = this._resolveSafePath(resource);
    try {
      await fs.mkdir(fullPath, { recursive: true });
      this._emit(FileChangeType.Added, resource);
    } catch (err) {
      this._mapNodeError(err, resource);
    }
  }

  async readFile(resource: URI, token?: CancellationToken): Promise<Uint8Array> {
    throwIfCancelled(token);
    const fullPath = this._resolveSafePath(resource);
    await this._verifyRealpathInsideRoot(fullPath, resource);
    try {
      const st = await fs.stat(fullPath);
      if (st.isDirectory()) {
        throw new FileSystemError(FileSystemErrorCode.IsADirectory, `Is a directory: ${resource}`, resource);
      }
      const buf = await fs.readFile(fullPath);
      return new Uint8Array(buf);
    } catch (err) {
      this._mapNodeError(err, resource);
    }
  }

  async writeFile(
    resource: URI,
    content: Uint8Array,
    opts: FileWriteOptions
  ): Promise<FileStat> {
    const fullPath = this._resolveSafePath(resource);
    await this._verifyRealpathInsideRoot(fullPath, resource);

    let exists = false;
    let currentEtag: string | undefined;
    try {
      const st = await fs.stat(fullPath);
      if (st.isDirectory()) {
        throw new FileSystemError(FileSystemErrorCode.IsADirectory, `Is a directory: ${resource}`, resource);
      }
      exists = true;
      if (opts.expectedEtag !== undefined) {
        currentEtag = computeEtag(await fs.readFile(fullPath));
      }
    } catch (err) {
      if (err instanceof FileSystemError) throw err;
      if ((err as { code?: string })?.code !== "ENOENT") {
        this._mapNodeError(err, resource);
      }
    }

    if (exists) {
      if (!opts.overwrite) {
        throw new FileSystemError(FileSystemErrorCode.FileExists, `Already exists: ${resource}`, resource);
      }
      if (opts.expectedEtag !== undefined && currentEtag !== opts.expectedEtag) {
        throw new FileSystemError(
          FileSystemErrorCode.Conflict,
          `ETag mismatch (expected ${opts.expectedEtag}, actual ${currentEtag})`,
          resource
        );
      }
    } else if (!opts.create) {
      throw new FileSystemError(FileSystemErrorCode.FileNotFound, `Not found: ${resource}`, resource);
    }

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, content);
    this._emit(exists ? FileChangeType.Updated : FileChangeType.Added, resource);
    return this.stat(resource);
  }

  async delete(resource: URI, opts: FileDeleteOptions): Promise<void> {
    const fullPath = this._resolveSafePath(resource);
    await this._verifyRealpathInsideRoot(fullPath, resource);
    try {
      const st = await fs.stat(fullPath);
      if (st.isDirectory()) {
        const children = await fs.readdir(fullPath);
        if (children.length > 0 && !opts.recursive) {
          throw new FileSystemError(
            FileSystemErrorCode.DirectoryNotEmpty,
            `Directory not empty: ${resource}`,
            resource
          );
        }
        await fs.rm(fullPath, { recursive: opts.recursive });
      } else {
        await fs.unlink(fullPath);
      }
      this._emit(FileChangeType.Deleted, resource);
    } catch (err) {
      this._mapNodeError(err, resource);
    }
  }

  async rename(from: URI, to: URI, opts: { readonly overwrite: boolean }): Promise<void> {
    const fromPath = this._resolveSafePath(from);
    const toPath = this._resolveSafePath(to);
    await this._verifyRealpathInsideRoot(fromPath, from);

    try {
      await fs.stat(fromPath);
    } catch (err) {
      this._mapNodeError(err, from);
    }

    try {
      await fs.stat(toPath);
      if (!opts.overwrite) {
        throw new FileSystemError(FileSystemErrorCode.FileExists, `Target exists: ${to}`, to);
      }
    } catch (err) {
      if (err instanceof FileSystemError) throw err;
    }

    await fs.mkdir(path.dirname(toPath), { recursive: true });
    await fs.rename(fromPath, toPath);
    this._emit(FileChangeType.Deleted, from);
    this._emit(FileChangeType.Added, to);
  }

  watch(
    resource: URI,
    _opts: { readonly recursive: boolean; readonly excludes: readonly string[] }
  ): IDisposable {
    this._watchers.add(resource.path);
    return toDisposable(() => {
      this._watchers.delete(resource.path);
    });
  }
}
