---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Google ADK
  - Agent Runtime
상태: 정리 완료
요약: "Google ADK 공식 Docs 주소와 아키텍처 전체 구성(Agents · Runner · Tools/MCP · Agent Config YAML · SKILL.md · Sessions · Artifacts · Callbacks · A2A · LiteLlm) 및 우리 커널 매핑 정리"
작성일: 2026-12-16
마감:
커버:
상위:
링크:
담당:
작성자:
---

# Google ADK (Agent Development Kit) — Docs 및 전체 구성

> [!NOTE]
> **선정 맥락**: 자체 제작 `packages/harness-packs` 대신 **SDK 차원의 공식 선언형 문서 팩(`root_agent.yaml` + `SKILL.md`)**, **멀티 모델(`LiteLlm`)**, **병렬/계층 멀티 에이전트(`ParallelAgent`)**, **A2A · MCP 네이티브**, **무료 오픈소스(Apache 2.0) 및 무료 관측(OTel)**을 모두 충족하는 1순위 런타임 후보.

---

## 1. 공식 Docs · GitHub · 표준 링크

| 구분 | 주소 | 비고 |
| --- | --- | --- |
| **공식 문서 사이트** | https://adk.dev/ | 구 주소: https://google.github.io/adk-docs/ |
| **Python SDK 저장소** | https://github.com/google/adk-python | Apache 2.0 오픈소스 (`pip install google-adk`) |
| **공식 문서 원본 저장소** | https://github.com/google/adk-docs | AI 코딩 에이전트 참조용 `llms.txt` · `llms-full.txt` 포함 |
| **실전 레시피 모음** | https://github.com/google/adk-recipes | OAuth · 세션 메모리 · RAG · 배포 패턴 |
| **공식 샘플 프로젝트** | https://github.com/google/adk-samples | 도메인별 완성형 멀티 에이전트 예제 |
| **Agent Skills 오픈 표준** | https://agentskills.io/ | `SKILL.md` 규격 (ADK · Claude · LangChain 공통) |
| **A2A 프로토콜 저장소** | https://github.com/a2aproject/A2A | `agent-card.json` · JSON-RPC/SSE 표준 |

---

## 2. 핵심 철학 & 비용 · 라이선스

* **라이선스**: **Apache 2.0** (상용 서비스 · 자체 서버 호스팅 · 트래픽 규모와 무관하게 라이선스 비용 **0원**)
* **다언어 지원**: Python을 중심으로 TypeScript · Go · Java · Kotlin 공식 지원
* **모델·배포 중립**: Gemini/Gemma 네이티브 최적화 + `LiteLlm`으로 Claude · GPT · 오픈웨이트 통합, 로컬/자체 FastAPI/Docker/Cloud Run 배포 자유
* **관측(Telemetry)**: 유료 SaaS 강제 없음 — 로컬 `adk web` 디버거 + 표준 **OpenTelemetry(OTLP)** 내보내기(Langfuse MIT 셀프호스팅 또는 자체 `agent-telemetry` 직결 가능)

---

## 3. Google ADK 전체 아키텍처 구성 (9대 핵심 블록)

```mermaid
flowchart TD
    U["Client / Backend API"] --> R["Runner (이벤트 루프 · 오케스트레이터)"]
    R --> A["Agents (BaseAgent · LlmAgent · Parallel/Sequential/Loop)"]
    A --> C["Agent Config (root_agent.yaml) & Skills (SKILL.md L1/L2/L3)"]
    A --> T["Tools & Toolsets (Python · OpenAPI · MCP · Tool Confirmation)"]
    A --> CB["Callbacks (before/after_agent · model · tool 훅)"]
    A --> A2A["A2A (to_a2a · RemoteA2aAgent · agent-card.json)"]
    R --> S["Session / State / Memory Service (SQLite · Postgres)"]
    R --> AR["Artifact Service (로컬 FS · S3/GCS 대용량 파일 분리)"]
    A --> M["Models HAL (Gemini/Gemma · LiteLlm[Claude/GPT] · BaseLlm)"]
```

