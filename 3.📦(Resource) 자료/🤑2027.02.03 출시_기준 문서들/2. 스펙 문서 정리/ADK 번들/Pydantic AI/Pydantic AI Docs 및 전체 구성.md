---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Pydantic AI
  - Agent Runtime
상태: 정리 완료
요약: "Pydantic AI 공식 Docs 주소와 아키텍처 전체 구성(Agent DI · Capabilities · Toolsets/MCP · AgentSpec YAML · DeferredToolRequests 승인 · pydantic-graph · Durable Execution · A2A · OTel) 및 Google ADK 대비 우리 커널 매핑 정리"
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[Google ADK Docs 및 전체 구성]]"
담당:
작성자:
---

# Pydantic AI — Docs 및 전체 구성

> [!NOTE]
> **선정 맥락**: FastAPI 생태계(Pydantic 팀)가 만든 **MIT 완전 무료 · 초경량 · 100% 타입 안전 Python 에이전트 런타임**. 프레임워크 마법을 최소화하면서도 **`Capabilities` · `Toolsets` · `AgentSpec(YAML)` · `DeferredToolRequests`(승인 관문) · `pydantic-graph` · Durable Execution(Temporal/DBOS)**까지 프로덕션 커널 부품을 정교하게 제공.

---

## 1. 공식 Docs · GitHub · 생태계 링크

| 구분 | 주소 | 비고 |
| --- | --- | --- |
| **공식 문서 사이트** | https://ai.pydantic.dev/ | AI 코딩 에이전트 참조용 `llms.txt` · `llms-full.txt` 공식 제공 |
| **공식 GitHub 저장소** | https://github.com/pydantic/pydantic-ai | MIT 오픈소스 (`pip install pydantic-ai` / `pydantic-ai-slim`) |
| **그래프 상태 머신 (`pydantic-graph`)** | https://ai.pydantic.dev/graph/ | 비동기 타입 안전 상태 머신 + 자동 Mermaid 다이어그램 |
| **A2A 지원 (`FastA2A`)** | https://ai.pydantic.dev/a2a/ | Pydantic AI 에이전트를 A2A 서버/클라이언트로 연결 |
| **관측 플랫폼 (`Logfire`)** | https://pydantic.dev/logfire | OpenTelemetry 기반 (선택 사항 — 타 OTLP 백엔드 자유 교체) |

---

## 2. 핵심 철학 & 비용 · 라이선스

* **라이선스**: **MIT** (상용 서비스 · 자체 FastAPI 서버 호스팅 · 트래픽 무제한 **0원**)
* **FastAPI 철학 계승**: `Agent[DepsT, OutputT]` 제네릭으로 **의존성 주입(DI)**과 **입출력 스키마 검증·자동 재시도**를 Python 타입 힌트 수준에서 강제
* **경량 · 저오버헤드**: 불필요한 추상화 계층 없이 멀티 모델(Gemini · Claude · GPT · Bedrock · Vertex · Ollama)을 문자열 1줄로 교체 가능
* **관측(Telemetry)**: 표준 **OpenTelemetry(OTLP)** 네이티브.
  * Pydantic Logfire 사용 시 개인 무료 플랜(월 1,000만 스팬 · 초과 시 자동 일시정지로 과금 폭탄 방지, 팀 플랜 월 49달러)
  * **Logfire 미사용 시에도 100% 동작** — 표준 OTLP로 **Langfuse(MIT 셀프호스팅)** 또는 자체 `agent-telemetry`에 비용 0원으로 직결 가능

---

## 3. Pydantic AI 전체 아키텍처 구성 (9대 핵심 블록)

```mermaid
flowchart TD
    U["Client / FastAPI Backend"] --> A["Agent[Deps, Output] + RunContext (DI · 구조화 검증)"]
    A --> SP["AgentSpec (YAML/JSON 선언형 팩)"]
    A --> CAP["Capabilities (도구 · 지침 · 설정 · 훅 재사용 번들)"]
    A --> TS["Toolsets (Function · MCPToolset · Filtered/Prefixed)"]
    A --> HITL["DeferredToolRequests (승인 일시정지 · 외부 비동기 도구)"]
    A --> GR["Multi-Agent & pydantic-graph (위임 · 상태 머신 · 병렬)"]
    GR --> DE["Durable Execution (Temporal · DBOS · Prefect)"]
    A --> PROTO["Protocol (FastA2A · AG-UI 스트리밍)"]
    A --> M["Models HAL (Gemini · Anthropic · OpenAI · Ollama · Custom Model)"]
    A --> OBS["OpenTelemetry (Logfire · Langfuse · 자체 RunTrace)"]
```

