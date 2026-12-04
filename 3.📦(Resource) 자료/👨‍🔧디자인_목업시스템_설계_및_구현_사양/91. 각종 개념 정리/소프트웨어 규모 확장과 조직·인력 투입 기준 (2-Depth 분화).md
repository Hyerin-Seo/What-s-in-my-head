---
유형: 자료
구역: 3.resource
분류:
  - 👨‍🔧디자인_목업시스템_설계_및_구현_사양
주제:
  - 조직 경영 관점 소프트웨어 분류
  - Team Topologies
  - OBS
  - Sociotechnical Architecture
  - 전담 인력 편성
  - M/M
  - HC
상태:
요약: 현실 제약(시간·비용·인력·인지 부하) 하에서 소프트웨어 규모를 키울 때 10대 고려 영역(1-Depth)이 어떤 전문 부서·전담 인력(2-Depth)으로 분화·위임되는지 정리한 조직 경영 관점 개념 노트
작성일: 2026-12-03
마감:
커버:
상위:
  - "[[ADD(Agent Design Docs)_레퍼조사&양식 생성]]"
링크:
  - "[[소프트웨어 기획 시 고려할 영역 (대형 프로젝트 기준)]]"
  - "[[소프트웨어 아키텍처 (Software Architecture) — 위키백과 원문 정리]]"
담당:
작성자:
  - "[[Antigravity]]"
---

# 소프트웨어 규모 확장과 조직·인력 투입 기준 (2-Depth 분화)

## 왜 '업무(Task)'가 아니라 '조직·투입(Delegation)' 관점으로 봐야 할까?

제약이 없는 개념 설계(WBS·교과서 체크리스트)만으로는 **종이 위에서 우주 데이터 센터도 지을 수 있습니다.**  
하지만 실제 프로젝트에 **시간 · 비용 · 인력(인지 부하) · 조직 권한**이라는 현실 제약이 걸리는 순간, 핵심 의사결정은 완전히 달라집니다.

- *"분산 시스템으로 갈 것인가? 무중단 배포·K8s·전담 보안·DB 튜닝까지 도입할 것인가?"*
- **"나(우리 팀) 혼자 감당이 안 되는 영역을 어떤 전문 부서·전담 인력에게 떼어내어 맡길 것인가?"**

즉, **일 100명 사이트 → 1라인 SI형 공장 MES → 네이버·구글·쿠팡급 범용 대규모 제품**으로 규모가 커질 때의 본질적 변화는 *"목차가 늘어나는 것"*이 아니라, **10대 영역(1-Depth)이 실제 전문 부서와 전담 인력(2-Depth)으로 분화되고 권한·승인 라인이 갈라지는 것**입니다.

> **SI/공공 vs 범용 제품 조직의 투입 단위 차이**
> - **SI · 공공 프로젝트**: 프로젝트 종료 시 해산하므로 **`M/M (Man-Month, 투입 공수)`** 단위로 전문가(PM·PL·AA·TA·DA·DBA·보안·QA)를 편성
> - **범용 대규모 제품 조직**(네이버·구글 등): 상시 운영·고도화하므로 **`HC (Headcount, 상시 정원)`** 및 **상시 전문 부서/스쿼드** 단위로 편성

---

## 1. 이 관점을 뒷받침하는 정통 이론 4선

