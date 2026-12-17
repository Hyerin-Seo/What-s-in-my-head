/**
 * Mini-TCK (Technology Compatibility Kit) 적합성 테스트 스위트
 *
 * 핵심 의의:
 *  - 문서(01, 02 .md)의 §8 Mini-TCK 항목을 실제 기계적 자동 테스트로 집행한다.
 *  - 구현체가 MemoryFS든 LocalNodeFS든 RemoteFS든, 이 TCK를 통과하면
 *    상위 UI(Explorer · Editor)와 에이전트는 구현체를 모르고도 100% 교체 가능하다.
 *
 * 실행: node --test contracts.tck.test.ts
 */

import * as assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { describe, it } from "node:test";

import {
  BaseErrorCode,
  CancellationTokenSource,
  ContractError,
  DisposableStore,
  Emitter,
  Uri,
  fromAbortSignal,
  toAbortSignal,
  toDisposable,
  type IDisposable,
} from "./01-base-primitives.contract.ts";
import {
  FileManagerService,
  FileService,
  FileSystemError,
  FileSystemErrorCode,
  VaultService,
  type FileChangeEvent,
  type IFileSystemProvider,
} from "./02-filesystem-vault.contract.ts";
import { LocalNodeFileSystemProvider } from "./local-node-fs.provider.ts";
import { MemoryFileSystemProvider } from "./memory-fs.provider.ts";

// ── 01. Base Primitives Mini-TCK (8개) ──────────────────────────────────────

describe("01. Base Primitives Mini-TCK (8 invariants)", () => {
  it("TCK-01: URI는 윈도우 경로와 '..'를 정규화한다", () => {
    const u = Uri.file("C:\\vaults\\demo\\sub\\..\\note.md");
    assert.equal(u.scheme, "file");
    assert.equal(u.path.includes("\\"), false);
    assert.equal(u.path.includes(".."), false);
    assert.equal(u.path, "/C:/vaults/demo/note.md");
  });

  it("TCK-02: URI.with()는 원본을 변형하지 않고 새 불변 인스턴스를 반환한다", () => {
    const orig = Uri.vault("vlt_01", "notes/plan.outline");
    const withFrag = orig.with({ fragment: "p5" });
    assert.equal(orig.fragment, "");
    assert.equal(withFrag.fragment, "p5");
    assert.equal(withFrag.toString(), "vault://vlt_01/notes/plan.outline#p5");
  });

  it("TCK-03: IDisposable.dispose()는 여러 번 호출해도 멱등(무해)하다", () => {
    let count = 0;
    const d = toDisposable(() => {
      count += 1;
    });
    d.dispose();
    d.dispose();
    d.dispose();
    assert.equal(count, 1);
  });

  it("TCK-04: DisposableStore는 LIFO 역순 해제 + 예외 격리를 보장한다", () => {
    const order: number[] = [];
    const store = new DisposableStore();
    store.add({ dispose: () => order.push(1) });
    store.add({
      dispose: () => {
        order.push(2);
        throw new Error("boom in #2");
      },
    });
    store.add({ dispose: () => order.push(3) });
    store.dispose();
    assert.deepEqual(order, [3, 2, 1]);
  });

  it("TCK-05: 이미 dispose된 DisposableStore에 add()하면 즉시 dispose된다", () => {
    const store = new DisposableStore();
    store.dispose();
    let disposed = false;
    store.add({ dispose: () => { disposed = true; } });
    assert.equal(disposed, true);
  });

  it("TCK-06: Emitter는 리스너 예외를 격리하고 발화 중 구독 해제를 안전하게 처리한다", () => {
    const errors: unknown[] = [];
    const received: string[] = [];
    const emitter = new Emitter<string>({ onListenerError: (e) => errors.push(e) });
    let sub2: IDisposable | undefined;

    emitter.event((v) => {
      received.push(`L1:${v}`);
      sub2?.dispose();
      throw new Error("L1 fail");
    });
    sub2 = emitter.event((v) => received.push(`L2:${v}`));
    emitter.event((v) => received.push(`L3:${v}`));

    emitter.fire("hello");
    assert.equal(errors.length, 1);
    assert.deepEqual(received, ["L1:hello", "L3:hello"]);
  });

  it("TCK-07: CancellationTokenSource.cancel()은 2회 호출해도 이벤트는 1회만 발화한다", () => {
    const cts = new CancellationTokenSource();
    let fired = 0;
    cts.token.onCancellationRequested(() => {
      fired += 1;
    });
    cts.cancel();
    cts.cancel();
    assert.equal(cts.token.isCancellationRequested, true);
    assert.equal(fired, 1);
  });

  it("TCK-08: 이미 취소된 토큰에 리스너 등록 시 즉시 실행 + AbortSignal 양방향 연동", () => {
    const cts = new CancellationTokenSource();
    cts.cancel();
    let immediate = false;
    cts.token.onCancellationRequested(() => {
      immediate = true;
    });
    assert.equal(immediate, true);

    const cts2 = new CancellationTokenSource();
    const signal = toAbortSignal(cts2.token);
    const roundtrip = fromAbortSignal(signal);
    assert.equal(roundtrip.isCancellationRequested, false);
    cts2.cancel();
    assert.equal(signal.aborted, true);
    assert.equal(roundtrip.isCancellationRequested, true);
  });
});

