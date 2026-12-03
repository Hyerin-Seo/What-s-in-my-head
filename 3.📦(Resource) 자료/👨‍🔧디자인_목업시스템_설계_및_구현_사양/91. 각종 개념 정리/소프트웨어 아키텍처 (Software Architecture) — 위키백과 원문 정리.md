---
유형: 자료
구역: 3.resource
분류:
  - 👨‍🔧디자인_목업시스템_설계_및_구현_사양
주제:
  - 소프트웨어 아키텍처
  - Software Architecture
  - 다층 구조
  - ISO/IEC 42010
  - 4+1 뷰 모델
  - IEEE 1016 SDD
  - C4 모델
상태:
요약: 위키백과(한국어·영어판) 원문 인용과 정확한 헤더·단락 위치 표기를 기반으로 정리한 소프트웨어 아키텍처, 계층(Multitier), 관점(View/4+1), 줌 레벨(C4), 국제 문서 표준(ISO/IEC 42010 · IEEE 1016) 개념 노트
작성일: 2026-12-03
마감:
커버:
상위:
링크:
  - https://ko.wikipedia.org/wiki/%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EA%B5%AC%EC%A1%B0
  - https://en.wikipedia.org/wiki/Software_architecture
담당:
작성자:
  - "[[Antigravity]]"
---

# 소프트웨어 아키텍처 (Software Architecture) — 위키백과 원문 정리

## 왜 지금 '소프트웨어 아키텍처'를 다시 짚어야 할까?

설계 문서를 직접 만들거나 `arc42`, `ADD`, `SDD` 같은 레퍼런스를 조사하다 보면 **"소프트웨어 아키텍처"**라는 말이 끊임없이 등장합니다. 하지만 막상 한 걸음 들어가면 아래 질문 앞에서 경계가 흐려지기 쉽습니다.

- *"프론트엔드·백엔드·DB 중 어느 쪽 이야기인가, 아니면 다 묶인 상위 개념인가?"*
- *"기능·코드 설계(Design)와 아키텍처(Architecture)는 정확히 어디서 나뉘는가?"*
- *"가벼운 웹앱이나 바이브 코딩을 할 때도 `arc42` 같은 무거운 아키텍처 문서가 필요한가?"*

이 문서는 교과서 정의를 암기하기 위한 메모가 아니라, **아래 세 입장에서 판단 기준선을 먼저 맞추기 위해** 원문을 정리한 노트입니다.

1. **설계 문서·양식을 만드는 입장**: 지금 만들려는 문서(예: ADD)가 **어느 층위(시스템 경계 · 모듈 구조 · 세부 구현)**까지 책임질지 선을 긋기 위해
2. **AI 에이전트와 협업하는 빌더 입장**: 에이전트가 임의로 바꾸면 안 되는 **"나중에 바꾸기 비싼 구조적 결정"**과 위임해도 되는 구현 디테일을 가르기 위해
3. **레퍼런스를 선별·해체하는 입장**: `arc42`, `4+1`, `C4`, `IEEE 1016` 같은 표준들이 **어떤 규모와 누구의 관점**을 전제로 쓰였는지 분별하기 위해

### 질문별 읽기 지도
- 아키텍처의 정의와 일반 설계와의 경계가 궁금하다면 → **1장**
- 프론트·백엔드·DB가 어떤 레이어/층으로 묶이는지 보려면 → **2장**
- 아키텍처를 여러 관점·줌 레벨로 쪼개는 틀(`4+1`, `C4`)이 궁금하다면 → **3장**
- 아키텍처·설계 문서화의 국제 표준(`ISO/IEC 42010`, `IEEE 1016`)을 보려면 → **4장**
- 시간이 지날수록 문서와 코드가 어긋나는 이유(아키텍처 침식)를 보려면 → **5장**
- 동 레이어 형제 개념, 유사·대조 개념 지형도와 실무 역할 분업·파트별 분화가 궁금하다면 → **6장**

---

> **인용 기준 안내**: 아래 모든 인용문은 2026-12-03 기준 위키백과(한국어·영어판) 실제 문서에서 발췌한 원문이며, 각 인용문 바로 위에 **문서명 · 헤더 · 단락(또는 목록) 위치**를 표기했습니다. 문서 하단에 최신판 URL과 인용 시점 고정 링크(`oldid`)를 함께 수록했습니다.

