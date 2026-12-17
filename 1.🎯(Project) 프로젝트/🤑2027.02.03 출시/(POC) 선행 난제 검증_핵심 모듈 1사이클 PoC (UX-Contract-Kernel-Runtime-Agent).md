---
유형: 할일
구역: 1.project
분류:
  - 🤑2027.02.03 출시
주제:
  - PoC
  - Contracts
  - Kernel
  - ACP
  - Web Crawler
상태: 진행중
요약: 전체 구현이 아닌 핵심 모듈 소수만 추려 UX–Contract–Kernel–Runtime–Agent 1사이클을 관통 검증하고, POC-03(복합·유료화면 Web Crawler 가능성·견적 판정)을 마무리하는 선행 난제 검증 카드
작성일: 2026-12-17
마감: 2026-12-18
커버: "[[계층별 프로토콜 정리 (아웃라인 미리보기).svg]]"
상위: "[[주요 일정]]"
링크:
  - "[[주요 일정]]"
  - "[[(PLN-01) Document Engineering 세팅_목업 기반 1차 스펙 추출]]"
  - "[[contracts 유형]]"
  - "[[01. base-primitives-contract]]"
  - "[[02. filesystem-vault-contract]]"
  - "[[00. Pro-Tool UI 아키텍처 및 Contracts 접합 기준]]"
담당:
  - "[[민규 서]]"
작성자:
  - "[[민규 서]]"
일정:
시작: 2026-12-17
---
![[계층별 프로토콜 정리.outline]]


## 작업 목표 & 배경 (`선행 난제 검증 완료` · `12.18` 마감)

- **원문 마일스톤**: `[12.19] 선행 난제 검증` — 선행 난제 검증 완료 (`ACP · OS 커널 · 크롤러 PoC`)
- **목표 일정**: `2026-12-17 ~ 2026-12-18` (18일 완료 기준)
- **핵심 원칙 (Vertical 1-Cycle PoC)**:
  - 전체 기능이나 40개 서비스를 구현하지 않는다.
  - **핵심 모듈 소수만 추려서 `UX → Contract → Kernel → Runtime → Agent` 전체 구간을 1사이클 끝까지 돌려보는 것**이 본 카드의 핵심 목표다.
  - 동시에 미결 선행 리스크인 **`POC-03` (법적 준수 · 복합/유료화면 Web Crawler)** 의 가능성·약관 경계·대체 우회안 및 1차 견적 판정을 완료한다.

---

## 뭘 해야 하나

### 1. 핵심 모듈 1사이클 관통 PoC (`UX ↔ Contract ↔ Kernel ↔ Runtime ↔ Agent`)

전체 구현을 피하고 **대표 모듈 2~3개 + 대표 서브에이전트 1개**만 선정해 5개 계층을 수직 관통한다.

| 계층 | 이번 1사이클 검증 대상 (최소 슬라이스) | 확인 포인트 |
| :--- | :--- | :--- |
| **UX** | 최소 쉘 슬롯(`LYT_*`) + 대표 파츠 1~2개(`FileExplorer` · `Outline` 또는 `PDF` 1종) + 접합 Hook | JSX가 구현체·전송 배관을 모르고 6대 상태 ViewModel로만 동작하는지 |
| **Contract** | `01. Base Primitives` · `02. FileSystem/Vault` + 최소 `Command` · `Tool` · `KernelEffect` 경계 | 구현체 교체(`MemoryFS` ⇄ `LocalNodeFS`) 및 Mini-TCK 자동 통과 여부 |
| **Kernel** | `Workbench Kernel`(경량 DI · Effect 투영) ↔ `Agent Kernel`(Tool Tier 0~3 · `writeScope` · Staged/Gate) | 2-Kernel 경계가 UI/LLM을 격리하고 안전 규칙을 기계 집행하는지 |
| **Runtime** | Electron Main(로컬 FS/IPC) ↔ 독립 FastAPI(Google ADK + ACP SDK / API Key 분기) | 드라이버(`ADK` ⇄ `ACP`) 또는 모델 교체 시 동일 기능 유지 여부 |
| **Agent** | 대표 서브에이전트 1종(축소 `research` 흐름) + 공용 MCP 도구 | 파일 생성/정리 → 마킹/아웃라인 매핑 → Staged 제안/Presentation Cue 1회 완주 |

