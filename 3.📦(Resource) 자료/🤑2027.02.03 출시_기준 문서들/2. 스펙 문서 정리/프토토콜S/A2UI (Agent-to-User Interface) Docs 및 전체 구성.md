---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - A2UI
  - Agent-to-User Interface
  - Generative UI
  - Agent Protocol
상태: 정리 완료
요약: "A2UI (Agent-to-User Interface) v1.0 공식 Docs 주소와 아키텍처 전체 구성(3계층 구조 · Wire Envelope 메시지 10종 · Adjacency List/데이터 바인딩 · Catalog 보안 경계 · 전송 독립 바인딩 · 공식 3-Layer SDK) 및 우리 커널(Presentation · 부분 적용 검토 UI) 매핑 정리"
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[ACP (Agent Client Protocol) Docs 및 전체 구성]]"
  - "[[Google ADK Docs 및 전체 구성]]"
  - "[[Pydantic AI Docs 및 전체 구성]]"
담당:
작성자:
---

# A2UI (Agent-to-User Interface) — Docs 및 전체 구성

> [!NOTE]
> **한 줄 정의**: AI 에이전트가 실행 가능한 코드(HTML/JS) 대신 **선언형 JSON 데이터 스트림**으로 동적 UI를 기술하면, 호스트 앱이 자사 **네이티브 위젯(React · Flutter · SwiftUI · Jetpack Compose 등)**으로 안전하게 렌더링하는 오픈소스 **Generative UI 프로토콜 & 프레임워크** (Apache 2.0).
> **설계 3원칙**: **Security first**(데이터 기반 UI · 스키마 검증 · 임의 코드 실행 차단) · **Model-friendly & server-driven**(저지연 점진적 스트리밍 · 교체 가능한 추론 포맷) · **Native rendering & portability**(WebView 없이 호스트 네이티브 프레임워크 100% 유지).

---

## 1. 공식 Docs · 스펙 · SDK · 도구 링크

| 구분 | 주소 | 비고 |
| --- | --- | --- |
| **공식 문서 사이트** | https://a2ui.org/ | Quickstart · Concepts · Guides · Roadmap |
| **프로토콜 v1.0 스펙 (정본)** | https://a2ui.org/specification/v1.0-a2ui/ | Current v1.0 (2026-06-08 갱신) · JSON Schemas 포함 |
| **공식 GitHub 저장소** | https://github.com/a2ui-project/a2ui | Apache 2.0 · Core/Agent/Renderer SDK · `conformance/` · `eval/` |
| **공식 SDK 가이드** | https://a2ui.org/concepts/sdks/ | 3계층(Core · Agent · Renderer) 언어별 패키지 총람 |
| **A2A 확장 바인딩 스펙** | https://a2ui.org/specification/v1.0-a2ui-extension-specification/ | A2A 프로토콜 위 A2UI 메타데이터 · 기능 협상 규칙 |
| **MCP 확장 바인딩 스펙** | https://a2ui.org/specification/v1.0-mcp-extension-specification/ | `a2ui://` 템플릿 리소스 · `_meta["org.a2ui/ui"]` 연동 |
| **MCP Apps 내 A2UI 가이드** | https://a2ui.org/guides/a2ui-in-mcp-apps/ | `ui://` HTML 번들 내장 렌더러 + `application/a2ui+json` |
| **A2UI Composer (비주얼 편집기)** | https://a2ui-project.github.io/composer/ | 설치 없이 브라우저에서 A2UI JSON 생성·테스트 |
| **A2UI Theater (스트리밍 데모)** | https://a2ui-composer.ag-ui.com/theater | Lit · React · Angular 스트리밍 시나리오 비교 체험 |
| **코딩 에이전트용 Skill** | https://github.com/a2ui-project/a2ui/blob/main/skills/a2ui/SKILL.md | 에이전트에 A2UI 작업 절차를 가르치는 공식 `SKILL.md` |

---

