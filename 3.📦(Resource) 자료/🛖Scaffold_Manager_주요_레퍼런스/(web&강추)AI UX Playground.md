---
유형: 레퍼런스
구역: 3.resource
분류:
  - 🛖Scaffold_Manager_주요_레퍼런스
주제:
  - AX 전용 레퍼런스 도감
  - AI UX Teardowns
  - 제품 역설계 해부
  - AI UX 패턴 라이브러리
  - Composer UX
  - Output & Artifacts UX
  - Human-in-the-Loop
  - Trust & Citations
  - Tradeoff 분석 프레임워크
상태: 검토 중
요약: "일반 이미지·색감·UI/UX 레퍼런스 사이트는 많지만 정작 'AX(AI 경험) 전용'으로 체계화된 곳이 없던 빈자리를 채워주는 희소한 AX 전문 허브. ChatGPT·Claude·Gemini·Perplexity·Manus·Qwen 등 17개 이상 최전선 AI 제품을 45+편의 스크린샷 기반 Teardown으로 해부하고, 모든 화면마다 What works / Push on / Product bet / Tradeoff(Decision·Benefit·Cost) / Takeaway / Copy vs Skip 구조로 설계 의사결정을 뽑아 Pattern(라이브 데모 150+)과 Prompts·SKILL.md까지 직결"
작성일: 2026-12-03
마감:
커버: "[[AIUXPlayground_01_Home_Overview.png]]"
상위:
링크:
  - https://aiuxplayground.com/teardowns
  - https://aiuxplayground.com/
  - https://aiuxplayground.com/patterns
  - https://aiuxplayground.com/teardowns/design-the-composer
  - https://aiuxplayground.com/teardowns/output-artifacts-refinement
  - https://aiuxplayground.com/teardowns/human-in-the-loop
  - https://aiuxplayground.com/teardowns/trust-privacy-settings
  - https://aiuxplayground.com/teardowns/personalization-memory
담당:
  - "[[민규 서]]"
  - "[[Rin]]"
작성자:
  - "[[Antigravity]]"
# ── 이외 속성 (유형별 고유값 · 통일 대상 아님) ──
평가: 강추
---

![[AIUXPlayground_01_Home_Overview.png]]

# 🔍 (web&강추) AI UX Playground — 희소한 'AX 전용' 도감이자 `/teardowns`가 감동인 AI 제품 역설계 허브

> [!important] 🌟 **왜 이 사이트가 유독 희소하고 앞으로 아주 많이 참고해야 하는가? (일반 UI/UX 도감 vs AX 전용 도감)**
> **Dribbble·Behance·Mobbin처럼 '이미지·색감·일반 앱 UI/UX'를 모아둔 디자인 사이트는 차고 넘치지만, 정작 AI 시대의 핵심인 'AX(AI Experience — 컴포저·에이전트 승인·출처 신뢰·사고 과정·동적 결과물)'만 전문적으로 체계화해 둔 레퍼런스 사이트는 거의 없었다.**
> AI UX Playground는 바로 그 빈자리를 가장 실무적으로 채워주는 **희소한 AX 전문 백과사전**이라, 우리 제품(VibeDocStudio)의 AI 인터랙션 기획·설계 전 과정에서 상시 1순위로 꺼내 볼 핵심 창고다.

> [!abstract] 💡 **핵심 가치 선언 (Core Value Promise)**
> **"단순 스크린샷 갤러리(Mobbin 식 캡처 모음)에서 끝나지 않는다. 최전선 AI 제품 17+종의 실제 화면을 '문제 축(Composer · Artifacts · HITL · Citations · Memory)'별로 쪼개고, 화면 1장마다 `What works → Push on → Product bet → Tradeoff(Decision/Benefit/Cost) → Takeaway → Copy vs Skip` 6단 해부 스키마로 제품 의사결정 자체를 꺼내 보여주는 압도적 레퍼런스."**
>
> * **⭐ 핵심 하이라이트 (`/teardowns`)**: https://aiuxplayground.com/teardowns *(45+ screenshot-backed AI UX case studies)*
> * **공식 홈**: https://aiuxplayground.com/ *(운영: Bestfolios 큐레이션 · 뉴스레터 2K+ AI 디자이너·PM 구독)*
> * **패턴 라이브러리 (`/patterns`)**: https://aiuxplayground.com/patterns *(150+ AI UX 패턴 + 브라우저 내 라이브 인터랙티브 데모)*
> * **핵심 벤치마킹 포인트**: ① VibeDocStudio **레퍼런스 역설계(원심분리기) 카드의 표준 해부 포맷**, ② **AI Composer · Output/Artifacts · HITL · Citations** UI 설계 시 즉시 꺼내 보는 실전 비교 창고

