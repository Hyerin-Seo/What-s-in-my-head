---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Contract
  - MCP Tools
  - Resource
상태: 초안 완료
요약: Feature 002 MCP 도구 계약 — mcp-resource(ws_* 14종 + res_mark_* 2종), mcp-kdeck(knowledge.* 10종) 및 구 tools.client.json·타 팩 rs_* 처분표
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[mcp-driver-protocol]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/plan]]"
  - "[[01. Resource 도구 계약 명세 (Tools Contract)]]"
  - "[[03. Knowledge Deck 서브모듈 명세 (kdeck)]]"
담당:
작성자:
---

# Contract: Resource · Knowledge Deck MCP 도구 계약

* **Feature**: `002-resource-investigation-kdeck`
* **MCP Servers**: `mcp-resource` (상시) · `mcp-kdeck` (`hasKnowledgeDecks == true` 조건부)

---

## 1. `mcp-resource` 도구 16종

### 1-1. 볼트 탐색 · PDF 정밀 읽기 14종 (`risk: read`)
| 도구명 | 필수 인자 | 선택 인자 | `read_paths` 기록 |
| --- | --- | --- | :---: |
| `ws_overview` | — | — | N |
| `ws_collect` | `query` | `offset` | N |
| `ws_tree` | — | `path`, `depth`(2) | N |
| `ws_glob` | `pattern` | — | N |
| `ws_grep` | `pattern` | `regex`, `path`, `glob`, `context`(0~5), `offset` | N |
| `ws_outline` | `path` | — | N |
| `ws_links` | `path` | — | N |
| `ws_find` | `field` | `value` | N |
| `ws_duplicates` | — | — | N |
| `ws_diff` | `a`, `b` | — | N |
| `ws_plan` | `sections` | `per`(2~5) | N |
| `ws_coverage` | — | `folder` | N |
| `ws_images` | — | `query`, `folder`, `offset` | N |
| `ws_read_pdf` | `path` | `page`, `pages`, `query`, `with_boxes` | **Y** |

*(일반 텍스트 파일 원문 읽기는 `mcp-vault-fs`의 `read_file`을 사용하며 `read_paths`에 자동 기록된다.)*

### 1-2. 비파괴 마킹 드라이버 2종 (`risk: write` — 사이드카 전용)
| 도구명 | 필수 인자 | 선택 인자 | 발행 `KernelEffect` |
| --- | --- | --- | --- |
| `res_mark_upsert` | `marks` (1~12건) | `path`, `markSetId`, `title`, `mode`(`replace\|append\|replace_set`), `focusIndex`(1) | `artifact.mutated` (`.vibe/resource-marks.json`) + `entity.focus` |
| `res_mark_clear` | — | `path`, `markSetId` | `artifact.mutated` (`.vibe/resource-marks.json`) |

---

## 2. `mcp-kdeck` 도구 10종 (`risk: read`, 조건부 마운트)

| 도구명 | 필수 인자 | 선택 인자 | 역할 |
| --- | --- | --- | --- |
| `knowledge.synthesis` | — | `deckId` | L0 전체 종합 · 가로축 · 결손/상충 (생략 시 다중 덱 교차) |
| `knowledge.toc` | — | `deckId`, `sectionId`, `maxLevel`(1~4) | L1~L3 표준 계층 `nodeId` · 페이지 목차 |
| `knowledge.lookup` | `query` | `deckId` | 의미·별칭·예상 질문 기반 카드 후보 검색 |
| `knowledge.grep` | `pattern` | `deckId`, `regex`, `sectionId` | 원문 조각 정밀 용어·수치 검색 (카드별 순위) |
| `knowledge.section` | `sectionId` | `deckId` | 섹션 로컬 인덱스 · 가로축 연관 |
| `knowledge.cards` | `cardIds` (최대 6) | `deckId` | L4 카드 상세 · 요소 표 · 자산 · 교차 링크 |
| `knowledge.assets` | — | `deckId`, `kind`(`table\|figure\|code`), `query` | 표·그림·코드 자산 목록 |
| `knowledge.locate` | `page` | `deckId`, `bbox[4]`, `source` | PDF `(page, bbox)` → 계층·L5 블록·카드·교차 링크 역매핑 |
| `knowledge.filter_blocks` | — | `deckId`, `nodeIds`, `sectionIds`, `roles`, `query`, `limit`(60) | 읽기 렌즈용 L5 블록 및 `(page, bbox)` 일괄 추출 |
| `knowledge.source` | `cardId` | `deckId`, `lineFrom`, `lineTo` | 카드 원문 조각 열람 (**`read_paths` 기록**) |

---

## 3. 구 `tools.client.json` · 타 팩 도구 처분 계약

* **드라이버 전환**: `resource.mark` → `res_mark_upsert`, `resource.clear_marks` → `res_mark_clear`.
* **이펙트/계약 흡수**: `resource.reveal` → `KernelEffect(entity.focus)`, `resource.cite` → `EvidenceRef[]`.
* **영구 드랍 (`.vdoc`)**: `backdata.list`, `evidence.forSlot`, `resources.read`.
* **타 Feature 이관**: `rs_resource_import`, `rs_clip_images`, `rs_image_edit`, `rs_image_compose` → 향후 `research` / `media` Feature로 분리.