## 1. 소프트웨어 아키텍처의 정의와 본질

### 1-1. 기본 정의 및 두 가지 근본 법칙
- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **도입부(Lead) 1번째 단락, 3번째 단락 및 이어지는 목록**

> 소프트웨어 구조 또는 소프트웨어 아키텍처(software architecture)는 소프트웨어 시스템에 대해 추론하는 데 필요한 구조들의 집합이며, 그러한 구조와 시스템을 만드는 규율이다. 각 구조는 소프트웨어 요소, 요소 간의 관계, 그리고 요소와 관계 모두의 속성으로 구성된다.

> 소프트웨어 아키텍처는 한 번 구현되면 변경 비용이 많이 드는 근본적인 구조적 선택을 내리는 것과 관련이 있다. 소프트웨어 아키텍처 선택에는 소프트웨어 설계의 가능성 중에서 구체적인 구조적 옵션을 선택하는 것이 포함된다. 소프트웨어 아키텍처에는 두 가지 근본 법칙이 있다.
> 1. 모든 것은 트레이드오프다.
> 2. "어떻게(how)보다 왜(why)가 더 중요하다."

- **위치**: 영어 위키백과 《Software architecture》 — **도입부(Lead) 1번째 단락**

> Software architecture is the set of structures needed to reason about a software system and the discipline of creating such structures and systems. Each structure comprises software elements, relations among them, and properties of both elements and relations.

---

### 1-2. 애플리케이션 설계와의 대비 (무엇이 아키텍처인가)
- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **도입부(Lead) 6번째 단락**

> 소프트웨어 아키텍처 설계는 흔히 소프트웨어 애플리케이션 설계와 대비된다. 애플리케이션 설계가 요구되는 기능(시스템이 제공하는 서비스)을 지원하는 프로세스 및 데이터 설계에 집중하는 반면, 소프트웨어 아키텍처 설계는 애플리케이션 기능이 실현되고 실행될 수 있는 인프라를 설계하여 시스템의 비기능 요건을 충족하는 방식으로 기능이 제공되도록 하는 데 집중한다.

- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **`## 관련 분야 > ### 설계` 헤더 1번째 단락**

> 아키텍처는 설계이지만 모든 설계가 아키텍처인 것은 아니다. 실무에서 아키텍트는 소프트웨어 아키텍처(아키텍처 설계)와 세부 설계(비아키텍처 설계) 사이의 경선을 긋는 사람이다.

- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **`## 범위` 헤더 1번째 목록(1·4·5항) 및 2번째 단락**

> - 거시적 시스템 구조: 이는 소프트웨어 시스템의 상위 수준 추상화로서의 아키텍처를 의미하며, 계산 컴포넌트들의 집합과 이들 컴포넌트 간의 상호작용을 설명하는 커넥터들로 구성된다.
> - 사람들이 바꾸기 어렵다고 인식하는 것: 아키텍처 설계는 소프트웨어 시스템 수명 주기의 초기에 이루어지므로, 아키텍트는 처음부터 "제대로" 내려져야 하는 결정에 집중해야 한다. 이러한 생각에 따르면, 아키텍처 설계 이슈는 그 가역성이 극복될 수 있게 되면 더 이상 아키텍처적인 이슈가 아니게 될 수 있다.
> - 아키텍처 설계 결정의 집합: 소프트웨어 아키텍처는 단순히 모델이나 구조의 집합으로 간주되어서는 안 되며, 그러한 특정 구조로 이어진 결정들과 그 배후의 근거를 포함해야 한다. 이러한 통찰은 소프트웨어 아키텍처 지식 경영에 대한 상당한 연구로 이어졌다.

> 소프트웨어 아키텍처와 설계, 그리고 요구공학 사이에는 명확한 구분이 없다(아래의 관련 분야 참조). 이들은 모두 상위 수준의 의도에서 하위 수준의 세부 사항에 이르는 "의도성의 사슬(chain of intentionality)"의 일부이다.

---