### ① `Agent[DepsT, OutputT]` & `RunContext` (타입 안전 코어 + DI)
* **`Agent[Deps, Output]`**: 에이전트에 주입할 런타임 의존성(`Deps` — 볼트 저장소, 락 매니저, 세션 정책 등)과 최종 반환 스키마(`Output` — Pydantic 모델)를 정적 타입으로 고정.
* **`RunContext[Deps]`**: 모든 도구와 동적 시스템 프롬프트 함수에 자동 주입되어, 전역 변수 없이 요청별 컨텍스트·권한·사용량(`ctx.usage`)에 안전하게 접근.
* **구조화 출력 자동 검증**: 모델 출력이 Pydantic 스키마나 커스텀 `output_validator`를 위반하면 자동으로 오류 피드백을 돌려 재시도.

### ② `Capabilities` (플러그앤플레이 행동 번들)
* **도구 + 지침(Instruction) + 모델 설정 + 라이프사이클 훅**을 하나의 재사용 가능한 조립 단위로 패키징.
* 여러 에이전트에 웹 검색 · MCP 서버 · 가드레일 같은 기능을 중복 배선 없이 꽂았다 뺐다 할 수 있음.

### ③ `Toolsets` & `MCP` (동적 도구 마운트 · 필터링)
* **`Toolset` 추상화**: 도구들을 묶음 단위로 등록하고, 실행 시점에 **`FilteredToolset`**(권한·첨부 객체 기반 동적 필터링) · **`PrefixedToolset`**(이름 충돌 방지)으로 조합 가능 — 우리 커널의 **PnP Manager(1기능=1정본 도구 동적 마운트)**와 정확히 일치.
* **MCP 네이티브 (`MCPToolset`)**: stdio · HTTP · SSE · 인프로세스 FastMCP 서버를 도구셋 하나로 직접 연결.

### ④ `AgentSpec` (선언형 YAML/JSON 에이전트 팩)
* 모델 · 지침 · Capabilities · 도구 구성을 선언형 YAML/JSON 파일로 분리해 1줄로 로드.

```python
from pydantic_ai.agent import AgentSpec

# YAML 선언 파일로부터 에이전트 스펙 직접 로드
spec = AgentSpec.from_yaml(yaml_text)
```

* *(※ 참고: Google ADK의 `SkillToolset`처럼 런타임에 L1/L2/L3로 `SKILL.md`를 자동 점진 로딩하는 기능은 코어 기본 내장은 아니므로, `Capabilities` + `Toolset`으로 경량 `load_skill` 도구를 얹거나 외부 하네스와 조합해 구현)*

### ⑤ `DeferredToolRequests` (Human-in-the-Loop 승인 관문)
* 즉시 실행할 수 없는 도구(고위험 파일 쓰기 · 유저 승인 필요 · 외부 장기 작업)를 **`DeferredToolRequests`**로 반환하며 실행을 깔끔하게 일시 정지.
* 검증된 인자(`validated_args`)를 클라이언트에 전달해 사용자 승인/거절을 받은 뒤, 결과를 넣어 정확히 멈춘 지점부터 재개 (중첩 서브에이전트 승인 전파 지원).

### ⑥ Multi-Agent & `pydantic-graph` (위임 · 병렬 · 상태 머신)
* **Agent Delegation**: 부모 에이전트의 도구 안에서 서브에이전트를 비동기 호출(`asyncio.gather`로 병렬 Fan-out/Fan-in 가능, `usage` 자동 합산).
* **`pydantic-graph`**: 복잡한 조건 분기 · 순환 루프 · 체크포인트가 필요한 워크플로우를 타입 안전 비동기 그래프로 작성 (Mermaid 다이어그램 자동 생성).

### ⑦ Durable Execution (장기 실행 분산 워커 직결)
* **Temporal · DBOS · Prefect** 같은 프로덕션 내구 실행 엔진과 공식 통합 (`in_durable_execution(ctx)`).
* 수 분짜리 `Research` · 대규모 웹 크롤링 작업이 서버 재시작이나 네트워크 오류로 끊겨도 체크포인트에서 안전하게 복구·재개.