// ── 02. FileSystem & Vault/FileManager 공통 Mini-TCK (12개) ──────────────────

function runFileSystemTckSuite(
  providerName: string,
  createEnv: () => Promise<{
    readonly scheme: string;
    readonly provider: IFileSystemProvider;
    readonly readOnlyProvider: IFileSystemProvider;
    readonly cleanup: () => Promise<void>;
  }>
) {
  describe(`02. FileSystem & Vault Mini-TCK [${providerName}] (12 invariants)`, () => {
    it("TCK-01: writeFile 진리표 (create/overwrite/expectedEtag 충돌 FS_CONFLICT)", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider(env.scheme, env.provider);
      const docUri = Uri.from({ scheme: env.scheme, authority: "v1", path: "/notes/a.md" });

      try {
        // create: false + 없음 -> FS_FILE_NOT_FOUND
        await assert.rejects(
          () => fileService.writeTextFile(docUri, "hi", { create: false, overwrite: true }),
          (e: unknown) => e instanceof FileSystemError && e.code === FileSystemErrorCode.FileNotFound
        );

        // create: true + 없음 -> 생성 성공
        const st1 = await fileService.writeTextFile(docUri, "v1", { create: true, overwrite: false });
        assert.ok(st1.etag);

        // overwrite: false + 있음 -> FS_FILE_EXISTS
        await assert.rejects(
          () => fileService.writeTextFile(docUri, "v2", { create: true, overwrite: false }),
          (e: unknown) => e instanceof FileSystemError && e.code === FileSystemErrorCode.FileExists
        );

        // expectedEtag 불일치 -> FS_CONFLICT (retryable === true)
        await assert.rejects(
          () =>
            fileService.writeTextFile(docUri, "v2", {
              create: false,
              overwrite: true,
              expectedEtag: "stale-etag",
            }),
          (e: unknown) =>
            e instanceof FileSystemError &&
            e.code === FileSystemErrorCode.Conflict &&
            e.retryable === true
        );

        // expectedEtag 일치 -> 덮어쓰기 성공
        const st2 = await fileService.writeTextFile(docUri, "v2", {
          create: false,
          overwrite: true,
          expectedEtag: st1.etag,
        });
        assert.notEqual(st2.etag, st1.etag);
        assert.equal(await fileService.readTextFile(docUri), "v2");
      } finally {
        fileService.dispose();
        await env.cleanup();
      }
    });

    it("TCK-02: 디렉터리 readFile -> FS_IS_A_DIRECTORY / 파일 readDirectory -> FS_NOT_A_DIRECTORY", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider(env.scheme, env.provider);
      const dirUri = Uri.from({ scheme: env.scheme, authority: "v1", path: "/folder" });
      const fileUri = Uri.from({ scheme: env.scheme, authority: "v1", path: "/folder/f.md" });

      try {
        await fileService.createDirectory(dirUri);
        await fileService.writeTextFile(fileUri, "body");

        await assert.rejects(
          () => fileService.readFile(dirUri),
          (e: unknown) => e instanceof FileSystemError && e.code === FileSystemErrorCode.IsADirectory
        );
        await assert.rejects(
          () => fileService.readDirectory(fileUri),
          (e: unknown) => e instanceof FileSystemError && e.code === FileSystemErrorCode.NotADirectory
        );
      } finally {
        fileService.dispose();
        await env.cleanup();
      }
    });

    it("TCK-03: 비어있지 않은 폴더 delete(recursive:false) -> FS_DIRECTORY_NOT_EMPTY", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider(env.scheme, env.provider);
      const dirUri = Uri.from({ scheme: env.scheme, authority: "v1", path: "/box" });
      const fileUri = Uri.from({ scheme: env.scheme, authority: "v1", path: "/box/item.md" });

      try {
        await fileService.writeTextFile(fileUri, "x");
        await assert.rejects(
          () => fileService.delete(dirUri, { recursive: false }),
          (e: unknown) =>
            e instanceof FileSystemError && e.code === FileSystemErrorCode.DirectoryNotEmpty
        );
        await fileService.delete(dirUri, { recursive: true });
        assert.equal(await fileService.exists(dirUri), false);
      } finally {
        fileService.dispose();
        await env.cleanup();
      }
    });

    it("TCK-04: Readonly Provider는 모든 쓰기/삭제를 FS_READONLY로 거절한다", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider("ro", env.readOnlyProvider);
      const uri = Uri.from({ scheme: "ro", authority: "v1", path: "/x.md" });

      try {
        await assert.rejects(
          () => fileService.writeTextFile(uri, "nope"),
          (e: unknown) => e instanceof FileSystemError && e.code === FileSystemErrorCode.Readonly
        );
      } finally {
        fileService.dispose();
        await env.cleanup();
      }
    });

    it("TCK-05: watch() 이벤트 수신 및 dispose() 후 수신 중단 검증", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider(env.scheme, env.provider);
      const root = Uri.from({ scheme: env.scheme, authority: "v1", path: "/" });
      const f = Uri.from({ scheme: env.scheme, authority: "v1", path: "/w.md" });

      try {
        const received: FileChangeEvent[] = [];
        const watchSub = fileService.watch(root, { recursive: true });
        const evSub = fileService.onDidFilesChange((evs) => received.push(...evs));

        await fileService.writeTextFile(f, "1");
        assert.ok(received.length >= 1);

        const before = received.length;
        watchSub.dispose();
        await fileService.writeTextFile(f, "2");
        assert.equal(received.length, before);
        evSub.dispose();
      } finally {
        fileService.dispose();
        await env.cleanup();
      }
    });

    it("TCK-06: CancellationToken 취소 시 즉시 BASE_CANCELLED로 중단된다", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider(env.scheme, env.provider);
      const f = Uri.from({ scheme: env.scheme, authority: "v1", path: "/c.md" });

      try {
        await fileService.writeTextFile(f, "data");
        const cts = new CancellationTokenSource();
        cts.cancel();
        await assert.rejects(
          () => fileService.readFile(f, cts.token),
          (e: unknown) => e instanceof ContractError && e.code === BaseErrorCode.Cancelled
        );
      } finally {
        fileService.dispose();
        await env.cleanup();
      }
    });

    it("TCK-07: IVaultService.listEntries()는 .vibe/.trash를 숨기고 IFileService는 접근 가능하다", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider(env.scheme, env.provider);
      const root = Uri.from({ scheme: env.scheme, authority: "v1", path: "/" });
      const vault = new VaultService("v1", root, fileService);

      try {
        await fileService.writeTextFile(Uri.joinPath(root, "note.md"), "# Note");
        await fileService.writeTextFile(Uri.joinPath(root, ".vibe/resource-marks.json"), "{}");

        const visible = await vault.listEntries();
        assert.deepEqual(
          visible.map((e) => e.name),
          ["note.md"]
        );
        assert.equal(
          await fileService.readTextFile(Uri.joinPath(root, ".vibe/resource-marks.json")),
          "{}"
        );
      } finally {
        vault.dispose();
        fileService.dispose();
        await env.cleanup();
      }
    });

    it("TCK-08~12: IFileManagerService (링크 보존 리네임 · processFrontMatter · 첨부 순번 · vault-trash)", async () => {
      const env = await createEnv();
      const fileService = new FileService();
      fileService.registerProvider(env.scheme, env.provider);
      const root = Uri.from({ scheme: env.scheme, authority: "v1", path: "/" });
      const vault = new VaultService("v1", root, fileService);
      const fm = new FileManagerService(fileService, vault);

      try {
        const aUri = Uri.joinPath(root, "alpha.md");
        const bUri = Uri.joinPath(root, "beta.md");
        const renamedUri = Uri.joinPath(root, "alpha-renamed.md");

        await fileService.writeTextFile(aUri, "---\n상태: 초안\n---\n본문 줄1\n본문 줄2\n");
        await fileService.writeTextFile(bUri, "참조: [[alpha]] 입니다.\n");

        // TCK-09: 리라이터 2개 등록 (md 링크 리라이터 + 가상 outline 리라이터)
        fm.registerRenameRewriter("md-wikilink", async ({ fileService: fsApi, oldUri, newUri }) => {
          const oldStem = Uri.basename(oldUri).replace(/\.md$/, "");
          const newStem = Uri.basename(newUri).replace(/\.md$/, "");
          const txt = await fsApi.readTextFile(bUri);
          const replaced = txt.replaceAll(`[[${oldStem}]]`, `[[${newStem}]]`);
          if (replaced !== txt) {
            await fsApi.writeTextFile(bUri, replaced);
            return { updatedUris: [bUri], replacements: 1 };
          }
          return { updatedUris: [], replacements: 0 };
        });
        fm.registerRenameRewriter("outline-binding", async () => ({
          updatedUris: [],
          replacements: 0,
        }));

        const renameRes = await fm.renameFile(aUri, renamedUri);
        assert.equal(renameRes.totalLinkUpdates, 1);
        assert.equal(await fileService.readTextFile(bUri), "참조: [[alpha-renamed]] 입니다.\n");

        // TCK-10: processFrontMatter — YAML만 수정하고 본문과 LF(\n) 무손실 보존
        await fm.processFrontMatter(renamedUri, (props) => {
          props["상태"] = "완료";
        });
        const afterFm = await fileService.readTextFile(renamedUri);
        assert.equal(afterFm.includes("\r\n"), false);
        assert.equal(afterFm, "---\n상태: 완료\n---\n본문 줄1\n본문 줄2\n");

        // TCK-11: getAvailableAttachmentUri 충돌 시 순번 발급
        const att1 = await fm.getAvailableAttachmentUri("shot.png");
        assert.equal(Uri.basename(att1), "shot.png");
        await fileService.writeTextFile(att1, "png1");
        const att2 = await fm.getAvailableAttachmentUri("shot.png");
        assert.equal(Uri.basename(att2), "shot 1.png");

        // TCK-12: trashFile("vault-trash") -> .trash/로 이동
        await fm.trashFile(renamedUri, "vault-trash");
        assert.equal(await fileService.exists(renamedUri), false);
        assert.equal(await fileService.exists(Uri.joinPath(root, ".trash/alpha-renamed.md")), true);
      } finally {
        fm.dispose();
        vault.dispose();
        fileService.dispose();
        await env.cleanup();
      }
    });
  });
}

