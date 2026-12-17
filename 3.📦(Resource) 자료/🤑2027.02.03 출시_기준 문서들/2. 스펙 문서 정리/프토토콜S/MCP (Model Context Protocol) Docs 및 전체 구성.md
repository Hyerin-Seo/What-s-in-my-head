---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - MCP
  - Model Context Protocol
  - Tooling
  - Agent Protocol
상태: 정리 완료
요약: "MCP (Model Context Protocol) 2026-07-28 최신 정본 Docs 주소와 아키텍처 전체 구성(Host-Client-Server · Stateless 코어 & server/discover · stdio/Streamable HTTP · Tools/Resources/Prompts/Elicitation · OAuth 2.1 인가 · 6대 공식 확장) 및 우리 커널(vibefs 단일 도구셋) 매핑 정리"
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[ACP (Agent Client Protocol) Docs 및 전체 구성]]"
  - "[[A2UI (Agent-to-User Interface) Docs 및 전체 구성]]"
  - "[[A2A (Agent2Agent Protocol) Docs 및 전체 구성]]"
  - "[[Google ADK Docs 및 전체 구성]]"
  - "[[Pydantic AI Docs 및 전체 구성]]"
담당:
작성자:
---

# MCP (Model Context Protocol) — Docs 및 전체 구성

> [!NOTE]
> **한 줄 정의**: LLM 애플리케이션(**Host/Client**)과 외부 데이터 소스·도구·워크플로우 템플릿(**Server**) 사이의 컨텍스트 교환과 실행을 표준화하는 **JSON-RPC 2.0 기반 오픈 프로토콜** (MIT 라이선스, TypeScript `schema.ts` 정본).
> **2026-07-28 최신 스펙 핵심 진화**: 기존 연결 상태 기반 `initialize` 핸드셰이크를 넘어 **무상태(Stateless) 요청 + `server/discover` + Opt-in `subscriptions/listen` + 모듈형 Extensions(`ext-*`) + OAuth 2.1 인가** 체제로 정립.

---

## 1. 공식 Docs · 스펙 · SDK · 도구 링크

| 구분 | 주소 | 비고 |
| --- | --- | --- |
| **공식 문서 사이트** | https://modelcontextprotocol.io/ | 아키텍처 · 튜토리얼 · 확장 가이드 |
| **최신 정본 스펙 (`2026-07-28`)** | https://modelcontextprotocol.io/specification/2026-07-28 | TypeScript `schema.ts` · JSON Schema 정본 |
| **아키텍처 개요** | https://modelcontextprotocol.io/docs/learn/architecture | Host-Client-Server · 2계층 · Stateless 모델 |
| **전송 계층 (Transports)** | https://modelcontextprotocol.io/specification/2026-07-28/basic/transports | `stdio` · `Streamable HTTP` · Custom Transports |
| **인가 스펙 (Authorization)** | https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization | OAuth 2.1 + PKCE · Protected Resource Metadata |
| **공식 확장 개요 (Extensions)** | https://modelcontextprotocol.io/extensions/overview | `ext-apps` · `ext-tasks` · `ext-skills` 등 6대 확장 |
| **공식 스펙 GitHub 저장소** | https://github.com/modelcontextprotocol/modelcontextprotocol | MIT 라이선스 · `schema/2026-07-28/schema.ts` |
| **Python 공식 SDK (v2)** | https://github.com/modelcontextprotocol/python-sdk | `uv add "mcp[cli]"` · Docs: `py.sdk.modelcontextprotocol.io` |
| **디버깅 도구 (MCP Inspector)** | https://github.com/modelcontextprotocol/inspector | `uv run mcp dev server.py` 인터랙티브 테스트 |
| **레퍼런스 서버 모음** | https://github.com/modelcontextprotocol/servers | 파일시스템 등 공식 레퍼런스 구현체 |

---

## 2. 왜 MCP인가 (핵심 철학 & 타 프로토콜과의 경계)