### 1-3. 핵심 특성 (관심사 분리 · 품질 주도 · 개념적 무결성)
- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **`## 특성` 헤더 3번째·4번째·6번째 단락**

> 관심사 분리: 아키텍트가 복잡성을 줄이기 위해 확립한 방법은 설계를 주도하는 관심사들을 분리하는 것이다. 아키텍처 문서는 다양한 이해관계자의 우려 사항과 관련된 별도의 관점에서 아키텍처를 모델링하고 설명함으로써 모든 이해관계자의 우려 사항이 해결되었음을 보여준다. 이러한 별도의 설명을 아키텍처 뷰라고 한다(예를 들어 4+1 뷰 모델 참조).

> 품질 주도: 고전적인 소프트웨어 설계 접근 방식(예: 잭슨 구조적 프로그래밍)은 요구되는 기능과 시스템을 통한 데이터 흐름에 의해 주도되었으나, 현재의 통찰은 소프트웨어 시스템의 아키텍처가 결함 허용, 하위 호환성, 확장 가능성, 신뢰성, 유지보수성, 가용성, 보안, 사용성 등과 같은 품질 속성(-ilities)과 더 밀접하게 관련되어 있다는 것이다. 이해관계자의 우려 사항은 종종 이러한 품질 속성에 대한 요구사항으로 번역되며, 이는 비기능 요건, 부가 기능 요구사항, 행동 요구사항 또는 품질 속성 요구사항 등으로 다양하게 불린다.

> 개념적 무결성: 프레더릭 브룩스가 그의 1975년 저서 맨먼스 미신에서 도입한 용어로, 소프트웨어 시스템의 아키텍처가 시스템이 무엇을 해야 하고 어떻게 해야 하는지에 대한 전반적인 비전을 나타내야 한다는 아이디어를 의미한다. 이 비전은 구현과 분리되어야 한다. 아키텍트는 "비전의 수호자" 역할을 맡아 시스템에 추가되는 사항들이 아키텍처와 일치하도록 보장함으로써 개념적 무결성을 유지한다.

---

### 1-4. 다른 유형의 '아키텍처'와의 경계
- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **`## 관련 분야 > ### 다른 유형의 '아키텍처'` 헤더 하위 항목(컴퓨터 구조 · 시스템 아키텍처 · 엔터프라이즈 아키텍처)**

> 컴퓨터 구조는 CPU(또는 프로세서), 버스, 메모리와 같이 협력하는 하드웨어 컴포넌트 측면에서 컴퓨터 시스템의 내부 구조를 목표로 한다.

> 시스템 아키텍처라는 용어는 원래 하드웨어와 소프트웨어 모두로 구성된 시스템의 아키텍처에 적용되어 왔다. 시스템 아키텍처가 다루는 주요 관심사는 완전하고 올바르게 작동하는 장치 내에서 소프트웨어와 하드웨어의 통합이다.

> 엔터프라이즈 아키텍처의 목표는 "비즈니스 비전과 전략을 효과적인 기업으로 번역하는 것"이다. TOGAF 및 자크만 프레임워크와 같은 엔터프라이즈 아키텍처 프레임워크는 대개 서로 다른 엔터프라이즈 아키텍처 계층을 구분한다. 용어는 프레임워크마다 다르지만, 많은 프레임워크가 적어도 사업 계층, 애플리케이션(또는 정보) 계층, 테크놀로지 계층 사이의 구분을 포함한다.

---

## 2. 계층(Layer)과 층(Tier) — 프론트 · 백엔드 · DB의 묶음

### 2-1. 다층 구조 (Multitier / 3-Tier Architecture)
- **위치**: 한국어 위키백과 《다층 구조》 — **도입부(Lead) 1번째 단락 및 `## 3층 구조 (3-Tier)` 헤더 1번째 단락**

> 다층 구조(Multi-tier Architecture 또는 n-tier Architecture)는 비즈니스 로직을 완전히 분리하여 데이터베이스 시스템과 클라이언트의 사이에 배치한 클라이언트 서버 시스템의 일종이다. 예를 들어 사용자와 데이터베이스간의 데이터 요구 서비스에 미들웨어를 이용하는 것을 들 수 있다. 일반적으로는 3층 구조가 널리 쓰인다.