## 2. 왜 A2UI인가 (핵심 철학 & 타 프로토콜과의 경계)

### 해결하려는 문제 (`Express UI using data, not code`)
기존 에이전트 앱의 UI 출력은 두 극단 사이에 갇혀 있었습니다.
* **텍스트/마크다운 전용 응답**: 복잡한 폼·필터·비교·단계별 선택 UX를 표현하기 어렵고 사용자가 여러 화면을 오가야 함
* **LLM이 직접 HTML/JS 코드를 생성해 iframe에 띄우는 방식**: XSS·임의 코드 실행 등 보안 리스크가 크고, 호스트 앱의 디자인 시스템과 이질적이며, 웹이 아닌 모바일/데스크톱 네이티브 앱에 이식 불가

A2UI는 앱 개발자가 사전에 허용한 **컴포넌트 카탈로그(`catalog.json`)** 안에서 에이전트가 **검증된 JSON 레이아웃·데이터만 스트리밍**하도록 제한함으로써, **보안 경계·네이티브 성능·멀티플랫폼 일관성**을 동시에 확보합니다.

### 타 프로토콜 대비 A2UI의 정확한 경계
| 프로토콜 | 담당 계층 / 통신 구간 | A2UI와의 관계 | 핵심 포인트 |
| --- | --- | --- | --- |
| **A2UI (Agent-to-User Interface)** | **선언형 UI 페이로드 포맷** (Agent ↔ Renderer) | **기준축** | 전송 파이프가 아니라 "어떤 네이티브 위젯과 데이터를 그릴지"의 JSON 명세 |
| **AG-UI (Agent-User Interaction)** | 프론트엔드 ↔ 에이전트 백엔드 실시간 스트림 | **표준 전송 바인딩** | AG-UI가 실시간 이벤트·공유 상태 배관을 맡고, 그 위에 A2UI 페이로드를 실어 전송 |
| **ACP (Agent Client Protocol)** | Client(IDE/앱) ↔ 코딩/작업 에이전트 | **상호 보완 (층위 분리)** | ACP는 세션·파일·터미널·권한 승인 제어 파이프, A2UI는 풍부한 동적 Presentation UI 포맷 |
| **A2A (Agent2Agent)** | Agent ↔ 원격 Agent | **확장 전송 바인딩** | 원격 A2A 에이전트가 작업 결과로 A2UI 페이로드를 반환해 최종 사용자 화면에 렌더링 (`a2ui-a2a`) |
| **MCP (Model Context Protocol)** | Agent ↔ 도구 · 리소스 | **확장 전송 / 앱 임베딩** | 도구 결과에 `application/a2ui+json` 반환(`@a2ui/catalog-mcp`), 또는 MCP App `ui://` iframe 안에 A2UI 렌더러 내장 |

---

## 3. 3계층 아키텍처 & 전송 독립성 (`v1.0`)

### A2UI 풀스택 3계층 구조
```mermaid
flowchart TD
    subgraph L1["1. Inference 계층 (모델 추론)"]
        M["LLM / 결정 모델 (A2UI Skill 주입)"] --> IF["교체형 추론 포맷 (A2UI Express · Direct JSON)"]
    end
    subgraph L2["2. Transport 계층 (Agent SDK · 전송 독립)"]
        IF --> AS["A2UI Agent SDK (파싱 · 서버측 상태 검증 · @macro 확장)"]
        AS --> TP["Wire 안정 메시지 (AG-UI · A2A · MCP · WS · SSE+JSON-RPC)"]
    end
    subgraph L3["3. Rendering 계층 (호스트 앱 네이티브)"]
        TP --> CS["A2UI Core SDK (@a2ui/web_core · a2ui_core — 인메모리 그래프/데이터모델)"]
        CS --> AD["Framework Adapter (@a2ui/react · a2ui_flutter · SwiftUI · Compose)"]
        CAT["Component Catalog (Basic + 앱 전용 Custom Catalog)"] --> AD
    end
```