### ① Agents (에이전트 계층)
* **`BaseAgent`**: 모든 에이전트의 최상위 추상 클래스 (`name` · `description` · `sub_agents` · `run_async`). 외부 CLI/ACP 프로세스(`agy acp` 등)를 그대로 감싸 1급 에이전트로 편입할 때 상속.
* **`LlmAgent` (`Agent`)**: LLM 추론 · 지침(`instruction`) · 도구 호출 · 하위 위임을 수행하는 기본 지능형 에이전트.
* **Workflow Agents (결정적 오케스트레이션)**:
  * `SequentialAgent` — 순차 파이프라인 실행
  * `ParallelAgent` — 다중 Subagent 동시 병렬 실행 (`Fan-out / Fan-in`, 에이전트별 모델 혼합 가능)
  * `LoopAgent` — 종료 조건 달성까지 반복 정제 루프
* **계층형 Multi-Agent**: `sub_agents` 트리로 `Lead → Research / Reference / Parser` 위임 구조 구성.

### ② Runner & Events (실행 엔진 · 이벤트 스트림)
* **`Runner`**: 에이전트 실행 루프와 서비스(`SessionService`, `ArtifactService`, `MemoryService`)를 묶는 중앙 오케스트레이터.
* **`Event`**: 턴 시작, 텍스트 델타, 도구 호출, 상태 변경(`state_delta`), 아티팩트 변경(`artifact_delta`), 최종 응답이 모두 정규화된 **Event 스트림**으로 방출.

### ③ Tools & Toolsets (도구 · MCP · 승인)
* **지원 유형**: Python 함수, OpenAPI 명세, **MCP (`MCPToolset`)**, 다른 에이전트를 도구처럼 호출하는 **`AgentTool`**.
* **Tool Confirmation (Human-in-the-Loop)**: 고위험 도구 실행 직전에 실행을 멈추고 사용자 승인·추가 입력을 받아 재개하는 공식 승인 관문.

### ④ Agent Config (선언형 YAML 에이전트 팩)
* 코드 대신 선언형 YAML(`root_agent.yaml` · `sub_agent.yaml`)로 에이전트 이름 · 모델 · 지침 · 도구 · 서브에이전트를 정의 (`adk create --type=config`).
* 공식 JSON Schema(`AgentConfig.json`)로 IDE 자동완성 및 정적 검증 지원.

```yaml
# yaml-language-server: $schema=https://raw.githubusercontent.com/google/adk-python/refs/heads/main/src/google/adk/agents/config_schemas/AgentConfig.json
name: workspace_lead
model: gemini-3.8-flash
description: 볼트 문서 편집 및 리서치 오케스트레이터
instruction: |
  첨부된 앵커와 스킬을 기반으로 작업을 수행한다.
tools:
  - name: mcp_vibefs
sub_agents:
  - config_path: agents/research/sub_agent.yaml
  - config_path: agents/reference/sub_agent.yaml
```

### ⑤ Agent Skills (`SKILL.md` + `SkillToolset` — 점진적 로딩)
* 오픈 표준(`agentskills.io`) 기반의 모듈형 절차/규칙 문서 팩.
```text
skills/
└── outline-authoring/
    ├── SKILL.md        # 필수: YAML frontmatter(name · description) + 핵심 절차
    ├── references/     # 선택: 상세 규칙 문서 (필요 시에만 온디맨드 로드)
    ├── scripts/        # 선택: 실행 스크립트
    └── assets/         # 선택: 템플릿 · 스키마
```
* **3단계 점진적 로딩 (Progressive Disclosure)**:
  * **L1 (Discovery)**: 첫 턴엔 `name` + `description` 목차만 주입 (~100토큰 — 기존 33KB 통주입 문제 해소)
  * **L2 (Activation)**: 작업이 매칭될 때만 `load_skill`로 `SKILL.md` 본문 로딩
  * **L3 (Execution)**: 필요할 때만 `references/` · `assets/` 파일 동적 열독