---

## 🗺️ 1. AI UX Playground 전체 파이프라인 (Learn → Build) 한눈에 보기

```mermaid
flowchart LR
    subgraph TEARDOWN["🔥 1. /teardowns (핵심 감동 포인트 · 실전 화면 해부)"]
        direction TB
        AXIS["12개 AI UX 핵심 문제 축 × 17+개 최전선 AI 제품\n(Composer · Output/Artifacts · HITL · Citations · Memory 등)"]
        SCHEMA["화면별 6단 고정 해부 스키마\nWhat works · Push on · Product bet · Tradeoff · Takeaway · Copy/Skip"]
        AXIS --> SCHEMA
    end

    subgraph PATTERN["🧩 2. /patterns (재사용 패턴 · 라이브 데모)"]
        direction TB
        DEMO["150+ AI UX 패턴 카드\n(Generative UI · Chat Artifacts · HITL · Spending Limit 등)"]
        LIVE["브라우저 내 인터랙티브 라이브 데모\n(상태·흐름 직접 클릭 검증)"]
        DEMO --> LIVE
    end

    subgraph GUIDE["📘 3. Guides & Glossary (원칙·상태 정리)"]
        G1["Essential Guides\n(AI 기능 출시 전 8대 상태 · Citations UX · Composer UX 등)"]
    end

    subgraph BUILD["🛠️ 4. Build (즉시 실행 아티팩트)"]
        B1["Prompts · SKILL.md · UI Kits · Tools\n(설계 리뷰 프롬프트 & 에이전트 실행 스킬 연결)"]
    end

    TEARDOWN ==>|"패턴 태그 양방향 연결"| PATTERN
    TEARDOWN --> GUIDE
    PATTERN ==>|"실제 제품 구현으로 전환"| BUILD
    GUIDE --> BUILD
```

---

## 🔥 2. 왜 특히 `/teardowns` 페이지가 감동인가? (핵심 강조)

![[AIUXPlayground_02_Teardowns.png]]

일반 UI 레퍼런스 아카이브(Mobbin, Pageflows 등)는 **"화면 캡처를 예쁘게 모아둔 창고"**에 머무르지만, **`aiuxplayground.com/teardowns`**는 **실제 의사결정 분석서(Product Design Teardown)** 수준으로 끌어올렸습니다. 감동 포인트는 정확히 4가지입니다.

### ① '앱별 나열'이 아니라 '12개 AI UX 문제 축(Job/Surface)' 중심의 교차 비교
* ChatGPT, Claude, Gemini, Perplexity, Manus, Qwen, GLM(Z.ai), Kimi, DeepSeek, Grok, Granola, Lovable, Notion AI, Google AI Mode, Google Maps, YouTube, Alexa 등 **17개 이상 최전선 AI 제품**을 하나의 표면에 올려놓되, **실무에서 바로 부딪히는 12개 문제 축**으로 묶어 비교합니다.
* 예컨대 `Composer` 축을 열면 **Qwen(28장) · GLM/Z.ai(26장) · Kimi(26장) · Manus(20장) · Claude(17장) · DeepSeek(12장)**을 같은 기준으로 나란히 비교할 수 있어, *"단순 입력창을 어떻게 멀티모달·에이전트·스킬·모델 선택기까지 확장하면서도 첫 화면을 조용하게 유지했는지"*가 한눈에 들어옵니다.

