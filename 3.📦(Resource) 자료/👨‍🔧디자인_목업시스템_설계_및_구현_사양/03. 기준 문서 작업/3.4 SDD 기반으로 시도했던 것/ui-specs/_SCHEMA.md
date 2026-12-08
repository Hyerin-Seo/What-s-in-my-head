---
유형: 규약
구역: 3.resource
분류:
  - "🤑2027.02.03 출시"
주제:
  - "UI-Spec"
상태: 초안
요약: "UI Spec 마크다운 스키마 및 에이전트 파싱 규약서 (정본)"
작성일: 2026-12-07
마감:
커버:
상위: "[[UI 화면 ID 및 요소 넘버링 규약.outline]]"
링크:
  - "[[_COMMANDS]]"
  - "[[UI Spec 전체 구조 맵.outline]]"
담당:
작성자:
  - "[[민규 서]]"
ui_id: UI_SPEC_SCHEMA
ui_type: SCHEMA
ui_targets:
  - "[[LYT_TOP_01]]"
  - "[[LYT_TOP_01_FILE]]"
  - "[[SET_PREF_01]]"
---

# UI Spec 스키마 및 에이전트 파싱 규약 (`_SCHEMA` · 정본)

이 폴더(`ui-specs/`)는 **Command-Driven UI 아키텍처(중앙 커맨드 레지스트리 + 선언적 진입점 바인딩)**를 문서 계층에 그대로 적용한다.

- **행위 정본 (SSOT):** [[_COMMANDS]] — 모든 `cmd:*`의 기본 라벨·단축키·활성 조건·토글 상태·실행 효과를 단일 정의
- **화면 배치 (Surface):** `layout/`, `panel/` — 위치(`seq`)와 `ref_id` 참조만 선언 (단축키·활성 조건 중복 기입 금지)
- **대상 화면 (Target):** `modal/`, `ai/` — 역방향 진입 테이블(`## 0. Triggered By`)과 내부 컴포넌트 정의
- **전체 조망 지도:** [[UI Spec 전체 구조 맵.outline]]

## 1. 폴더 배치 및 접두사 Legend (공식 정본)

| 경로 | 영역 접두사 | 대상 `ui_type` | 앞자리 번호 (`seq`) | 예시 |
| :--- | :--- | :--- | :--- | :--- |
| `_COMMANDS.md` | `cmd:` | `COMMAND_REGISTRY` | `-` | `cmd:workspace.createNote`, `cmd:ui.openPreferences` |
| `layout/` | `LYT` (공통 셸 · 메뉴) | `SHELL`, `DROPDOWN_MENU`, `SUBMENU` | `1-x` (Top), `2-x` (Left) | `LYT_TOP_01`, `LYT_TOP_01_FILE`, `LYT_ACT_01` |
| `panel/` | `PNL` (사이드 패널), `MAIN` (메인 뷰) | `PANEL`, `MAIN_VIEW` | `3-x` (Side), `4-x` (Main) | `PNL_ELM_01`, `PNL_REF_01`, `MAIN_DOC_01` |
| `modal/` | `MDL` (모달), `SET` (설정 오버레이), `OVL` (일반 오버레이) | `MODAL`, `OVERLAY` | `5-x` | `MDL_EXPORT_01`, `SET_PREF_01` |
| `ai/` | `AI` (AI · 인라인 모듈) | `AI_MODULE`, `INLINE_OVERLAY` | `6-x` | `AI_CMP_01`, `AI_INL_01` |

## 2. ID 포맷 및 상태 접미사 규약

### 2-1. ID 문법
- **기본 모듈:** `[영역]_[기능/탭]_[번호]` (예: `LYT_TOP_01`, `PNL_REF_01`, `SET_PREF_01`)
- **하위 드롭다운/서브메뉴 확장:** `[부모ID]_[메뉴키]` (예: `LYT_TOP_01_FILE`, `LYT_TOP_01_FILE_REC`)
  - 하위 메뉴 키에는 아래 상태 예약어(`REQ`, `RUN`, `DONE`, `EMPTY`, `ERR`)를 절대 사용하지 않는다.
- **상태 분기 확장:** `[모듈ID]_[상태]` (예: `AI_CMP_01_REQ`, `AI_CMP_01_RUN`, `AI_CMP_01_DONE`)

### 2-2. 상태 접미사 예약어 (State Suffix)
| 접미사 | 의미 | 예시 |
| :--- | :--- | :--- |
| `_REQ` | 작업 지시 (`u->a`) | `AI_CMP_01_REQ` |
| `_RUN` | 작업 중 · 참고 표시 (`a->u`) | `AI_CMP_01_RUN` |
| `_DONE` | 작업 완료 · 구간 매핑 (`a->u`) | `AI_CMP_01_DONE` |
| `_EMPTY` | 빈 화면 (Empty State) | `PNL_REF_01_EMPTY` |
| `_ERR` | 오류 상태 (Error State) | `MDL_EXPORT_01_ERR` |

