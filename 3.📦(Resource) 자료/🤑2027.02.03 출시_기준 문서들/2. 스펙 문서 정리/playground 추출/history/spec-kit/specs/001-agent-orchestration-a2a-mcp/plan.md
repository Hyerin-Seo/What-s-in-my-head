---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Implementation Plan
  - Orchestration
  - Google ADK
  - Pydantic AI
상태: 초안 완료
요약: Feature 001 기술 구현 계획(plan.md) — Constitution Check(9/9), 3-환경 모듈 배치, Lead-Subagent·A2A·MCP 듀얼 어댑터 전략(Google ADK vs Pydantic AI) 및 검증 단계
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/spec]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]"
  - "[[a2a-agent-card-and-wire]]"
  - "[[mcp-driver-protocol]]"
담당:
작성자:
---

# Implementation Plan: Multi-Agent 오케스트레이션 · A2A · MCP

* **Feature**: `001-agent-orchestration-a2a-mcp`
* **Spec**:[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/spec]]]
* **Status**: Ready for Bundle Selection (`Google ADK` / `Pydantic AI`) → `/speckit.tasks`

---

## 1. Technical Context

* **Target Environments**: `platform-backend/` (Python FastAPI · Gateway · PathLock · ProposalStore · MCP Driver Servers) + `agent-engine/` (Headless Lead Orchestrator + A2A Subagents) + `clients/` (SSE `KernelEffect` 소비자)
* **Inter-Agent Protocol**: `a2aproject/A2A` (Phase 1 인프로세스 동일 계약 → Phase 2 HTTP/SSE 원격 전환)
* **Tool / Driver Protocol**: MCP (`Streamable HTTP`, JSON-RPC 2.0)
* **Model HAL Policy**: Lead 경량 고속(`Gemini-3.8-flash` / `Gemini-3.5-flash-lite`), 심층 분석(`Gemini-3.1-pro` / `Gemma4 31b` / Claude / GPT) — 0분기 MCP 도구 교집합
* **Observability**: OpenTelemetry (`OTLP`, `runId` · `handoffId` · `traceparent` 전파)

---

## 2. Constitution Check (`memory/constitution.md`)

| 헌법 조항 | 판정 | 준수 설계 근거 |
| --- | :---: | --- |
| **Art. I** (3-환경 분리 · UI 도구 금지) | **PASS** | `tools.client.json`·정규식 스니핑 완전 배제, `KernelEffect` 5종만 SSE 발행 |
| **Art. II** (스펙/구현 분리 · 듀얼 이식) | **PASS** | `spec.md` 기술명 0건, 아래 §4에서 ADK/Pydantic AI 양쪽 1:1 어댑터 제공 |
| **Art. III** (에이전트 비결합 · `.vdoc` 제외) | **PASS** | `EvidenceRef` + `readPathsDelta` + `HandoffPacket` 간접 연계만 사용 |
| **Art. IV** (0분기 MCP · 단종 모델 금지) | **PASS** | 도메인별 MCP 서버 + 평탄 Schema + 현행 주력 모델군만 사용 |
| **Art. V** (점진적 로딩 · 동적 툴셋) | **PASS** | Lead는 Agent Card 메타만 보유, 서브에이전트는 `SKILL.md` L1/L2/L3 + 조건부 MCP 마운트 |
| **Art. VI** (듀얼 출력 · 컨텍스트 격리) | **PASS** | `content[0].text` vs `structuredContent`, 서브에이전트 부모 이력 미주입 |
| **Art. VII** (원본 보호 · Staged · 락) | **PASS** | `PathLock(shared_read/exclusive)` + `baseHash` + 신뢰 헤더 DI 2중 검증 |
| **Art. VIII** (기계적 게이트 우선) | **PASS** | Pre/Post Hook + MCP 드라이버 내부 2중 검증 + 표준 `errorCode` 반환 |
| **Art. IX** (데이터 4등급 · OTel) | **PASS** | `config/data/cache/state` 명시 분류 + OTLP 트레이스 전파 |

* **Complexity Tracking**: 헌법 예외 사항 없음 (0건).

---

## 3. Target Module Structure

```text
contracts/                        # 공용 스키마 (Python Pydantic + TS 생성)
├── kernel_effects.py             # KernelEffect 5종
├── evidence.py                   # EvidenceRef · SpatialAnchor · ContextRef
└── handoff.py                    # HandoffPacket · HandoffResult · AgentCard

platform-backend/
├── broker/                       # PathLock · SSE Effect Bus · Approval Queue · AbortSignal
├── mcp_servers/                  # Streamable HTTP MCP 드라이버 마운트 (/mcp/*)
└── storage/                      # config/data/cache/state 수명주기 저장소

agent-engine/
├── hal/                          # ModelFactory (멀티 모델 프로필 · OTel 계측)
├── lead/                         # Lead Orchestrator (라우팅 · P1~P4 · readPaths 병합)
└── adapters/
    ├── google_adk/               # Track A: ADK 번들 어댑터
    └── pydantic_ai/              # Track B: Pydantic AI 번들 어댑터
```

---

## 4. Dual-Bundle Implementation Strategy (ADK vs Pydantic AI)

| 컴포넌트 | Track A: Google ADK 번들 | Track B: Pydantic AI 번들 |
| --- | --- | --- |
| **Lead · 분업** | `LlmAgent` + `SequentialAgent` · `ParallelAgent` · `LoopAgent` | `Agent[KernelDeps]` + `pydantic-graph` · `asyncio.gather` |
| **A2A 노출/호출** | `to_a2a()` · `RemoteA2aAgent` · `A2aAgentExecutor` | `agent.to_a2a()` (`FastA2A`) · A2A HTTP/SSE Client |
| **MCP 클라이언트** | `MCPToolset(StreamableHTTPConnectionParams, header_provider, tool_filter)` | `MCPServerStreamableHTTP` + `FilteredToolset` |
| **승인 일시정지** | `Tool Confirmation` + `Session` 체크포인트 | `DeferredToolRequests` + `Temporal` / `DBOS` |
| **듀얼 출력 가로채기** | `after_tool_callback` → `state_delta` / Effect Bus | `ToolReturn(metadata=...)` / `Capabilities` Post-Hook |

---

## 5. Implementation Phases (→ `/speckit.tasks` 입력)

* **Phase 0 (Contracts & Broker)**: `contracts/` 공용 모델 확정 → `PathLock` · `SSE Effect Bus` · `AbortSignal` 브로커 구현.
* **Phase 1 (MCP & A2A Skeleton)**: `mcp-vault-fs` 기본 서버 + 신뢰 헤더 DI 미들웨어 + 인프로세스/HTTP A2A 어댑터 계층 구축.
* **Phase 2 (Lead & E2E Verification)**: P1~P4 패턴, `readPathsDelta` 병합, 동시 쓰기 100회 경합 테스트(`SC-003`), 3초 취소 전파 테스트(`SC-004`).
