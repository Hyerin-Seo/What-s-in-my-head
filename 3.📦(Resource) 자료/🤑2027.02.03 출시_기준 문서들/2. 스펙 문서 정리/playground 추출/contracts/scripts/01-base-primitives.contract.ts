/**
 * 01. Base Primitives Contract (`vibe.contract.base-primitives` v1.0.0)
 * 정본 문서: ../01. base-primitives-contract.md
 *
 * Zero-dependency 기초 계약:
 *  - URI (불변 통합 리소스 주소)
 *  - IDisposable / DisposableStore (멱등·역순 자원 해제)
 *  - Event<T> / Emitter<T> (스냅샷 순회 · 리스너 예외 격리)
 *  - CancellationToken / CancellationTokenSource (단조 전이 · AbortSignal 브리지)
 */

// ── 6. Error Taxonomy ───────────────────────────────────────────────────────

export const BaseErrorCode = {
  InvalidUri: "BASE_INVALID_URI",
  Cancelled: "BASE_CANCELLED",
  Disposed: "BASE_DISPOSED",
} as const;

export type BaseErrorCode = (typeof BaseErrorCode)[keyof typeof BaseErrorCode];

export class ContractError<TCode extends string = string> extends Error {
  readonly code: TCode;
  readonly retryable: boolean;

  constructor(code: TCode, message: string, retryable = false) {
    super(`[${code}] ${message}`);
    this.name = "ContractError";
    this.code = code;
    this.retryable = retryable;
  }
}

// ── 3.1 URI ─────────────────────────────────────────────────────────────────

export interface URI {
  readonly scheme: string;
  readonly authority: string;
  readonly path: string;
  readonly query: string;
  readonly fragment: string;

  with(change: {
    readonly scheme?: string;
    readonly authority?: string;
    readonly path?: string;
    readonly query?: string;
    readonly fragment?: string;
  }): URI;

  toString(): string;
}

function normalizePath(rawPath: string): string {
  const slashes = rawPath.replace(/\\/g, "/");
  const prefixed = slashes.startsWith("/") ? slashes : `/${slashes}`;
  const out: string[] = [];
  for (const seg of prefixed.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") {
      if (out.length > 0) out.pop();
    } else {
      out.push(seg);
    }
  }
  return `/${out.join("/")}`;
}

class UriImpl implements URI {
  readonly scheme: string;
  readonly authority: string;
  readonly path: string;
  readonly query: string;
  readonly fragment: string;

  constructor(
    scheme: string,
    authority: string,
    path: string,
    query: string,
    fragment: string
  ) {
    const cleanScheme = scheme.trim().toLowerCase();
    if (!cleanScheme || !/^[a-z][a-z0-9+.-]*$/.test(cleanScheme)) {
      throw new ContractError(BaseErrorCode.InvalidUri, `Invalid URI scheme: "${scheme}"`);
    }
    this.scheme = cleanScheme;
    this.authority = authority;
    this.path = normalizePath(path);
    this.query = query.startsWith("?") ? query.slice(1) : query;
    this.fragment = fragment.startsWith("#") ? fragment.slice(1) : fragment;
    Object.freeze(this);
  }

  with(change: {
    readonly scheme?: string;
    readonly authority?: string;
    readonly path?: string;
    readonly query?: string;
    readonly fragment?: string;
  }): URI {
    return new UriImpl(
      change.scheme ?? this.scheme,
      change.authority ?? this.authority,
      change.path ?? this.path,
      change.query ?? this.query,
      change.fragment ?? this.fragment
    );
  }

  toString(): string {
    let out = `${this.scheme}://${this.authority}${this.path}`;
    if (this.query) out += `?${this.query}`;
    if (this.fragment) out += `#${this.fragment}`;
    return out;
  }
}