> 세 층이란 사용자 인터페이스, 비즈니스 로직, 데이터베이스를 말하며, 이들을 각각 독립된 모듈로 개발하고 유지하는 구조로, 일반적으로 이들은 각각 다른 플랫폼 상에서 구동된다.

- **위치**: 영어 위키백과 《Multitier architecture》 — **도입부(Lead) 2번째 단락**

> In web development, three-tier architecture is often used to describe websites that comprise a front-end web server serving static content and some cached dynamic content, a middle dynamic content processing and generation application server, and a back-end database or data store.

### 2-2. 논리 계층(Layer) vs 물리 계층(Tier)의 구분
- **위치**: 영어 위키백과 《Multitier architecture》 — **`## Layers > ### Common layers` 헤더 1번째 단락 및 1번째 목록(1~4항)**

> In a logical multilayer architecture for an information system with an object-oriented design, the following four are the most common:
> - Presentation layer (a.k.a. UI layer, view layer, presentation tier in multitier architecture)
> - Application layer (a.k.a. service layer or GRASP Controller Layer)
> - Business layer (a.k.a. business logic layer (BLL), domain logic layer)
> - Data access layer (a.k.a. persistence layer, logging, networking, and other services which are required to support a particular business layer)

- **위치**: 영어 위키백과 《Multitier architecture》 — **`## Traceability` 헤더 2번째 단락**

> Generally, the term "tiers" is used to describe physical distribution of components of a system on separate servers, computers, or networks (processing nodes). A three-tier architecture then will have three processing nodes. The term "layers" refers to a logical grouping of components which may or may not be physically located on one processing node.

- **핵심 정리**: 논리적인 코드/책임 분리는 **Layer(계층)**(프레젠테이션·애플리케이션·비즈니스·데이터 접근), 물리적인 서버/노드 분리는 **Tier(층)**로 구분한다.

---

## 3. 관점(View)과 줌 레벨(Abstraction) 모델

### 3-1. 4+1 아키텍처 뷰 모델 (Kruchten)
- **위치**: 영어 위키백과 《4+1 architectural view model》 — **도입부(Lead) 1번째 단락 및 1번째 목록(1~5항)**

> 4+1 is a view model used for "describing the architecture of software-intensive systems, based on the use of multiple, concurrent views". The views are used to describe the system from the viewpoint of different stakeholders, such as end-users, developers, system engineers, and project managers. The four views of the model are logical, development, process, and physical views. In addition, selected use cases or scenarios are used to illustrate the architecture serving as the 'plus one' view. Hence, the model contains 4+1 views:
> - Logical view: The logical view is concerned with the functionality that the system provides to end-users. UML diagrams are used to represent the logical view, and include class diagrams, and state diagrams.
> - Process view: The process view deals with the dynamic aspects of the system, explains the system processes and how they communicate, and focuses on the run time behavior of the system. The process view addresses concurrency, distribution, integrator, performance, and scalability, etc. UML diagrams to represent process view include the sequence diagram, communication diagram, activity diagram.
> - Development view: The development view (a.k.a. the implementation view) illustrates a system from a programmer's perspective and is concerned with software management. UML Diagrams used to represent the development view include the Package diagram and the Component diagram.
> - Physical view: The physical view (a.k.a. the deployment view) depicts the system from a system engineer's point of view. It is concerned with the topology of software components on the physical layer as well as the physical connections between these components. UML diagrams used to represent the physical view include the deployment diagram.
> - Scenarios: The description of an architecture is illustrated using a small set of use cases, or scenarios, which become a fifth view. The scenarios describe sequences of interactions between objects and between processes. They are used to identify architectural elements and to illustrate and validate the architecture design. They also serve as a starting point for tests of an architecture prototype. This view is also known as the use case view.

- **핵심 정리**: 하나의 아키텍처를 단일 그림에 다 우겨 넣지 않고, **논리(기능) · 프로세스(동작/동시성) · 개발(코드/모듈) · 물리(배포/인프라)** 4개 뷰와 이를 검증하는 **유스케이스(+1) 뷰**로 나누어 설명하는 프레임워크.

---

