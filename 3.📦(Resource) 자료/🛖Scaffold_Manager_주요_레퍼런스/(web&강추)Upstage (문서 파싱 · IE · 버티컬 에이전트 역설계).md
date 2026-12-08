---
유형: 레퍼런스
구역: 3.resource
분류:
  - 🛖Scaffold_Manager_주요_레퍼런스
주제:
  - 문서 파싱 (Document Parse)
  - 스키마 기반 추출 (Information Extract)
  - Visual Grounding (좌표 보존)
  - 교차 문서 불일치 감지 (Mismatch Flagging)
  - 차트-투-테이블 변환
  - 버티컬 문서 에이전트
상태: 검토 중
요약: "PDF·스캔·HWP·복잡한 표·차트를 좌표(BBox)까지 살려 구조화하는 Document Parse와, 정의된 스키마대로 핵심 값만 뽑는 Information Extract를 기반으로, 보험·금융·의료·제조 등 고위험(High-Stakes) 문서 업무에서 '흩어진 파일 교차 대조 → 불일치(Mismatch) 자동 적발 → 의사결정용 Complete File 생성'까지 확장한 업스테이지(Upstage) 분석 및 VibeDocStudio 적용 아이디어"
작성일: 2026-12-07
마감:
커버: "[[Upstage_02_Document_Parse.png]]"
상위:
링크:
  - https://www.upstage.ai/
  - https://www.upstage.ai/products/document-parse
  - https://www.upstage.ai/solutions/insurance
담당:
  - "[[민규 서]]"
  - "[[Rin]]"
작성자:
  - "[[Antigravity]]"
# ── 이외 속성 (유형별 고유값 · 통일 대상 아님) ──
평가: 강추
---

![[Upstage_02_Document_Parse.png]]

# 🧩 (web&강추) Upstage — 문서 파싱(DP)에서 '교차 검증 · 의사결정 파일'까지 확장한 Document AI 해부

> [!abstract] 💡 **핵심 분석 요약 (Core Insight)**
> **"업스테이지는 단순히 'PDF 글자를 잘 읽는 OCR/파싱 회사'에 머물지 않았다. `Document Parse(전체 구조화 + 좌표 보존)` → `Information Extract(스키마 기반 핵심 값 추출)` → `Upstage Studio(흩어진 문서 간 불일치 적발 & 완결 파일 생성)`의 3단 사다리로 올라타며, 파싱 기술을 '실수하면 돈이 새는 고위험(High-Stakes) 문서 업무'의 핵심 엔진으로 바꿨다."**
>
> * **공식 사이트**: https://www.upstage.ai/
> * **핵심 제품 3축**: `Document Parse` (구조화 파싱) · `Information Extract` (스키마 JSON 추출) · `Solar LLM` (+ `Upstage Studio` 버티컬 에이전트)
> * **핵심 타겟 산업**: Insurance(보험) · Finance(금융) · Healthcare(의료) · Manufacturing(제조)
> * **핵심 벤치마킹 포인트**: ① **2단 파이프라인(`DP → IE`)의 VibeDocStudio 슬롯 자동 채우기 이식**, ② **차트→표 역변환 & 좌표 보존(`data-coord`)**, ③ **다중 원천 문서 간 `Mismatch(불일치/누락)` 자동 적발 킬러 기능**

---

## 🗺️ 1. Upstage Document AI 3단 아키텍처 한눈에 보기

```mermaid
flowchart LR
    subgraph RAW["📄 1. 비정형 원천 문서 (Input)"]
        DOCS["PDF · 스캔 이미지 · HWP · Office\n(선 없는 표 · 페이지 걸친 표 · 차트 · 체크박스)"]
    end

    subgraph DP["🔍 2. Document Parse (전체 구조화 + 좌표)"]
        direction TB
        OCR["고속 OCR + Visual Grounding\n(모든 요소의 BBox 좌표 data-coord 보존)"]
        VLM["VLM Enhanced 모드\n차트 → HTML table 역변환 · 다이어그램 요약 · 체크박스 상태"]
        OCR --> VLM
    end

    subgraph IE["🎯 3. Information Extract (스키마 핀포인트 추출)"]
        SCHEMA["사용자/업무 JSON 스키마 기반\n필요한 Key-Value + 원본 출처 좌표만 정확히 추출"]
    end

    subgraph AGENT["⚖️ 4. Upstage Studio (버티컬 교차 검증 에이전트)"]
        CHECK["흩어진 파일들(청구서·약관·영수증) 교차 대조\n→ 불일치(Mismatch)·중복·누락 자동 플래그\n→ 사람은 최종 결정만 (Complete File)"]
    end

    RAW --> DP ==>|"내부 전처리 엔진으로 직결"| IE ==>|"업무 의사결정 자동화"| AGENT
```

---

## 📸 2. 화면으로 보는 업스테이지의 핵심 역량

### ① `Document Parse` — 단순 텍스트 추출이 아닌 '좌표 + 차트→표' 정밀 구조화
![[Upstage_02_Document_Parse.png]]

* **캡처 화면의 결정적 디테일**:
  * 좌측의 복잡한 막대 차트가 포함된 감사 보고서 PDF를 우측에서 **`<figure data-category='chart' data-coord='top-left:(118,157); bottom-right:(900,393)'>`** 태그와 함께 **차트 안의 수치를 실제 `<table><tr><th>...` 데이터 표로 역변환**해 냅니다.