### 전송 계약 (Transport Decoupling)
A2UI는 특정 네트워크 계층에 종속되지 않으며, 아래 **4가지 계약**을 충족하는 모든 전송 채널(AG-UI, A2A, MCP, SSE+JSON-RPC, WebSocket, REST) 위에서 동작합니다.
1. **신뢰할 수 있는 순서 보장 (Reliable Delivery)**: 상태 기반 업데이트(`createSurface` → `updateComponents`)이므로 생성 순서대로 전달 필수
2. **메시지 프레이밍 (Message Framing)**: 개별 JSON Envelope 경계 구분(JSONL 개행, WebSocket 프레임, SSE 이벤트 등)
3. **메타데이터 전달 (Metadata Support)**: `sendDataModel` 활성 시 현재 로컬 데이터 모델(`a2uiRendererDataModel`)과 양측 Capability(`a2uiRendererCapabilities` / `agent_capabilities`)를 전송 메타데이터에 실어 교환
4. **양방향 리턴 채널 (선택)**: 인터랙티브 앱은 `action` · `callAgentFunction` · `error` 반환 경로 필요

### 전체 라이프사이클 시퀀스 다이어그램 (v1.0)
```mermaid
sequenceDiagram
    participant A as "Agent (Server)"
    participant R as "Renderer (Client App)"

    Note over A,R: "0. Capabilities 협상 (Transport Metadata)"
    R--)A: "a2uiRendererCapabilities (supportedCatalogIds · inlineCatalogs)"

    Note over A,R: "1. Surface 생성 & 점진적 렌더링"
    A->>R: "createSurface (surfaceId · catalogId · 초기 components/dataModel 선택 포함)"
    A->>R: "updateComponents (평탄 Adjacency List · id='root' 마운트)"
    A->>R: "updateDataModel (path='/sources', value=[...])"

    Note over A,R: "2. 사용자 상호작용 & 양방향 Function RPC"
    R->>A: "action (name · sourceComponentId · context · sendDataModel)"
    opt 양방향 타입 안전 함수 호출 시 (v1.0)
        A->>R: "callRendererFunction (functionCallId · @call · catalogId · args)"
        R-->>A: "rendererFunctionResponse (value 또는 error)"
        R->>A: "callAgentFunction (로컬 미구현 함수 자동 폴백 라우팅)"
        A-->>R: "agentFunctionResponse (value 또는 error)"
    end

    Note over A,R: "3. 증분 갱신 & 종료"
    A->>R: "updateDataModel / updateComponents (변경 부분만 반응형 리렌더)"
    A->>R: "deleteSurface (surfaceId 제거)"
```

---

## 4. Wire Envelope 메시지 구조 (v1.0 정본)

A2UI v1.0은 v0.9.1 대비 Envelope 이름을 **`agent_to_renderer`** / **`renderer_to_agent`**로 정립하고, 동적 바인딩·메타 키에 `@` 접두사(`@path`, `@call`, `@catalogId`, `@accessibility`, `@metadata`, `@checks`)를 통일했으며, **양방향 Function RPC**와 **단일 메시지 `createSurface`**를 도입했습니다.

