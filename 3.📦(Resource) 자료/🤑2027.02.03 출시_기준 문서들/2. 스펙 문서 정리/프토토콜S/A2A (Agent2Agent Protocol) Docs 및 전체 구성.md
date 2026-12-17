---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - A2A
  - Agent2Agent
  - Multi-Agent
  - Agent Protocol
상태: 정리 완료
요약: "A2A (Agent2Agent Protocol) v1.0 공식 Docs 주소와 아키텍처 전체 구성(3계층 구조 · Protobuf 정본 · AgentCard 탐색 · Task 상태 머신 · 11대 추상 연산 및 JSON-RPC/gRPC/REST 바인딩 · SSE/Push 비동기 · 공식 SDK) 및 우리 커널 매핑 정리"
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[ACP (Agent Client Protocol) Docs 및 전체 구성]]"
  - "[[A2UI (Agent-to-User Interface) Docs 및 전체 구성]]"
  - "[[MCP (Model Context Protocol) Docs 및 전체 구성]]"
  - "[[Google ADK Docs 및 전체 구성]]"
  - "[[Pydantic AI Docs 및 전체 구성]]"
담당:
작성자:
---

# A2A (Agent2Agent Protocol) — Docs 및 전체 구성

> [!NOTE]
> **한 줄 정의**: 서로 다른 프레임워크·언어·조직·서버에서 동작하는 **독립적이고 불투명(Opaque)한 AI 에이전트들이 서로 탐색하고, 장기 비동기 작업(Task)을 위임·협업**할 수 있도록 표준화한 Linux Foundation 산하 오픈 프로토콜 (Apache 2.0, Google 기증).
> **설계 5원칙**: **Simple**(HTTP · JSON-RPC · SSE 등 검증된 표준 재사용) · **Enterprise Ready**(OAuth/OIDC/mTLS · 감사/관측) · **Async First**(장기 실행 및 HITL 중단/재개 기본 내장) · **Modality Agnostic**(텍스트·파일·구조화 데이터·임베디드 UI) · **Opaque Execution**(내부 메모리·도구·로직 비공개 협업).

---

## 1. 공식 Docs · 스펙 · SDK 링크

| 구분 | 주소 | 비고 |
| --- | --- | --- |
| **공식 문서 사이트** | https://a2a-protocol.org/ | 튜토리얼 · Key Concepts · Enterprise 가이드 |
| **프로토콜 최신 스펙 (v1.0)** | https://a2a-protocol.org/latest/specification/ | 3계층 규격 · 11대 연산 · 바인딩 · 에러 매핑 정본 |
| **핵심 개념 가이드** | https://a2a-protocol.org/latest/topics/key-concepts/ | Actors · AgentCard · Task · Message · Part · Artifact |
| **공식 GitHub 저장소** | https://github.com/a2aproject/A2A | Apache 2.0 (Linux Foundation) · `spec/a2a.proto` 정본 |
| **공식 샘플 저장소** | https://github.com/a2aproject/a2a-samples | 프레임워크별(ADK · LangGraph · BeeAI 등) 실전 예제 |
| **Python SDK** | https://github.com/a2aproject/a2a-python | `pip install a2a-sdk` |
| **JS / TypeScript SDK** | https://github.com/a2aproject/a2a-js | `npm install @a2a-js/sdk` |
| **Go SDK** | https://github.com/a2aproject/a2a-go | `go get github.com/a2aproject/a2a-go` |
| **Rust / Java / .NET SDK** | https://github.com/a2aproject/a2a-rs | `cargo add a2a-lf` · Maven(`a2a-java`) · NuGet(`dotnet add package A2A`) |

---

## 2. 왜 A2A인가 (핵심 철학 & 타 프로토콜과의 경계)