| 개념 / 프레임워크 | 핵심 관점 | 현실 적용 포인트 |
| --- | --- | --- |
| **Team Topologies**<br>*(Skelton & Pais, 2019)* | **팀 인지 부하(Team Cognitive Load)**를 기준으로 감당 한계를 넘는 영역을 전문 조직으로 분리 | 4대 팀 유형: **Stream-aligned**(핵심 개발팀) · **Platform**(네트워크/서버/CI·CD) · **Enabling**(보안/DBA/아키텍트 지원) · **Complicated-Subsystem**(고난도 특수 모듈)<br>3대 협업 방식: 협업 · 요청-제공(X-as-a-Service, 티켓/승인) · 코칭 |
| **OBS & RAM (RACI)**<br>*(PMBOK · 공공/SI 표준)* | 할 일을 쪼개는 WBS에 대응해 **전문 부서·투입 인력(M/M·HC)**을 쪼개는 조직 분해 구조(`OBS`) | `WBS × OBS = RAM(책임 할당 매트릭스)` — 어떤 부서/전담자가 어떤 영역을 최종 책임·승인할지 확정 |
| **Core · Supporting · Generic**<br>*(DDD 전략적 설계)* | 한정된 자원을 **직접 쥐고 차별화할 영역(Core)**과 **위임·외주·플랫폼화할 영역(Generic)**으로 구분 | 예: MES 핵심 공정 로직은 Core(개발팀 직접 구현), 네트워크·인증·서버 운영은 Generic(인프라팀/클라우드 위임) |
| **Sociotechnical Architecture**<br>& **역 콘웨이 기동** | 기술 구조와 조직 구조를 한 몸으로 설계 | 시스템을 범용·대규모로 키우려면 먼저 그에 맞는 전문 부서·전담 인력 구조를 의도적으로 분리해야 함 |

---

## 2. 조직 경영 관점의 3단계 배치 기준

규모와 리스크에 따라 각 영역은 아래 3단계 중 하나에 배치됩니다.

1. **1단계 — 핵심 개발팀 내 직접 소화 (겸임)**: 별도 전문가·승인 라인 없이 프로젝트 팀 내부에서 기획~구현까지 직접 감당
2. **2단계 — 전담 전문가 별도 투입 (역할 분리)**: 규모·난이도가 올라가 공수(M/M) 또는 정원(HC)에 전문가 포지션(AA·TA·DA·DBA·UX·QA 등)을 별도 편성
3. **3단계 — 타 부서 승인·통제 라인 분리 (권한 분리)**: 사고 시 전사·공장 전체가 멈추는 영역은 개발팀 권한 밖으로 빼고, 전담 부서의 요청·승인 라인을 통과해야만 반영 *(네트워크/방화벽 오픈, 서버 증설, 보안성 검토, 법무/감리 등)*

---

## 3. 10대 고려 영역(1-Depth) → 전문 부서 · 전담 인력(2-Depth) 확장 지도

### 1. 비즈니스 · 제품 (Product & Strategy)
- **PO / PM (Product Manager)**: 제품 비전, 요구사항(PRD), 로드맵·우선순위 결정
- **사업전략 · 과금(Pricing/Monetization) 팀**: 수익 모델, 요금제·수수료·정산 구조 설계
- **PMM / Growth 팀**: 타겟 시장 포지셔닝, 출시 전략(GTM), 전환·리텐션 성장
- **서비스 운영기획 (Backoffice/CS 기획)**: 어드민 정책, 환불·제재·예외 운영 프로세스

### 2. 도메인 현실 · 법규 (Domain & Compliance)
- **현업 SME / 도메인 컨설턴트** *(예: 공정·생산기술·물류·회계 전문가)*: 현장 업무 규칙·예외 관행 검증
- **법무팀 (Legal)**: 약관, 파트너·고객 계약, 지식재산권, 오픈소스 라이선스 검토
- **컴플라이언스 · 개인정보보호팀 (DPO)**: 개인정보보호법, 산업별 규제, 외부 감사 대응
- **재무 · 세무팀 (Finance/Tax)**: 정산 회계 처리, 세금계산서·매출 인식 기준 검증

### 3. 사용자 경험 · 정보 구조 (UX & IA)
- **UX 리서처 (UXR)**: 사용자 인터뷰, 사용성 테스트(UT), 현장 관찰 리서치
- **프로덕트 디자이너 (UX/IA)**: 정보 구조(IA), 화면 동선(User Flow), 예외 상태 UI 설계
- **디자인 시스템 · UI 디자이너**: 디자인 토큰, 전사 공통 컴포넌트 라이브러리 구축
- **UX 라이터 · 현지화(Localization) 전담**: 안내·오류 문구(마이크로카피), 다국어·지역화
- **접근성(a11y) 전담**: 웹·모바일 접근성 표준 검수

