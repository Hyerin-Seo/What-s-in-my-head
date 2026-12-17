---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Data Model
  - Kernel Contracts
  - EvidenceRef
상태: 초안 완료
요약: Feature 001 공용 데이터 모델 — SpatialAnchor, ContextRef, EvidenceRef(공통 근거 계약), HandoffPacket, A2A Task 상태 머신, KernelEffect 5종 및 RuntimeContext DI 스키마
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/spec]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/plan]]"
  - "[[02. 근거 · 인용 공통 계약 (Evidence Contract)]]"
담당:
작성자:
---

# Data Model: Multi-Agent 오케스트레이션 및 공용 커널 계약

* **Feature**: `001-agent-orchestration-a2a-mcp`
* **Scope**: 모든 하위 Feature(`002-resource`, `003-outline`, 향후 확장)가 공유하는 최상위 데이터 모델과 상태 전이 규칙을 정의한다.

---

## 1. 핵심 공용 엔티티

### 1-1. `SpatialAnchor` (워크스페이스 단일 좌표)
| 필드 | 타입 | 필수 | 설명 |
| --- | --- | :---: | --- |
| `surface` | `enum` | Y | `outline \| markdown \| pdf \| image \| base \| explorer` |
| `path` | `string` | Y | 볼트 루트 기준 정규화 상대 경로 (`/` 구분, `..` 금지) |
| `itemIds` | `string[]` | N | 대상 노드·블록 ID 목록 |
| `page` | `integer` | N | PDF 1-based 페이지 번호 |
| `bbox` | `number[4]` | N | `0..1000` 정규화 사각 좌표 `[ymin, xmin, ymax, xmax]` |
| `lines` | `integer[2]` | N | 텍스트 1-based 줄 범위 `[startLine, endLine]` |
| `baseHash` | `string` | N | 낙관적 동시성 검증용 파일 버전 지문 |

### 1-2. `EvidenceRef` (공통 근거 참조 — Feature 간 DRY 정본)
| 필드 | 타입 | 필수 | 설명 |
| --- | --- | :---: | --- |
| `evidenceId` | `string` | Y | 세션 내 고유 식별자 (예: `ev_01`) |
| `sourceKind` | `enum` | Y | `pdf \| text \| vclip \| url \| outline \| image \| kcard` |
| `target` | `string` | Y | 볼트 상대 경로 또는 외부 `http(s)://` URL |
| `anchor` | `object` | N | `{ page?, bbox?, lines?, nodeId?, heading?, blockId?, cardId? }` *(표준 6종 앵커, `#slot:` 제외)* |
| `quote` | `string` | Y | 실제 열람한 원문 발췌 문장 (내부 `>` · `>>` 금지) |
| `verifiedRead` | `boolean` | Y | 세션 `read_paths` 열람 검증 통과 여부 |
| `rawTag` | `string` | Y | 직렬화 태그: `<<resource: <target> [<anchor>] \| <quote>>>` |

* **경로 해석 불변 규칙 (`resolve_vault_resource`)**: `vault://` · `[[...]]` 제거 → 외부 URL 통과 → `<target>` → `<active_dir>/<target>` → `sources/` → `resources/` → 볼트 전체 인덱스(상대경로 · 파일명 · stem · `.vclip` 번들명).

### 1-3. `ContextRef` (사용자 첨부 컨텍스트)
| 필드 | 타입 | 필수 | 설명 |
| --- | --- | :---: | --- |
| `kind` | `enum` | Y | `file \| bullet \| region \| deck \| url` |
| `handle` | `string` | N | 사용자 멘션 별칭 (예: `@파일1`, `@불릿1`) |
| `role` | `enum` | Y | `target`(수정 대상) \| `reference`(읽기 근거) |
| `access` | `enum` | Y | `read \| write` |
| `anchor` | `SpatialAnchor` | Y | 대상 좌표 |

### 1-4. `HandoffPacket` & `HandoffResult` (위임 입출력)
* **`HandoffPacket` (Lead → Subagent)**: `handoffId`, `parentRunId`, `sessionId`, `targetAgentId`, `goal`, `scopeAnchors[]`, `inputEvidence: EvidenceRef[]`, `contextRefs: ContextRef[]`, `readPathsSnapshot: string[]`, `permissionMode`, `budget: { maxRounds, maxTokens, timeoutSec }`.
* **`HandoffResult` (Subagent → Lead)**: `handoffId`, `status` (`done | partial | failed | canceled`), `summaryForLead`, `evidenceRefs: EvidenceRef[]`, `artifactAnchors: SpatialAnchor[]`, `readPathsDelta: string[]`, `effects: KernelEffect[]`, `warnings: ValidationIssue[]`.

### 1-5. `KernelEffect` (표준 투영 알림 5종)
| `type` | 주요 페이로드 | 프론트엔드 투영 동작 |
| --- | --- | --- |
| `artifact.mutated` | `path`, `batchId`, `mode`, `undoable` | 파일 트리·뷰어·오버레이 갱신 및 Undo 배너 |
| `proposal.staged` | `proposalId`, `target`, `summary`, `diffPreview` | Staged 변경안 Diff 카드 및 승인/거부 UI 표시 |
| `entity.focus` | `target`, `anchor` (`page`/`bbox`/`nodeId`/`lines`) | 페어 탭 열기 및 원문 위치 스크롤·하이라이트 |
| `validation.report` | `level` (`error\|warning`), `code`, `message` | 린트/커버리지 경고 배지 및 리포트 표시 |
| `run.progress` | `runId`, `phase`, `agentId`, `completed`, `total` | 논블로킹 작업 진행 상태 바 갱신 |

### 1-6. `RuntimeContext` (신뢰 경계 DI 상태)
| 필드 | 저장 등급 | 설명 |
| --- | :---: | --- |
| `tenantId` · `sessionId` · `runId` | `state` | 실행 및 OTel 트레이스 식별자 |
| `vaultRoot` | `config` | 마운트 허용 루트 (LLM 인자로 위조 불가) |
| `activePath` · `scope` | `state` | 현재 활성 파일 및 선택 범위 잠금(`SpatialAnchor`) |
| `activeResourceViewer` · `resourceMarks` | `state` | 현재 열린 PDF/이미지 페이지와 화면 마크 현황 |
| `readPaths` | `state` | 세션 누적 열람 파일·줄·페이지 집합 (`readPathsDelta` 병합 대상) |
| `permissionMode` | `config` | `ask \| auto-stage \| plan` |
| `hasKnowledgeDecks` | `state` | 지식 덱 첨부 여부 (`mcp-kdeck` 동적 마운트 플래그) |

---

## 2. 상태 머신 (State Transitions)

### 2-1. A2A Task 생명주기
```text
submitted ──▶ working ──┬──▶ completed       (HandoffResult status=done|partial)
                        ├──▶ input-required  (승인 대기 · proposal.staged → 재개 가능)
                        ├──▶ failed          (복구 불가 오류 + errorCode)
                        └──▶ canceled        (사용자 AbortSignal → tasks/cancel 전파)
```

### 2-2. 경로 락 정책 (`PathLock`)
* `shared_read`: 다수 읽기 워커 동시 획득 허용.
* `exclusive`: 단일 쓰기/제안 작업만 획득 + 파일 저장 시 `baseHash` 일치 검증 (불일치 시 `CONFLICT_BASE_HASH` 거부).
