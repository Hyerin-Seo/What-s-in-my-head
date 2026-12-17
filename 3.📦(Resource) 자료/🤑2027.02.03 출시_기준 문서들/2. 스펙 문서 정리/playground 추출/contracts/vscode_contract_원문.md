---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Contracts
  - VS Code
  - Reference
상태: 초안 완료
요약: "VS Code 공식 Contract 원문 소스코드(GitHub) 및 Obsidian · JupyterLab API 원문 링크 모음"
작성일: 2026-12-16
마감:
커버:
상위: "[[contracts 유형]]"
링크:
  - "[[contracts 유형]]"
담당:
작성자:
---

# VS Code Contract 원문 링크 모음

> VS Code(`microsoft/vscode`) 공개 API 단일 정본과 `contracts 유형_v2` 계층별 원본 인터페이스 소스코드 링크 정리.

---

## 0. 전체 진입점

- **공개 Extension API 단일 정본 (`vscode.d.ts`)**: [src/vscode-dts/vscode.d.ts](https://github.com/microsoft/vscode/blob/main/src/vscode-dts/vscode.d.ts)
- **공식 API 레퍼런스 문서**: [code.visualstudio.com/api/references/vscode-api](https://code.visualstudio.com/api/references/vscode-api)
- **소스 구조 아키텍처 가이드**: [VS Code Wiki — Source Code Organization](https://github.com/microsoft/vscode/wiki/Source-Code-Organization)

---

## 1. Base Primitives (`src/vs/base/common/`)

- [uri.ts](https://github.com/microsoft/vscode/blob/main/src/vs/base/common/uri.ts) (`URI`)
- [lifecycle.ts](https://github.com/microsoft/vscode/blob/main/src/vs/base/common/lifecycle.ts) (`IDisposable`)
- [event.ts](https://github.com/microsoft/vscode/blob/main/src/vs/base/common/event.ts) (`Event` · `Emitter`)
- [cancellation.ts](https://github.com/microsoft/vscode/blob/main/src/vs/base/common/cancellation.ts) (`CancellationToken`)

---

## 2. Platform Services (`src/vs/platform/` — [전체 디렉터리](https://github.com/microsoft/vscode/tree/main/src/vs/platform))

- **FS**: [files/common/files.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/files/common/files.ts) (`IFileService` · `IFileSystemProvider`)
- **Workspace**: [workspace/common/workspace.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/workspace/common/workspace.ts) (`IWorkspaceContextService`)
- **Config**: [configuration/common/configuration.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/configuration/common/configuration.ts) (`IConfigurationService`)
- **Storage**: [storage/common/storage.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/storage/common/storage.ts) (`IStorageService` · `StorageScope` · `StorageTarget`)
- **Secrets**: [secrets/common/secrets.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/secrets/common/secrets.ts) (`ISecretStorageService`)
- **Command / Keybinding / ContextKey**:
  - [commands/common/commands.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/commands/common/commands.ts)
  - [keybinding/common/keybinding.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/keybinding/common/keybinding.ts)
  - [contextkey/common/contextkey.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/contextkey/common/contextkey.ts)
- **DI**: [instantiation/common/instantiation.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/instantiation/common/instantiation.ts) (`IInstantiationService`)
- **Env / Product / Log / Markers / Dialog / Notification / Theme**:
  - [environment/common/environment.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/environment/common/environment.ts)
  - [product/common/productService.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/product/common/productService.ts)
  - [log/common/log.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/log/common/log.ts)
  - [markers/common/markers.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/markers/common/markers.ts) (`IMarkerService`)
  - [dialogs/common/dialogs.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/dialogs/common/dialogs.ts) · [notification/common/notification.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/notification/common/notification.ts)
  - [theme/common/themeService.ts](https://github.com/microsoft/vscode/blob/main/src/vs/platform/theme/common/themeService.ts) (`IThemeService`)

---

## 3. Workbench Services (`src/vs/workbench/services/` — [전체 디렉터리](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/services))

- **Layout**: [layout/browser/layoutService.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/services/layout/browser/layoutService.ts) (`IWorkbenchLayoutService`)
- **Editor / Groups / TextFile**:
  - [editor/common/editorService.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/services/editor/common/editorService.ts)
  - [editor/common/editorGroupsService.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/services/editor/common/editorGroupsService.ts)
  - [textfile/common/textfiles.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/services/textfile/common/textfiles.ts)
- **Views / Activity / Statusbar**:
  - [views/common](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/services/views/common) · [activity/common](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/services/activity/common) · [statusbar/browser](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/services/statusbar/browser)
- **Authentication / Lifecycle / Output**:
  - [authentication/common/authentication.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/services/authentication/common/authentication.ts)
  - [lifecycle/common/lifecycle.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/services/lifecycle/common/lifecycle.ts)
  - [output/common](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/services/output/common)

---

## 4. Runtime · Execution · Testing (`src/vs/workbench/contrib/`)

- **Tasks**: [contrib/tasks/common](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/contrib/tasks/common) (`ITaskService`)
- **Terminal**: [contrib/terminal/browser](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/contrib/terminal/browser) (`ITerminalService`)
- **Debug**: [contrib/debug/common/debug.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/debug/common/debug.ts) (`IDebugService`)
- **SCM**: [contrib/scm/common/scm.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/scm/common/scm.ts) (`ISCMService`)
- **Testing**: [contrib/testing/common/testService.ts](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/testing/common/testService.ts) (`ITestService`)

---

## 5. Agent · Chat · LM · MCP (`src/vs/workbench/contrib/`)

- **Chat / Agent / Editing / LM / Tools / Prompts 전체**: [contrib/chat/common](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/contrib/chat/common)
- **MCP 전체**: [contrib/mcp/common](https://github.com/microsoft/vscode/tree/main/src/vs/workbench/contrib/mcp/common)

---

## (함께 참고) Obsidian & JupyterLab 원문

- **Obsidian 공식 API 단일 파일**: [obsidianmd/obsidian-api — obsidian.d.ts](https://github.com/obsidianmd/obsidian-api/blob/master/obsidian.d.ts)
- **JupyterLab `IRenderMimeRegistry`**: [jupyterlab — packages/rendermime-interfaces/src](https://github.com/jupyterlab/jupyterlab/tree/main/packages/rendermime-interfaces/src)
