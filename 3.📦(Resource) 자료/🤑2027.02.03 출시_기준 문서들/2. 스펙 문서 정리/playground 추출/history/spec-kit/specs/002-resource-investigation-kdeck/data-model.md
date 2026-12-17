---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Data Model
  - Resource
  - Knowledge Deck
상태: 초안 완료
요약: Feature 002 데이터 모델 — 자료 군집(ClusterRule), 열람 커버리지(CoverageState), 비파괴 마크·읽기 렌즈(.vibe/resource-marks.json), Knowledge Deck L0~L5 및 색인 카드 스키마
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/spec]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/plan]]"
담당:
작성자:
---

# Data Model: 볼트 리소스 · 비파괴 마킹 · 지식 덱

* **Feature**: `002-resource-investigation-kdeck`
* **Shared Entities**: `SpatialAnchor`, `EvidenceRef`, `RuntimeContext`, `KernelEffect`는[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]]을 공용 참조한다.

---

## 1. 자료 군집 및 커버리지 모델

### 1-1. `ClusterDefinition` (`clusters` — `config` 등급, 데이터 교체 가능)
| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `name` | `string` | 군집 표시명 (기본 4종: `결정 카드`, `회의록`, `템플릿`, `산출물`) |
| `excludeScaffold` | `boolean` | 서식/예시 파일 제외 여부 (`결정 카드`: `true`) |
| `queryKeywords` | `string[]` | 질의 매칭 키워드 |
| `any` | `MatcherRule[]` | `rel`, `relLower`, `name`, `fm:<key>` 기반 `regex`/`contains`/`startswith`/`has` 규칙 |
| `dynamicFrontmatter` | `object` | `frontmatterTypeKeys: ["유형", "type"]`, `minCount: 3`, `top: 3` |

### 1-2. `CoverageState` (`state` 등급 — 세션 단위)
| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `fullReadTriggered` | `boolean` | `intents.ko` 판정 결과 (관용 표현 제외) |
| `targetCluster` | `string?` | 특정 묶음 대상명 |
| `primaryUniquePaths` | `string[]` | 동일본 제거 후 확정본 고유 파일 목록 |
| `draftPaths` · `scaffoldPaths` | `string[]` | 초안 · 서식/예시 분리 목록 |
| `readFullPaths` · `readPartialPaths` | `string[]` | `RuntimeContext.readPaths` 기반 완료/부분 열람 목록 |
| `nudgeCount` | `integer` | 현재 재촉 횟수 (상한: `maxCoverageNudges = 2`) |

---

## 2. 비파괴 마킹 · 영속 읽기 렌즈 모델 (`data` 등급)

저장 위치: `.vibe/resource-marks.json` (마운트 원본 PDF/이미지 절대 무변경)

```json
{
  "path": "sources/제안요청서.pdf",
  "userMarks": [ "..." ],
  "aiMarkSets": {
    "lens:지원사업-필독": {
      "markSetId": "lens:지원사업-필독",
      "title": "지원사업 필독 렌즈",
      "marks": [
        {
          "page": 5,
          "bbox": [120, 80, 290, 910],
          "quote": "테넌트 단위 AES-256 암호화",
          "label": "보안 필수 요구사항",
          "note": "미충족 시 평가 감점",
          "tone": "evidence | warning | question | highlight",
          "group": "필독 Ch.2 SFR",
          "cardId": "C-05-05"
        }
      ]
    }
  }
}
```

* **불변 제약**: `mode="replace_set"`은 지정된 `markSetId`만 교체하며 `userMarks[]`와 타 `markSetId`를 절대 삭제하지 않는다.

---

## 3. Knowledge Deck 모델 (`kdeck/2` — `cache`/`data` 등급)

| 계층 | 엔티티 | 핵심 필드 |
| :---: | --- | --- |
| **L0** | `DeckSynthesis` | `overview` (`# 이 자료는`), `crossAxes[]` (`# 가로축`), `conflicts[]` (`# ⚠️ 결손/상충`), `routingHints` (`# 어디로 갈지`) |
| **L1~L3** | `HierarchyNode` | `nodeId` (예: `D01.P05.C01`), `level` (1~4), `title`, `pageRange`, `sectionId`, `cardIds[]` |
| **L4** | `KnowledgeCard` | `cardId` (`C-SS-NN`), `summary` (2~3문장), `elements[]` (`id\|kind\|name\|detail\|location`), `keywords[]`, `aliases[]`, `questions[]`, `assets[]` (`cropPath`, `visualSummary`), `crossLinks[]` (`# 밖으로`) |
| **L5** | `SpatialBlock` | `blockId`, `nodeId`, `role` (`chapter_cover \| callout:KEYPOINT \| callout:ADVICE \| warning \| example \| table \| figure`), `page`, `bbox[4]`, `text` |

* **색인 카드(`enrich`) 출력 제약**: `elements` 3~10개(`kind` 7종 고정, `detail` 60자 이내), `keywords` 6~10개, `aliases` 2~5개, `questions` 2~4개, 조각당 정확히 1개 JSON 카드.
* **출처 표준화**: 구 `vdoc:kcard/...` 링크는 폐기하고 `EvidenceRef.anchor.cardId` + `kcard://<deckId>/<cardId>`로 통일한다.
