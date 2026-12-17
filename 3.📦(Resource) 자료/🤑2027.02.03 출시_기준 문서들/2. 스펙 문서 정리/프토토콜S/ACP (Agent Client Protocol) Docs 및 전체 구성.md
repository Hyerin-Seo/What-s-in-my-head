---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - ACP
  - Agent Client Protocol
  - Agent Protocol
상태: 정리 완료
요약: "ACP (Agent Client Protocol) v1 공식 Docs 주소와 아키텍처 전체 구성(통신 모델 · stdio/원격 전송 · Agent/Client 메서드 분류 · 6대 기능 영역 · 공식 SDK/TCK · 타 프로토콜 경계) 및 우리 커널 매핑 정리"
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[SCHEMA.outline]]"
  - "[[Google ADK Docs 및 전체 구성]]"
  - "[[Pydantic AI Docs 및 전체 구성]]"
담당:
작성자:
---

# ACP (Agent Client Protocol) — Docs 및 전체 구성

> [!NOTE]
> **한 줄 정의**: 코드 에디터/IDE·워크스페이스(**Client**)와 AI 코딩·작업 에이전트(**Agent**) 사이의 통신을 표준화하는 **JSON-RPC 2.0 기반 양방향 프로토콜**.
> **설계 3원칙**: **MCP-friendly**(MCP 타입 재사용) · **UX-first**(Diff·Plan·권한 승인 등 에이전트 UX 표현력 우선) · **Trusted**(사용자가 신뢰하는 로컬/원격 에이전트에 제어 가능한 권한 위임).

---

## 1. 공식 Docs · 스펙 · SDK 링크

| 구분 | 주소 | 비고 |
| --- | --- | --- |
| **공식 문서 사이트** | https://agentclientprotocol.com/ | AI 에이전트 색인용 `/llms.txt` 제공 |
| **프로토콜 v1 Overview** | https://agentclientprotocol.com/protocol/v1/overview | 통신 모델 · Agent/Client 메서드 · 규약 · 확장성 |
| **전송 계층 (Transports)** | https://agentclientprotocol.com/protocol/v1/transports | `stdio` 표준 및 원격(Streamable HTTP/WS) RFD |
| **전체 스키마 (Schema)** | https://agentclientprotocol.com/protocol/v1/schema | v1 전체 JSON-RPC 메서드·타입 정본 |
| **공식 GitHub 저장소** | https://github.com/agentclientprotocol/agent-client-protocol | 스펙 문서 · 디렉토리 · RFD 관리 |
| **ACP Registry** | https://agentclientprotocol.com/get-started/registry | 클라이언트에서 원클릭 설치 가능한 에이전트 카탈로그 |
| **TypeScript SDK** | https://www.npmjs.com/package/@agentclientprotocol/sdk | `agent()` · `client()` 핸들러 (Gemini CLI 사용) |
| **Python SDK** | https://github.com/agentclientprotocol/python-sdk | `uv add agent-client-protocol` (Pydantic 모델 + async) |
| **Rust SDK** | https://crates.io/crates/agent-client-protocol | Tokio 비동기 기반 `Agent.v1()` / `Client.v1()` (Zed 사용) |
| **적합성 테스트 킷 (TCK)** | https://github.com/agentclientprotocol/acp-tck | `stdio` 서브프로세스 자동 검증 도구 |

---

## 2. 왜 ACP인가 (핵심 철학 & 프로토콜 경계)

### 해결하려는 문제 (`Why ACP?`)
기존에는 에디터마다 에이전트별 커스텀 연동을 따로 개발해야 했고, 에이전트도 에디터별 전용 API를 각각 구현해야 하는 **N × M 결합 문제**가 있었습니다.
* **통합 오버헤드**: 새 에디터-에이전트 조합마다 반복적인 커스텀 연동 필요
* **제한된 호환성**: 특정 에이전트가 일부 에디터에서만 동작
* **개발자 종속(Lock-in)**: 원하는 에이전트를 쓰기 위해 강제로 특정 UI/에디터를 선택해야 함

ACP는 **LSP(Language Server Protocol)**가 에디터와 언어 서버를 분리했던 구조를 에이전트 영역에 그대로 적용해, **ACP를 구현한 모든 에이전트가 모든 ACP 클라이언트에서 동작**하도록 양측을 디커플링합니다.