### 해결하려는 문제 (`Opaque Agent Interoperability`)
에이전트 시스템이 커지면 단일 런타임이나 단일 프레임워크 안에 모든 기능을 몰아넣기 어렵고, 서로 다른 팀·프레임워크(Google ADK, Pydantic AI, LangGraph 등)·서버에 분산된 전문 에이전트가 협업해야 합니다.
* **사일로 해소**: 프레임워크·벤더가 달라도 공통 언어로 원격 에이전트를 탐색·호출
* **불투명 실행(Opaque Execution)**: 상대 에이전트의 내부 메모리·추론 과정·독점 로직·도구 구현을 노출하지 않고도 **선언된 능력(`AgentCard`)과 산출물(`Artifact`)만으로 안전하게 협업**
* **비동기 장기 작업 기본 지원**: 수 초~수 시간 걸리는 작업과 중간 사용자 입력(`INPUT_REQUIRED`)·인증 요청(`AUTH_REQUIRED`)을 1급 상태 머신으로 관리

### 타 프로토콜 대비 A2A의 정확한 경계
| 프로토콜 | 통신 구간 (Who ↔ Who) | A2A와의 관계 | 핵심 포인트 |
| --- | --- | --- | --- |
| **A2A (Agent2Agent)** | Client Agent ↔ Remote Agent (A2A Server) | **기준축** | 서로 독립·불투명한 에이전트 간 탐색(`AgentCard`) 및 비동기 Task 위임·산출물 교환 |
| **MCP (Model Context Protocol)** | Agent ↔ 도구 · 리소스 · 프롬프트 | **수직 보완** | 에이전트 **내부에서 도구/데이터를 붙이는 표준(MCP)** vs **에이전트끼리 협업하는 표준(A2A)** |
| **ACP (Agent Client Protocol)** | Client(IDE/앱) ↔ 코딩/작업 에이전트 | **역할 분담** | ACP는 클라이언트가 파일·터미널·권한 승인에 매 턴 개입하는 로컬/대화형 제어, A2A는 자율 원격 에이전트에 Task 위임 |
| **A2UI (Agent-to-User Interface)** | Agent ↔ Host UI Renderer | **확장 페이로드 결합** | 원격 A2A 에이전트가 작업 결과나 중간 입력 요청에 A2UI JSON을 실어 최종 사용자 화면에 네이티브 UI 렌더링 (`a2ui-a2a`) |
| **IBM Agent Communication Protocol** | 에이전트·앱 메시징 | **A2A로 통합 완료** | 과거 IBM BeeAI의 동명 `ACP` 프로젝트는 2025년 8월 아카이브 후 Linux Foundation A2A로 합류 |

---

## 3. 3계층 아키텍처 & 규범적 정본 (`spec/a2a.proto`)

A2A v1.0은 전송 방식에 종속되지 않도록 **3계층 구조**로 설계되었으며, 모든 데이터 객체와 요청/응답의 **단일 규범적 정본(Single Source of Truth)은 Protocol Buffers 파일(`spec/a2a.proto`)**입니다. 모든 SDK·JSON 스키마는 `.proto`에서 자동 생성됩니다.

```mermaid
flowchart TD
    subgraph L1["Layer 1: Canonical Data Model (spec/a2a.proto 정본)"]
        D1["AgentCard · AgentSkill · AgentInterface"]
        D2["Task · TaskStatus · Message · Part · Artifact · Extension"]
    end
    subgraph L2["Layer 2: Abstract Operations (전송 독립 11대 연산)"]
        O1["메시지/실행: SendMessage · SendStreamingMessage"]
        O2["Task 관리: GetTask · ListTasks · CancelTask · SubscribeToTask"]
        O3["Push 설정/탐색: Create/Get/List/DeletePushConfig · GetExtendedAgentCard"]
    end
    subgraph L3["Layer 3: Protocol Bindings (기능 동등성 보장)"]
        B1["JSON-RPC 2.0 (HTTP/SSE)"]
        B2["gRPC"]
        B3["HTTP+JSON / REST (Content-Type: application/a2a+json)"]
    end
    L1 --> L2 --> L3
```