### Agent → Renderer (`agent_to_renderer.json`, 6종)
| 메시지 키 | 역할 | 핵심 규칙 및 특징 |
| --- | --- | --- |
| **`createSurface`** | 새 UI 영역(`Surface`) 초기화 | `surfaceId`(활성 중 고유 필수) · 기본 `catalogId` · `sendDataModel` 설정. v1.0부터 초기 `components`와 `dataModel`을 한 메시지에 동봉 가능(`dataModel` 먼저 적용) |
| **`updateComponents`** | 컴포넌트 추가·부분 교체 | 평탄 배열(Adjacency List)로 전달. `"id": "root"`가 캐노니컬 `Surface` 컨테이너에 자동 마운트. 미도착 자식 참조는 플레이스홀더로 점진적 렌더링 |
| **`updateDataModel`** | 데이터 모델 부분/전체 갱신 | `path`(RFC 6901 JSON Pointer, 생략 시 `/`) 위치의 값을 교체, `value: null`로 삭제. 레이아웃 재전송 없이 화면 내용만 반응형 갱신 |
| **`deleteSurface`** | Surface 및 상태 제거 | 없는 ID 삭제는 에러 없이 no-op 처리, 삭제 후 `surfaceId` 재사용 가능 |
| **`callRendererFunction`** | 에이전트 → 렌더러 함수 RPC | 카탈로그에서 `allowedCallers`가 `"agentOnly"` 또는 `"rendererOrAgent"`인 함수만 호출 가능(`catalogId` 필수). `rendererFunctionResponse` 필수 회신 |
| **`agentFunctionResponse`** | 렌더러 함수 요청에 대한 응답 | `callAgentFunction`의 `functionCallId`를 그대로 복사해 `value` 또는 `error` 반환(`void` 성공 시 `value: null`) |

### Renderer → Agent (`renderer_to_agent.json`, 4종)
| 메시지 키 | 역할 | 핵심 규칙 및 특징 |
| --- | --- | --- |
| **`action`** | 사용자 UI 인터랙션 이벤트 | `name`, `surfaceId`, `sourceComponentId`, `timestamp`(ISO 8601), `userMessage`, 동적 바인딩이 해석된 `context` 전달 |
| **`callAgentFunction`** | 렌더러 → 에이전트 함수 RPC | 로컬에 구현이 없는 카탈로그 함수 호출 시 자동으로 에이전트 RPC로 폴백 라우팅(바인딩·검증은 동일 호출 캐싱 가능, 액션은 매번 신규 호출) |
| **`rendererFunctionResponse`** | 에이전트 함수 요청에 대한 응답 | `callRendererFunction` 실행 결과(`value`) 또는 권한/실행 오류(`error`) 반환 |
| **`error`** | 검증·무결성·런타임 오류 보고 | LLM 자가 교정 루프용 표준 코드(`VALIDATION_FAILED`, `UNALLOWED_PARENT`, `UNALLOWED_CHILD`, `INTEGRITY_ERROR`, `CATALOG_NOT_FOUND`, `EXPRESSION_ERROR`, `INVALID_FUNCTION_CALL` 등) |

---

## 5. 핵심 메커니즘 5대 축 (구조 · 데이터 · 카탈로그 · 검증 · 확장)

### ① Adjacency List 컴포넌트 모델 & 계층 제약
* 컴포넌트는 중첩 JSON 트리가 아니라 **평탄한 배열 + `id` 참조(`ComponentId`, `ChildList`)**로 스트리밍됩니다. 렌더러가 내부 `Map<String, Component>`에서 실시간으로 트리를 조립하므로, 순서가 섞여 도착해도 점진적 렌더링이 가능합니다.
* 카탈로그에서 **`allowedParents` / `allowedChildren`**을 선언하면(최상위 `"Surface"` 포함), 위반 시 렌더러가 `UNALLOWED_PARENT` / `UNALLOWED_CHILD` 오류를 즉시 차단·보고합니다.
* 모든 식별자(컴포넌트명·함수명·속성명·`ComponentId`)는 언어 중립 코드 생성을 위해 **Unicode UAX #31** 규칙(`^[\p{XID_Start}_][\p{XID_Continue}]*$`)을 강제합니다.

### ② 구조 vs 데이터 분리 & 스코프 바인딩 (`@path` · `@call` · `@index`)
* 모든 동적 속성(`DynamicString`/`Number`/`Boolean`/`StringList`)은 **리터럴**, **데이터 바인딩(`{"@path": "/user/name"}`)**, 또는 **함수 호출(`{"@call": "formatDate", "args": {...}}`)**을 동일하게 받습니다.
* **스코프 해석 (RFC 6901 JSON Pointer)**:
  * `/`로 시작하는 **절대 경로**는 항상 루트 데이터 모델 기준
  * `ChildList` 템플릿(`path: "/items"`, `componentId: "row_tpl"`) 내부의 **상대 경로**(`title` 등)는 해당 배열 항목 스코프로 자동 해석되며, 시스템 함수 **`@index(offset: 1)`**로 현재 순번 참조 가능
