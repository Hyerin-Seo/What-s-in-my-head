---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Contract
  - MCP Tools
  - Outline
상태: 초안 완료
요약: Feature 003 MCP 도구 계약 — mcp-outline 6종 서버 도구(ol_map · ol_read · ol_find · ol_create · ol_propose_patch · ol_attach_resource) 스키마 및 .vdoc 레거시 드랍표
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[mcp-driver-protocol]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/data-model]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/plan]]"
  - "[[01. Outline 도구 계약 명세 (Tools Contract)]]"
담당:
작성자:
---

# Contract: Outline MCP 도구 계약 (`mcp-outline`)

* **Feature**: `003-outline-authoring`
* **MCP Server**: `mcp-outline` (`/mcp/outline`, `Streamable HTTP`)

---

## 1. 표준 서버 도구 6종

| # | 도구명 | `risk` | 필수 인자 | 선택 인자 | 반환 · `KernelEffect` |
| :---: | --- | :---: | --- | --- | --- |
| 1 | `ol_map` | `read` | `path` | `maxDepth`(2), `maxNodes`(120) | 압축 계층 지도 + `baseHash` |
| 2 | `ol_read` | `read` | `path` | `nodeId`, `depth`(3), `maxNodes`(150) | 대상 서브트리 상세 + `baseHash` |
| 3 | `ol_find` | `read` | `path`, `query` | `limit`(30) | 일치 노드 ID · 경로 목록 |
| 4 | `ol_create` | `write` | `path`, `title`, `items` | — | 신규 `.outline` 생성 + `artifact.mutated` (`batchId` Undo 지원) |
| 5 | `ol_propose_patch` | `stage` | `path`, `baseHash`, `ops` | `summary` | 15종 린트 통과 후 `proposal.staged` (`proposalId`) 발행 *(원본 무변경)* |
| 6 | `ol_attach_resource` | `stage` | `path`, `baseHash`, `targetId`, `resourceTarget` | `mode`(`resource\|file`), `anchor`, `quote` | 근거 태그 하위 삽입(`resource`) 또는 네이티브 이미지 첨부(`file`) → `proposal.staged` *(장기적으로 `ol_cite_source` / `ol_attach_image` 2종 분해 권장)* |

---

## 2. 영구 드랍된 `.vdoc` 및 클라이언트 UI 도구

| 폐기 도구 | 사유 | 대체 방식 |
| --- | --- | --- |
| `outline.previewCompile`, `outline.compileDoc`, `outline.compileCheck` | `.vdoc` 컴파일 레거시 드랍 | 영구 제거 |
| `outline.bindSlot`, `outline.unbindSlot` | `.vdoc` 슬롯 바인딩 드랍 | 영구 제거 |
| `outline.selectNodes`, `outline.focusNode` (`tools.client.json`) | 에이전트 UI 직접 호출 금지 (헌법 Art. I) | `KernelEffect(type="entity.focus", target, anchor={ nodeId })` |
| `vf_write` / `vf_patch`의 `.outline` 대상 호출 | 구조 파손 방지 (`H01`) | `ol_create` / `ol_propose_patch` 강제 |
