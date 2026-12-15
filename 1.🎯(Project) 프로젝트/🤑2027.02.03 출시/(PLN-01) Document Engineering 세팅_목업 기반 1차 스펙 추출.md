---
유형: 할일
구역: 1.project
분류:
  - 🤑2027.02.03 출시
주제:
  - document engineering
  - agent design docs 체계화
상태: to do
요약: 기존 Playground·목업 구현물을 경량 Document Engineering(SDD/ADD) 기준 템플릿에 1차 역추출·정규화하여 Agent·백엔드·커널·프론트 등 스펙 기준선(PLN-01)을 세팅
작성일: 2026-12-15
마감: 2026-12-16
커버:
상위: "[[주요 일정]]"
링크:
  - "[[주요 일정]]"
  - "[[ADD(Agent Design Docs)_레퍼조사&양식 생성]]"
  - "[[Rough RFP 및 기능명세서 초안 작성]]"
  - "[[02.03 Task 뽑기]]"
담당:
작성자:
# ── 이외 속성 (유형별 고유값 · 통일 대상 아님) ──
일정: 2026-12-16
시작: 2026-12-15
---

## 작업 목표 & 배경 (`PLN-01` · `12.16` 마일스톤)

- **목표**: `12.16` 마일스톤 **Document Engineering 세팅 완료 (`PLN-01`)** 의 1차 실행 과제로, 이미 개발해 둔 **Playground 및 목업(프로토타입) 구현물**을 문서 스펙 기준 템플릿에 역추출(발라내기)하여 프로젝트의 **단일 정본(SSOT) 스펙 기준선**을 세운다.
- **선공급 역할 (0단계 · 판 깔기)**: 이 작업이 완료되어야 후속 선행 난제·소싱 과제(`POC-01` 멀티 에이전트 ACP 표준화, `POC-02` N×M 제어 OS 커널 패턴, `PLN-04` 전 엔진 13종 Borrow vs Build 판정)가 동일한 인터페이스·계약 문서 위에서 병렬 착수할 수 있다.
- **참고 기준선**: `spec-kit`(마스터 SSOT) + `OpenSpec`(경량 SDD 변경 트랙) + `decisions`(ADR) + `AGENTS.md`(에이전트 규율).

---

## 뭘 해야 하나

### 1. 경량 Document Engineering 정본 구조 & 표준 템플릿 확정
- [ ] **정본 디렉터리 구조 및 문서 계층 인덱스 세팅**
  - `specs/` (영역별 마스터 스펙), `decisions/` (ADR 결정 로그), `contracts/` (인터페이스·스키마 계약), `AGENTS.md` (에이전트 규율)
- [ ] **1차 최소 SDD / ADR 템플릿 확정**
  - 공통 헤더: 목적 · 범위(In/Out of Scope) · As-Is(목업 구현 현황) · To-Be(목표 규격) · 인터페이스 계약 · 미확정 항목(`[확인 필요]`) · 관련 ADR
- [ ] **트랙별 오너 · 일임 경계 합의** 및 발라내기 원칙 고정 (목업 동작 사실과 설계 가설을 명확히 분리 표기)

### 2. 기존 Playground · 목업 기반 1차 스펙 발라내기 (영역별 스펙 맵)

기존에 개발해 둔 Playground/목업 코드에서 실제 동작·구조·인터페이스를 추출하여 아래 스펙 문서군에 1차 매핑한다.

