---
유형: 할일
구역: 1.project
분류:
  - 🤑2027.02.03 출시
주제:
  - agent design docs 체계화
상태: 진행중
요약:
작성일: 2026-12-03
마감: 2026-12-03
커버: "[[Software Design Document 종류 (아웃라인 미리보기).svg]]"
상위:
링크:
담당:
  - "[[민규 서]]"
작성자:
  - "[[민규 서]]"
일정:
시작:
---

## 뭘 해야 하나

### 1. 레퍼런스 조사

- BMad Method - 에이전트 드리븐 통합 개발 
	- **[bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD)**
	- https://docs.bmad-method.org/
	- 메인 페이지 key concept![[Pasted image 20261203152427.png]]
- speck-kit - (Spec-Driven Development)
	- https://github.com/github/spec-kit
	- 이건 실제로 한 번 이걸 기준으로 기존 기능을 발라내보라고 해야겠다
	- SSOT, 마스터 설계도
- openSpec - 경량 sdd
	- https://github.com/Fission-AI/OpenSpec
	- spec-kit + openSpec 도 충분히 고려해볼 법
	- 빠른 실행용 피처 브랜치(실험 및 변경 트랙)

### 2. 실제 존재하는 것 리서치

- 소프트웨어 개발 문서 종류
	![[Software Design Document 종류.outline]]
- IEEE 홈페이지 - SWEBOK Version 4 - Download
	- https://www.computer.org/education/bodies-of-knowledge/software-engineering/v4
- Agent 표준 정의 조직 및 2026 기준 리서치
	- ![[Agent 표준 정의 조직 및 2026 기준 리서치.outline]]
- AI 에이전트용 아키텍처·스펙 번들
	- [github/spec-kit](https://github.com/github/spec-kit) (GitHub 공식 스펙 주도 개발 및 AI 에이전트용 아키텍처·명세 템플릿)
	- [agentsmd/agents.md](https://github.com/agentsmd/agents.md) (여러 AI 코딩 에이전트가 공통으로 참조하는 프로젝트 아키텍처/규칙 표준 파일 형식)
	- 

### 3. Definition 정리
- 소프트웨어 아키텍처란?
	- [[소프트웨어 아키텍처 (Software Architecture) — 위키백과 원문 정리]]
- 소프트웨어 기획 시 고려할 사항들
	- [[소프트웨어 기획 시 고려할 영역 (대형 프로젝트 기준)]]
		- 1. 비즈니스 · 제품 (Product & Strategy)
			- 왜, 무엇을 만드는가 (문제·KPI·범위·Non-Goals·정책)
		- 2. 도메인 현실 · 법규 (Domain & Compliance)
			- 현업 규칙·예외 관행·법무/규제·감사 요건
		- 3. 사용자 경험 · 정보 구조 (UX & IA)
			- IA·User Flow·비정상 상태(로딩/오류/Empty)·디자인 시스템
		- 4. 소프트웨어 아키텍처 (Architecture — High-Level)
			- 시스템 경계·모듈 분할·비기능 품질 속성·트레이드오프(ADR)
		- 5. 구현 · 인터페이스 계약 (Engineering & Contracts)
			- 데이터 모델/ERD·API/이벤트 계약·상태 머신·에러 규약
		- 6. 데이터 · 계측 · AI (Data, Analytics & AI)
			- 진실의 원천(SoT)·이벤트 로그/지표·모델/컨텍스트/Eval
		- 7. 보안 · 권한 · 프라이버시 (Security & Privacy)
			- 인증/인가(RBAC/ABAC)·위협 모델링·암호화·비밀 관리
		- 8. 품질 · 검증 (QA & Verification)
			- 수용 기준·테스트 전략(단위/통합/계약/E2E/부하)·릴리즈 게이트
		- 9. 배포 · 인프라 · 운영 · 패치 (DevOps, SRE & Release)
			- IaC·CI/CD·무중단 배포/롤백·관측성·버저닝/정기 패치
		- 10. 실행 · 일정 · 조직 · 리스크 (Delivery, Org & Risk)
			- WBS/의존성·팀 경계·리스크/기술부채·Go-Live 계획
- 현실 제약과 규모 확장 — 전문 부서 · 전담 인력 투입 기준 (1-Depth → 2-Depth)
	- [[소프트웨어 규모 확장과 조직·인력 투입 기준 (2-Depth 분화)]]
		- 관련 정통 개념: Team Topologies(팀 인지 부하) · OBS/RAM(부서·M/M·HC 편성) · DDD Core/Supporting/Generic · Sociotechnical Architecture
		- 1. 비즈니스 · 제품 (2-Depth)
			- PO/PM
			- 사업전략/과금(Pricing) 팀
			- PMM/Growth 팀
			- 서비스 운영기획(Backoffice/CS)
		- 2. 도메인 현실 · 법규 (2-Depth)
			- 현업 SME/도메인 컨설턴트
			- 법무팀(Legal)
			- 컴플라이언스/개인정보보호팀(DPO)
			- 재무/세무팀
		- 3. 사용자 경험 · 정보 구조 (2-Depth)
			- UX 리서처(UXR)
			- 프로덕트 디자이너(UX/IA)
			- 디자인 시스템/UI 디자이너
			- UX 라이터/현지화
			- 접근성(a11y) 전담
		- 4. 소프트웨어 아키텍처 (2-Depth)
			- EA/SA
			- AA/Principal Engineer
			- TA/분산시스템 아키텍트
			- Frontend Architect
			- DA(Data Architect)
		- 5. 구현 · 인터페이스 계약 (2-Depth)
			- Frontend Engineer
			- Mobile Engineer
			- Backend/API Engineer
			- DBA
			- Integration/Interface 전담(설비·PLC·ERP 등)
		- 6. 데이터 · 계측 · AI (2-Depth)
			- Data Engineer
			- Data/Product Analyst
			- ML/AI Engineer
			- AI Eval/Research 전담
		- 7. 보안 · 권한 · 프라이버시 (2-Depth)
			- 보안 아키텍트/AppSec 팀
			- 모의해킹/레드팀(PenTest)
			- 보안관제/SecOps 팀
		- 8. 품질 · 검증 (2-Depth)
			- QA 리드/QA 엔지니어
			- SDET(테스트 자동화)
			- 성능/부하 테스트 전담
		- 9. 배포 · 인프라 · 운영 · 패치 (2-Depth)
			- 네트워크팀(방화벽/포트 승인)
			- 인프라/클라우드팀(서버 증설/IaC)
			- DevOps/플랫폼팀
			- SRE
			- 릴리즈 매니저/IT 운영팀
		- 10. 실행 · 일정 · 조직 · 리스크 (2-Depth)
			- PM/TPM
			- EM(인력·HC/M/M)
			- 스크럼 마스터/애자일 코치
			- PMO/감리팀
			- 이관/CS/교육팀


## 다음 행동

- [ ]
