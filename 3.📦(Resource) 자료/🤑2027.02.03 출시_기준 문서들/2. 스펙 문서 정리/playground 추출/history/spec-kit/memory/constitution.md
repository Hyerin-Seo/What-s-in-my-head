---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Constitution
  - Architecture Governance
  - SDD
상태: 초안 완료
요약: "GitHub Spec-Kit 헌법(.specify/memory/constitution.md 대응) — 모든 Feature 명세와 구현 계획(plan.md)이 반드시 통과해야 하는 9대 불변 아키텍처 원칙 및 거버넌스 게이트"
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[00. Spec-Kit 재편 가이드 및 기존 SDD 대조표]]"
  - "[[00. Harness Runtime 공통 요구사항 명세 (SDD)]]"
  - "[[01. ADK 이식 호환 규격 (Standardization)]]"
  - "[[02. 근거 · 인용 공통 계약 (Evidence Contract)]]"
담당:
작성자:
---

# Project Constitution (에이전트 플랫폼 불변 헌법)

> [!IMPORTANT]
> **문서 지위**: 이 문서는 GitHub Spec-Kit의 `.specify/memory/constitution.md`에 해당하는 **최상위 불변 규범**이다. *(옵시디언 파일 탐색기 가시성을 위해 본 설계 볼트에서는 `memory/constitution.md`에 배치하며, 실제 코드 저장소 초기화 시 `.specify/memory/constitution.md`로 복사한다.)*
> 모든 하위 기능의 `plan.md`는 반드시 **Constitution Check** 섹션에서 아래 9대 원칙 준수 여부를 통과해야만 `tasks.md` 및 구현 단계로 진입할 수 있다.

* **Version**: `1.0.0`
* **Ratified**: `2026-12-16`
* **Scope**: 범용 문서 빌더 · 리치 텍스트/아웃라인/PDF 협업 워크스페이스 · 도메인 중립(Domain-Agnostic) Multi-Agent 커널 런타임

---

## Core Principles (9대 불변 원칙)

### Article I. 3-환경 엄격 분리 및 UI 도구 금지 (Three-Environment Isolation)
* 시스템은 **`clients/` (IDE · Web · Mobile) ◄─(`contracts/`)─► `platform-backend/` (Gateway · Broker · Storage · Lock) ◄──► `agent-engine/` (Headless Agent Kernel)** 3개 환경으로 엄격히 분리한다.
* 에이전트는 클라이언트 UI 조작 도구(`tools.client.json` 류)를 직접 호출할 수 없다.
* 에이전트는 텍스트 출력에 정규식 패턴을 숨겨 프론트엔드 상태를 조작(스니핑)할 수 없다.
* 모든 화면 투영·포커스·진행 알림·변경안 제안은 오직 표준 **`KernelEffect` 5종**(`artifact.mutated`, `proposal.staged`, `entity.focus`, `validation.report`, `run.progress`)으로만 발행한다.

### Article II. 스펙과 구현의 분리 (Spec-First, Framework-Neutral)
* 모든 `spec.md`는 **What & Why**(사용자 시나리오, 수용 기준, 기능 요구사항, 성공 지표)만 기술하며, 특정 프레임워크(Google ADK · Pydantic AI), 언어, 데이터베이스, 도구 함수명을 기재하지 않는다.
* 기술 스택·SDK 매핑·모듈 구조는 오직 `plan.md`와 `contracts/`에서만 다룬다.
* 동일한 `spec.md`와 `contracts/`는 **Google ADK 번들**과 **Pydantic AI 번들** 양쪽에 무손실로 이식 가능해야 한다.

### Article III. 도메인 에이전트 비결합 및 단일 근거 정본 (Indirect Coupling & DRY Evidence)
* 전문 에이전트(`resource`, `outline`, 향후 `markdown`, `research`)는 서로의 내부 도구·프롬프트를 직접 참조하지 않는다.
* 에이전트 간 연계는 오직 ① **공유 근거 계약(`EvidenceRef` · `<<resource: ...>>`)**, ② **세션 상태(`RuntimeContext.read_paths`)**, ③ **오케스트레이터 A2A `HandoffPacket`** 3개 간접 경계로만 수행한다.
* `.vdoc` 슬롯 시스템(`slots.*`, `docBindings`, `.vasset`, `evidence.forSlot`, `backdata.list`, `#slot:`)은 모든 신규 스펙·계약에서 영구 제외한다.