- [ ] **1사이클 대상 모듈 컷라인 확정** (딱 2~3개 모듈 + 서브에이전트 1개로 범위 동결)
- [ ] **UX ↔ Contract 접합 검증**: 접합 Hook(`use*.ts`)이 Contract `ErrorCode`를 6대 상태로 번역하는지 확인
- [ ] **Contract ↔ Kernel ↔ Runtime 관통 검증**: Electron IPC ↔ 독립 FastAPI 구간에서 요청·취소(`CancellationToken`)·`KernelEffect` 스트리밍 확인
- [ ] **Runtime ↔ Agent 드라이버 교체 검증**: Google ADK(API Key)와 ACP SDK 양쪽에서 동일한 MCP 도구 + 게이트로 같은 1사이클 수행 확인
- [ ] **회귀 · 병목 메모 정리**: 실제 돌려보며 발견한 계약 구멍 · 불필요한 추상화 · 수정 필요 지점 기록

### 2. `[POC-03]` 법적 준수 · 복합/유료화면 Web Crawler 견적 및 가능성 판정

- **ID**: `POC-03`
- **선결 과제**: `PLN-01`, `POC-01`
- **유형**: 선행 스파이크 / 자율 일임 *(견적 안 나온 최대 기술 리스크 조기 판정)*
- **선공급 조건**: 경량 Document Engineering 판 깔기 · 멀티 에이전트(ACP) 구독 공유·등록 표준화 PoC *(최우선 선행)*
- **합류 산출물**: 유료 구독 화면 · 복합 웹 크롤링의 법적/약관 경계 확인 및 1차 구현 가능 범위 · 공수 견적서
- [ ] **확인하기**: 유료 결제 시스템 화면 크롤링의 법적·약관(ToS) 리스크 및 대체 우회안 판정 (예: 사용자 브라우저 세션 기반 수동 클리핑 · 공개/허용 소스 우선 · 로컬 캡처/PDF 변환 우회 등)
- [ ] **1차 구현 가능 범위 & 공수 견적서 정리**: 허용 가능 범위와 제외 범위(Cutline) 명시

---

## 범위 가드레일 (Non-Goals)

1. **전체 구현 금지**: VS Code 척추 전체(40개 서비스)나 모든 탭 편집기를 한 번에 만들지 않는다.
2. **서브에이전트 확장 금지**: 6개 서브에이전트를 다 만들지 않고 대표 1개 흐름으로만 1사이클을 증명한다.
3. **시각 폴리싱 금지**: 픽셀 단위 디자인 마감보다 **계층 간 데이터·명령·이펙트·에러가 실제로 매끄럽게 흐르는지** 검증을 최우선으로 둔다.

---

## 완료 기준 (`12.18` DoD)

1. 추려낸 최소 모듈 조합으로 **`UX → Contract → Kernel → Runtime → Agent → UX(투영)` 1사이클이 실제로 끝까지 동작**함
2. `ADK(API Key)` ↔ `ACP SDK` 전환 및 `MemoryFS` ↔ `LocalNodeFS` 교체 시 상위 코드 변경 없이 동작함을 확인
3. `POC-03` 유료/복합 화면 웹 크롤링의 법적·약관 경계, 대체 우회안, 1차 구현 범위 및 공수 견적 판정 완료
4. 1사이클 검증 과정에서 드러난 Contract/Kernel 보완 포인트를 스펙(`contracts/` · `ui-architecture/`)에 피드백 반영

---

## 다음 행동

- [ ] 1사이클에 올릴 최소 모듈 조합(예: `FileExplorer` + `Outline` + 축소 `research`) 10분 내 확정
- [ ] `01` · `02` Contract 스크립트를 기반으로 최소 `Workbench Kernel` ↔ `Agent Kernel` 1사이클 스파이크 실행
- [ ] `POC-03` 법적/약관 경계 및 우회안 조사 후 1차 견적 판정 메모 작성
