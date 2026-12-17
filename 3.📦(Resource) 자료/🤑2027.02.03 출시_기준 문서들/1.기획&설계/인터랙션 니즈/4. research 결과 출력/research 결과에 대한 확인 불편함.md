---
유형: 할일
구역: 3.resource
분류:
  - 🤑2027.02.03 출시_기준 문서들
주제:
상태: to do
요약:
작성일: 2026-12-15
마감:
커버: "[[Pasted image 20261215165709.png]]"
상위:
링크:
담당:
  - "[[민규 서]]"
  - "[[Rin]]"
작성자:
  - "[[민규 서]]"
일정:
시작:
---

## 뭘 해야 하나

조사 의뢰 내용 : 스펙 문서나 템플릿 존재 여부 + 가장 흡사한 날먹 템플릿을 찾아와달라는 요청

![[Pasted image 20261215165709.png]]

[as-is]
![[Pasted image 20261215165847.png]]
죄다 읽어야하는 내용 -> 들어가서 내가 직접 일일이 확인
실제 답변 : 하단 APPENDIX 참조
![[Pasted image 20261215170538.png]]

[to-be]
뭔가 내가 봐야하는 내용만 딱딱 기존 작업 공간에 그리고 지시한 그 해당 내역 쪽에 보여줬으면...
![[Pasted image 20261215170011.png]]


## 다음 행동


- [ ]

## APPENDIX

### 조사 의뢰 내용 : 스펙 문서나 템플릿 존재 여부 + 가장 흡사한 날먹 템플릿을 찾아와달라는 요청 답변 내용

결론부터 말씀드리면 **감각이 정확하십니다.**

지금 시점에도 `@불릿1`처럼 **`SPEC-AGENT`(역할·하네스·어댑터·AX 기획 기준·쿼리 패턴)**와 **`SPEC-AGENT-RUNTIME-CORE`(상태 머신·병렬 실행·락·Command 버스·Staged 트랜잭션)**를 한 번에 담아내는 **"단일 만능 Agent SDD 템플릿"**은 업계 표준으로 존재하지 않습니다.

대신 실무와 오픈소스 생태계에서는 아래 **3개 갈래**로 나뉘어 발전하고 있어서, 보통 이 셋을 조합해 씁니다. _(참고로_ _GitBook__은 템플릿 표준 자체라기보다 GitHub의 마크다운 문서를 팀 위키로 예쁘게 발행해 주는 도구입니다.)_

---

1. 범용 SDD 문서 그릇 · 워크플로우 (가장 많이 쓰이는 3대장)

이미 ADD(Agent Design Docs)_레퍼조사&양식 생성.md%20프로젝트/🤑2027.02.03%20출시/ADD(Agent%20Design%20Docs)_레퍼조사&양식%20생성.md#L31-L50)에 메모해 두신 도구들이 현재 업계 SDD 주류입니다.

| 도구/프레임워크 | 문서 구조 | 강점 | `@불릿1` 관점의 한계 | | :--- | :--- | :--- | :--- | | **GitHub `spec-kit`** (`github/spec-kit`) | `spec.md` → `plan.md` → `tasks.md` | 에이전트 비종속, 가장 보편적인 SDD 뼈대 | 일반 앱/기능 중심이라 **런타임 코어·하네스·AX 전용 섹션**은 직접 추가해야 함 | | **Fission AI `OpenSpec`** (`Fission-AI/OpenSpec`) | `openspec/specs/`(정본) + `proposal.md` · `design.md` · **Delta Spec**(`ADDED`/`MODIFIED`/`REMOVED`) | **이미 만든 코드(브라운필드/목업)에서 스펙을 발라내고 변경을 추적**하기에 가장 강함 | 동일하게 에이전트 내부 구조 템플릿은 비어 있음 | | **AWS `Kiro` 스타일** | `requirements.md`(EARS 문법) + `design.md` + `tasks.md` + ADR | `WHEN [조건] THE SYSTEM SHALL [동작]` 식으로 요구사항을 테스트 가능하게 고정 | IDE 종속 워크플로우에서 유래(문서 포맷만 차용 가능) |

---

2. Agent 전용 선언적 스펙 & 계약 표준 (하네스 · 도구 · 규칙 영역)

