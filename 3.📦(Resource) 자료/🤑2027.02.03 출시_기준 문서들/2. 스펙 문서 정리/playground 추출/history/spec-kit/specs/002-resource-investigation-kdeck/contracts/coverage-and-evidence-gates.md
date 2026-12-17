---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Contract
  - Coverage Gate
  - Evidence Gate
상태: 초안 완료
요약: Feature 002 기계적 게이트 및 어휘 계약 — intents.ko 전수 의도 정규식, lexicon 분류 어휘, coverage nudge(최대 2회), 3종 근거 게이트(notRead · noSources · unsourcedNumbers) 및 SKILL.md 트리거
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/data-model]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/002-resource-investigation-kdeck/plan]]"
  - "[[02. Resource 탐색 규칙 · 커버리지 게이트 · 어휘 명세]]"
담당:
작성자:
---

# Contract: 커버리지 · 근거 무결성 게이트 및 스킬 규약

* **Feature**: `002-resource-investigation-kdeck`

---

## 1. 전수 읽기 의도 감지 계약 (`intents.ko`)

| 규칙 | 우선순위 | 매칭 패턴 / 조건 | 동작 |
| --- | :---: | --- | --- |
| `casualExclusions` | 1 (최우선) | `전체적\|전반적\|모든\s*면\|모든\s*각도\|모든\s*관점` | 전수 감시 **비활성화** |
| `fullReadExplicit` | 2 | `전수 (조사\|검사\|확인)`, `(모든\|전체\|전부) (파일\|문서\|자료)`, `(빠짐없이\|샅샅이\|통째로) ...` | 전수 감시 **활성화** |
| `categoryPluralRead` | 3 | `(?P<target>...)들 ... (읽\|확인\|검토\|비교\|분석\|정리\|요약\|종합\|대조)` | `target ∉ notTargets`이면 묶음 감시 활성화 |
| `allOfTarget` | 4 | `(?:모든\|전체)\s+(?P<target>[a-zA-Z0-9가-힣_-]{2,})` | `target ∉ notTargets`이면 묶음 감시 활성화 |
| `notTargets` | — | 일반 대명사 17종 (`것`, `그`, `내용`, `문서`, `자료`, `파일` 등) | 묶음 대상 제외 |

---

## 2. 서식 · 초안 · 날짜 분류 어휘 계약 (`lexicon.ko`)

* **서식/예시(`scaffold`)**: 디렉터리 `(templates?|examples?|samples?|양식|템플릿|예시)/`, 파일명 접두/접미 `template|템플릿|양식|sample|example|예시` · `!(Template)`, 프론트매터 유형 `템플릿`.
* **초안(`draft`)**: `검토\s*중|초안|작성\s*중|미확정|draft|wip`.
* **날짜 폴더(`dateFolder`)**: `YY.MM.DD`, `YYYY-MM-DD`, `YYYY.MM.DD`.

---

## 3. 커버리지 · 근거 게이트 4종

| 게이트 ID | 시점 | 조건 | 조치 / 표준 피드백 |
| --- | :---: | --- | --- |
| `coverageNudge` | 종료 전 (Post-Turn) | `fullReadTriggered == true` && 미열람 고유 확정본 존재 && `nudgeCount < 2` | 미열람 목록과 보완 지시 주입 (최대 2회, 초과 시 `"읽은 N/전체 M"` 보고 허용) |
| `notRead` | Post-Gate | 인용 `path ∉ RuntimeContext.readPaths` | `{tag}: 출처 {path} 를 읽은 기록이 없다.` |
| `noSources` | Post-Gate | 근거 필수 출력에 `EvidenceRef[]` 비어 있음 | `{tag}: sources 가 비었다 — 원천 출처와 위치 앵커를 적는다.` |
| `unsourcedNumbers` | Post-Gate | 열람 원천 어디에도 없는 수치가 응답에 포함 | `{tag}: 출처에서 찾지 못한 수치 {nums} — 읽은 원천에 있는 값만 쓴다.` |

---

## 4. `SKILL.md` L1 메타 등록 (온디맨드 로드)

| 스킬명 | 로드 조건 | L2 절차 핵심 |
| --- | --- | --- |
| `resource-investigation` | `resource-agent` 활성 시 | `ws_overview`→`ws_collect`/`ws_grep`→`read_file`/`ws_read_pdf` · 시점/대상 대조 · `res_mark_upsert` |
| `knowledge_deck_reader` | `hasKnowledgeDecks == true` | 선(先) 사고 → 최단 진입 4경로(전체·포인팅·읽기 렌즈·검색) → `knowledge.cards`(최대 6) + `knowledge.source` → `kdeck/2 bbox` 직결 마킹 |
