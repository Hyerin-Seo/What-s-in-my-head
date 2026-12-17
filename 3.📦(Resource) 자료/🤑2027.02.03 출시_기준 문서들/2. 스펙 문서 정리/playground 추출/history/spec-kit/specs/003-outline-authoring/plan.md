---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Implementation Plan
  - Outline Agent
상태: 초안 완료
요약: Feature 003 기술 구현 계획(plan.md) — Constitution Check(9/9), mcp-outline 드라이버·15종 린트 게이트·Staged 제안 저장소, resource 비결합 소비 및 ADK/Pydantic AI 구현 전략
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/spec]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/data-model]]"
  - "[[outline-mcp-tools]]"
  - "[[outline-lint-gates]]"
담당:
작성자:
---

# Implementation Plan: 순수 `.outline` 구조화 편집

* **Feature**: `003-outline-authoring`
* **Spec**:[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/003-outline-authoring/spec]]]
* **Depends On**: `001-agent-orchestration-a2a-mcp` (`EvidenceRef`, `RuntimeContext.readPaths`, `PathLock`, `ProposalStore`)

---

## 1. Technical Context

* **MCP Driver Server**: `mcp-outline` (`/mcp/outline`, `Streamable HTTP`) — `ol_map`, `ol_read`, `ol_find`, `ol_create`, `ol_propose_patch`, `ol_attach_resource`
* **Patch & Lint Engine**: 11종 `TreePatchOp` 순수 트리 엔진 + Pre-Gate 6종(`H01~H06`) + Post-Gate 9종(`H07~H15`) + 소프트 경고 2종(`W01~W02`)
* **Skill (`agentskills.io`)**: `skills/outline-authoring/SKILL.md`
* **Decoupling**: `resource-agent`를 직접 알지 않으며, `HandoffPacket.inputEvidence`와 `RuntimeContext.readPaths`만 소비한다.
* **Removed**: `.vdoc` 컴파일/슬롯 바인딩(`docBindings`, `O1~O8`, `compileDoc`, `bindSlot`) 및 클라이언트 UI 도구(`outline.selectNodes` 등) 완전 제거.

---

## 2. Constitution Check (`memory/constitution.md`)

| 헌법 조항 | 판정 | 준수 설계 근거 |
| --- | :---: | --- |
| **Art. I** (UI 도구 금지) | **PASS** | `outline.selectNodes` 폐기 → `KernelEffect(proposal.staged / entity.focus / artifact.mutated)` 발행 |
| **Art. II** (스펙/구현 분리) | **PASS** | `spec.md` 기술명 0건, ADK/Pydantic AI 동시 호환 |
| **Art. III** (비결합 · `.vdoc` 제외) | **PASS** | 공통 `EvidenceRef` · `readPaths`만 소비, `.vdoc` 잔존 0건 |
| **Art. IV** (0분기 MCP) | **PASS** | 6종 도구 평탄 MCP Schema 준수 (`ol_attach_resource`는 2단계에서 `ol_cite_source`/`ol_attach_image` 분리 검토) |
| **Art. V** (점진적 로딩) | **PASS** | `outline-authoring/SKILL.md` 온디맨드 로드, 타 도메인 도구 비노출 |
| **Art. VI** (듀얼 출력) | **PASS** | `ol_propose_patch`는 `proposalQueued` 짧은 요약 + `structuredContent.effects[proposal.staged]` 반환 |
| **Art. VII** (원본 보호 · `baseHash`) | **PASS** | Staged 승인 전 원본 0바이트 무변경 · `PathLock(exclusive)` · `baseHash` 검증 · `batchId` Undo |
| **Art. VIII** (기계적 게이트) | **PASS** | 15종 하드 차단 + 2종 소프트 경고로 프롬프트 의존도 최소화 |
| **Art. IX** (데이터 등급 · OTel) | **PASS** | `.outline`(`data`) · `StagedProposal`(`state`) 분리 및 OTel 추적 |

---

## 3. Target Module Structure

```text
platform-backend/mcp_servers/outline/
├── tools.py                      # ol_* 6종 MCP 엔드포인트
├── tree_engine.py                # 11종 TreePatchOp 적용 · baseHash 계산 · 압축 맵/서브트리
├── lint_gates.py                 # H01~H15 하드 차단 + W01~W02 소프트 경고 (공통 resolve_vault_resource 호출)
└── proposal_bridge.py            # ProposalStore 저장 · 승인 시 PathLock + baseHash 검증 + Undo batchId 발급

agent-engine/subagents/outline_agent/
├── agent_card.json               # A2A Agent Card (outline-tree-patch)
└── skills/outline-authoring/SKILL.md
```

---

## 4. Dual-Bundle Implementation Strategy (ADK vs Pydantic AI)

| 요소 | Track A: Google ADK | Track B: Pydantic AI |
| --- | --- | --- |
| **에이전트 정의** | `LlmAgent` (`sub_agent.yaml`) + `SkillToolset` + `MCPToolset(mcp_outline)` | `Agent[KernelDeps]` (`AgentSpec.from_yaml`) + `SkillCapability` + `MCPServerStreamableHTTP` |
| **Pre/Post Gate 연동** | `before_tool_callback` (`H01~H04` · 권한) + `after_tool_callback` (`effects[]` 추출) | `Capabilities` Pre/Post 훅 + `DeferredToolRequests` (승인 대기) |
| **`readPaths` 주입 (`H15`)** | `Session.state["read_paths"]` → `header_provider` 전파 | `ctx.deps.read_paths` → MCP 세션 헤더 전파 |

---

## 5. Implementation Phases (→ `/speckit.tasks` 입력)

* **Phase 0 (Pure Tree & Lint)**: `tree_engine.py`(11 ops) + `lint_gates.py`(H01~H15, W01~W02) 단위 테스트 100% 차단 검증(`SC-001`).
* **Phase 1 (MCP & Staged Proposal)**: `mcp-outline` 6종 노출 + `ProposalStore` + `baseHash` 충돌 차단 + `batchId` Undo 검증(`SC-002`).
* **Phase 2 (A2A Integration)**: `002-resource` → `003-outline` 순차 파이프라인 E2E 검증 (`readPathsDelta` 연계로 `H15` 오탐 0건 확인).