### 설계 3원칙 (`Architecture`)
1. **MCP-friendly**: JSON-RPC 기반 위에서 콘텐츠 블록 등 MCP의 JSON 표현을 최대한 재사용해 중복 구현을 방지합니다.
2. **UX-first**: 에이전트의 의도(계획, 코드 Diff, 도구 호출 위치, 권한 승인 등)를 클라이언트가 명확하게 렌더링할 수 있는 실용적 추상화를 제공합니다.
3. **Trusted**: 사용자가 신뢰하는 에이전트와 협업하는 환경을 전제로, 클라이언트가 로컬 파일·터미널·MCP 서버 접근 권한과 도구 실행 승인을 통제합니다.

### 타 프로토콜 대비 ACP의 정확한 경계
| 프로토콜 | 통신 구간 (Who ↔ Who) | ACP와의 관계 | 핵심 포인트 |
| --- | --- | --- | --- |
| **ACP (Agent Client Protocol)** | Client(에디터/UI/상위 에이전트) ↔ Agent | **기준축** | 세션 단위의 양방향·인터랙티브 프롬프트 턴 제어 |
| **MCP (Model Context Protocol)** | Agent ↔ 도구 · 리소스 · 프롬프트 | **상호 보완** | 선택이 아닌 병행 관계. `session/new`로 클라이언트의 MCP 서버 목록을 에이전트에 전달(향후 `MCP-over-ACP` RFD로 단일 연결 통합 추진) |
| **A2A (Agent2Agent)** | Agent ↔ 독립된 원격 Agent | **역할 분담** | A2A는 `Agent Card` 기반 자율 작업 위임, ACP는 클라이언트가 매 턴 스트리밍·승인·파일/터미널에 능동 개입 |
| **Agent Communication Protocol** | 에이전트·앱·사람 간 메시징 | **동명 별개** | IBM BeeAI 프로젝트에서 쓰던 다른 약어(`ACP`). 2025년 8월 아카이브 후 Linux Foundation A2A로 통합됨 — **혼동 주의** |
| **LSP (Language Server Protocol)** | Editor ↔ Language Server | **설계 원형** | JSON-RPC 2.0 + `stdio` 서브프로세스 + 초기화 기능 협상 구조를 계승하되, 문서 질의 대신 프롬프트 턴·스트리밍·권한 승인에 특화 |

---

## 3. 통신 모델 & 전송 계층 (`Overview` · `Transports`)

### JSON-RPC 2.0 양방향 통신 & 공통 규약
* **메시지 유형**:
  * **Methods**: `result` 또는 `error`(`code`, `message`) 응답을 기대하는 요청-응답 쌍
  * **Notifications**: 응답을 기대하지 않는 단방향 이벤트 알림
* **필수 규약**:
  * 프로토콜 내 모든 파일 경로는 **절대 경로(`MUST`)**, 줄 번호는 **1-based**
  * JSON 객체 프로퍼티 키는 **`camelCase`**, 판별자(discriminator) 문자열 값은 **`snake_case`**
  * 규범 키워드(`MUST`, `SHOULD`, `MAY` 등)는 RFC 2119 / RFC 8174 준수

### 전송 계층 (`Transports`)
* **로컬 표준 — `stdio` (권장 기본값)**:
  * 클라이언트가 에이전트를 서브프로세스로 실행하고 `stdin` / `stdout`으로 UTF-8 JSON-RPC 메시지 교환
  * 메시지 구분자는 개행(`\n`)이며, 메시지 본문 내부에 임베디드 개행 금지
  * `stdout` / `stdin`에는 유효한 ACP 메시지만 기록(`MUST NOT` 오염)하며, 디버그 로그는 `stderr`로만 출력
* **원격 및 커스텀 전송**:
  * 클라우드/별도 호스트 원격 에이전트를 위한 **Streamable HTTP / WebSocket Transport RFD** 지정 진행 중
  * 양방향 메시지 교환이 가능한 임의의 채널로 `Custom transports` 구현 가능(단, ACP JSON-RPC 포맷 및 라이프사이클 유지 필수)

### 전체 메시지 흐름 (3단계 라이프사이클)