### 해결하려는 문제 (`AI 앱 × 외부 컨텍스트/도구 N×M 해소`)
LSP가 에디터와 프로그래밍 언어 생태계의 N×M 통합 문제를 풀었듯, MCP는 **AI 앱(Host)과 외부 데이터·도구(Server) 사이의 N×M 연동 문제**를 표준 프로토콜 하나로 통합합니다.
* **컨텍스트 공유 표준화**: 파일·DB·API 등 외부 자원을 모델이 일관된 방식으로 조회(`Resources`) 및 실행(`Tools`)
* **보안·동의 3대 원칙**: ① **User Consent & Control**(모든 데이터 접근·도구 실행에 명시적 사용자 동의) ② **Data Privacy**(동의 없는 리소스 외부 전송 금지) ③ **Tool Safety**(도구 설명·어노테이션도 신뢰 서버가 아니면 비신뢰 취급)

### 타 프로토콜 대비 MCP의 정확한 경계
| 프로토콜 | 통신 구간 (Who ↔ Who) | MCP와의 관계 | 핵심 포인트 |
| --- | --- | --- | --- |
| **MCP (Model Context Protocol)** | AI Host/Client ↔ Tool · Data Server | **기준축** | 에이전트/LLM이 외부 도구·리소스·프롬프트에 접근하는 수직 연결 표준 |
| **ACP (Agent Client Protocol)** | Client(IDE/앱) ↔ 코딩/작업 에이전트 | **상호 보완** | 대부분의 ACP 에이전트가 MCP Client로 동작 (`session/new`로 MCP 서버 목록 전달) |
| **A2A (Agent2Agent)** | Client Agent ↔ Remote Agent | **수직/수평 분업** | 에이전트 **내부 도구 연결(MCP)** vs **독립 에이전트 간 협업(A2A)** |
| **A2UI (Agent-to-User Interface)** | Agent ↔ Host UI Renderer | **상호 임베딩** | MCP 도구 결과에 `application/a2ui+json` 반환(`@a2ui/catalog-mcp`), 또는 **MCP Apps** `ui://` iframe 안에 A2UI 렌더러 내장 |

---

## 3. Host-Client-Server 구조 & 2계층 설계 (`2026-07-28`)

### 참여자(Participants) & 2계층(Data / Transport)
* **MCP Host**: 전체 AI 애플리케이션(IDE · 데스크톱 앱 · 에이전트 커널). 연결할 서버마다 1:1 전담 **MCP Client**를 생성·조율.
* **MCP Client**: 개별 MCP Server와 연결을 유지하며 컨텍스트·도구 호출을 중계.
* **MCP Server**: 로컬(`stdio`, 보통 1:1) 또는 원격(`Streamable HTTP`, 다대일)에서 `Tools` · `Resources` · `Prompts`를 노출하는 경량 프로그램.

```mermaid
flowchart TD
    subgraph Host["MCP Host (AI 앱 / Agent Kernel)"]
        LLM["LLM / Agent Runtime"]
        C1["MCP Client 1"]
        C2["MCP Client 2"]
        LLM --> C1
        LLM --> C2
    end
    C1 <-->|"stdio (로컬 서브프로세스 · \n 구분 JSON-RPC)"| S1["로컬 MCP Server (예: vibefs · 파일시스템)"]
    C2 <-->|"Streamable HTTP (POST + 선택 SSE · OAuth 2.1)"| S2["원격 MCP Server (예: Sentry · 사내 API)"]
```

### `2026-07-28` 무상태(Stateless) 코어 & 전송 계층 규율
* **무상태 요청 & `_meta` 자기완결성**: 연결 단위 `initialize` 세션 의존을 제거하고, **매 요청의 `_meta`**에 아래 3가지를 실어 서버가 독립 처리:
  * `io.modelcontextprotocol/protocolVersion` (요청 프로토콜 버전)
  * `io.modelcontextprotocol/clientCapabilities` (클라이언트 지원 기능 및 확장)
  * `io.modelcontextprotocol/clientInfo` (클라이언트 식별자)