### 3-2. C4 모델 (추상화 줌 레벨 4단계)
- **위치**: 영어 위키백과 《C4 model》 — **도입부(Lead) 1번째 단락**

> The C4 model is a lean graphical notation technique for modeling the architecture of software systems. It is based on a structural decomposition (a hierarchical tree structure) of a system into containers and components and relies on existing modelling techniques such as Unified Modeling Language (UML) or entity–relationship diagrams (ERDs) for the more detailed decomposition of the architectural building blocks.

- **위치**: 영어 위키백과 《C4 model》 — **`## Overview` 헤더 2번째 단락, 1번째 목록(1~4항) 및 4번째 단락**

> The viewpoints are organized according to their hierarchical level:
> - Context diagrams (level 1): show the system in scope and its relationship with users and other systems;
> - Container diagrams (level 2): decompose a system into interrelated containers. A container represents an application or a data store;
> - Component diagrams (level 3): decompose containers into interrelated components, and relate the components to other containers or other systems;
> - Code diagrams (level 4): provide additional details about the design of the architectural elements that can be mapped to code. The C4 model relies at this level on existing notations such as Unified Modelling Language (UML), Entity Relation Diagrams (ERD) or diagrams generated by Integrated Development Environments (IDE).

> The C4 model facilitates collaborative visual architecting and evolutionary architecture in the context of agile teams where more formal documentation methods and up-front architectural design are not desired.

- **핵심 정리**: **Context(시스템·외부) → Container(웹·API·DB 등 실행/저장 단위) → Component(내부 모듈) → Code(클래스·함수)** 4단계 계층으로 확대/축소하며 그리는 경량 아키텍처 표기법.

---

## 4. 아키텍처·설계 문서화 국제 표준

### 4-1. ISO/IEC/IEEE 42010 (아키텍처 기술서 표준)
- **위치**: 영어 위키백과 《ISO/IEC 42010》 — **`## Overview` 헤더 1번째 단락**

> ISO/IEC/IEEE 42010:2022 defines requirements on the description of system, software and enterprise architectures. It aims to standardise the practice of architecture description by defining standard terms, presenting a conceptual foundation for expressing, communicating and reviewing architectures and specifying requirements that apply to architecture descriptions, architecture frameworks and architecture description languages. Following the deprecated 42010:2011 and its predecessor, IEEE 1471, the standard makes a strict distinction between architectures and architecture descriptions.

- **핵심 정리**: 시스템이 실제로 가진 구조(**Architecture**)와 그것을 기록한 문서(**Architecture Description**)를 엄격히 구분하고, 문서화 용어·프레임워크 요구사항을 규정한 국제 표준.

---

### 4-2. Software Design Description (SDD · IEEE 1016)
- **위치**: 영어 위키백과 《Software design description》 — **도입부(Lead) 1번째 단락**

> A software design description (a.k.a. software design document or SDD; just design document; also software design specification) is a representation of a software design that is to be used for recording design information, addressing various design concerns, and communicating that information to the design’s stakeholders. An SDD usually accompanies an architecture diagram with pointers to detailed feature specifications of smaller pieces of the design. Practically, the description is required to coordinate a large team under a single vision, needs to be a stable reference, and outline all parts of the software and how they will work.

- **위치**: 영어 위키백과 《Software design description》 — **`## IEEE 1016` 헤더 3번째 단락 및 1번째 목록(1~12항)**

> Following the IEEE 1016 conceptual model, an SDD is organized into one or more design views. Each design view follows the conventions of its design viewpoint. IEEE 1016 defines the following design viewpoints for use:
> 1. Context viewpoint
> 2. Composition viewpoint
> 3. Logical viewpoint
> 4. Dependency viewpoint
> 5. Information viewpoint
> 6. Patterns use viewpoint
> 7. Interface viewpoint
> 8. Structure viewpoint
> 9. Interaction viewpoint
> 10. State dynamics viewpoint
> 11. Algorithm viewpoint
> 12. Resource viewpoint

- **핵심 정리**: SDD는 아키텍처 다이어그램과 하위 상세 기능 명세를 연결해 팀의 단일 기준점(stable reference) 역할을 하며, IEEE 1016은 이를 12개 설계 뷰포인트(Viewpoint)로 체계화한다.