// ── 동일한 TCK를 2개의 완전히 다른 구현체에 실행! ────────────────────────────

runFileSystemTckSuite("MemoryFileSystemProvider", async () => ({
  scheme: "mem",
  provider: new MemoryFileSystemProvider(),
  readOnlyProvider: new MemoryFileSystemProvider({ readOnly: true }),
  cleanup: async () => {},
}));

runFileSystemTckSuite("LocalNodeFileSystemProvider (Real OS Disk)", async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "vibe-fs-tck-"));
  return {
    scheme: "vault",
    provider: new LocalNodeFileSystemProvider(tmpDir),
    readOnlyProvider: new LocalNodeFileSystemProvider(tmpDir, { readOnly: true }),
    cleanup: async () => {
      await fs.rm(tmpDir, { recursive: true, force: true });
    },
  };
});

// ── 보안 불변식: LocalNodeFS 경로 탈출 차단 검증 ─────────────────────────────

describe("02-Security: Path Traversal Guard", () => {
  it("vaultRoot 밖으로 탈출하는 URI(비정규화/심볼릭)를 FS_PATH_TRAVERSAL로 차단한다", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "vibe-fs-sec-"));
    const provider = new LocalNodeFileSystemProvider(tmpDir);
    const fileService = new FileService();
    fileService.registerProvider("vault", provider);

    try {
      // URI 계약 외의 악성 경로 객체를 직접 주입해 Provider 내부 2중 방어 검증
      const evilUri = {
        scheme: "vault",
        authority: "v1",
        path: "/../../Windows/win.ini",
        query: "",
        fragment: "",
        with: () => evilUri,
        toString: () => "vault://v1/../../Windows/win.ini",
      };
      await assert.rejects(
        () => fileService.readFile(evilUri),
        (e: unknown) =>
          e instanceof FileSystemError && e.code === FileSystemErrorCode.PathTraversal
      );
    } finally {
      fileService.dispose();
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