### ② 모든 화면(Screen)마다 박혀 있는 '6단 고정 해부 스키마' — 진짜 압권
각 Teardown 내부로 들어가면 단순히 "이 버튼이 예쁘다" 수준이 아니라, **단계별 화면 캡처마다 예외 없이 아래 6개 슬롯으로 설계 의도를 해체**합니다.

| 순서 | 해부 슬롯 | 담아내는 내용 (실제 Claude · Manus · ChatGPT Teardown 실측) |
| :---: | --- | --- |
| **1** | **`What works`** | 이 화면에서 실제로 통하는 구체적 UX 기법 *(예: Claude 첫 화면에 툴 용어를 숨기고 Starter pills로 작업을 안내하되, 우측에 모델·Effort를 선노출해 비용 투명성 확보)* |
| **2** | **`What we would push on`** | 맹목적 찬양을 막는 **날카로운 비판·개선 압박** *(예: Starter pills와 `+` 메뉴가 두 개의 현관문이 되어 신규 사용자가 스킬·커넥터를 영영 못 발견할 위험, Mic와 Waveform 아이콘 구분 모호)* |
| **3** | **`Product bet`** | UI 뒤에 숨은 **제품·비즈니스 베팅 가설** *(예: Anthropic이 별도 업셀 배너 대신 입력 전 모델·Effort 투명성으로 Pro/Max 업그레이드를 자연 유도)* |
| **4** | **`Tradeoff` (`Decision \| Benefit \| Cost`)** | **3컬럼 트레이드오프 표** — *"무엇을 결정했고, 무엇을 얻었으며, 그 대가로 무엇을 치렀는가"*를 강제 명시 |
| **5** | **`Takeaway` + `Pattern:` 링크** | 다른 제품에 바로 이식할 **1줄 설계 원칙** + 대응하는 추상 패턴(`/pattern/...`) 양방향 링크 |
| **6** | **최종 판정: `Copy this` vs `Skip this`** | Teardown 말미에 **"그대로 가져가라(Copy)" vs "따라 하지 마라(Skip)"**를 칼같이 분리 |

> [!tip] ⭐ **왜 이게 레퍼런스 리서치의 완성형인가?**
> 스크린샷만 보면 *"그럴싸해 보이니까 우리도 넣자"*는 맹목적 모방으로 빠지기 쉽지만, **`Product bet`(왜 저 회사가 저걸 택했나) + `Tradeoff`(무슨 비용을 치렀나) + `Copy vs Skip`(우리한테 맞나)**이 화면마다 붙어 있어서 **레퍼런스 역공학의 품격이 완전히 다릅니다.**

### ③ 에이전트·비결정적 AI 제품 고유의 난제를 정면으로 다룸
* 전통 웹/앱 UX 갤러리에는 없는 **2026년 AI 에이전트 특유의 핵심 난제**를 별도 축으로 집중 해부합니다:
  * **Output & Artifacts** — 스레드 안에서 대화와 산출물(파일·표·프리뷰·Generative UI)을 컨텍스트 전환 없이 반복 수정·납품하는 방식 (`Manus 10장` · `ChatGPT Intelligent UI 16장` · `Gemini 18장` · `Qwen 18장` · `Claude 12장`)
  * **Human in the Loop (HITL)** — 되돌리기 어려운 행동(예약·메일 발송·외부 커넥터 호출) 전에 **한계를 먼저 선언하고, 구조화 질문 → 편집 가능한 초안 카드 → 사용자 승인/핸드오프**로 통제하는 방식 (`ChatGPT 10장` · `Gemini 6장` · `Perplexity 4장`)
  * **Trust & Citations** — 인라인 칩·팝오버·출처 패널로 검증 가능성을 여는 방식 (`ChatGPT 8장` · `Perplexity`)
  * **Personalization & Memory** — 장기 메모리와 개인화 설정의 투명성 (`Claude` · `ChatGPT` · `Perplexity`)