---

## 5. 아키텍처 문서화 활동과 아키텍처 침식 (보충)

- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **`## 아키텍처 활동 > ### 아키텍처 지원 활동` 헤더 1번째 목록 3항**

> 문서화는 소프트웨어 아키텍처 프로세스 중에 생성된 설계를 기록하는 행위이다. 시스템 설계는 시스템의 코드 구조를 보여주는 정적 뷰, 실행 중 시스템의 동작을 보여주는 동적 뷰, 그리고 실행을 위해 시스템이 하드웨어에 어떻게 배치되는지 보여주는 배포 뷰를 포함한 여러 뷰를 사용하여 설명된다. 크러첸의 4+1 뷰는 소프트웨어 아키텍처 문서화에 일반적으로 사용되는 뷰들에 대한 설명을 제안한다. 《Documenting Software Architectures: Views and Beyond》에는 뷰 설명 내에서 사용될 수 있는 표기법의 종류에 대한 설명이 포함되어 있다. 문서화 활동의 예로는 명세서 작성, 시스템 설계 모델 기록, 설계 근거 문서화, 관점 개발, 뷰 문서화 등이 있다.

- **위치**: 한국어 위키백과 《소프트웨어 구조》 — **`## 소프트웨어 아키텍처 주제 > ### 소프트웨어 아키텍처 침식` 헤더 1번째·4번째 단락**

> 소프트웨어 아키텍처 침식은 시간이 지남에 따라 소프트웨어 시스템의 의도된 아키텍처와 구현된 아키텍처 사이에 점진적인 간극이 생기는 것을 의미한다. 소프트웨어 아키텍처 침식 현상은 1992년 페리와 울프가 소프트웨어 아키텍처에 대한 정의와 함께 처음 조명했다.

> 또한, 아키텍처 침식을 해결하기 위해 사용되는 조치는 예방 조치와 구제 조치의 두 가지 주요 유형을 포함한다. 예방 조치에는 아키텍처 규칙 강제, 정기적인 코드 리뷰, 자동화된 테스트가 포함되며, 구제 조치에는 리팩터링, 재설계 및 문서 업데이트가 포함된다.

---

## 6. 주변 지형도(동위·유사·대조 개념)와 실무 역할 분화

### 6-1. 동 레이어 형제 개념 (Sibling Domains — TOGAF 4대 도메인)
- **위치**: 영어 위키백과 《TOGAF》 — **`## TOGAF pillars > ### Enterprise architecture domains` 헤더 1번째 단락 및 1번째 목록(1~4항)**

> TOGAF is based on four interrelated areas of specialization called architecture domains:
> - Business architecture which defines the business strategy, governance, organization, and key business processes of the organization
> - Data architecture which describes the structure of an organization's logical and physical data assets and the associated data management resources
> - Applications architecture which provides a blueprint for the individual systems to be deployed, the interactions between the application systems, and their relationships to the core business processes of the organization with the frameworks for services to be exposed as business functions for integration
> - Technical architecture, or technology architecture, which describes the hardware, software, and network infrastructure needed to support the deployment of core, mission-critical applications

- **핵심 정리**: 엔터프라이즈 표준에서는 **Business · Data · Applications · Technology**(+ 횡단 영역으로 **Security**)를 동 레이어 형제 도메인으로 묶어 함께 고려하며, 소프트웨어 아키텍처는 주로 **Applications**와 **Technology** 경계에 걸친다.

---

### 6-2. 유사·혼동 개념 및 대조 개념 (경계 짓기)
- **위치**: 영어 위키백과 《Solution architecture》 — **`## Coverage` 헤더 3번째 단락**

> According to a 2013 paper published by the Federation of Enterprise Architecture Professional Organizations, solution architecture includes business architecture, information architecture, application architecture, and technology architecture operating at a tactical level and focusing on the scope and span of a selected business problem. In contrast, enterprise architecture, which also includes the aforementioned four types of architecture, operates at the strategic level and its scope and span is the enterprise rather than a specific business problem.

- **위치**: 영어 위키백과 《Information architecture》 — **도입부(Lead) 1번째 단락**

