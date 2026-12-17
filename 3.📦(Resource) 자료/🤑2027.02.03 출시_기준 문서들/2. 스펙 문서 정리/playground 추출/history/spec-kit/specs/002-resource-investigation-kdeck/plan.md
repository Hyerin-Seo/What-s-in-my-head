---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Implementation Plan
  - Resource Agent
  - Knowledge Deck
상태: 초안 완료
요약: Feature 002 기술 구현 계획(plan.md) — Constitution Check(9/9), mcp-resource · mcp-kdeck 분리 마운트, Annotation/Mark 드라이버 전환, 커버리지 루프 및 ADK/Pydantic AI 구현 전략
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/spec]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/data-model]]"
  - "[[resource-mcp-tools]]"
  - "[[coverage-and-evidence-gates]]"
담당:
작성자:
---

# Implementation Plan: 볼트 리소스 조사 · PDF 마킹 · 지식 덱

* **Feature**: `002-resource-investigation-kdeck`
* **Spec**:[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/spec]]]
* **Depends On**: `001-agent-orchestration-a2a-mcp` (`EvidenceRef`, `RuntimeContext`, `MCP`, `A2A`)

---

## 1. Technical Context

* **MCP Driver Servers**:
  * `mcp-resource` (`/mcp/resource`): `ws_*` 14종 + `res_mark_upsert` / `res_mark_clear` (`.vibe/resource-marks.json` 사이드카 영속화)
  * `mcp-kdeck` (`/mcp/kdeck`): `knowledge.*` 10종 (`hasKnowledgeDecks == true`일 때만 동적 마운트)
* **Data-Driven Config (`config` 등급)**: `clusters.json`, `intents.ko.json`, `lexicon.ko.json`, `coverage.json`, `index/lexicon.ko.json`
* **Skills (`agentskills.io`)**: `skills/resource-investigation/SKILL.md`, `skills/knowledge_deck_reader/SKILL.md`
* **Removed / Deferred**: `.vdoc` (`backdata.list`, `evidence.forSlot`, `resources.read`, `slots.attachEvidence`) 완전 제거 · `rs_*` 4종은 향후 `research`/`media` Feature로 분리.

---

## 2. Constitution Check (`memory/constitution.md`)

| 헌법 조항 | 판정 | 준수 설계 근거 |
| --- | :---: | --- |
| **Art. I** (UI 도구 금지) | **PASS** | `resource.mark`/`clear_marks`는 백엔드 드라이버로, `resource.reveal`은 `KernelEffect(entity.focus)`로 전환 |
| **Art. II** (스펙/구현 분리) | **PASS** | `spec.md` 도구명·SDK명 0건, 어댑터 트랙 분리 |
| **Art. III** (비결합 · `.vdoc` 제외) | **PASS** | `outline` 직접 수정 없음 — `EvidenceRef[]` + `readPathsDelta[]`만 반환, `.vdoc` 0건 |
| **Art. IV** (0분기 MCP) | **PASS** | 26종 도구 전수 평탄 MCP Schema 준수 |
| **Art. V** (점진적 로딩 · 동적 툴셋) | **PASS** | `mcp-kdeck`과 `knowledge_deck_reader`는 덱 첨부 시에만 동적 마운트 |
| **Art. VI** (듀얼 출력 · 격리) | **PASS** | `res_mark_*` 2채널 출력 + 대용량 읽기 로그는 서브에이전트 내부 소비 |
| **Art. VII** (원본 보호) | **PASS** | 원본 PDF/볼트 파일 100% 읽기 전용, `.vibe/resource-marks.json`에 `replace_set` 격리 저장 |
| **Art. VIII** (기계적 게이트) | **PASS** | `intents.ko` → `coverageNudge`(최대 2회) + `notRead`/`noSources`/`unsourcedNumbers` 강제 |
| **Art. IX** (데이터 등급 · OTel) | **PASS** | 룰(`config`) · 마크(`data`) · 덱 색인(`cache/data`) · 커버리지(`state`) 분리 |

---

## 3. Target Module Structure

```text
platform-backend/mcp_servers/
├── resource/
│   ├── ws_tools.py               # ws_* 14종 + clusters/lexicon/duplicates/pdf_bbox 엔진
│   ├── mark_driver.py            # res_mark_upsert / res_mark_clear (.vibe/resource-marks.json)
│   └── config_assets/            # clusters.json · intents.ko.json · lexicon.ko.json · coverage.json
└── kdeck/
    ├── tools.py                  # knowledge.* 10종 (L0~L5 조회 · locate · filter_blocks)
    └── enrich_pipeline.py        # 오프라인 JSON-only 색인 생성기

agent-engine/subagents/resource_agent/
├── agent_card.json               # A2A Agent Card (vault-investigation · kdeck-deep-analysis)
├── skills/
│   ├── resource-investigation/SKILL.md
│   └── knowledge_deck_reader/SKILL.md
└── gates/                        # coverage_loop(max=2) · notRead · noSources · unsourcedNumbers
```

---

## 4. Dual-Bundle Implementation Strategy (ADK vs Pydantic AI)

| 요소 | Track A: Google ADK | Track B: Pydantic AI |
| --- | --- | --- |
| **조건부 `kdeck` 마운트** | `MCPToolset(tool_filter=has_deck)` + `SkillToolset` | `FilteredToolset(mcp_kdeck, lambda ctx, _: ctx.deps.has_knowledge_decks)` |
| **커버리지 재촉 루프 (`max=2`)** | `LoopAgent(max_iterations=2)` + 미열람 0건 시 `escalate=True` | `pydantic-graph` 전수 검증 노드 (`nudge_count < 2`) |
| **출력 계약 (`EvidenceRef[]`)** | `output_schema=ResourceHandoffResult` + `output_key="resource_result"` | `Agent(..., output_type=ResourceHandoffResult)` |

---

## 5. Implementation Phases (→ `/speckit.tasks` 입력)

* **Phase 0 (Driver Porting)**: `ws_*` 14종 및 `res_mark_*` 2종을 `mcp-resource`로 이식 (`readPathsDelta` 자동 발행 검증).
* **Phase 1 (Gates & Coverage)**: `intents.ko` 감지기 · `coverageNudge(2)` · 3종 근거 게이트 단위/통합 검증(`SC-001`, `SC-003`).
* **Phase 2 (Knowledge Deck & Lens)**: `mcp-kdeck` 10종 조건부 마운트 + `knowledge.filter_blocks → res_mark_upsert` 읽기 렌즈 E2E 검증(`SC-002`, `SC-004`).