### 4. 소프트웨어 아키텍처 (Architecture — High-Level)
- **EA / SA (Enterprise · Solution Architect)**: 전사 IT 정렬, 외부 시스템·벤더 통합 청사진
- **AA (Application Architect) / Principal Engineer**: 도메인·서비스 경계 분할, 핵심 기술 결정(RFC/ADR)
- **TA (Technical Architect) / 분산시스템 아키텍트**: 고가용성·성능·확장성·통신 구조 설계
- **Frontend Architect / Platform FE**: 대규모 클라이언트 구조, 렌더링·상태·공통 프레임워크 표준
- **DA (Data Architect)**: 전사 논리/물리 데이터 구조, 저장소 계층 및 데이터 흐름 설계

### 5. 구현 · 인터페이스 계약 (Engineering & Contracts)
- **Frontend Engineer (Web / Desktop)**: 웹·데스크톱 클라이언트 구현
- **Mobile Engineer (iOS / Android)**: 모바일 앱 전담 구현
- **Backend / API Engineer**: 핵심 비즈니스 로직, API/이벤트 계약, 트랜잭션 구현
- **DBA (Database Administrator / Engineer)**: 물리 DB 설계·인덱스·파티셔닝·쿼리 튜닝·백업
- **Integration / Interface 전담 엔지니어** *(MES라면 설비·PLC·ERP 연동 전담)*: 외부·레거시·장비 인터페이스 구현

### 6. 데이터 · 계측 · AI (Data, Analytics & AI)
- **Data Engineer**: 로그 수집, ETL/ELT 파이프라인, 데이터 웨어하우스·레이크 구축
- **Data Analyst / Product Analyst**: 이벤트 택소노미, KPI 대시보드, A/B 테스트 분석
- **ML / AI Engineer**: 모델 서빙, RAG·에이전트 런타임, 추론 비용·성능 최적화
- **AI Eval / Research 전담**: 모델·에이전트 품질 평가셋 구축, 벤치마크·안전성 검증

### 7. 보안 · 권한 · 프라이버시 (Security & Privacy)
- **보안 아키텍트 · AppSec 팀**: 위협 모델링, 인증·인가(IAM/멀티테넌시) 구조, 시큐어 코딩 리뷰
- **모의해킹 · 레드팀 (PenTest)**: 취약점 진단, 침투 테스트, 외부 보안 인증(ISMS 등) 대응
- **보안관제 · SecOps 팀**: 침해 탐지, 보안 사고 대응, 비밀키(KMS/Vault)·접근 통제 감사

### 8. 품질 · 검증 (QA & Verification)
- **QA 리드 · QA 엔지니어**: 테스트 계획 수립, 기능·회귀·호환성 검증, 릴리즈 승인
- **SDET (테스트 자동화 엔지니어)**: E2E·통합·계약 테스트 자동화 프레임워크 및 테스트 환경 구축
- **성능 · 부하 테스트 전담**: 대용량 트래픽 부하·스트레스·장애 주입(Chaos) 검증

### 9. 배포 · 인프라 · 운영 · 패치 (DevOps, SRE & Release)
- **네트워크팀 (Network Engineer)**: 방화벽·포트 승인, VPC·DNS·CDN·로드밸런싱·전용선
- **인프라 · 클라우드팀 (System/Cloud Engineer)**: 서버 증설·자원 할당, 클라우드/K8s/IaC, 비용 관리(FinOps)
- **DevOps · 플랫폼 엔지니어링 팀**: CI/CD 파이프라인, 사내 개발 플랫폼, 무중단 배포 자동화
- **SRE (Site Reliability Engineer)**: 관측성(로그·메트릭·트레이싱), SLO·온콜 장애 대응, 런북·포스트모템
- **릴리즈 매니저 · IT 운영팀**: 정기 패치·릴리즈 일정 통제, 배포 승인, OS/미들웨어 유지보수