### ⑥ Sessions, State & Memory (상태 영속화)
* **`SessionService`**: 대화 이력 및 구조화 상태(`session.state`) 관리 — `InMemorySessionService` · `DatabaseSessionService`(SQLite/Postgres) 등 교체 가능.
* **`MemoryService`**: 세션을 넘어 축적되는 장기 기억 검색 인터페이스.

### ⑦ Artifacts (대용량 자산 분리)
* **`ArtifactService`**: PDF · 이미지 · 대형 문서 · 생성 결과물을 LLM 대화 컨텍스트 밖에 버전 관리해 저장 (로컬 FS · S3/GCS 백엔드 교체).

### ⑧ Callbacks (라이프사이클 훅)
* 6개 지점에 결정적 훅을 꽂아 보안 · 마운트 가드 · 캐시 · 자동 검증 · 관측을 강제:
  * `before_agent_callback` / `after_agent_callback`
  * `before_model_callback` / `after_model_callback`
  * `before_tool_callback` / `after_tool_callback`

### ⑨ A2A (Agent-to-Agent 프로토콜) & Models (HAL)
* **A2A 네이티브**:
  * **`agent-card.json`** (`/.well-known/agent-card.json`): 원격 에이전트 등록 명함
  * **`to_a2a(agent)`**: 로컬 에이전트 1줄로 독립 A2A 서버(분산 워커) 노출
  * **`RemoteA2aAgent`**: 원격 A2A 에이전트를 로컬 `sub_agents`와 동일한 방식으로 호출 (이종 프레임워크 호환)
* **Models (HAL)**:
  * Gemini/Gemma 네이티브 + **`LiteLlm`** (`anthropic/...`, `openai/...`, `ollama/...`)으로 멀티 모델 통합
  * **`BaseLlm`** 상속으로 사내 프록시·커스텀 엔드포인트·CLI 어댑터 연결

---

## 4. 우리 프로젝트(`Agent Kernel`) 적용 시 역할 분담

### ADK가 대신해 주는 영역 (약 80%)
* 에이전트 루프 · 상태/세션 영속화 (`Runner` · `SessionService`)
* 선언형 에이전트/스킬 문서 팩 및 온디맨드 로딩 (`root_agent.yaml` · `SkillToolset`)
* 멀티 모델 추상화 (`LiteLlm` · `BaseLlm`)
* 계층형/병렬 Subagent 오케스트레이션 (`ParallelAgent` · `AgentTool`) 및 분산 확장 (`to_a2a` · `RemoteA2aAgent`)
* 도구 전후 훅 (`before_tool_callback` · `after_tool_callback`) 및 승인 관문 (`Tool Confirmation`)
* 표준 MCP 연결 (`MCPToolset`) 및 무료 OpenTelemetry 관측

### 우리가 직접 쥐어야 하는 고유 영역 (약 20%)
1. **볼트 포맷 드라이버**: `.outline`(`baseHash` 트리 패치 · 컴파일 검증) · `.md` · `.ref`(PDF 좌표/블록 IR) · `.base`
2. **동시성 파일 락 & Undo 저널**: 병렬 Subagent의 동일 파일 충돌을 막는 `Lock Core` + `FsJournal`(1클릭 롤백)
3. **표준 Presentation 계약**: `KernelEffect` 5종(`artifact.mutated` · `proposal.staged` · `entity.focus` · `validation.report` · `run.progress`) 브로커
4. **엔진별 동시 슬롯 제한 & 0분기 도구 원칙**:
   * 공급자 빌트인 도구(`google_search` 등) 대신 **우리 MCP 도구 1벌로 통일**하여 멀티 모델 분기 제거
   * 구독형 CLI 어댑터(`agy acp` 등) 병렬 구동 시 엔진별 `Semaphore` 슬롯 상한 적용