* **`formatString` 보간**: `${/user/firstName}`, `${formatDate(value:${/date}, format:'yyyy-MM-dd')}` 형태로 텍스트·데이터·함수 결과를 안전하게 조합.

### ③ Catalog (`catalog.json`) · Mixable Catalogs · 보안 경계
* 카탈로그는 **`components` + `functions` + `instructions`(LLM 시스템 프롬프트 자동 주입 마크다운)**의 버전 관리 계약서입니다.
* **다중 카탈로그 혼합 (v1.0)**: 단일 Surface 안에서 컴포넌트별 `@catalogId`를 지정해 기본 카탈로그 + 앱 전용 커스텀 카탈로그 + 차트/MCP 카탈로그를 함께 조합 가능(명시 `@catalogId` → Surface 기본 `catalogId` 순 엄격 해석, 암묵 폴백 금지).
* **함수 실행 경계 보안**:
  * `allowedCallers`: `"rendererOnly"`(기본값) / `"agentOnly"` / `"rendererOrAgent"`
  * `requiresUserActivation: true`(예: `openUrl`)인 함수는 반드시 `"rendererOnly"`여야 하며, 실제 사용자 제스처(`Action`)에서만 실행 가능(수동 바인딩·원격 호출 원천 차단).
  * `regex` 함수는 ReDoS 방어를 위해 정적 안전성 검사(최대 256 코드포인트, 중첩 무한정량자·역참조 금지 등)를 내장.
* **v1.0 브랜딩 분리 (Decoupled Branding)**: 하드코딩된 테마/색상 필드를 스펙에서 제거해 시각 스타일링은 100% 호스트 프레임워크의 네이티브 테마에 위임.

### ④ Prompt → Generate → Validate 자가 교정 루프 & 접근성
* `a2ui-agent-sdk`가 카탈로그 스키마에서 프롬프트/스킬을 자동 생성하고, 서버 측에서 활성 Surface 상태 대비 유효성을 사전 검증해 깨진 ID나 스키마 불일치를 전송 전에 LLM에 피드백해 자가 교정합니다.
* **`@accessibility`**: 모든 컴포넌트에 `label` · `description` · `live` · `hidden`을 공통 부착해 웹 WAI-ARIA, Flutter `Semantics`, iOS/Android 접근성 API에 자동 매핑.

### ⑤ 비파괴 확장성 (`metadata.extensions`)
* 엄격한 스키마 검증(`additionalProperties: false`)을 유지하면서도 감사 태그·권한 정책·텔레메트리를 실을 수 있도록 5개 스코프(Catalog · Surface · Component `@metadata` · Catalog Component 정의 · Action Egress)에 선택적 `extensions` 컨테이너를 제공합니다(`a2ui_`는 공식 예약, 서드파티는 역도메인/제품 접두사 사용).

---

## 6. 공식 3-Layer SDK · 도구 · 로드맵