```mermaid
sequenceDiagram
    participant C as "Client (IDE / App)"
    participant A as "Agent (Subprocess / Remote)"

    Note over C,A: "1. Initialization Phase"
    C->>A: "initialize (버전 · Client Capabilities)"
    A-->>C: "result (Agent Capabilities · 인증 방식)"
    opt 인증 필요 시
        C->>A: "authenticate / auth/login (또는 터미널 로그인)"
        A-->>C: "인증 완료 (필요 시 auth/status_update)"
    end

    Note over C,A: "2. Session Setup"
    C->>A: "session/new (cwd · MCP 서버 등) 또는 session/load"
    A-->>C: "result (sessionId · 초기 옵션)"

    Note over C,A: "3. Prompt Turn"
    C->>A: "session/prompt (사용자 메시지 · 컨텍스트)"
    A--)C: "session/update (메시지 · 사고 · 계획 · 상태 스트리밍)"
    opt 파일/터미널/사용자 개입 필요 시
        A->>C: "fs/* · terminal/* · session/request_permission · elicitation/create"
        C-->>A: "실행 결과 / 승인 결정 / 사용자 입력"
    end
    opt 사용자 중단 시
        C--)A: "session/cancel (Notification)"
    end
    A-->>C: "session/prompt 응답 (stopReason)"
```

---

## 4. Agent vs Client 책임 & 메서드 분류 (v1 Overview)

ACP는 `initialize` 단계의 **기능 협상(Capability Negotiation)**을 통해 필수 기본 기능(**Baseline**) 위에 선택 기능(**Optional**)을 안전하게 켜고 끄는 구조입니다.

### Agent 노출 인터페이스 (Client → Agent 호출)
| 구분 | 주요 메서드 / 알림 | 요구 Capability / 역할 |
| --- | --- | --- |
| **Baseline Methods** | `initialize`, `authenticate`, `session/new`, `session/prompt` | 모든 ACP 에이전트의 기본 연결·세션 생성·프롬프트 실행 |
| **Optional Methods (세션)** | `session/load`, `session/list`, `session/resume`, `session/close`, `session/delete` | `loadSession`, `agentCapabilities.sessionCapabilities.{list, resume, close, delete}` *(참고: `resume`은 히스토리 리플레이 없이 즉시 재개)* |
| **Optional Methods (인증·설정)** | `logout`, `auth/status`, `session/options`, `session/set_title` | `agentCapabilities.auth.{logout, status}`, `agentCapabilities.sessionCapabilities.{options, title}` |
| **Notifications** | `session/cancel` | 진행 중인 프롬프트 턴 즉시 취소 (응답 없음) |

### Client 노출 인터페이스 (Agent → Client 호출)
| 구분 | 주요 메서드 / 알림 | 요구 Capability / 역할 |
| --- | --- | --- |
| **Baseline Methods** | `session/request_permission` | 도구 실행 전 사용자 권한 승인 요청 |
| **Optional Methods** | `fs/read_text_file`, `fs/write_text_file`, `terminal/*`, `elicitation/create` | `fs.readTextFile`, `fs.writeTextFile`, `terminal`, `elicitation` 모드 Capability |
| **Notifications (Agent → Client)** | `session/update`, `auth/status_update`, `elicitation/complete` | 실시간 스트리밍·상태 업데이트, 인증 상태 변경, 외부 URL 입력 완료 알림 |

---

## 5. ACP 핵심 기능 6대 영역 (`SCHEMA.outline` 1:1 매핑)

> [!TIP]
> 각 영역의 전체 메서드·파라미터·상태값 계층 트리는 짝꿍 아웃라인 **[[SCHEMA.outline]]**에 압축 정리되어 있습니다. 아래는 각 영역의 설계 의도와 핵심 동작 요약입니다.

### ① 연결 초기화 및 인증
* **`initialize`**: 프로토콜 버전 협상 및 Client/Agent 간 지원 기능(`capabilities`) 교환.
* **인증 흐름 (`authenticate` · `auth/login` · `auth/logout` · `auth/status` · `auth/status_update`)**: 에이전트 자체 로그인 또는 터미널(TUI) 기반 인증 후 재연결을 지원하며, 인증 상태 변경을 클라이언트에 실시간 동기화.

### ② 세션 관리 및 작업 환경
* **라이프사이클**: 세션 생성(`session/new`), 목록(`session/list`), 불러오기/재개(`session/load`, `session/resume`), 닫기(`session/close`), 삭제(`session/delete`).
* **작업 환경 주입**: 클라이언트가 `cwd`, `additionalDirectories`, `systemPrompt`, 그리고 사용자가 설정한 **MCP 서버(`stdio`, `http`)** 목록을 세션 생성 시 에이전트에 전달.
* **동적 옵션 & 제목**: 세션 시작 전 가용 옵션 조회(`session/options`), 실행 중 모델·모드·`thought_level`·속도 전환(`session/set_config_option`), 세션 제목 갱신(`session/set_title`).