* **탐색 (`server/discover`)**: 모든 서버가 필수 구현. 지원 버전(`supportedVersions`), 서버 기능(`capabilities`), 서버 정보(`serverInfo`)를 단일 요청으로 조회하며 응답은 캐시 가능.
* **메시지 방향 단순화**: Client → Server(`Request` · `Notification`), Server → Client(`Response` · `Notification`)만 존재(서버가 JSON-RPC 요청을 직접 개시하지 않음).
* **전송 바인딩 2종**:
  * **`stdio`**: 로컬 서브프로세스의 `stdin`/`stdout` UTF-8 개행(`\n`) 구분 JSON-RPC. 취소는 `notifications/cancelled`.
  * **`Streamable HTTP`**: 단일 MCP 엔드포인트로 HTTP `POST`, 응답은 단일 JSON 또는 요청 범위 SSE 스트림. 취소는 응답 스트림 종료. (구버전 HTTP+SSE 대체)

### 전체 상호작용 시퀀스 (`2026-07-28` 기준)
```mermaid
sequenceDiagram
    participant C as "MCP Client (Host 내장)"
    participant S as "MCP Server"

    Note over C,S: "1. Discovery (선택·캐시 가능)"
    C->>S: "server/discover (_meta: protocolVersion · clientCapabilities)"
    S-->>C: "supportedVersions · capabilities · extensions · serverInfo"

    Note over C,S: "2. Primitives 탐색 & 실행"
    C->>S: "tools/list (cursor 페이지네이션 · ttlMs 캐시 힌트)"
    S-->>C: "tools[] (name · title · description · inputSchema)"
    C->>S: "tools/call (name · arguments · _meta)"
    opt 추가 사용자 입력 필요 시 (MRTR 패턴)
        S-->>C: "elicitation/create (Multi Round-Trip Request)"
        C->>S: "사용자 입력 회신 → 작업 이어서 완료"
    end
    S-->>C: "content[] (text/image/audio/resource) + structuredContent"

    Note over C,S: "3. Opt-in 실시간 알림 구독"
    C->>S: "subscriptions/listen (notifications: { toolsListChanged: true })"
    S--)C: "notifications/subscriptions/acknowledged"
    S--)C: "notifications/tools/list_changed (_meta.subscriptionId)"
```

---

## 4. 핵심 프리미티브 · 유틸리티 · Deprecated 변경점

### 서버 & 클라이언트 프리미티브
| 구분 | 프리미티브 | 핵심 메서드 | 설명 및 반환 구조 |
| --- | --- | --- | --- |
| **Server** | **Tools** | `tools/list`, `tools/call` | 모델이 실행하는 함수(`inputSchema` 검증). 결과는 `content[]`(`text`·`image`·`audio`·`resource_link`·`resource`) + 선택적 **`structuredContent`**(구조화 JSON) |
| **Server** | **Resources** | `resources/list`, `resources/read` | 모델/사용자에게 제공하는 읽기 컨텍스트(파일 · DB 레코드 · 스키마 · URI 템플릿) |
| **Server** | **Prompts** | `prompts/list`, `prompts/get` | 워크플로우·시스템 지침·Few-shot 예시용 재사용 템플릿 |
| **Client** | **Elicitation** | `elicitation/create` | 서버가 실행 중 추가 정보나 확인을 사용자에게 요청 (**Multi Round-Trip Requests** 패턴) |

* **공통 유틸리티 7종**: Progress tracking · Cancellation · Subscriptions(`subscriptions/listen`) · Completion · Pagination(`cursor`) · **Caching**(`ttlMs` · `cacheScope`) · Error reporting.

### `2026-07-28` 공식 Deprecated 3종 & 대체 권고
| Deprecated 기능 | 분류 | 공식 권장 대체 수단 (`2026-07-28`) |
| --- | --- | --- |
| **`Roots`** | Client 기능 | 디렉토리/파일 경로를 도구 파라미터, 리소스 URI, 또는 서버 설정으로 직접 전달 |
| **`Sampling`** | Client 기능 | 클라이언트를 경유한 완성 요청 대신 LLM 공급자 API에 직접 통합 |
| **`Logging`** | Server 기능 | `stdio` 서버는 **`stderr`**로 출력, 원격/프로덕션 환경은 **OpenTelemetry(OTel)** 사용 |

---

## 5. 모듈형 확장 생태계 (`Extensions`) & OAuth 2.1 인가