### 공식 SDK 패키지 (Core · Agent · Renderer)
| 계층 | 언어 / 프레임워크 | 공식 패키지 | 지원 버전 | 비고 |
| --- | --- | --- | --- | --- |
| **Core SDK** | TypeScript | `@a2ui/web_core` | v0.8, v0.9.1, v1.0 | 프로토콜 모델 · 반응형 상태 · 표현식 평가 · Basic Catalog |
| **Core SDK** | Python | `a2ui-core` | v0.8, v0.9.1, v1.0 | 서버측 메시지·카탈로그 검증 및 데이터 모델 엔진 |
| **Core SDK** | Dart / Swift / Kotlin | `a2ui_core` · `A2UISwiftCore` · `androidx.a2ui` | v0.9.1 ~ v1.0 | 멀티플랫폼 코어(Kotlin AndroidX는 v0.9.1) |
| **Agent SDK** | Python | `a2ui-agent-sdk` · **`a2ui-adk`** · **`a2ui-a2a`** | v0.8, v0.9.1, v1.0 | 카탈로그 협상 · `SkillGenerator` · Express 컴파일 · **`@macro`** · ADK/A2A 직결 |
| **Agent SDK** | TypeScript / Dart | `@a2ui/agent` · `a2ui_agent` | v0.9.1, v1.0 | 프롬프트/스킬 생성 · 청크 복구 JSON/Express 컴파일 |
| **Renderer SDK** | **React** / Lit / Angular | **`@a2ui/react`** · `@a2ui/lit` · `@a2ui/angular` | v0.8, v0.9.1, v1.0 | 웹 네이티브 어댑터 + `@a2ui/markdown-it`(DOMPurify) |
| **Renderer SDK** | Flutter / SwiftUI / Compose | `a2ui_flutter` · `A2UISwiftUI` · `androidx.a2ui.compose` | v0.9.1 ~ v1.0 | 모바일/데스크톱 네이티브 위젯 어댑터 |
| **확장 카탈로그** | TypeScript | `@a2ui/catalog-mcp` · `@a2ui/catalog-vegachart` · `@a2ui/sandbox` | v1.0 | MCP 앱 도구 호출 · Vega 차트 · 더블 iframe 샌드박스 |

### 개발 · 검증 워크플로우 도구 (5단계 로드맵)
* **Build**: `a2ui_cli` (`a2ui codegen` · `a2ui lint`), `A2UI Composer`, Universal Web Components
* **Configure**: `SkillGenerator`(카탈로그 기반 스킬 자동 생성), 토큰 절감형 추론 포맷(`Express`), `a2ui-adk` / `a2ui-a2a` 연동
* **Evaluate**: Inspect AI 기반 `eval/` 스위트(스키마 검증 · 어설션 · LLM Judge) 및 `conformance/` YAML 적합성 테스트
* **Distribute**: 멀티플랫폼 네이티브 렌더러 + **MCP Apps 내장 렌더링**(`ui://` HTML 번들로 기존 MCP 호스트에 A2UI 무수정 탑재)
* **Monitor**: `action` / `rendererFunctionResponse` / `error` 기반 피드백 루프

---

## 7. 우리 프로젝트(`Agent Kernel`) 적용 관점 & 경계 설계

우리 스택(**Python 백엔드: FastAPI + Google ADK/Pydantic AI** + **React 프론트엔드**)은 A2UI의 공식 1급 조합(`a2ui-core` · `a2ui-agent-sdk` · `a2ui-adk` ↔ `@a2ui/web_core` · `@a2ui/react`)과 100% 직결됩니다. 다만 **Presentation과 커널 정본 엔진의 경계**를 명확히 나누어 채택하는 것이 핵심입니다.

### ① A2UI에 적극 맡길 영역 (Presentation Surface — 매우 적합)
| 유스케이스 | A2UI 적용 방식 | 기대 효과 |
| --- | --- | --- |
| **리서치 출처 사이드 리스트업** | 에디터 옆 패널을 `surfaceId: "research_sources"`로 두고 `updateDataModel`로 출처·신뢰도·발췌문 증분 스트리밍 | 레이아웃 재전송 없이 수집 진행에 따라 실시간 갱신, `[원문 열기]`/`[인용 삽입]`을 `action`으로 깔끔하게 처리 |
| **Staged 변경안 부분 적용 검토 UI** | 커널이 생성한 Diff 목록을 A2UI 커스텀 카드(`DiffHunkSelector`)로 표시, 사용자가 체크한 항목만 `action`으로 회신 | "전체 승인/거절"을 넘어 **항목별 부분 수락·깎아내기(Subtractive Directing)** UI를 유연하게 구성 |
| **에셋 피커 · PDF 마크 해설 패널** | 비교 카드·필터·마크별 리스크 요약 패널을 Custom Catalog 위젯으로 동적 조립 | 에이전트가 상황에 맞는 검토 UI를 안전하게 구성하고, `SkillGenerator`로 프롬프트와 카탈로그 동기화 유지 |