### ③ 프롬프트 실행 및 실시간 스트리밍
* **프롬프트 턴**: `session/prompt`(Markdown · 이미지 · 오디오 · MCP 리소스 · `idempotencyKey` 지원)로 턴을 시작하고, 중단 필요 시 `session/cancel` 알림 전송.
* **실시간 업데이트 (`session/update`)**:
  * **메시지**: 사용자/에이전트 메시지 청크, 내부 사고 스트림(`agent_thought`)
  * **세션 상태 (`state_update`)**: `running` · `idle`(`stopReason` 동반) · `requires_action` · `background`
  * **부가 정보**: 실행 계획(`plan_update`), 슬래시 명령어 목록(`available_commands_update`), 토큰/비용 사용량(`usage_update`), 컨텍스트 압축(`compaction_update`), 사용자 안내(`notice`)

### ④ 도구 호출 · 터미널 · 서브에이전트
* **도구 호출**: `tool_call_update`로 변경 Diff, `git_patch`, 편집 위치(`locations`)를 UI 친화적으로 스트리밍하고 `tool_call/cancel`로 개별 취소.
* **터미널**: 클라이언트가 호스팅하는 터미널 세션을 통해 `terminal_update`(`cols`/`rows`, `exitStatus`), `terminal_output_chunk`, `terminal/cancel`을 주고받음.
* **서브에이전트**: 다중 에이전트 실행 진행 상황(`subagent_update`)과 세션 간 메시지(`session_message`)를 구조화해 상위 클라이언트에 보고.

### ⑤ 사용자 개입 요청 / HITL (Agent → Client)
* **권한 승인 (`session/request_permission`)**: 파일 쓰기·명령 실행 등 민감 작업 전 클라이언트 UI에 승인을 요청하고 `allow_once` · `allow_always` · `reject_once` · `reject_always` 중 하나를 회신받음.
* **구조화 입력 요청 (`elicitation/create` · `elicitation/complete`)**: 실행 중 추가 정보가 필요할 때 JSON Schema 기반 동적 폼 또는 외부 URL 인증/입력 흐름을 클라이언트에 위임.

### ⑥ 프로토콜 제어 및 확장 메커니즘
* **요청 취소**: JSON-RPC 레벨의 일반 요청 취소(`$/cancel_request`).
* **비파괴 확장성 (`Extensibility`)**: 프로토콜 호환성을 깨지 않고 커스텀 기능을 얹기 위한 3가지 공식 수단 제공
  1. 임의 객체에 사용자 정의 데이터를 담는 **`_meta` 필드**
  2. 언더스코어(`_`) 접두사를 붙인 **커스텀 메서드/타입**
  3. `initialize` 단계의 **커스텀 Capability 광고**

---

## 6. 공식 라이브러리(SDK) · 테스트(TCK) · 생태계

### 공식 SDK & 적합성 검증 킷
| 언어 / 도구 | 패키지 / 저장소 | 주요 특징 및 대표 사례 |
| --- | --- | --- |
| **TypeScript** | `@agentclientprotocol/sdk` | `agent()` / `client()` 타입 안전 핸들러 · **Gemini CLI** 프로덕션 적용 |
| **Python** | `agent-client-protocol` (`uv add`) | **Pydantic 모델** + async 베이스 클래스 + JSON-RPC 배관 내장 · Gemini CLI 브리지 예제 포함 |
| **Rust** | `agent-client-protocol` crate | Tokio 비동기 런타임 · `Agent.v1()` / `Client.v1()` 빌더 · **Zed** 에디터 외부 에이전트 엔진 |
| **TCK (테스트 킷)** | `agentclientprotocol/acp-tck` | `stdio` 서브프로세스로 에이전트를 구동해 초기화·세션·턴·취소·에러·전송 위생을 스펙 인용과 함께 자동 채점 |

### 주요 지원 생태계 (`Clients` · `Agents` · `Integrations`)
* **에디터 / IDE**: Zed, JetBrains IDEs(AI Assistant), VS Code(확장 다수), Neovim(`avante.nvim` · `CodeCompanion` 등), Emacs(`agent-shell.el`), **Obsidian**(`Agent Client` · `Agent Console` · `Copilot for Obsidian` · `Obsidian Harness`)
* **프레임워크 어댑터**: **ACP Kit**(`pydantic-acp` · `langchain-acp`), LangChain/LangGraph(Deep Agent), LlamaIndex(`workflows-acp`), Mastra(`@mastra/acp`), JetBrains Koog
* **게이트웨이 · 브리지 · 디버깅**:
  * **프로토콜 변환**: `ACP to AG-UI`(웹 프론트엔드 스트리밍), `a2acode`(ACP 에이전트를 A2A로 노출)
  * **전송 변환**: `ACP Remote`(WebSocket), `acp_rpc_bridge`(stdio → HTTP), `stdio Bus`(ACP/MCP 라우팅)
  * **개발 도구**: `ACP Inspector`(트래픽 검사기), `ACP Components`(UI 컴포넌트)