### 공통 직렬화 & 버전 규약
* **ProtoJSON 규칙 (ADR-001)**: JSON 직렬화 시 필드명은 **`camelCase`**(예: `contextId`, `protocolVersion`), Enum 값은 Proto 정의 그대로 **`SCREAMING_SNAKE_CASE`**(예: `"TASK_STATE_INPUT_REQUIRED"`, `"ROLE_USER"`), 타임스탬프는 **UTC ISO 8601 (`Z`)** 고정.
* **버전 협상 (`A2A-Version`)**: `Major.Minor` 형식(예: `1.0`)으로 HTTP 헤더 또는 요청 파라미터로 전달(미지정 시 `0.3` 가정, 미지원 시 `VersionNotSupportedError`).
* **서비스 파라미터 (`a2a-*`)**: `A2A-Version`, `A2A-Extensions`(쉼표 구분 확장 URI 목록)로 횡단 컨텍스트 전달.

---

## 4. 핵심 데이터 모델 & Task 라이프사이클

### 5대 기본 통신 객체 + Context
| 객체 | 역할 | 주요 필드 / 구조 |
| --- | --- | --- |
| **`AgentCard`** | 에이전트 탐색용 디지털 명함 (`/.well-known/agent-card.json`) | `name`, `description`, `version`, `supportedInterfaces`(`url`·`protocolBinding`·`tenant`·`protocolVersion`), `capabilities`(`streaming`·`pushNotifications`·`extensions`·`extendedAgentCard`), `securitySchemes`(OpenAPI 3.2 기반 5종), `skills`, `signatures`(RFC 7515 JWS) |
| **`Task`** | A2A의 핵심 작업 단위 (상태 머신 + 산출물 보유) | `id`, `contextId`, `status`(`TaskStatus`), `artifacts`, `history`, `metadata` |
| **`Message`** | 단일 턴의 대화·지시·질의 메시지 (`ROLE_USER` / `ROLE_AGENT`) | `messageId`, `contextId`, `taskId`, `role`, `parts`, `extensions`, `referenceTaskIds` *(결과 산출물은 Message가 아닌 Artifact로 전달 권장)* |
| **`Part`** | Message와 Artifact 내부의 최소 콘텐츠 컨테이너 (`oneof`) | `text` / `raw`(base64 bytes) / `url`(외부 파일 URI) / `data`(임의 JSON) 중 정확히 1개 + `mediaType` · `filename` · `metadata` |
| **`Artifact`** | 에이전트가 Task 수행 결과로 생성한 구체적 산출물 | `artifactId`, `name`, `description`, `parts`, `metadata`, `extensions` *(스트리밍 시 `append` · `lastChunk`로 증분 전송)* |
| **`contextId`** | 여러 Task와 Message를 하나의 세션/작업 맥락으로 묶는 ID | 서버 생성 UUID, `ListTasks` 필터링 및 멀티턴 연속성 유지 |

### Task 상태 머신 (`TaskState` 9종) & 3가지 상호작용 패턴
* **실행 모드 (`SendMessageConfiguration.returnImmediately`)**:
  * **Blocking (기본값 `false`)**: Task가 **종료(Terminal)** 또는 **중단(Interrupted)** 상태에 도달할 때까지 대기 후 응답
  * **Non-Blocking (`true`)**: Task 생성 직후 즉시 반환 → 이후 `GetTask`(폴링), `SubscribeToTask`(SSE 스트림), 또는 **Push Notification(Webhook HTTP POST)**으로 추적
* **다중 스트림 지원**: 동일 Task에 여러 클라이언트가 동시에 `SubscribeToTask` 연결 가능(모든 스트림에 동일 순서 브로드캐스트, 연결 종료 시에도 Task 생명주기 독립 유지).

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: "SendMessage / SendStreamingMessage"
    SUBMITTED --> WORKING: "에이전트 처리 시작"
    WORKING --> INPUT_REQUIRED: "추가 입력 필요 (Interrupted)"
    WORKING --> AUTH_REQUIRED: "인증 필요 (Interrupted)"
    INPUT_REQUIRED --> WORKING: "후속 Message 전달"
    AUTH_REQUIRED --> WORKING: "인증 완료"
    WORKING --> COMPLETED: "Artifact 생성 완료 (Terminal)"
    WORKING --> FAILED: "오류 종료 (Terminal)"
    WORKING --> CANCELED: "CancelTask (Terminal)"
    SUBMITTED --> REJECTED: "수행 거부 (Terminal)"
    WORKING --> REJECTED: "수행 거부 (Terminal)"