### ⑧ 프로토콜 연동 (`FastA2A` · `AG-UI`)
* **`FastA2A`**: 에이전트를 A2A 프로토콜 서버/클라이언트로 노출·호출.
* **스트리밍 이벤트**: `run_stream()` / `iter()`로 텍스트 델타 · 사고(Thinking) · 도구 호출 · 구조화 부분 출력(Partial Structured Output)을 실시간 스트리밍.

### ⑨ Models (HAL) & Observability
* **20+ 공급자 네이티브 지원**: `google-gla:gemini-3.8-flash` · `anthropic:claude-...` · `openai:gpt-...` · `ollama:...` 문자열 교체만으로 HAL 추상화.
* **커스텀 `Model` 서브클래싱**: 기존 `agy acp` 같은 CLI 프로세스 어댑터를 `Model` 인터페이스로 감싸 편입 가능.
* **OpenTelemetry 기반 관측**: `Agent.instrument_all()` 1줄로 모든 모델·도구 호출을 표준 OTel 스팬으로 송출.

---

## 4. 우리 프로젝트(`Agent Kernel`) 적용 시 역할 분담 & Google ADK 대비 비교

### Pydantic AI가 대신해 주는 영역 (약 75%)
* 타입 안전 에이전트 루프 · 의존성 주입(`RunContext`) · 구조화 출력 자동 검증
* 멀티 모델 HAL (20+ 공급자 네이티브) 및 동적 도구 마운트(`Capabilities` · `FilteredToolset` · `MCPToolset`)
* 승인 일시정지 관문(`DeferredToolRequests`) 및 상태 머신(`pydantic-graph`)
* 장기 분산 실행 어댑터(`Temporal` · `DBOS`) 및 `FastA2A` · 표준 OTel 관측

### 우리가 직접 쥐어야 하는 고유 영역 (약 25%)
1. **볼트 포맷 드라이버**: `.outline`(`baseHash` 트리 패치 · 컴파일 검증) · `.md` · `.ref`(PDF 좌표/블록 IR) · `.base`
2. **동시성 파일 락 & Undo 저널**: `Lock Core` + `FsJournal`(1클릭 롤백) — `RunContext`의 `Deps`로 깔끔하게 주입
3. **점진적 스킬 로더 (`SKILL.md` L1/L2/L3)**: Google ADK `SkillToolset`과 달리 경량 `SkillCapability`로 직접 1회 작성 필요
4. **표준 Presentation 계약**: `KernelEffect` 5종 브로커 + CLI 어댑터 동시 슬롯 제한(`Semaphore`)

### 한눈에 비교: Google ADK vs Pydantic AI

| 비교 항목 | Google ADK | Pydantic AI |
| --- | --- | --- |
| **문서 팩 표준 (가점 1순위)** | **★ 최상**: `root_agent.yaml` + **`SkillToolset`(`SKILL.md` L1/L2/L3 공식 내장)** | **상**: `AgentSpec(YAML)` + `Capabilities` *(단, `SKILL.md` 3단계 로더는 직접 추가)* |
| **FastAPI · Python 타입 궁합** | 상 (클래스 기반 계층 구조) | **★ 최상** (`Agent[Deps, Output]` · Pydantic 네이티브 DI) |
| **동적 도구 필터링 (PnP)** | `Toolset` · Callback 기반 | **★ 최상** (`FilteredToolset` · `Capabilities` 조합이 매우 직관적) |
| **승인 관문 (HITL)** | `Tool Confirmation` | **★ 최상** (`DeferredToolRequests`로 비동기 일시정지/재개 깔끔) |
| **멀티 에이전트 · A2A** | **★ 최상** (`ParallelAgent` · `to_a2a()` · `RemoteA2aAgent` 원스톱) | 상 (`asyncio.gather` 위임 · `pydantic-graph` · `FastA2A`) |
| **분산 장기 실행 (크롤링 등)** | Cloud Run / Vertex / A2A 서버 분리 | **★ 최상** (Temporal · DBOS · Prefect 공식 내구 실행 통합) |
| **커널 통제력 (프레임워크 무게)** | 중간 (프레임워크 규격에 맞추는 편) | **★ 최상** (얇고 투명해 Windows NT 커널 설계를 직접 쥐기 유리) |
