---
유형: 서베이 논문
구역: 3.resource
분류:
  - 👨‍🔧디자인_목업시스템_설계_및_구현_사양
주제:
  - Code as Agent Harness
  - 에이전트 하네스
  - 하네스 분류 체계
  - Harness42
  - ADD 양식 설계
  - arXiv 2605.18747
상태: 검토 완료
요약: 2026년 5월 발표된 102페이지 분량의 에이전트 하네스 종합 서베이(arXiv:2605.18747v1). 복붙용 보일러플레이트 양식은 없지만, 3대 계층(Interface-Mechanisms-Scaling) 분류 체계와 실무 파일 패턴(AGENTS.md·PLAN.md 등)을 통해 에이전트용 arc42급 표준 설계 템플릿(Harness42)을 제정할 수 있는 블루프린트 제공
작성일: 2026-12-03
마감:
커버: "[[Pasted image 20261203160858.png]]"
상위:
  - "[[ADD(Agent Design Docs)_레퍼조사&양식 생성]]"
링크:
  - https://arxiv.org/abs/2605.18747
  - "[[2605.18747v1.pdf]]"
  - "[[Agent 표준 정의 조직 및 2026 기준 리서치.outline]]"
담당:
  - "[[민규 서]]"
작성자:
  - "[[Antigravity]]"
평가: 강추
---

# 📄 (paper) Code as Agent Harness (2605.18747v1) — 에이전트 하네스 3대 계층 & Harness42 블루프린트

> [!abstract] 💡 **핵심 요약 (Core Takeaway)**
> **"arc42처럼 복사해 바로 빈칸을 채우는 완성형 템플릿은 주지 않지만, 에이전트용 arc42급 표준 설계 양식을 직접 제정할 때 누락 없이 뼈대를 세울 수 있는 102페이지 분량의 완벽한 분류 지도(Taxonomy)이자 블루프린트다."**
>
> * **로컬 원본 PDF**: [[2605.18747v1.pdf]] (102p Survey)
> * **공식 arXiv 원문**: https://arxiv.org/abs/2605.18747 *(Submitted on 18 May 2026)*
> * **연결 작업**: [[ADD(Agent Design Docs)_레퍼조사&양식 생성]] · [[Agent 표준 정의 조직 및 2026 기준 리서치.outline]]

---

## 🗺️ 논문 3대 핵심 계층 (Interface — Mechanisms — Scaling) 한눈에 보기

```mermaid
flowchart TD
    subgraph L1["1️⃣ 2장: Harness Interface (하네스 인터페이스)"]
        I1["2.1 추론 위임 방식"]
        I2["2.2 실행 가능한 도구 · 스킬 목록"]
        I3["2.3 환경 상태 표현 방식"]
    end

    subgraph L2["2️⃣ 3장: Harness Mechanisms (장기 실행 · 통제 메커니즘)"]
        M1["3.1 & 3.4.2 계획 · 실행 계약 (PLAN.md · 수정 범위 · 롤백)"]
        M2["3.2 메모리 · 컨텍스트 정책 (계층 분리 · 압축 · MCP 오프로딩)"]
        M3["3.3 & 3.4.3 도구 생명주기 · 권한 (Hooks · 샌드박스 · HITL)"]
        M4["3.4.4 결정론적 검증 센서 (Linter · 컴파일러 · 테스트 오라클)"]
        M5["3.5 원격 측정 · 자가 개선 (AHE · 텔레메트리 · 회귀 게이트)"]
    end

    subgraph L3["3️⃣ 4장: Scaling (다중 에이전트 오케스트레이션)"]
        S1["역할 분담 (Planner / Coder / Reviewer)"]
        S2["협업 토폴로지 & 공유 상태 (Repo / Blackboard) 동기화"]
    end

    subgraph L4["🔭 5장: Open Problems (미해결 과제)"]
        O1["5.2.7 Toward a Science of Harness Engineering (표준 과학/공식 양식 정립 초기 단계)"]
    end

    L1 --> L2 --> L3 --> L4
```

---

## 1. 이 논문이 주는 것 vs 주지 않는 것

### ❌ 주지 않는 것 (Non-deliverables)
- `arc42`처럼 바로 복사해서 빈칸을 채워 쓰는 `README.md` / `ARCHITECTURE.md` 형태의 완성형 보일러플레이트 템플릿 파일
- 특정 프레임워크에 종속된 표준 스캐폴딩 코드