### ④ 최신 업데이트 속도 (2026년 실전 제품 기준 유지)
* Claude(Sonnet 4.6 · Effort 토글 · Skills 서브메뉴), Manus(에이전트 실행 Trace · 파일 편집 카드 · 녹음 캡처 전용 서피스), Granola(봇 없는 온디바이스 회의록), Qwen·Kimi·GLM 등 **2026년 중·하반기 최신 UI까지 지속적으로 갱신**되어 현업 기준선으로 바로 쓸 수 있습니다.

---

## 🧩 3. `/patterns` — 150+ AX 패턴 & 프레임워크 도감

![[AIUXPlayground_03_Patterns.png]]

* **11개 AX 전용 카테고리**: `Trust` · `Chatbot` · `Agents` · `Onboarding` · `Inputs` · `Outputs` · `Design Tools` · `Commerce` · `Collab` · `Audio` · `Performance`
* **거시적 프레임워크(`Frameworks`) + 미시적 패턴(`Patterns`)**:
  * 상단에 `Agentic UX`, `Chat UX`, `Trust Scaffolding` 같은 큰 설계 틀을 두고, 아래에 `Citation(nasa.gov +1)`, `Thought(사고 과정 노출)`, `Permission(Read mail: Allowed / Send mail: Ask first)`, `Suggest / Confirm / Execute` 같은 세부 패턴을 브라우저 내 라이브 데모와 함께 제공합니다.

---

## 📋 4. `/teardowns` 핵심 문제 축 & 바로가기 인덱스

VibeDocStudio / 에이전트 제품 설계 시 바로 꺼내 볼 핵심 Teardown 축 정리입니다.