### Article IV. 멀티 모델 0분기 및 MCP 드라이버 표준화 (Zero-Branch Multi-Model via MCP)
* 모든 파일·문서·PDF·지식 덱·마킹 조작은 도메인별 **MCP 드라이버 서버**(`Streamable HTTP`)로 통일한다.
* 공급자 독점 빌트인 도구(`google_search`, IDE CLI 내장 도구 등)에 의존하지 않는다.
* 모든 MCP 도구 스키마는 `[Gemma4 31b, Gemini-3.8-flash, Gemini-3.1-pro, Gemini-3.5-flash-lite]`, Claude, GPT 전 모델의 JSON Schema 교집합(최상위 `object`, 평탄한 `properties`, 명시적 `required`, `oneOf`/복잡한 `anyOf` 금지)을 준수한다. *(단종 모델 Gemini 1.5 / 2.5 계열 사용 금지)*

### Article V. 점진적 컨텍스트 로딩 및 동적 툴셋 (Progressive Disclosure)
* 에이전트 기동 시 전체 규칙 문서와 전체 도구를 한꺼번에 주입하는 Eager 구성을 금지한다.
* 절차·규칙 문서는 `agentskills.io` 표준 **`SKILL.md` 3단계 로딩(L1 메타 ~100토큰 → L2 본문 → L3 참조/자산)** 을 따른다.
* 선택 기능(예: `kdeck` 지식 덱)과 권한 제한(`plan` 모드)은 동적 툴셋 필터링으로 해당 조건에서만 노출한다.

### Article VI. 듀얼 출력 채널 및 컨텍스트 격리 (Dual Output & Context Hygiene)
* 쓰기·상태 변경 MCP 도구는 반드시 **`for_llm`(1~3줄 압축 텍스트)** 과 **`for_kernel`(`structuredContent`: `effects[]`, `readPathsDelta[]`, `warnings[]`)** 2채널로 분리 반환한다.
* 서브에이전트는 전체 부모 대화 이력을 받지 않고 범위가 제한된 `HandoffPacket`만 수신하며, 내부 도구 로그를 상위 Lead에 누출하지 않는다.

### Article VII. 원본 보호 · Staged 승인 · 낙관적 동시성 (Safety & Concurrency)
* 구조화 문서(`.outline` 등) 수정은 **Staged 변경안(`proposal.staged`) + 사용자 승인**을 기본값으로 하며, `baseHash` 낙관적 동시성 검증과 경로 락(`shared_read` / `exclusive`)을 강제한다.
* 마운트 원본 파일과 `.vclip` 번들은 읽기 전용으로 보존하며, 화면 마킹 등은 별도 사이드카(`.vibe/resource-marks.json`)에 비파괴 저장한다.
* 보안·권한 컨텍스트(`tenantId`, `vaultRoot`, `scope`, `permissionMode`)는 LLM 도구 인자가 아닌 신뢰 경계(전송 헤더 / DI)로만 주입하고, 커널 Pre-Hook + 드라이버 서버 내부 2중 검증한다.

### Article VIII. 열람 후 인용 및 기계적 게이트 우선 (Verified Evidence & Mechanical Gates)
* 프롬프트 권고에만 의존하지 않고, 열람 기록(`read_paths`)·경로 실재·태그 무결성·전수 커버리지(`maxCoverageNudges=2`)를 **기계적 Pre/Post Gate**로 강제한다.
* 모든 하드 차단 오류는 표준 `errorCode`와 교정 안내를 반환해 모델 자가 교정을 유도한다.

### Article IX. 데이터 수명주기 등급 및 관측성 (Data Lifecycle & OTel)
* 모든 저장 데이터는 `config`(설정) · `data`(원본·산출물, 백업 대상) · `cache`(재계산 가능 파생) · `state`(세션·로그) 4등급으로 명시 분류한다.
* 모든 오케스트레이션·A2A·MCP 호출은 OpenTelemetry(OTLP) 트레이스 컨텍스트(`runId`, `handoffId`)를 전파해 벤더 종속 없이 관측 가능해야 한다.

---

## Governance (거버넌스 및 변경 규칙)

1. **Constitution Check 의무**: 모든 `specs/[###]-[feature]/plan.md`는 구현 착수 전 9대 원칙별 준수 여부를 점검해야 한다.
2. **예외 승인 기록**: 불가피하게 원칙을 우회해야 할 경우 `plan.md`의 `Complexity Tracking` 표에 사유와 대안 기각 근거를 명시해야 한다.
3. **헌법 개정**: 본 헌법의 조항 변경은 `MAJOR.MINOR.PATCH` 버전 증가와 함께 기존 `specs/*/plan.md` 영향도 재검증을 동반한다.