### ✅ 확실히 쥐여주는 것 (Deliverables)
1. **아키텍처 분류 체계 (Taxonomy)**: 에이전트 하네스 시스템을 설계할 때 누락하면 안 되는 **3대 핵심 계층(`Interface` — `Mechanisms` — `Scaling`)**과 하위 컴포넌트 전체 목록
2. **실무 아티팩트 레퍼런스**: 본문 **3.1.1, 3.1.2, 3.4.2절**에서 실제 산업계(Anthropic, Cursor, OpenAI 등)가 하네스를 문서화하고 통제하기 위해 쓰는 표준 파일 패턴들(`PLAN.md`, `AGENTS.md`, `Implement.md` 등)을 정리
3. **미해결 과제 (Open Problems)**: **5.2.7절(*"Toward a Science of Harness Engineering"*)**에서 다루듯 아직 이 분야는 표준화된 과학·공식 양식이 정립되어 가는 초기 단계임을 명시하여, 기성 템플릿에 과의존할 때 놓치기 쉬운 한계점 제시

---

![[Pasted image 20261203160858.png]]
https://github.com/ggjy/Awesome-Agent-Engineering

## 2. 이 논문 기반 '에이전트 하네스용 arc42 템플릿' 구조 (가칭: Harness42)

> `arc42`의 12개 섹션처럼 에이전트 시스템 설계 문서를 공식화·양식화할 때, 이 논문의 **2장~4장 구조**를 아래 7개 아키텍처 명세서 섹션으로 바로 치환해 사용할 수 있다.

| # | 템플릿 섹션 *(가칭: Harness42)* | 기반 논문 챕터 | 작성해야 할 핵심 설계 명세 |
| :---: | --- | --- | --- |
| **1** | **하네스 인터페이스 명세** | **2장** *(Harness Interface)* | 추론 위임 방식(`2.1`), 실행 가능한 도구/스킬 목록(`2.2`), 환경 상태 표현 방식(`2.3`) |
| **2** | **계획 및 실행 계약** | **3.1절 & 3.4.2절** | 작업 분해 전략, `PLAN.md` 스키마, 수정 허용 파일 범위 및 롤백 기준(Contract) |
| **3** | **메모리 및 컨텍스트 정책** | **3.2절** *(Memory)* | 작업/의미/경험/장기 메모리 계층 분리, 컨텍스트 압축 및 외부 오프로딩(MCP 등) 규칙 |
| **4** | **도구 생명주기 및 권한 계층** | **3.3절 & 3.4.3절** | 도구 실행 전/후 훅(Hooks), 샌드박스 격리 수준, 권한 등급(`Read-only` / `Sandbox` / `Full-access + HITL`) |
| **5** | **결정론적 검증 센서** | **3.4.4절** *(Verification)* | Linter, 컴파일러, 단위 테스트, 정적 분석기 등 Pass/Fail 판정 오라클 및 종료 조건 |
| **6** | **원격 측정 및 자가 개선** | **3.5절** *(AHE)* | 수집할 텔레메트리 로그 항목(비용, 실패 궤적) 및 하네스 수정 시 회귀 테스트(Regression) 게이트 |
| **7** | **다중 에이전트 오케스트레이션** | **4장** *(Scaling)* | 에이전트 역할 분담(`Planner`/`Coder`/`Reviewer`), 협업 토폴로지, 공유 상태(`Repo`/`Blackboard`) 동기화 방식 |

---

## 3. 왜 레퍼런스로 채택했는가? (다시 짚어 볼 타이밍)
- **ADD(Agent Design Docs) 표준 양식 초안 제정 시**: 위 **7개 섹션(`Harness42`)**을 곧바로 ADD의 핵심 슬롯 목차 후보로 대조
- **실무 마크다운 통제 파일 설계 시**: PDF 본문 **3.1.1 · 3.1.2 · 3.4.2절**(`PLAN.md`, `AGENTS.md`, `Implement.md`) 직접 조회
- **도구 권한·훅·검증 게이트 설계 시**: **3.3 · 3.4.3 · 3.4.4절**에서 샌드박스 등급과 Pass/Fail 검증 오라클 기준 참조
- **멀티 에이전트·공유 상태 확장 시**: **4장(Scaling)**과 **3.5절(AHE 회귀 게이트)** 참조