* **실무 문서 파싱에서 진짜 어려운 4가지를 정면 해결**:
  1. **선 없는 표 & 여러 페이지에 걸친 표**의 행·열 구조 보존
  2. **차트/그래프 이미지 → 구조화된 수치 표 + 자연어 요약** 변환
  3. **체크박스(`☑ / ☐`)**의 체크 여부 정확한 인식
  4. **한국어 HWP · 다단(Multi-column) 문서**의 자연스러운 읽기 순서(Reading Order) 복원

---

### ② `Upstage Studio (Insurance)` — 파싱을 넘어 "불일치 적발 & 완결 파일"로 가치 점프
![[Upstage_03_Insurance_Solution.png]]

* **파싱 API만 팔면 단가 경쟁에 빠진다**:
  * 업스테이지는 보험 솔루션 페이지에서 "우리 OCR 정확도가 99%입니다"라고 말하지 않습니다. 대신 **`"Know every risk. Move on every file."`** / **`"$1.27M in overbilling and duplicate claims found this month"`**처럼 **고객이 실제로 돈을 아끼고 리스크를 막는 결과**로 말합니다.
* **핵심 UX 문구**:
  * *"Upstage Studio agents connect your claims, policies, and bills and **flag each mismatch** before you pay."*
  * *"From scattered files to a clear decision — **You decide. Agents do everything else.**"*

---

### ③ 전사 포지셔닝 — High-Stakes(고위험) 산업군 집중 공략
![[Upstage_01_Home_Overview.png]]

* 삼성카드, LG전자, AIA, HD현대, HMM, 한화 등 **문서 오류 한 건이 큰 금전적·법적 손실로 이어지는 엔터프라이즈(보험·금융·의료·제조)**를 전면에 배치하고, Cloud / API / On-Prem(보안 폐쇄망) 배포까지 열어두었습니다.

---

## 💡 3. VibeDocStudio가 업스테이지에서 뽑아먹을 핵심 아이디어 4가지

우리는 파싱 API 회사가 아니라 **문서 제작 스튜디오**이지만, 업스테이지의 **`DP → IE → Mismatch Flagging`** 흐름에서 바로 써먹을 킬러 아이디어가 4개 나옵니다.

### 아이디어 ① `DP → IE` 2단 구조를 우리 '슬롯(Slot) 자동 채우기' 엔진으로 이식
* 업스테이지에서 `Information Extract`가 내부적으로 `Document Parse`를 전처리기로 쓰듯, VibeDocStudio도 **2단 파이프라인**으로 슬롯을 채우면 정확도가 폭발합니다:
  1. **1단계 (자료 적재 시)**: 사용자가 `Resource Manager`에 PDF·HWP·스캔본을 던지면 백그라운드에서 **계층 구조 + 모든 블록의 BBox 좌표(`data-coord`)**로 파싱해 저장.
  2. **2단계 (문서 작성 시)**: 현재 열린 `.vdoc`의 **빈 슬롯 정의(예: 사업명, 총예산, 추진기간, 핵심 KPI)**를 그대로 추출 스키마(JSON Schema)로 삼아, 원천 자료에서 **정확한 값 + 원본 좌표(Citation)**를 한 번에 쏙쏙 뽑아 채움.

### 아이디어 ② 킬러 기능 — `다중 문서 교차 불일치 감지 (Cross-Document Mismatch Flagger)`
* 업스테이지 보험 에이전트가 *청구서 × 약관 × 영수증*을 대조해 불일치를 잡듯, 실무 문서 작성에서도 **가장 치명적인 실수는 '자료 간 숫자·조건 불일치'와 '요구사항 누락'**입니다.
* VibeDocStudio에 **`[교차 검증]`** 버튼을 넣으면:
  * *"참고자료 A(재무제표)에는 매출 120억인데, 본문 요약표에는 115억으로 적혀 있습니다 (클릭 시 양쪽 BBox 동시 하이라이트)"*
  * *"발주처 RFP PDF의 필수 제출 항목 7개 중 4번(보안 관리 방안)이 현재 초안에 빠져 있습니다"*
  * 이런 **실수 방지 안전망**이 붙는 순간, 단순 AI 글쓰기 툴을 넘어 **실무자가 믿고 결제하는 검수 도구**가 됩니다.

### 아이디어 ③ PDF 속 '차트/그래프 이미지'를 우리 `.vdoc` 표로 바로 가져오기 (`Chart-to-Table`)
* 실무자가 참고 PDF에서 가장 복사하기 괴로운 게 **이미지로 박힌 표와 그래프 수치**입니다.
* 업스테이지의 Enhanced Mode처럼 원천 PDF의 **차트/스캔 표를 인식해 편집 가능한 `.vdoc` 테이블 데이터로 자동 변환**해 주면, 사용자는 참고 PDF의 차트를 드래그해서 내 보고서 표 슬롯에 툭 던져 넣는 마법 같은 경험을 하게 됩니다.

### 아이디어 ④ Upstage Document Parse API의 실전 백엔드 플러그인 활용 검토
* 특히 한국 시장은 **HWP(한글) · 복잡한 병합 표 · 스캔 공문서** 비중이 압도적으로 높습니다.
* 우리가 밑바닥부터 HWP/스캔 표 OCR 모델을 직접 학습시키는 대신, 일반 텍스트/디지털 PDF는 로컬 경량 파서(`docstruct-engine` / `pymupdf`)로 무료 처리하고, **고난도 스캔 PDF·복잡한 표·HWP가 들어올 때만 Upstage Document Parse API를 선택적 고급 파서(Enhanced Mode)로 붙이는 하이브리드 전략**이 개발 속도·품질 면에서 매우 합리적입니다.
