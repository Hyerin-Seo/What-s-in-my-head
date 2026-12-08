---
유형: 규약
구역: 3.resource
분류:
  - "🤑2027.02.03 출시"
주제:
  - "UI-Spec"
상태: 초안
요약: "중앙 커맨드 레지스트리 정본 (Command Registry SSOT)"
작성일: 2026-12-07
마감:
커버:
상위: "[[_SCHEMA]]"
링크:
  - "[[UI Spec 전체 구조 맵.outline]]"
담당:
작성자:
  - "[[민규 서]]"
ui_id: UI_SPEC_COMMANDS
ui_type: COMMAND_REGISTRY
ui_targets:
  - "[[MDL_EXPORT_01]]"
  - "[[SET_PREF_01]]"
---

# `_COMMANDS`: 중앙 커맨드 레지스트리 (SSOT)

모든 실행 행위(`cmd:*`)의 **기본 라벨 · 단축키 · 활성 조건 · 토글 상태 · 실행 대상 · AI 호출 여부**를 이 문서 단 한 곳에서만 정의한다.  
개별 화면 명세(`layout/`, `panel/`)는 이 문서를 **선언적으로 참조(`ref_id`)**할 뿐이며, 단축키나 활성 조건을 중복 작성하지 않는다.

## 1. Workspace · File Commands

| cmd_id | default_label | default_shortcut | enabled_when | checked_when | effect_or_target | params | ai_callable |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `cmd:workspace.createNote` | 새 노트 생성 | `Ctrl+N` | `workspace.isOpen` | `-` | 새 문서 생성 후 활성 탭으로 열기 | `-` | `true` |
| `cmd:export.openPdfModal` | PDF로 내보내기... | `-` | `editor.hasActiveDoc` | `-` | `MODAL [[MDL_EXPORT_01]]` | `-` | `true` |
| `cmd:app.quit` | Exit | `-` | `always` | `-` | 앱 프로세스 정상 종료 | `-` | `false` |

## 2. UI · Navigation Commands

| cmd_id | default_label | default_shortcut | enabled_when | checked_when | effect_or_target | params | ai_callable |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `cmd:ui.openPreferences` | 환경설정 | `Ctrl+,` | `always` | `-` | `OVERLAY [[SET_PREF_01]]` | `initialTab?: string` | `false` |

## 3. 관리 규칙
- **단일 정의 원칙:** 동일한 기능이 탑 메뉴·아이콘·단축키·팔레트에 중복 노출되어도 `cmd_id`는 하나만 등록한다.
- **오버라이드 원칙:** 특정 화면에서 라벨을 축약하거나 아이콘으로 표시해야 할 때만 해당 화면 명세의 `display_override` / `params_or_note`에 기록한다.
- **결번 금지:** 폐기된 `cmd_id`는 삭제하지 않고 `effect_or_target`에 `(Deprecated)`를 표기해 이력을 남긴다.