const URI_RE = /^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/([^/?#]*)([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/;

export const Uri = {
  parse(value: string): URI {
    const m = URI_RE.exec(value.trim());
    if (!m) {
      throw new ContractError(BaseErrorCode.InvalidUri, `Cannot parse URI: "${value}"`);
    }
    return new UriImpl(m[1], m[2] ?? "", m[3] || "/", m[4] ?? "", m[5] ?? "");
  },

  from(components: {
    readonly scheme: string;
    readonly authority?: string;
    readonly path?: string;
    readonly query?: string;
    readonly fragment?: string;
  }): URI {
    return new UriImpl(
      components.scheme,
      components.authority ?? "",
      components.path ?? "/",
      components.query ?? "",
      components.fragment ?? ""
    );
  },

  file(fsPath: string): URI {
    const normalized = fsPath.replace(/\\/g, "/");
    return new UriImpl("file", "", normalized, "", "");
  },

  vault(vaultId: string, relPath: string, fragment = ""): URI {
    return new UriImpl("vault", vaultId, relPath, "", fragment);
  },

  joinPath(base: URI, ...segments: readonly string[]): URI {
    const joined = [base.path, ...segments].join("/");
    return base.with({ path: joined });
  },

  dirname(uri: URI): URI {
    const idx = uri.path.lastIndexOf("/");
    const parent = idx <= 0 ? "/" : uri.path.slice(0, idx);
    return uri.with({ path: parent, query: "", fragment: "" });
  },

  basename(uri: URI): string {
    const parts = uri.path.split("/").filter(Boolean);
    return parts.length > 0 ? parts[parts.length - 1] : "";
  },

  extname(uri: URI): string {
    const name = Uri.basename(uri);
    const dot = name.lastIndexOf(".");
    return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  },

  equals(a: URI, b: URI): boolean {
    return a.toString() === b.toString();
  },
};

// ── 3.2 IDisposable & DisposableStore ───────────────────────────────────────

export interface IDisposable {
  dispose(): void;
}

export const DisposableNone: IDisposable = Object.freeze({
  dispose(): void {
    // no-op
  },
});

export function toDisposable(fn: () => void): IDisposable {
  let disposed = false;
  return {
    dispose(): void {
      if (disposed) return;
      disposed = true;
      fn();
    },
  };
}

export interface IDisposableStore extends IDisposable {
  readonly isDisposed: boolean;
  add<T extends IDisposable>(disposable: T): T;
  clear(): void;
}

export class DisposableStore implements IDisposableStore {
  private _items: IDisposable[] = [];
  private _isDisposed = false;

  get isDisposed(): boolean {
    return this._isDisposed;
  }

  add<T extends IDisposable>(disposable: T): T {
    if (this._isDisposed) {
      // 불변식: 이미 dispose된 스토어에 추가하면 즉시 해제해 누수 방지
      disposable.dispose();
      return disposable;
    }
    this._items.push(disposable);
    return disposable;
  }

  clear(): void {
    const snapshot = this._items.splice(0, this._items.length);
    // 불변식: LIFO 역순 해제 + 예외 격리(나머지 계속 해제)
    for (let i = snapshot.length - 1; i >= 0; i -= 1) {
      try {
        snapshot[i].dispose();
      } catch {
        // 다른 자원 해제를 막지 않도록 격리
      }
    }
  }

  dispose(): void {
    if (this._isDisposed) return;
    this._isDisposed = true;
    this.clear();
  }
}

// ── 3.3 Event<T> & Emitter<T> ───────────────────────────────────────────────

export type Event<T> = (listener: (e: T) => void) => IDisposable;

export interface IEmitter<T> extends IDisposable {
  readonly event: Event<T>;
  fire(event: T): void;
}

export class Emitter<T> implements IEmitter<T> {
  private _listeners = new Set<(e: T) => void>();
  private _disposed = false;
  private readonly _onListenerError?: (err: unknown) => void;

  constructor(options?: { readonly onListenerError?: (err: unknown) => void }) {
    this._onListenerError = options?.onListenerError;
  }

  readonly event: Event<T> = (listener: (e: T) => void): IDisposable => {
    if (this._disposed) return DisposableNone;
    this._listeners.add(listener);
    return toDisposable(() => {
      this._listeners.delete(listener);
    });
  };

  fire(event: T): void {
    if (this._disposed) return;
    // 불변식: 스냅샷 순회 + 리스너 예외 격리
    const snapshot = Array.from(this._listeners);
    for (const listener of snapshot) {
      if (!this._listeners.has(listener)) continue;
      try {
        listener(event);
      } catch (err) {
        this._onListenerError?.(err);
      }
    }
  }

  dispose(): void {
    if (this._disposed) return;
    this._disposed = true;
    this._listeners.clear();
  }
}

// ── 3.4 CancellationToken & CancellationTokenSource ─────────────────────────

export interface CancellationToken {
  readonly isCancellationRequested: boolean;
  readonly onCancellationRequested: Event<void>;
}

export interface ICancellationTokenSource extends IDisposable {
  readonly token: CancellationToken;
  cancel(): void;
}

export const CancellationTokenNone: CancellationToken = Object.freeze({
  isCancellationRequested: false,
  onCancellationRequested: () => DisposableNone,
});

export class CancellationTokenSource implements ICancellationTokenSource {
  private _cancelled = false;
  private _emitter = new Emitter<void>();
  readonly token: CancellationToken;

  constructor() {
    const owner = this;
    this.token = {
      get isCancellationRequested(): boolean {
        return owner._cancelled;
      },
      onCancellationRequested: (listener: () => void): IDisposable => {
        if (owner._cancelled) {
          // 불변식: 이미 취소된 토큰에 등록 시 즉시 1회 실행
          listener();
          return DisposableNone;
        }
        return owner._emitter.event(listener);
      },
    };
  }

  cancel(): void {
    if (this._cancelled) return; // 불변식: 단조 전이 + 멱등
    this._cancelled = true;
    this._emitter.fire();
    this._emitter.dispose();
  }

  dispose(): void {
    this._emitter.dispose();
  }
}

export function throwIfCancelled(token?: CancellationToken): void {
  if (token?.isCancellationRequested) {
    throw new ContractError(BaseErrorCode.Cancelled, "Operation was cancelled");
  }
}

export function toAbortSignal(token: CancellationToken): AbortSignal {
  const controller = new AbortController();
  if (token.isCancellationRequested) {
    controller.abort();
  } else {
    token.onCancellationRequested(() => controller.abort());
  }
  return controller.signal;
}

export function fromAbortSignal(signal: AbortSignal): CancellationToken {
  const source = new CancellationTokenSource();
  if (signal.aborted) {
    source.cancel();
  } else {
    signal.addEventListener("abort", () => source.cancel(), { once: true });
  }
  return source.token;
}