> Information architecture is the structural design of shared information environments, in particular the organisation of websites and software to support usability and findability.

- **유사·혼동 개념 비교 (실무 정리)**:

| 개념 | 다루는 범위 | 소프트웨어 아키텍처와의 차이 |
| --- | --- | --- |
| **Enterprise Architecture (EA)** | 회사 전체의 전략·업무·IT 자산 정렬 | 소프트웨어 1개가 아닌 전사 전략(Strategic) 단위 |
| **Solution Architecture (SA)** | 특정 비즈니스 문제 1건을 푸는 전술적 조합 | 여러 시스템·외부 SaaS·레거시를 엮어 해법을 구성 |
| **System Architecture** | 하드웨어 + 소프트웨어 + 물리 장치 통합 | 임베디드·로봇·IoT 등 물리 계층까지 포함 |
| **Computer Architecture** | CPU · 메모리 · 버스 등 하드웨어 내부 | 전자공학·컴퓨터 하드웨어 구조 |
| **Information Architecture (IA)** | 메뉴·탐색·라벨링 등 사용자 정보 구조 | 코드·서버 구조가 아니라 UX·정보 탐색(Findability) 영역 |

- **경계를 긋는 대조 쌍 (Contrasting Pairs)**:
  - **Architecture** (거시·바꾸기 비싼 결정) ↔ **Detailed Design / Implementation** (미시·세부 코드 구현)
  - **Architecture** (Solution Space, "How") ↔ **Requirements Engineering** (Problem Space, "What/Why")
  - **Non-Functional / Quality Attributes** (성능·보안·확장성·테스트 가능성) ↔ **Functional Logic** (개별 기능 구현)
  - **Big Design Up Front** (사전 대규모 설계) ↔ **Evolutionary Architecture** (진화적·점진적 설계)

---

### 6-3. '직군'에서 '역할'로: 실무 분업과 파트별 분화
- **위치**: 한국어 위키백과 《소프트웨어 아키텍트》 — **도입부(Lead) 1번째 단락**

> 소프트웨어 아키텍트(software architect)는 전문가로 간주되는 소프트웨어 개발자로서, 고수준의 설계적 결정을 수행하고 소프트웨어 코딩 표준, 도구, 플랫폼을 포함한 기술 표준을 지시한다.

- **위치**: 영어 위키백과 《Software architect》 — **도입부(Lead) 1번째·2번째 단락 및 1번째 목록(1~4항)**

> A software architect is a software engineer responsible for moderate-level design choices related to overall system structure and behavior.

> It's a software architect's responsibility to match architectural characteristics (aka non-functional requirements) with business requirements. For example:
> - Having high customer satisfaction requires availability, fault tolerance, security, testability, recoverability, agility and performance in the system.
> - Doing mergers and acquisitions (M&A) requires extensibility, scalability, adaptability, and interoperability.
> - Constrained budget and time requires feasibility and simplicity.
> - Faster time-to-market requires maintainability, testability and deployability.

- **실무 분업 원칙 — "가능하게 만드는 구조" vs "실제 계획·실행"**:

| 영역 | 아키텍처 역할 *(구조·가드레일)* | 전담자 *(계획·운영)* |
| --- | --- | --- |
| **DevOps / 배포** | 무중단 배포·롤백이 가능한 구조(Stateless, DB 하위 호환 규칙 등) | **DevOps / SRE**: CI/CD 파이프라인, 인프라 운영, 모니터링·장애 대응 |
| **테스트 계획** | 테스트 가능성(Testability) 설계, 의존성 분리, 핵심 검증 경계 지정 | **QA 리드 / 테스트 엔지니어**: 상세 Test Plan, 테스트 케이스, 회귀·부하 테스트 실행 |
| **정기 업데이트 · 패치** | 안전한 패치 구조(API 버저닝, 피처 플래그, 마이그레이션·롤백 전략) | **EM / PM / Release Manager**: 릴리즈 캘린더, 패치 주기, 배포 창구, 핫픽스 절차 |

