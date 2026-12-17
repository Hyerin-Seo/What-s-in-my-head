---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Contract
  - Lint Gate
  - Outline
상태: 초안 완료
요약: Feature 003 기계적 린트 게이트 및 SKILL.md 규약 — Pre-Gate 6종(H01~H06), Post-Gate 9종(H07~H15), 소프트 경고 2종(W01~W02) 및 성공 메시지 계약
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/plan]]"
  - "[[02. Outline 규칙 · 근거 린트 · 피드백 명세]]"
담당:
작성자:
---

# Contract: Outline 린트 게이트 및 스킬 규약

* **Feature**: `003-outline-authoring`
* **Shared Evidence Contract**: `<<resource: ...>>` 6종 앵커 · `resolve_vault_resource` · `RuntimeContext.readPaths`는[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]]을 단일 정본으로 소비한다.

---

## 1. 하드 차단 게이트 15종 (`ok: false` + `errorCode` 반환 → 모델 자가 교정)

### Pre-Gate (실행 전 범위 · 구조 가드레일 — 6종)
| 코드 | 메시지 키 | 차단 조건 |
| :---: | --- | --- |
| **H01** | `rawWriteBlocked` | 일반 파일 쓰기 도구로 `.outline` 직접 수정 시도 |
| **H02** | `outOfScope` | `outlineScope` 활성 시 허용 범위 밖 `nodeId` 수정 시도 |
| **H03** | `outOfScopeFile` | `outlineScope` 활성 시 활성 파일 외 타 `.outline` 수정 시도 |
| **H04** | `olCreateBlockedByOutlineScope` | `outlineScope` 활성 시 `ol_create`로 별도 `.outline` 생성 시도 |
| **H05** | `replaceNestedNotAllowed` | `replace` 연산에 `items` / `children` 포함 |
| **H06** | `deleteChildrenNeedsRecursive` | 자식이 있는 노드에 `recursively=true` 없이 `delete` 호출 |

### Post-Gate (패치 텍스트 · 근거 · 이미지 린트 — 9종)
| 코드 | 에러 코드 | 차단 조건 |
| :---: | --- | --- |
| **H07** | `LINT_MULTILINE_BULLET` | 불릿 `text` 내 `\n` 또는 리터럴 `\\n` 포함 |
| **H08** | `LINT_UNTERMINATED_TAG` | `<<resource`/`<<cite` 열림 수 > 닫힘 `>>` 수 |
| **H09** | `LINT_RESOURCE_TAG_STRIPPED` | `replace` 시 기존 근거 태그를 지우고 일반 위키링크/`set_file`로 대체 |
| **H10** | `LINT_VCLIP_SET_FILE_ABUSE` | `.vclip`을 `set_file` 또는 `mode="file"\|"wikilink"`로 연결 |
| **H11** | `LINT_VCLIP_PLAIN_WIKILINK` | 근거 태그 바깥에 `[[...vclip]]` 일반 위키링크 작성 |
| **H12** | `LINT_SIDECAR_ONLY_EVIDENCE` | 숨겨진 `nodeEvidence` 사이드카로 근거 우회 저장 |
| **H13** | `LINT_MALFORMED_RESOURCE_TAG` / `LINT_MISSING_RESOURCE_TARGET` | 대상 경로 비어 있음 또는 `resolve_vault_resource` 미발견 |
| **H14** | `LINT_IMAGE_USE_OUTLINE_FILE` | 로컬 이미지에 `#bbox(...)` 없이 텍스트 `<<resource:...>>`만 사용 |
| **H15** | `LINT_UNREAD_RESOURCE_SOURCE` *(강제 모드)* | 세션 `RuntimeContext.readPaths`에 없는 텍스트 원천(`.md`/`.csv`/`.txt`/`.json`/`.vclip`) 인용 |

---

## 2. 소프트 경고 2종 (`validation.report.warnings[]`) & 성공 메시지

* **W01 (`LINT_RESOURCE_WITHOUT_QUOTE`)**: `| 발췌문`과 위치 앵커(`#p`/`#L`/`#bbox`)가 모두 누락되어 페어 탭 자동 하이라이트 제한 경고.
* **W02 (`LINT_UNREAD_RESOURCE_SOURCE`, 비강제 모드)**: `enforce_reads=false` 환경에서 미열람 원천 경고.
* **성공 안내 (`for_llm`)**:
  * `proposalQueued`: `[Staged 제출 · proposalId={proposalId}] {summary} (요청 {count}건 · 대상 {targets} · 승인 전 원본 미변경)`
  * `createdOutline`: `[.outline 생성 · batchId={batchId}] {path} (제목={title} · 노드 {nodeCount}개 · Undo 지원)`

---

## 3. `SKILL.md` L1 메타 등록

* **name**: `outline-authoring`
* **L2 절차 핵심**: `ol_map`→`ol_read` 압축 탐색 · 기존 문서/선택 범위 우선 `ol_propose_patch` · 1불릿 1줄 · 문서 근거는 `<<resource:...>>` / 일반 이미지는 네이티브 `set_file` · 4대 우회 패턴 금지.