### 10. 실행 · 일정 · 조직 · 리스크 (Delivery, Org & Risk)
- **PM / TPM (Technical Program Manager)**: 전사 마일스톤(WBS), 다부서 의존성·일정·리스크 조율
- **EM (Engineering Manager)**: 개발 인력·HC/M/M 배분, 채용, 팀 생산성·기술 부채 관리
- **스크럼 마스터 · 애자일 코치**: 팀 협업 프로세스 및 장애물(Blocker) 해소
- **PMO · 감리팀** *(공공·대형 SI)*: 산출물·공정 감리, 검수 기준, 예산·계약 통제
- **이관 · CS · 교육팀 (Change Management)**: Go-Live 이관, 고객·현장 교육, 운영 매뉴얼 배포

---

## 4. 누락 검증용 공식 표준 4선 및 대조 결과 (원문 인용)

> 아래 모든 인용문은 2026-12-03 기준 공식 표준 사이트(`sfia-online.org`) 및 위키백과(영어·한국어판) 실제 원문에서 발췌했으며, 각 인용문 바로 위에 **출처 위치와 클릭 시 바로 이동하는 링크**를 표기했습니다.

### 4-1. 누락 여부를 검증할 수 있는 공식 표준 스팟 4곳

#### ① SFIA 9 (Skills Framework for the Information Age) — 전 세계 IT 직군·역할·스킬 표준
- **위치**: SFIA Foundation 공식 사이트 《SFIA 9》 — **본문 도입부 1번째·3번째·7번째 단락** ([공식 페이지 바로가기](https://sfia-online.org/en/sfia-9) · [전체 프레임워크 뷰](https://sfia-online.org/en/sfia-9/sfia-views/full-framework-view))

> SFIA 9 is the new version of the global skills and competency framework for the digital world - published in October 2024.

> SFIA began as a framework for the ICT community. It has grown into a framework that defines the skills and competencies needed by business and technology professionals who design, develop, implement, manage and protect the data and technology that power the digital world.

> The structure remains unchanged: seven levels of responsibility characterised by generic attributes that describe behavioural factors, along with professional skills and competencies defined at one or more of these levels.

- **핵심 활용**: 6개 대분류 · 140+ 전문 스킬 · 7단계 책임 수준으로 구성되어, **"어떤 전문 부서·전담 직군을 빼먹었는지"** 대조하는 기준 스팟.

---

#### ② ISO/IEC/IEEE 12207 — 소프트웨어 수명주기 프로세스 국제 표준
- **위치**: 영어 위키백과 《ISO/IEC 12207》 — **도입부(Lead) 1번째 단락** ([바로가기](https://en.wikipedia.org/wiki/ISO/IEC_12207)) · **`## Processes` 헤더 1번째 단락** ([섹션 바로가기](https://en.wikipedia.org/wiki/ISO/IEC_12207#Processes))

> ISO/IEC/IEEE 12207 Systems and software engineering – Software life cycle processes is an international standard for software lifecycle processes. Introduced in 1995, it aims to be a primary standard that defines all the processes required for developing and maintaining software systems, including the outcomes and/or activities of each process.

> ISO/IEC/IEEE 12207:2026 divides software life cycle processes into four main process groups: agreement, organizational project-enabling, technical management, and technical processes. Under each of those four process groups are a variety of sub-categories, including the primary activities of acquisition and supply (agreement); configuration (technical management); and operation, maintenance, and disposal (technical).

- **위치**: 영어 위키백과 《ISO/IEC 12207》 — **`## Conformance` 헤더 1번째 단락** ([섹션 바로가기](https://en.wikipedia.org/wiki/ISO/IEC_12207#Conformance))

> Clause 4 describes the document's intended use and conformance requirements. It is expected that particular projects "may not need to use all of the processes provided by this document." In practice, conforming to this standard normally involves selecting and declaring the set of suitable processes. This can be done through either "full conformance" or "tailored conformance".

- **핵심 활용**: 프로젝트 규모에 따라 모든 프로세스를 다 쓰는 게 아니라 **적합한 항목만 취사선택(Tailored conformance)**한다는 공식 기준과, 기획~폐기 전 주기 프로세스 대조 스팟.

---

#### ③ IEEE SWEBOK v4 — 소프트웨어 공학 지식 체계 표준
- **위치**: 영어 위키백과 《Software Engineering Body of Knowledge》 — **`## SWEBOK Version 4` 헤더 1번째 단락 및 1번째 목록(1~18항)** ([섹션 바로가기](https://en.wikipedia.org/wiki/Software_Engineering_Body_of_Knowledge#SWEBOK_Version_4))

> The published version of SWEBOK V4 (Guide to the Software Engineering Body of Knowledge) has these 18 knowledge areas (KAs) within the field of software engineering:
> 1. Software requirements
> 2. Software architecture
> 3. Software design
> 4. Software construction
> 5. Software testing
> 6. Software engineering operations
> 7. Software maintenance
> 8. Software configuration management
> 9. Software engineering management
> 10. Software engineering process
> 11. Software engineering models and methods
> 12. Software quality
> 13. Software security
> 14. Software engineering professional practice
> 15. Software engineering economics
> 16. Computing foundations
> 17. Mathematical foundations
> 18. Engineering foundations

- **위치**: 한국어 위키백과 《소프트웨어 공학 지식 체계》 — **도입부(Lead) 1번째 단락** ([바로가기](https://ko.wikipedia.org/wiki/%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EA%B3%B5%ED%95%99_%EC%A7%80%EC%8B%9D_%EC%B2%B4%EA%B3%84))

> 소프트웨어 공학 지식 체계(SWEBOK)(Software Engineering Body of Knowledge)는 소프트웨어 공학분야에서 일반적으로 받아들여지는 지식을 기술하고있다.

---

#### ④ 한국 ITSQF · KOSA SW기술자 경력관리시스템 — 한국 공공·SI M/M 공식 직무 기준
- **공식 포털 바로가기**:
  - [KOSA 소프트웨어기술자 경력관리시스템](https://career.sw.or.kr/) *(자료실의 『IT 분야 역량체계(ITSQF) 직무기술서』에서 공공·SI 직무 분류 및 M/M 기준 확인)*
  - [한국인공지능·소프트웨어산업협회(KOSA)](https://www.sw.or.kr/)
- **핵심 활용**: 소프트웨어진흥법 기반의 한국 공공·SI 직무 분류(응용SW·시스템SW·임베디드SW·AI SW·정보보호·IT PM·SW아키텍처 등) 대조 스팟. *(SPA 포털 특성상 직무기술서 첨부문서 원문은 위 공식 포털에서 직접 조회)*

---

### 4-2. 공식 표준 대조로 식별한 누락 영역 7가지 (보강 체크포인트)

위 4개 표준을 현재 1~10번 리스트와 대조하면, **"개발 본체 바깥의 앞·중간·뒤 경계"**에 해당하는 아래 7개 영역이 추가로 포착됩니다.

#### 1) 조달 · 구매 · 벤더/외주 관리 (Sourcing & Supplier Management)
- **근거 위치**: 영어 위키백과 《ISO/IEC 12207》 — **`## Processes > ### Agreement processes` 헤더 1번째 단락** ([바로가기](https://en.wikipedia.org/wiki/ISO/IEC_12207#Agreement_processes))

> Here ISO/IEC/IEEE 12207:2026 includes the acquisition and supply processes, which are activities related to establishing an agreement between a supplier and acquirer. Acquisition covers all the activities involved in initiating a project.

- **근거 위치**: SFIA 9 공식 스킬 — **[Sourcing (`SORC`)](https://sfia-online.org/en/sfia-9/skills/sourcing)** · **[Supplier management (`SUPP`)](https://sfia-online.org/en/sfia-9/skills/supplier-management)** 개요 문장

> Managing, or providing advice on, the procurement or commissioning of products and services.

> Aligning the organisation’s supplier performance objectives and activities with sourcing strategies and plans, balancing costs, efficiencies and service quality.

- **보강 포인트**: RFP 작성, 외주·솔루션 벤더 선정, HW/SW 라이선스 구매·조달(Procurement), 외주 SLA·검수 관리.

---

#### 2) 형상 관리 · IT 자산 관리 (Configuration & Asset Management)
- **근거 위치**: SFIA 9 공식 스킬 — **[Configuration management (`CFMG`)](https://sfia-online.org/en/sfia-9/skills/configuration-management)** · **[Asset management (`ASMG`)](https://sfia-online.org/en/sfia-9/skills/asset-management)** 개요 문장 *(및 SWEBOK v4 8번 KA, ISO/IEC 12207 Technical management 5항)*

> Planning, identifying, controlling, accounting for and auditing of configuration items (CIs) and their interrelationships.

> Managing the full lifecycle of assets from acquisition, operation, maintenance to disposal.

- **보강 포인트**: 다수 고객사/공장별 버전·설정(Config) 분기 통제, 릴리즈 형상 감사, HW·SW 라이선스 자산(CMDB/ITAM) 관리.

---

#### 3) 기술 문서화 · 콘텐츠 저작 전담 (Technical Writer · DevRel / DX)
- **근거 위치**: SFIA 9 공식 스킬 — **[Content design and authoring (`INCA`)](https://sfia-online.org/en/sfia-9/skills/content-authoring)** 개요 문장

> Planning, designing and creating content that meets user-centred and organisational needs, encompassing textual information, graphical content and multimedia elements.

- **보강 포인트**: 범용 제품·플랫폼에서 API/SDK 공식 문서, 운영자·사용자 매뉴얼, 개발자 포털을 전담하는 Technical Writer · DevRel/DX 조직.

---

#### 4) 프리세일즈 · 고객 안착 · 다단계 기술 지원 (Pre-sales · CSM · Support)
- **근거 위치**: SFIA 9 공식 스킬 — **[Sales support (`SSUP`)](https://sfia-online.org/en/sfia-9/skills/sales-support)** · **[Customer service support (`CSMG`)](https://sfia-online.org/en/sfia-9/skills/customer-service-support)** 개요 문장

> Providing advice and support to the sales force, customers and sales partners.

> Managing and operating customer service or service desk functions.

- **보강 포인트**: 도입 전 기술 검증(PoC)·제안을 맡는 Pre-sales/Solutions Consultant, 도입 후 안착·갱신을 맡는 CSM, L1~L3 단계별 기술 지원 조직.

---

#### 5) 임베디드 · 실시간 · 시스템 SW / OT 영역
- **근거 위치**: SFIA 9 공식 스킬 — **[Real-time/embedded systems development (`RESD`)](https://sfia-online.org/en/sfia-9/skills/real-time-embedded-systems-development)** 개요 문장 *(및 한국 ITSQF 개발 직군의 응용SW·시스템SW·임베디드SW 분리)*

> Designing and developing reliable real-time software typically within embedded systems.

- **보강 포인트**: 공장 MES·설비(PLC)·IoT·엣지 장비·로봇까지 포괄할 때 분리되는 임베디드/펌웨어·OT·하드웨어 엔지니어.

---

#### 6) 재해 복구 · 사업 연속성 (DR · BCP / Continuity Management)
- **근거 위치**: SFIA 9 공식 스킬 — **[Continuity management (`COPL`)](https://sfia-online.org/en/sfia-9/skills/continuity-management)** 개요 문장

> Developing, implementing and testing a business continuity framework.

- **보강 포인트**: 단순 DB 백업을 넘어 데이터센터 화재·정전·랜섬웨어 시 대체 센터 전환 및 공장·서비스 연속성 확보(DR/BCP 모의훈련 포함).

---

#### 7) 시스템 폐기 · 은퇴 · 수명주기 종료 (Disposal / Sunset)
- **근거 위치**: 영어 위키백과 《ISO/IEC 12207》 — **`## Processes > ### Technical processes` 헤더 목록 14항 및 3번째 단락 마지막 문장** ([섹션 바로가기](https://en.wikipedia.org/wiki/ISO/IEC_12207#Technical_processes))

> The disposal process describes how the system/project will be retired and cleaned up, if necessary.

- **보강 포인트**: 구버전·레거시 서비스 종료(Sunset), 법정 보존 데이터 이관 후 안전한 데이터·계정·하드웨어 완전 파기 절차.

---

## 원문 링크 (Reference Links)

| 출처 | 최신판 / 공식 페이지 링크 | 고정 링크 (`oldid` 등, 2026-12-03 기준) |
| --- | --- | --- |
| SFIA 9 공식 개요 | https://sfia-online.org/en/sfia-9 | https://sfia-online.org/en/sfia-9/sfia-views/full-framework-view |
| SFIA 9 — Sourcing (`SORC`) | https://sfia-online.org/en/sfia-9/skills/sourcing | - |
| SFIA 9 — Supplier management (`SUPP`) | https://sfia-online.org/en/sfia-9/skills/supplier-management | - |
| SFIA 9 — Configuration management (`CFMG`) | https://sfia-online.org/en/sfia-9/skills/configuration-management | - |
| SFIA 9 — Asset management (`ASMG`) | https://sfia-online.org/en/sfia-9/skills/asset-management | - |
| SFIA 9 — Content design and authoring (`INCA`) | https://sfia-online.org/en/sfia-9/skills/content-authoring | - |
| SFIA 9 — Sales support (`SSUP`) | https://sfia-online.org/en/sfia-9/skills/sales-support | - |
| SFIA 9 — Customer service support (`CSMG`) | https://sfia-online.org/en/sfia-9/skills/customer-service-support | - |
| SFIA 9 — Real-time/embedded systems (`RESD`) | https://sfia-online.org/en/sfia-9/skills/real-time-embedded-systems-development | - |
| SFIA 9 — Continuity management (`COPL`) | https://sfia-online.org/en/sfia-9/skills/continuity-management | - |
| 영어 위키백과 《ISO/IEC 12207》 | https://en.wikipedia.org/wiki/ISO/IEC_12207 | https://en.wikipedia.org/w/index.php?title=ISO%2FIEC_12207&oldid=1360837957 |
| 한국어 위키백과 《ISO/IEC 12207》 | https://ko.wikipedia.org/wiki/ISO/IEC_12207 | https://ko.wikipedia.org/w/index.php?title=ISO%2FIEC_12207&oldid=41234784 |
| 영어 위키백과 《Software Engineering Body of Knowledge》 | https://en.wikipedia.org/wiki/Software_Engineering_Body_of_Knowledge | https://en.wikipedia.org/w/index.php?title=Software_Engineering_Body_of_Knowledge&oldid=1361471260 |
| 한국어 위키백과 《소프트웨어 공학 지식 체계》 | https://ko.wikipedia.org/wiki/%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EA%B3%B5%ED%95%99_%EC%A7%80%EC%8B%9D_%EC%B2%B4%EA%B3%84 | https://ko.wikipedia.org/w/index.php?title=%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EA%B3%B5%ED%95%99_%EC%A7%80%EC%8B%9D_%EC%B2%B4%EA%B3%84&oldid=42804321 |
| 한국 KOSA SW기술자 경력관리시스템 (ITSQF) | https://career.sw.or.kr/ | https://www.sw.or.kr/ |