### 2-3. 시안 내부 요소 넘버링 (`seq`)
- **영역 고정 계층형**만 허용 (`1-1`, `1-1-1`, `5-1` 등) — 단순 순차형(`1, 2, 3...`) 금지.
- 영역 앞자리: `1-x` Top Menu Bar / `2-x` Left Activity Bar / `3-x` Side Panel / `4-x` Main View / `5-x` Modal·Overlay / `6-x` AI·Inline.

## 3. Frontmatter 계약 (옵시디언 속성창 100% 호환)

### 3-1. 기존 볼트 필수 13종 재사용
- `유형`: 명세 문서는 `명세`, 규약·레지스트리는 `규약` (기존 `할일` 칸반 보드 미오염)
- `구역`: `1.project`
- `분류`: 최상위 프로젝트 폴더명 단 하나 (`- "🤑2027.02.03 출시"`)
- `상태`: `초안` / `검토 중` / `확정` / `폐기` (`Deprecated`)
- `요약`: 화면·모듈의 한 줄 명칭 (별도 `title` 키 미사용)
- `상위`: 부모 화면 위키링크 (`"[[LYT_TOP_01]]"`), 최상위 독립 모달/오버레이는 빈 값

### 3-2. UI Spec 확장 키 3종 (스칼라 / 위키링크 리스트만 허용)
- `ui_id`: 파일명과 동일한 고유 ID
- `ui_type`: `SHELL` | `PANEL` | `MAIN_VIEW` | `DROPDOWN_MENU` | `SUBMENU` | `MODAL` | `OVERLAY` | `AI_MODULE` | `INLINE_OVERLAY` | `COMMAND_REGISTRY` | `SCHEMA`
- `ui_targets`: 호출 대상 화면 위키링크 리스트 (`- "[[SET_PREF_01]]"`), 없으면 빈 값

> [!CAUTION]
> **YAML 프론트매터에 중첩 객체 배열(`triggered_by: - source_id: ...`) 금지.**
> 옵시디언 속성창(Properties UI) 호환을 위해 역방향 진입 매핑은 본문 `## 0. Triggered By` 고정 테이블에 작성한다.

## 4. Surface 바인딩 `action_type` 및 고정 테이블 규약

| `action_type` | 의미 | `ref_id` 규칙 |
| :--- | :--- | :--- |
| `CMD` | [[_COMMANDS]] 등록 커맨드 실행 (내부 액션 · 모달 · 오버레이 · 패널 전환 일괄 위임) | `cmd:<domain>.<verb>` (예: `cmd:ui.openPreferences`) |
| `SUBMENU` | 별도 커맨드 없이 하위 드롭다운 메뉴 전개 | 대상 메뉴 위키링크 (`[[LYT_TOP_01_FILE]]`) |

- **Command Registry (`_COMMANDS.md`):**
  `| cmd_id | default_label | default_shortcut | enabled_when | checked_when | effect_or_target | params | ai_callable |`
- **Surface Binding 테이블 (`layout/`, `panel/`):**
  `| seq | item_id | display_override | action_type | ref_id | params_or_note |`
  *(단축키·활성 조건·토글 상태는 `_COMMANDS.md`에서 자동 상속하므로 여기에 중복 작성하지 않는다)*
- **Target 역매핑 테이블 (`## 0. Triggered By`):**
  `| source_id | item_id | cmd_id | trigger_type | params_or_note |`
- **Target 내부 컴포넌트 테이블 (`## 2. Internal Components`):**
  `| seq | comp_id | area | label | control_type | default_value | state_binding |`

## 5. 운영 가드레일 및 에이전트 정합성 체크리스트
1. **결번 재사용 금지:** 삭제된 ID(`02` 등)는 당겨 쓰지 않고 공번 유지 또는 `상태: 폐기` 처리한다.
2. **파일명 = `ui_id`:** 모든 명세 파일은 자신의 `ui_id`와 파일명이 일치해야 한다.
3. **커맨드 참조 무결성:** 화면 명세의 모든 `cmd:*`는 [[_COMMANDS]]에 등록되어 있어야 하며, 단축키/활성 조건이 화면 명세에 중복 기재되어 있지 않아야 한다.
4. **양방향 매핑 정합성:** A 문서(또는 `_COMMANDS`)가 B 화면(`MODAL`/`OVERLAY`)을 호출하면, B 문서의 `## 0. Triggered By` 테이블에 `[[A]]`와 `cmd_id`가 역매핑되어 있어야 한다.
5. **마스터 맵 동기화:** 명세 추가·변경 시 [[UI Spec 전체 구조 맵.outline]]도 함께 갱신한다.
6. **린터 통과:** 모든 `.md`는 `validate_obsidian_note.py`, `.outline`은 `validate_outline.py`를 통과해야 한다.