- **현대 조직에서의 역할 변화 (실무 정리)**:
  - **직군(Title) → 역할(Role)**: 전통 SI·엔터프라이즈에는 전담 `Software / Solutions / Enterprise Architect` 직군이 남아 있지만, 현대 제품 중심 테크 기업에서는 별도 직군 대신 코드를 직접 다루는 시니어(`Tech Lead` · `Staff` · `Principal Engineer`)가 아키텍처 **역할**을 수행한다.
  - **메인 소프트웨어·영역별 분화**: 시스템 규모가 커지면서 주력 영역에 따라 **Frontend · Backend/Distributed · Data · Cloud/Platform · Security · AI/Agent** 등으로 전문화되었고, 소규모 팀에서는 테크 리드(또는 1인 빌더)가 이를 겸임한다.
  - **전체 밸런스 조율 방식**: 한 사람의 머릿속이 아니라 각 파트의 리드·스태프 엔지니어들이 **`Design Doc / RFC / ADR`** 문서로 경계와 트레이드오프를 리뷰·합의하며 전체 정합성을 유지한다.

---

## 원문 링크 (Reference Links)

| 문서 | 최신판 링크 | 인용 시점 고정 링크 (`oldid`, 2026-12-03 기준) |
| --- | --- | --- |
| 한국어 위키백과 《소프트웨어 구조》 | https://ko.wikipedia.org/wiki/%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EA%B5%AC%EC%A1%B0 | https://ko.wikipedia.org/w/index.php?title=%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EA%B5%AC%EC%A1%B0&oldid=41666643 |
| 영어 위키백과 《Software architecture》 | https://en.wikipedia.org/wiki/Software_architecture | https://en.wikipedia.org/w/index.php?title=Software_architecture&oldid=1388853235 |
| 한국어 위키백과 《다층 구조》 | https://ko.wikipedia.org/wiki/%EB%8B%A4%EC%B8%B5_%EA%B5%AC%EC%A1%B0 | https://ko.wikipedia.org/w/index.php?title=%EB%8B%A4%EC%B8%B5_%EA%B5%AC%EC%A1%B0&oldid=39103043 |
| 영어 위키백과 《Multitier architecture》 | https://en.wikipedia.org/wiki/Multitier_architecture | https://en.wikipedia.org/w/index.php?title=Multitier_architecture&oldid=1378133480 |
| 영어 위키백과 《4+1 architectural view model》 | https://en.wikipedia.org/wiki/4%2B1_architectural_view_model | https://en.wikipedia.org/w/index.php?title=4%2B1_architectural_view_model&oldid=1362964267 |
| 영어 위키백과 《C4 model》 | https://en.wikipedia.org/wiki/C4_model | https://en.wikipedia.org/w/index.php?title=C4_model&oldid=1370304215 |
| 영어 위키백과 《ISO/IEC 42010》 | https://en.wikipedia.org/wiki/ISO%2FIEC_42010 | https://en.wikipedia.org/w/index.php?title=ISO%2FIEC_42010&oldid=1361737441 |
| 영어 위키백과 《Software design description》 | https://en.wikipedia.org/wiki/Software_design_description | https://en.wikipedia.org/w/index.php?title=Software_design_description&oldid=1384218954 |
| 영어 위키백과 《TOGAF》 | https://en.wikipedia.org/wiki/TOGAF | https://en.wikipedia.org/w/index.php?title=TOGAF&oldid=1360951359 |
| 영어 위키백과 《Solution architecture》 | https://en.wikipedia.org/wiki/Solution_architecture | https://en.wikipedia.org/w/index.php?title=Solution_architecture&oldid=1220357384 |
| 영어 위키백과 《Information architecture》 | https://en.wikipedia.org/wiki/Information_architecture | https://en.wikipedia.org/w/index.php?title=Information_architecture&oldid=1388445739 |
| 한국어 위키백과 《소프트웨어 아키텍트》 | https://ko.wikipedia.org/wiki/%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EC%95%84%ED%82%A4%ED%85%8D%ED%8A%B8 | https://ko.wikipedia.org/w/index.php?title=%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4_%EC%95%84%ED%82%A4%ED%85%8D%ED%8A%B8&oldid=41371105 |
| 영어 위키백과 《Software architect》 | https://en.wikipedia.org/wiki/Software_architect | https://en.wikipedia.org/w/index.php?title=Software_architect&oldid=1375421430 |