전통 프론트/백 SDD에 없는 **`SPEC-AGENT` 영역**은 최근 아래 오픈소스들이 채우고 있습니다.

==- **Oracle `Open Agent Spec` (`oracle/agent-spec`)**: 특정 프레임워크(LangGraph, CrewAI 등)에 묶이지 않고 에이전트·워크플로우·노드·도구·흐름을 선언하는 대표 오픈소스 스펙.==
 -> 내가 이것만 보고 어떻게 결정함??
 
- **Open Agent Spec / `oa` CLI (`openagentspec.dev`)**: 프롬프트 나열 대신 YAML 계약(Contract)으로 에이전트·MCP 서버·태스크 체이닝·테스트 하네스(`oa test`)를 선언.
- **`AGENTS.md` (`agentsmd/agents.md`)**: 에이전트가 지켜야 할 프로젝트 규칙·경계·금지사항을 적는 사실상 표준 (`action - 하네스 > rules`와 직결).
- **프로토콜 계층**: 도구/리소스 연결(**MCP**), IDE/클라이언트 연결(**ACP**), 에이전트 간 핸드오프(**A2A**).
- **커뮤니티 Markdown 템플릿**: `devCrew_s1`의 `AI Agent Specification Template.md`, `Sukitly/agentic-docs-templates`, `Superfleys/agent-spec` 등 (추론 루프·메모리·상태 전이·역할 경계 체크리스트 참고용).

---

3. 런타임 코어 설계 문서 (`SPEC-AGENT-RUNTIME-CORE` 영역)

`@불릿1`의 `SPEC-AGENT-RUNTIME-CORE`(상태 머신 · 병렬 스케줄러 · Command 버스 · 리소스 락 · Staged 트랜잭션 · 관측성)는 사실 **Agent 문서라기보다 OS/분산 런타임 시스템 아키텍처 스펙**입니다.

- 이 영역은 Agent 템플릿보다 검증된 시스템 아키텍처 표준인 **`arc42` 경량판**(Building Block View · Runtime View · Crosscutting Concepts) + **상태 머신(Mermaid)** + **`MADR`(ADR 결정 로그)**로 적는 것이 가장 탄탄합니다.

---

`@불릿1`에 바로 쓰기 좋은 현실적 조합 (추천)

하나의 템플릿을 억지로 찾기보다, **이미 검증된 그릇 3개를 층위별로 꽂는 구성**이 가장 빠르고 오래 갑니다.

1. **폴더·변경 관리 그릇** → **`OpenSpec` 구조** (`specs/` 정본 + `changes/` 델타 + `decisions/` ADR)

- _이유_: 기존 Playground·목업에서 발라낸 뒤 `POC-01`·`POC-02` 결과에 따라 스펙이 계속 바뀔 것이므로 Delta 방식이 유리. (추후 GitHub 레포에 올리면 GitBook으로 그대로 문서 포털화 가능)

1. **`SPEC-AGENT` 문서 템플릿** → **`spec-kit` 뼈대 + `Open Agent Spec`/`AGENTS.md` 항목 + Kiro EARS 문법**

- `유형 / 3대 어댑터(ACP·프론트·백) / 하네스(skill·prompt·route·loop·handoff·rules)`는 계약·표 형태로,
- `기획 기준(invocation-execution-presentation-outcome)`과 `쿼리 리스트`는 **EARS 수용 기준** + 기존 AGENT 쿼리 패턴 템플릿.md%20프로젝트/🤑2027.02.03%20출시/1.기획&설계/agent%20요청%20쿼리%20패턴/AGENT%20쿼리%20패턴%20템플릿.md#L34-L89) 연결

1. **`SPEC-AGENT-RUNTIME-CORE` 문서 템플릿** → **경량 `arc42` + 상태 머신 + `MADR(ADR)`**

- 아까 뽑은 8대 코어 책임을 `컴포넌트 경계 / 상태 전이 / 동시성·락 규약 / 가드레일·트랜잭션 / 실패·복구 시나리오` 섹션으로 고정

원하시면 이 조합을 기준으로, 지금 바로 목업 코드를 발라낼 수 있는 **`SPEC-AGENT` 표준 템플릿 1장 + `SPEC-AGENT-RUNTIME-CORE` 표준 템플릿 1장** 초안을 만들어 드릴까요?