| 스펙 ID | 문서명(안) | 목업에서 발라낼 핵심 내용 | 후속 과제 연계 |
| :--- | :--- | :--- | :--- |
| `SPEC-AGENT` | **Agent & 하네스 스펙** | 5대 전문 하네스(`Research Manager` · `Storyliner` · `Reference Manager` · `Resource Manager` · `Doc Builder`), ACP 어댑터 인터페이스, Invocation·Execution·Presentation 흐름, 컨펌 게이트(사수 확정형 vs 신입 제안형 · Staged/Diff · 출처 강제 규칙) | `POC-01`, `PLN-03` |
| `SPEC-BACKEND` | **백엔드 · 런타임 스펙** | 백그라운드 서버·API 엔드포인트, 세션/계정 연동, 파일 시스템(FS)·캐시·자동 인덱싱, DB/상태 저장, Diff/Undo 형상 관리, 비동기 병렬 처리(다중 에이전트 동시 실행·리소스 락·취소/합류), 로그·관측 체계 | `POC-02`, `PLN-04` |
| `SPEC-KERNEL` | **OS 커널 · 3-Layer 아키텍처 스펙** | Kernal Base 3-Layer 계층 경계(프론트·백·파일·하네스·OS 커널·Runtime), N×M 결합도 → N+M 중재 구조, 공용 Command 인터페이스, UX·하네스 탈부착 규격 | `POC-02` |
| `SPEC-FRONTEND` | **프론트 · IDE · 에디터/렌더러 스펙** | IDE 3단 앱 쉘·패널 토폴로지, 에디터(Tiptap/Handle · 아웃라이너 · 태그/지시어), 렌더러(PDF/Web Overlay · 캔버스 · 2D Diff), OOUX 7대 객체(`DOC`·`BLOCK`·`AGENT TASK`·`ANNOTATION`·`SOURCE/REF`·`TOOLKIT`·`PROJECT`) UI 매핑 | `PLN-04`, UI/UX 역설계 |
| `SPEC-SCHEMA` | **문서 · 확장자 데이터 스키마 스펙** | 주요 포맷/확장자별 스키마(`.outline` · `.vdoc` · `.vstyle` · `.vsyntax` · `.vclip` · `.ref` · `Folder/Workspace`), 양방향 바인딩 및 직렬화·검증 규약 | `PLN-04` |
| `SPEC-INTEGRATION` | **외부 수집(Crawler) · Export 스펙** | Web Crawler 파이프라인(복합/유료 화면 포함), 외부 리소스 수집·변환, Export 모듈 입출력 계약 및 법적/약관 경계 포인트 | `POC-03`, `PLN-04` |
| `SPEC-PLAYGROUND` | **Playground · 실험실 분리 스펙** | 기존 목업을 ① 디자인 목업용 바이브 코딩 ② 하네스 튜닝/최적화 ③ 도메인 사이클 테스트 경계로 분류하고, 제품 코어 승격 대상 vs 실험 유지/폐기 대상 구분 | 전체 개발 트랙 |

### 3. 후속 선행 과제 핸드오프 (`POC-01` · `POC-02` · `PLN-04`)
- [ ] **13종 엔진 목업 현황 인벤토리 정리** (`PLN-04` 입력)
  - 대상: 커널 · FS · 인덱싱 · 크롤러 · 터미널 · Tiptap/Handle · 아웃라이너 · PDF/Web Overlay · Diff/Undo · 캔버스 · ACP · Export · 관측/서버
  - 각 엔진별 현재 목업 구현 방식(자체 구현 / 래핑 / 라이브러리)과 교체 경계 후보 메모
- [ ] **미해결 난제 · 검증 질문 추출**
  - `POC-01`: agy-acp 외 유료 구독(GPT · Claude · Grok 등)·오픈웨이트(Llama 등) 어댑터 연동·토큰 공유·ToS 경계 질문 정리
  - `POC-02`: OS 커널 패턴 및 비동기 병렬 처리(논블로킹 UI · 리소스 락 · 취소/합류) 검증 항목 정리

### 4. 일정표 · 협업 채널 정상화 (`12.16` 동반 작업)
- [ ] 옵시디언 팀 협업 채널에 정본 구조 등록 정상화
  - [ ] Wiki 생성 (스펙 계층 인덱스 연결)
  - [ ] PARA 구역 및 폴더 구조 정상화
  - [ ] Project Task 보드 등록 및 마일스톤(`12.16`) 연계

---

## 완료 기준 (`12.16` 합류 산출물 DoD)

1. 정본 디렉터리 구조 + 문서 계층 인덱스 + `AGENTS.md` + `decisions`(ADR) · 최소 SDD 템플릿 확정
2. 기존 Playground·목업 기반 **1차 스펙 문서 초안** 작성 완료 (`Agent` · `백엔드` · `커널` · `프론트/에디터` · `스키마` · `연동/Playground`, `As-Is`/`To-Be`/`[확인 필요]` 구분)
3. `POC-01` · `POC-02` · `PLN-04` 착수용 인터페이스 기준선 및 검증 질문 목록 핸드오프 완료
4. 협업 채널(Wiki · PARA · Project Task) 등록 정상화 완료

---

## 다음 행동

- [ ] 발라낼 대상 Playground / 목업 레포지토리 및 모듈 목록 확정
- [ ] 경량 SDD 표준 템플릿 1종 확정 (`spec-kit` + `OpenSpec` 기반)
- [ ] 최우선 2개 축 — **Agent 스펙(`SPEC-AGENT`)** · **백엔드 스펙(`SPEC-BACKEND`)** 부터 목업 코드 역추출 1차 착수
- [ ] 나머지 축(`SPEC-KERNEL` · `SPEC-FRONTEND` · `SPEC-SCHEMA` · `SPEC-INTEGRATION` · `SPEC-PLAYGROUND`) 순차 발라내기
- [ ] 추출 과정에서 드러난 미확정 사항을 `decisions`(ADR) 후보 및 `POC-01`/`POC-02`/`PLN-04` 입력으로 이관