```

---

## 5. 11대 추상 연산 & 프로토콜 바인딩 매핑 (v1.0)

| 추상 연산 | JSON-RPC / gRPC 메서드 | REST 엔드포인트 (`HTTP+JSON`) | 핵심 역할 |
| --- | --- | --- | --- |
| **Send message** | `SendMessage` | `POST /message:send` | 작업 시작 또는 추가 입력 전달 (`Task` 또는 즉답 `Message` 반환) |
| **Send streaming message** | `SendStreamingMessage` | `POST /message:stream` | 실시간 SSE 스트림(`Task`/`Message` → `statusUpdate` · `artifactUpdate`) |
| **Get task** | `GetTask` | `GET /tasks/{id}` | 현재 Task 상태·산출물·히스토리(`historyLength`) 조회 |
| **List tasks** | `ListTasks` | `GET /tasks` | `contextId`·`status` 필터 및 커서 페이지네이션(`pageToken`, 최신순) |
| **Cancel task** | `CancelTask` | `POST /tasks/{id}:cancel` | 진행 중인 Task 취소 요청 (멱등) |
| **Subscribe to task** | `SubscribeToTask` | `POST /tasks/{id}:subscribe` | 기존 활성 Task에 실시간 스트림 재연결(첫 이벤트로 현재 `Task` 스냅샷 반환) |
| **Create push config** | `CreateTaskPushNotificationConfig` | `POST /tasks/{id}/pushNotificationConfigs` | 장기 Task용 비동기 Webhook URL · 인증(`Bearer`/`Basic` 등) 등록 |
| **Get push config** | `GetTaskPushNotificationConfig` | `GET /tasks/{id}/pushNotificationConfigs/{configId}` | 등록된 Webhook 설정 단건 조회 |
| **List push configs** | `ListTaskPushNotificationConfigs` | `GET /tasks/{id}/pushNotificationConfigs` | Task의 활성 Webhook 설정 목록 조회 |
| **Delete push config** | `DeleteTaskPushNotificationConfig` | `DELETE /tasks/{id}/pushNotificationConfigs/{configId}` | Webhook 설정 삭제 (멱등) |
| **Get extended card** | `GetExtendedAgentCard` | `GET /extendedAgentCard` | 인증된 클라이언트 전용 확장 `AgentCard` 조회 (`capabilities.extendedAgentCard`) |

### 표준 A2A 에러 코드 매핑
* `-32001` `TaskNotFoundError` (`404` / `NOT_FOUND`) · `-32002` `TaskNotCancelableError` (`400`) · `-32003` `PushNotificationNotSupportedError` (`400`) · `-32004` `UnsupportedOperationError` (`400`) · `-32005` `ContentTypeNotSupportedError` (`400`) · `-32006` `InvalidAgentResponseError` (`500`) · `-32007` `ExtendedAgentCardNotConfiguredError` (`400`) · `-32008` `ExtensionSupportRequiredError` (`400`) · `-32009` `VersionNotSupportedError` (`400`).

---

## 6. 보안 · 확장성 · 공식 SDK 생태계

### 엔터프라이즈 보안 모델
* **OpenAPI 3.2 기반 `SecurityScheme` 5종**: `apiKeySecurityScheme`, `httpAuthSecurityScheme`(Bearer/JWT), `oauth2SecurityScheme`, `openIdConnectSecurityScheme`, `mtlsSecurityScheme` — 스킬(`AgentSkill`) 단위 세분화 가능.
* **AgentCard 무결성**: RFC 7515 JWS(`AgentCardSignature`)로 명함 위변조 검증, 인증 후 `GetExtendedAgentCard`로 내부/권한별 스킬만 선택 공개.
* **멀티테넌트 라우팅**: `AgentInterface.tenant`로 단일 엔드포인트 뒤의 다중 에이전트/테넌트 라우팅 지원.

### 프로토콜 확장 (`Extensions`)
* `AgentCapabilities.extensions`에 확장 URI · `required` 여부 · `params`를 선언하고, 요청 시 `A2A-Extensions` 헤더로 활성화(예: A2UI 확장, 지오로케이션, 인용 확장). `required: true` 확장을 클라이언트가 미지원 시 `ExtensionSupportRequiredError`로 안전 차단.

### 공식 SDK & 프레임워크 통합
* **공식 6개 언어 SDK**: Python(`a2a-sdk`), JS/TS(`@a2a-js/sdk`), Go(`a2a-go`), Rust(`a2a-lf`), Java(`a2a-java`), .NET(`A2A`) — 모두 `spec/a2a.proto` 기반.
* **주요 에이전트 프레임워크 네이티브 지원**: **Google ADK**(`to_a2a()`, `RemoteA2aAgent`), **Pydantic AI**(`FastA2A`), LangGraph, BeeAI, **A2UI**(`a2ui-a2a`), ACP 브리지(`a2acode`).

---

## 7. 우리 프로젝트(`Agent Kernel`) 적용 관점

기존 [[Google ADK Docs 및 전체 구성]] 및 [[Pydantic AI Docs 및 전체 구성]]에서 검토한 분산 멀티 에이전트 아키텍처의 표준 연결선으로 A2A를 활용할 수 있습니다.

### ① 로컬 Subagent vs 원격 A2A 워커 경계
* **같은 프로세스 내 고속 협업**: ADK `ParallelAgent` / Pydantic AI `asyncio.gather` 위임(저지연, 볼트 `Lock Core` 직접 공유).
* **독립 프로세스 · 장기 실행 · 외부 전문 워커 분리**: 대규모 웹 크롤링·딥 리서치·문서 변환처럼 오래 걸리거나 별도 서버/컨테이너로 격리해야 하는 워커를 **A2A Server**로 노출(`to_a2a()` / `FastA2A`)하고, 리드 커널이 **A2A Client**(`RemoteA2aAgent`)로 위임.

### ② 우리 `Agent Kernel` 개념과의 1:1 매핑
| A2A v1.0 요소 | 우리 `Agent Kernel` 대응 | 설계 시사점 |
| --- | --- | --- |
| `AgentCard` (`/.well-known/agent-card.json`) | 에이전트 드라이버 매니페스트 ("자기소개서") | 워커 스킬·입출력 모드·인증 요구사항을 선언형으로 자동 탐색 |
| `Task` + `TaskState` (`WORKING` · `INPUT_REQUIRED` · `COMPLETED`) | 장기 비동기 `Task` 라이프사이클 & Durable Execution | 중단(`INPUT_REQUIRED`) 후 사용자 답변을 받아 정확히 재개 |
| `Artifact` (`TaskArtifactUpdateEvent`) | 산출물 버퍼 / Staged 후보 아티팩트 | 단순 채팅 로그(`Message`)와 실제 결과물(`Artifact`)을 스펙 레벨에서 명확히 분리 |
| `SubscribeToTask` / Push Notification | 진행률 스트리밍(`run.progress`) & 백그라운드 완료 알림 | 클라이언트 재접속이나 장기 백그라운드 작업에서도 상태 유실 방지 |
| `A2A-Extensions` (`a2ui-a2a`) | 원격 워커의 리서치/검토 UI 결과 전달 | 원격 A2A 리서치 워커가 결과 산출물과 함께 A2UI 검토 카드를 직접 반환 가능 |

---

## 참고 원천 (수집된 공식 Docs)

* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/GitHub - a2aproject A2A Agent2Agent (A2A) is an open protocol enabling c.vclip | The Agent2Agent (A2A) protocol addresses a critical challenge in the AI landscape: enabling gen AI agents, built on diverse frameworks by different companies running on separate servers, to communicate and collaborate effectively - as agents, not just as tools.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Core Concepts and Components in A2A¶.vclip | A2A uses a set of core concepts that define how agents interact ... Agent Card, Task, Message, Part, Artifact>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Agent2Agent (A2A) Protocol Specification¶.vclip | This specification is organized into three distinct layers ... Layer 1: Canonical Data Model (spec/a2a.proto) ... Layer 2: Abstract Operations ... Layer 3: Protocol Bindings (JSON-RPC, gRPC, HTTP/REST)>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Agent2Agent (A2A) Protocol Specification¶.vclip | Messages SHOULD NOT be used to deliver task outputs. Results SHOULD BE returned using Artifacts associated with a Task.>>
