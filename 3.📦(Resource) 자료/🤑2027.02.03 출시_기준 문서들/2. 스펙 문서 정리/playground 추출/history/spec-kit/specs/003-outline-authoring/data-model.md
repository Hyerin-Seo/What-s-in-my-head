---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Data Model
  - Outline
  - TreePatch
상태: 초안 완료
요약: Feature 003 데이터 모델 — OutlineDocument, OutlineNode, OutlineScope, 11종 TreePatchOp 연산 스키마 및 StagedProposal 상태 머신(.vdoc docBindings 영구 제외)
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/spec]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/plan]]"
  - "[[00. Outline Agent 요구사항 명세 (SDD)]]"
담당:
작성자:
---

# Data Model: 순수 `.outline` 트리 및 Staged 변경안

* **Feature**: `003-outline-authoring`
* **Shared Entities**: `SpatialAnchor`, `EvidenceRef`, `RuntimeContext`, `KernelEffect`는[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]] 참조.

---

## 1. `.outline` 문서 및 노드 모델 (`data` 등급)

| 엔티티 | 핵심 필드 | 불변 제약 |
| --- | --- | --- |
| **`OutlineDocument`** | `title`, `nodes: OutlineNode[]`, `baseHash` (파생 지문) | `.vdoc`용 `docBindings` · `nodeEvidence` 사이드카 필드 영구 제외 |
| **`OutlineNode`** | `id`, `text` (1줄), `completed?`, `collapsed?`, `file?: { target, kind? }`, `children: OutlineNode[]` | `text` 내 `\n` / 리터럴 `\\n` 금지 · 일반 이미지는 `file.target` 네이티브 첨부 |
| **`OutlineScope`** | `path`, `allowedNodeIds: string[]`, `active: boolean` | `active == true` 시 타 파일 수정 · 범위 외 `nodeId` · `ol_create` 전면 차단 |

---

## 2. `TreePatchRequest` 및 11종 연산 (`TreePatchOp`)

```json
{
  "path": "1.기획&설계/주요 일정리스트/주요 일정.outline",
  "baseHash": "8b67b1a47d223e06",
  "summary": "PLN-01 하위 근거 3건 추가",
  "ops": [
    { "op": "insert_after", "targetId": "PLN-01", "inside": true, "items": [{ "text": "..." }] }
  ]
}
```

| # | `op` | 필수 파라미터 | 비고 |
| :---: | --- | --- | --- |
| 1 | `replace` | `targetId`, `text` | 단일 노드 텍스트만 변경 (`items`/`children` 금지 → `H05`) |
| 2 | `insert_before` | `targetId`, `items[]` | 대상 노드 직전 형제 삽입 |
| 3 | `insert_after` | `targetId`, `items[]`, `inside?` | `inside=true`면 대상 노드 하위 첫 자식으로 삽입 |
| 4 | `append_root` | `items[]` | 루트 최하단 항목 추가 |
| 5 | `delete` | `targetId`, `recursively?` | 자식 존재 시 `recursively=true` 필수 (`H06`) |
| 6 | `move` | `nodeId`, `targetId`, `position`(`before\|after\|inside`) | 노드·서브트리 재배치 |
| 7 | `indent` | `nodeId` | 한 단계 들여쓰기 |
| 8 | `outdent` | `nodeId` | 한 단계 내어쓰기 |
| 9 | `toggle_complete` | `nodeId`, `completed?` | 완료 체크 토글 |
| 10 | `set_collapsed` | `nodeId`, `collapsed` | 접힘/펼침 상태 변경 |
| 11 | `set_file` / `clear_file` | `nodeId`, `file?: { target }` | 일반 이미지 네이티브 첨부 / 해제 (`.vclip` 금지 → `H10`) |

---

## 3. `StagedProposal` 상태 머신 (`state` 등급, 승인 후 `data` 반영)

```text
proposed (proposal.staged) ──┬──▶ approved ──▶ [baseHash 검증] ──┬──▶ applied (artifact.mutated + batchId Undo)
                             │                                    └──▶ conflict (CONFLICT_BASE_HASH → 재작성 유도)
                             └──▶ rejected (원본 무변경 폐기)
```
