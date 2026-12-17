/**
 * 실전 체감 데모: "왜 Contract가 규약의 뼈대인가?"
 *
 * 아래 `renameFromExplorer()` 함수는 File Explorer UI 파츠라고 가정한다.
 * 이 함수는 오직 `IFileManagerService` Contract만 알고 있으며,
 * 저장소가 메모리인지, 실제 OS 디스크인지, 어떤 문서 포맷의 링크가 있는지 0% 모른다.
 *
 * 실행: node demo-swap.ts
 */

import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { Uri, type URI } from "./01-base-primitives.contract.ts";
import {
  FileManagerService,
  FileService,
  FileSystemError,
  FileSystemErrorCode,
  VaultService,
  type IFileManagerService,
  type IFileSystemProvider,
} from "./02-filesystem-vault.contract.ts";
import { LocalNodeFileSystemProvider } from "./local-node-fs.provider.ts";
import { MemoryFileSystemProvider } from "./memory-fs.provider.ts";

/**
 * [UI 파츠 예시] File Explorer는 구현체를 절대 import하지 않고 Contract만 받는다.
 */
async function renameFromExplorer(
  fileManager: IFileManagerService,
  oldUri: URI,
  newUri: URI
): Promise<string> {
  try {
    const res = await fileManager.renameFile(oldUri, newUri);
    return `OK: ${Uri.basename(oldUri)} -> ${Uri.basename(newUri)} (연쇄 링크 갱신 ${res.totalLinkUpdates}건)`;
  } catch (err) {
    if (err instanceof FileSystemError) {
      if (err.code === FileSystemErrorCode.FileExists) return "TOAST: 같은 이름의 파일이 이미 있습니다.";
      if (err.code === FileSystemErrorCode.Readonly) return "TOAST: 읽기 전용 볼트입니다.";
    }
    throw err;
  }
}

async function runScenario(label: string, scheme: string, provider: IFileSystemProvider) {
  const fileService = new FileService();
  fileService.registerProvider(scheme, provider);
  const root = Uri.from({ scheme, authority: "demo", path: "/" });
  const vault = new VaultService("demo", root, fileService);
  const fileManager = new FileManagerService(fileService, vault);

  const docA = Uri.joinPath(root, "spec.md");
  const docB = Uri.joinPath(root, "index.md");
  const docRenamed = Uri.joinPath(root, "spec-v2.md");

  await fileService.writeTextFile(docA, "---\n상태: 초안\n---\n# 스펙\n");
  await fileService.writeTextFile(docB, "목차: [[spec]] 참고\n");

  // 포맷별 리라이터를 플러그인처럼 등록 (Explorer는 이 존재조차 모름)
  fileManager.registerRenameRewriter("md-wikilink", async ({ fileService: fsApi, oldUri, newUri }) => {
    const oldStem = Uri.basename(oldUri).replace(/\.md$/, "");
    const newStem = Uri.basename(newUri).replace(/\.md$/, "");
    const content = await fsApi.readTextFile(docB);
    const updated = content.replaceAll(`[[${oldStem}]]`, `[[${newStem}]]`);
    if (updated === content) return { updatedUris: [], replacements: 0 };
    await fsApi.writeTextFile(docB, updated);
    return { updatedUris: [docB], replacements: 1 };
  });

  // 1) 동일한 UI 파츠 함수 호출
  const msg1 = await renameFromExplorer(fileManager, docA, docRenamed);
  const indexContent = (await fileService.readTextFile(docB)).trim();

  // 2) 이름 충돌 시 동일한 표준 에러 코드(FS_FILE_EXISTS)로 방어
  await fileService.writeTextFile(docA, "collision");
  const msg2 = await renameFromExplorer(fileManager, docA, docRenamed);

  console.log(`\n=== [${label}] ===`);
  console.log("  1) 정상 리네임 :", msg1);
  console.log("  2) index.md    :", indexContent);
  console.log("  3) 충돌 방어   :", msg2);

  fileManager.dispose();
  vault.dispose();
  fileService.dispose();
}

// ── 동일한 UI 코드로 구현체만 1줄 교체해서 실행! ──────────────────────────────

await runScenario("구현체 #1: MemoryFS (테스트용)", "mem", new MemoryFileSystemProvider());

const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "vibe-swap-demo-"));
try {
  await runScenario("구현체 #2: LocalNodeFS (실제 OS 디스크)", "vault", new LocalNodeFileSystemProvider(tmpDir));
} finally {
  await fs.rm(tmpDir, { recursive: true, force: true });
}