### ② A2UI에 맡기지 않고 우리 커널이 직접 쥐어야 할 영역 (경계 주의)
1. **PDF 캔버스 정밀 좌표 오버레이 & 스크롤 포커스**:
   * PDF 페이지 가상화·줌 배율·정규화 `bbox` 좌표 박스 그리기는 흐름형 위젯 트리인 A2UI보다 우리 커널의 경량 도메인 명령(**`KernelEffect`**: `entity.focus`, `resource.mark`)으로 네이티브 PDF 렌더러를 직접 구동하는 편이 단순하고 빠릅니다. *(단, 그 옆의 마크 해설 리스트·팝오버 카드는 A2UI Surface로 조합!)*
2. **형상 관리 본체 및 부분 패치 실행 엔진**:
   * A2UI의 `dataModel`은 화면 표시용 임시 뷰 모델일 뿐 정본 저장소가 아닙니다.
   * **`baseHash` 충돌 감지 · 동시성 파일 락(`Lock Core`) · Unified Diff 생성/부분 패치 병합 · `FsJournal` 1클릭 롤백**은 100% 우리 `Agent Kernel`이 단일 정본으로 통제하고, A2UI는 그 앞단의 **검토·선택 Presentation 껍데기** 역할만 수행합니다.

```mermaid
flowchart LR
    subgraph Kernel["우리 Agent Kernel (정본 · 형상 관리 · 좌표 명령)"]
        K1["Diff 생성 · 부분 패치 · baseHash 락 · FsJournal 롤백"]
        K2["경량 KernelEffect (PDF bbox 마킹 · 에디터 포커스)"]
    end
    subgraph A2UI["A2UI v1.0 Presentation 계층 (@a2ui/react + Custom Catalog)"]
        U1["Surface 1: 리서치 출처 리스트 · 필터 · 인용 삽입"]
        U2["Surface 2: Staged 변경안 체크박스 · 부분 적용 승인 UI"]
        U3["Surface 3: PDF 마크 해설 · 리스크 요약 패널"]
    end

    K1 -->|"updateDataModel (변경안 목록)"| U2
    U2 -->|"action (선택된 opId/slotId)"| K1
    K2 -->|"직접 좌표 렌더링"| PDF["네이티브 PDF 렌더러"]
```

---

## 참고 원천 (수집된 공식 Docs)

* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/GitHub - a2ui-project a2ui Open-source generative UI framework agents st.vclip | A2UI expresses UI using data, not code. A schema for the data exchanged between the agent and the renderer enforces strict capability boundaries for the agent>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/v1.0 Protocol Specification.vclip | A2UI v1.0 is the current specification. Compared to v0.9.1, v1.0 renames the wire envelopes to agent_to_renderer and renderer_to_agent, prefixes dynamic bindings with @ (@path and @call) ... adds bidirectional function RPC messages>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/v1.0 Protocol Specification.vclip | The A2UI protocol is designed to be transport-agnostic. It defines the JSON message structure and the semantic contract between the Agent and the Renderer, but it does not mandate a specific transport layer.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/SDKs.vclip | Official A2UI SDKs are organized into three layers: Core SDK for shared protocol models and surface state. Agent SDK for catalog-driven prompt generation and model output compilation. Renderer SDK for mounting surface state in a client UI framework.>>
* <<resource: 2. 스펙 문서 정리/프토토콜S/sources/Render A2UI Inside an MCP App.vclip | An MCP App can bundle an embedded A2UI web renderer inside its ui:// HTML resource (text/html;profile=mcp-app) so existing Model Context Protocol (MCP) hosts display interactive A2UI surfaces>>