---

## 7. 우리 프로젝트(`Agent Kernel`) 적용 관점

기존 [[Google ADK Docs 및 전체 구성]] 및 [[Pydantic AI Docs 및 전체 구성]] 설계와 맞물려 ACP를 두 가지 축으로 활용할 수 있습니다.

### ① Client 입장에서 외부 CLI 에이전트 통합 (`agy acp` · Gemini CLI 등)
* 공식 **Python SDK (`agent-client-protocol`)**가 Pydantic 모델과 async JSON-RPC 배관을 직접 제공하므로, 우리 FastAPI / Pydantic AI 기반 커널에 이질감 없이 **ACP Client 어댑터**를 얹을 수 있습니다.
* 로컬 `stdio` 서브프로세스로 외부 코딩 에이전트를 구동하되, `session/new` 호출 시 우리 볼트 MCP 서버(`vibefs`)를 그대로 주입해 **0분기 단일 도구셋 원칙**을 유지합니다.
* 다중/병렬 실행 시 구독형 CLI 어댑터는 커널 레벨의 엔진별 `Semaphore` 슬롯 상한으로 보호합니다.

### ② 자체 커널 이벤트 · 승인 규격과의 정합성 매핑
| ACP v1 개념 | 우리 `Agent Kernel` 대응 요소 | 활용 포인트 |
| --- | --- | --- |
| `session/update` (`tool_call_update` · `plan_update` · `state_update` · `usage_update`) | `KernelEffect` 5종 (`proposal.staged` · `run.progress` 등) | 외부 ACP 에이전트 이벤트를 UI 프레젠테이션 이벤트로 1:1 정규화 |
| `session/request_permission` | `Tool Confirmation` (ADK) / `DeferredToolRequests` (Pydantic AI) | 고위험 파일 쓰기·터미널 실행을 Staged 승인 관문으로 일원화 |
| `elicitation/create` | 사용자 추가 확인 폼 / 동적 입력 UI | 모호한 요구나 외부 인증을 중단 없이 구조화 입력으로 수집 |
| `acp-tck` | 자체 ACP 어댑터 CI 회귀 테스트 | 향후 우리 커널을 ACP Agent로 외부 IDE(Zed/VS Code 등)에 노출할 때 표준 준수 자동 검증 |

---

## 참고 원천 (수집된 공식 Docs)

* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Introduction.vclip | The Agent Client Protocol (ACP) standardizes communication between code editors/IDEs and coding agents and is suitable for both local and remote scenarios.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Architecture.vclip | The protocol architecture follows several key principles: 1. MCP-friendly ... 2. UX-first ... 3. Trusted>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/ACP and other protocols.vclip | The Model Context Protocol (MCP) connects an Agent to tools, resources, and prompts. ACP connects a Client to that Agent. You don’t choose between them.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Overview.vclip | The protocol follows the JSON-RPC 2.0 specification with two types of messages: Methods are request-response pairs that expect a result or error. Notifications are one-way messages that don’t expect a response.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Transports.vclip | The protocol currently defines one transport mechanism for agent-client communication: stdio, communication over standard in and standard out. A remote transport based on Streamable HTTP is being specified in the transport RFD.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Python.vclip | The agentclientprotocol/python-sdk repository packages Pydantic models, async base classes, and JSON-RPC plumbing so you can build ACP-compatible agents and clients in Python.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/TypeScript.vclip | The @agentclientprotocol/sdk npm package provides implementations of both sides of the Agent Client Protocol ... check out Gemini CLI.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Rust.vclip | The agent-client-protocol Rust crate provides implementations of both sides ... powers the integration with external agents in the Zed editor.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Testing.vclip | The agentclientprotocol/acp-tck repository provides a Test Compatibility Kit (TCK) for ACP agents.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Clients.vclip | Frameworks and connectors let you embed an Agent in your own app or connect it to another protocol.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Agents.vclip | Choose an Agent from the catalog in a Client that supports the ACP Registry.>>