### 공식 확장(Extensions) 프레임워크 (`ext-*`)
모든 확장은 `{vendor-prefix}/{extension-name}`(공식 `io.modelcontextprotocol/...`) 식별자를 가지며, `Experimental → Beta → Stable`(또는 Core 승격) 3단계 라이프사이클을 따릅니다. 모든 확장은 기본 비활성(Opt-in)이며 클라이언트 `_meta`와 서버 `server/discover`로 협상합니다.

| 공식 확장 저장소 | 식별 영역 | 핵심 기능 |
| --- | --- | --- |
| **`modelcontextprotocol/ext-apps`** | **MCP Apps** | `ui://` HTML 리소스(`text/html;profile=mcp-app`)로 대화 내 인라인 인터랙티브 UI 렌더링 (더블 iframe 샌드박스 · `_meta.ui.visibility`로 `model`/`app` 도구 분리 · A2UI 임베딩 지원) |
| **`modelcontextprotocol/ext-tasks`** | **MCP Tasks** | 장기 비동기 작업용 내구 핸들 발급, 폴링 및 중간 입력 지원 |
| **`modelcontextprotocol/ext-skills`** | **Skills over MCP** | MCP 서버를 통해 Agent Skills(`SKILL.md` 등 구조화 지침) 탐색·열독 |
| **`modelcontextprotocol/ext-auth`** | **Authorization Extensions** | 코어 OAuth 2.1 외 보조 인가 메커니즘 확장 |
| **`modelcontextprotocol/ext-server-card`** | **MCP Server Cards** | HTTP 기반 MCP 서버 메타데이터 사전 탐색 |
| **`modelcontextprotocol/ext-events`** | **MCP Events** | 업스트림 시스템 이벤트 구독 |

### 전송 계층 인가 (`Authorization` — HTTP 전용, `stdio`는 환경변수 사용)
* **OAuth 2.1 + PKCE** 필수(Confidential/Public 클라이언트 모두 지원), MCP Server는 OAuth 2.1 Resource Server 역할.
* **탐색 규격**: 서버는 **Protected Resource Metadata(RFC 9728)** 구현 필수, 인가 서버는 **RFC 8414** 또는 **OIDC Discovery 1.0** 제공 필수.
* **클라이언트 등록**: **OAuth Client ID Metadata Documents** 권장(기존 RFC 7591 Dynamic Client Registration은 deprecated).
* **토큰·권한 보호**: Resource Indicators(**RFC 8707**)로 대상 서버 바인딩, `iss` 검증(**RFC 9207**), 401 `WWW-Authenticate`의 `scope` 기반 **최소 권한 Step-Up Authorization** 흐름 지원.

---

## 6. 공식 SDK & 개발 워크플로우

* **공식 SDK 계층**: 언어별 공식 SDK(`modelcontextprotocol.io/docs/2026-07-28/sdk`)는 기능 완성도·유지보수 기준에 따라 Tier로 분류되며, 모두 서버/클라이언트 양측과 `stdio`·`Streamable HTTP`를 타입 안전하게 지원.
* **Python SDK v2 (`mcp`, Python 3.11+, MIT)**:
  * 설치: `uv add "mcp[cli]"` (`mcp dev`, `mcp run`, `mcp install` CLI 포함)
  * 데코레이터 기반 초간결 서버(`MCPServer`, `@mcp.tool()`, `@mcp.resource("uri://{param}")` — 타입 힌트와 docstring으로 JSON Schema 자동 생성) 및 `Client("http://localhost:8000/mcp")` + `result.structured_content` 지원.
  * `uv run mcp dev server.py`로 **MCP Inspector**에서 즉시 인터랙티브 테스트 가능.

---

## 7. 우리 프로젝트(`Agent Kernel`) 적용 관점

우리 프로젝트의 핵심 설계 원칙인 **“0분기 단일 도구셋 (Zero-Branch Unified Toolset)”**의 물리적 뼈대가 바로 MCP입니다.