| 우선순위 | 문제 축 (Category) | 핵심 질문 | 대표 Teardown 딥링크 |
| :---: | --- | --- | --- |
| **1순위** | **Composer** | 기본 입력창의 단순함을 지키면서 어떻게 모델·모드·스킬·첨부까지 확장하는가? | [전체](https://aiuxplayground.com/teardowns/design-the-composer) · [Claude (17장)](https://aiuxplayground.com/teardowns/claude/composer) · [Manus (20장)](https://aiuxplayground.com/teardowns/manus/composer) · [Qwen (28장)](https://aiuxplayground.com/teardowns/qwen/composer) · [Kimi (26장)](https://aiuxplayground.com/teardowns/kimi/composer) |
| **1순위** | **Output & artifacts** | 채팅 스레드 안에서 파일·표·프리뷰·Generative UI를 어떻게 반복 편집하고 납품하는가? | [전체](https://aiuxplayground.com/teardowns/output-artifacts-refinement) · [ChatGPT Intelligent UI (16장)](https://aiuxplayground.com/teardowns/chatgpt/intelligent-ui) · [Manus (10장)](https://aiuxplayground.com/teardowns/manus/output) · [Gemini (18장)](https://aiuxplayground.com/teardowns/gemini/output) · [Claude (12장)](https://aiuxplayground.com/teardowns/claude/output) |
| **1순위** | **Human in the loop** | 파급력이 큰 에이전트 행동을 명확화 질문·승인 카드·툴 권한으로 어떻게 게이팅하는가? | [전체](https://aiuxplayground.com/teardowns/human-in-the-loop) · [ChatGPT (10장)](https://aiuxplayground.com/teardowns/chatgpt/human-loop) · [Gemini (6장)](https://aiuxplayground.com/teardowns/gemini/human-loop) · [Perplexity (4장)](https://aiuxplayground.com/teardowns/perplexity/human-loop) |
| **2순위** | **Trust & citations** | 출처 칩·팝오버·원문 연결로 AI 출력의 신뢰성과 검증성을 어떻게 설계하는가? | [전체](https://aiuxplayground.com/teardowns/trust-privacy-settings) · [ChatGPT Citations](https://aiuxplayground.com/teardowns/chatgpt/citations) · [Perplexity Citations](https://aiuxplayground.com/teardowns/perplexity/citations) |
| **2순위** | **Personalization & memory** | 에이전트의 메모리·선호·컨텍스트를 사용자가 어떻게 보고 통제하는가? | [전체](https://aiuxplayground.com/teardowns/personalization-memory) · [Claude](https://aiuxplayground.com/teardowns/claude/personalization) · [ChatGPT](https://aiuxplayground.com/teardowns/chatgpt/personalization) · [Perplexity](https://aiuxplayground.com/teardowns/perplexity/personalization) |
| **3순위** | **Onboarding · Model/Mode · Pricing · Vertical** | 첫 가치 도달(Onboarding), 모델/모드 선택 추상화, 과금, 회의록/검색 등 특화 UX | [Onboarding](https://aiuxplayground.com/teardowns/ai-onboarding-first-value) · [Model & Mode](https://aiuxplayground.com/teardowns/model-mode-selection) · [Granola 회의록](https://aiuxplayground.com/teardowns/granola/meeting-notes) · [Pricing](https://aiuxplayground.com/teardowns/pricing-upgrade) |

---

## 🎯 5. VibeDocStudio / Scaffold Manager 적용 시사점

```text
┌──────────────────────────────┬────────────────────────────────────────┬──────────────────────────────┐
│   1. Evidence (원본 화면)     │   2. 6단 Teardown 해부 카드 스키마      │   3. 재사용 패턴 & 에이전트   │
│                              │                                        │                              │
│ • 실제 제품 멀티스크린 캡처   │ • What works (통하는 지점)             │ • Pattern (추상 UI/UX 패턴)  │
│   (예: 10~28장 단위 흐름)    │ • What we would push on (한계/비판)    │ • SKILL.md / ADD 규칙으로    │
│ • 문제 축 태그               │ • Product bet (제품·사업 가설)         │   즉시 승격 (Copy this만!)   │
│   (Composer / HITL / Output) │ • Tradeoff [Decision | Benefit | Cost] │ • Skip this는 안티패턴 가드  │
│                              │ • Takeaway ➔ [Copy this / Skip this]   │   레일로 박제                │
└──────────────────────────────┴────────────────────────────────────────┴──────────────────────────────┘
```

### 1) 우리 레퍼런스 분석(역설계) 출력 포맷의 골든 스탠다드로 채택
* 앞으로 우리가 경쟁 제품이나 UI 레퍼런스를 뜯을 때, 단순 기능 나열 대신 AI UX Playground의 **6단 해부 스키마(`What works` · `Push on` · `Product bet` · `Tradeoff 표` · `Takeaway` · `Copy vs Skip`)**를 그대로 레퍼런스 분석 템플릿/스킬에 이식하면, 감상문이 아니라 **의사결정 자산**이 축적됩니다.

### 2) VibeDocStudio 핵심 UI 4대 영역 설계 전 필수 대조 창고
* 지금 개발 중인 **AI Composer(스킬·첨부·모델/모드 노출)**, **Output/Artifacts(캔버스/문서 인스레드 반복 편집)**, **Human-in-the-Loop(파괴적 수정·외부 툴 실행 전 승인 게이트)**, **Citations(원본 증거 BBox·출처 칩)**를 설계할 때, 맨땅에서 고민하기 전에 해당 축의 Teardown 3~5개만 훑어도 **검증된 패턴과 함정(`Skip this`)**을 10분 만에 확보할 수 있습니다.

### 3) `Learn(Teardown → Pattern)` → `Build(Prompts · SKILL.md · UI Kits)` 구조의 동형성
* 사이트 전체가 **"실제 화면 증거(Teardown) → 추상 패턴(Pattern) → 에이전트 실행 규격(`SKILL.md`/Prompt)"**의 3단 사다리로 이어져 있습니다. 이는 우리가 구축하려는 **원본 레퍼런스 → 스캐폴드/컴포넌트 패턴 → ADD/에이전트 스킬** 파이프라인과 정확히 같은 방향입니다.

### 4) `Agentic Design` · `The Shape of AI`와의 AX 3종 세트 활용
* **이론·용어 규격**: `Agentic Design` (엔지니어링·아키텍처 표준 용어)
* **시각적 큰 그림**: `The Shape of AI` (6대 AI UX 패턴 분류)
* **실전 제품 해부·즉시 복제**: **`AI UX Playground`** (일반 UI/UX 도감에는 없는 AX 실무 밀착형 · 상시 즐겨찾기 1순위)