### ① 현재(`vibefs`)와 향후 커널에서의 역할
* **단일 도구 정본 (`vibefs` MCP Server)**: 볼트 탐색(`ws_*`) · 파일 운영(`vf_*`) · 아웃라인(`ol_*`) · 레퍼런스(`rf_*`) · 리서치(`rs_*`)를 모두 MCP 1벌로 통일해, **Google ADK(`MCPToolset`) · Pydantic AI(`MCPToolset` + `FilteredToolset`) · 외부 ACP 에이전트(`session/new` 주입)** 어디서 호출하든 모델별·엔진별 분기 없이 동일한 도구 계약으로 동작합니다.
* **`2026-07-28` 스펙에서 즉시 채택할 설계 포인트**:
  | MCP `2026-07-28` 기능 | 우리 `Agent Kernel` 적용 포인트 |
  | --- | --- |
  | **Stateless + `server/discover` + `ttlMs` 캐싱** | 다중 병렬 Subagent가 동일 `vibefs` 서버에 붙을 때 세션 상태 오염 방지 및 도구 목록 캐싱 최적화 |
  | **`structuredContent`** | 도구 결과를 평문 텍스트 파싱 대신 타입 안전 JSON 구조체로 반환해 커널 효과(`KernelEffect`)·UI 바인딩 정확도 향상 |
  | **`Deprecated` 정리 반영 (`stderr` / OTel)** | 구식 `Roots`/`Sampling`/`Logging`에 의존하지 않고, 경로는 명시적 파라미터/볼트 컨텍스트로, 관측은 표준 **OpenTelemetry**로 일원화 |
  | **`ext-tasks` & `ext-skills`** | 장기 리서치/PDF 파싱 도구에는 **MCP Tasks** 패턴을, 점진적 스킬 로딩(`SKILL.md`)에는 **Skills over MCP** 패턴을 참조 |
  | **`ext-apps` + A2UI (`@a2ui/catalog-mcp`)** | 향후 외부 MCP 호스트에 우리 문서 도구·리서치 패널을 임베딩할 때 `ui://` MCP App + A2UI Surface로 무수정 배포 가능 |
  | **`Streamable HTTP` + OAuth 2.1** | 로컬 데스크톱(`stdio`)에서 클라우드/팀 협업 원격 볼트 서버로 확장 시 동일 프로토콜로 무중단 전환 |

---

## 참고 원천 (수집된 공식 Docs)

* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Specification.vclip | Model Context Protocol (MCP) is an open protocol that enables seamless integration between LLM applications and external data sources and tools ... based on the TypeScript schema in schema.ts (2026-07-28).>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Architecture overview.vclip | Every request carries the protocol version and the client capabilities relevant to that request in its _meta field ... Servers advertise their supported versions and capabilities through the mandatory server/discover request>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Architecture overview.vclip | Roots and sampling, which are client features, and protocol logging, which is a server feature, are deprecated as of protocol version 2026-07-28.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Overview (2).vclip | The binding pages specify the standard transports: 1. stdio ... 2. Streamable HTTP: each message is an HTTP POST to a single MCP endpoint; replies arrive as a JSON object or a request-scoped SSE stream.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Authorization.vclip | Authorization servers MUST implement OAuth 2.1 ... MCP servers MUST implement OAuth 2.0 Protected Resource Metadata (RFC9728) ... Authorization servers and MCP clients SHOULD support OAuth Client ID Metadata Documents.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Extensions Overview.vclip | Official extensions live inside the Model Context Protocol GitHub organization in repositories with the ext- prefix ... ext-auth, ext-apps, ext-tasks, ext-skills, ext-server-card, ext-events>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/GitHub - modelcontextprotocol python-sdk The official Python SDK for Mod.vclip | Build MCP servers that expose tools, resources, and prompts to any MCP host ... Speak every standard transport: stdio, Streamable HTTP, and SSE ... uv add "mcp[cli]">>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/GitHub - modelcontextprotocol modelcontextprotocol Specification and doc.vclip | The schema is defined in TypeScript first, but made available as JSON Schema as well ... MIT License.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/SDKs (2).vclip | Build MCP servers and clients using our official SDKs. SDKs are classified into tiers based on feature completeness, protocol support, and maintenance commitment.>>
