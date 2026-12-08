---
유형: 명세
구역: 3.resource
분류:
  - "🤑2027.02.03 출시"
주제:
  - "UI-Spec"
상태: 초안
요약: "상단 메뉴 - 파일 (File)"
작성일: 2026-12-07
마감:
커버:
상위: "[[LYT_TOP_01]]"
링크:
  - "[[_COMMANDS]]"
담당:
작성자:
  - "[[민규 서]]"
ui_id: LYT_TOP_01_FILE
ui_type: DROPDOWN_MENU
ui_targets:
  - "[[LYT_TOP_01_FILE_REC]]"
  - "[[MDL_EXPORT_01]]"
  - "[[SET_PREF_01]]"
---

# LYT_TOP_01_FILE: 파일 메뉴 (File)

## 0. Triggered By

| source_id | item_id | cmd_id | trigger_type | params_or_note |
| :--- | :--- | :--- | :--- | :--- |
| `[[LYT_TOP_01]]` | `TOP_MENU_FILE` | `-` | `MENU_CLICK` | 상단 `File` 버튼 클릭 |
| `GLOBAL` | `SHORTCUT_FILE_MENU` | `-` | `KEYBOARD (Alt+F)` | 포커스 위치와 무관하게 열기 |

## 1. Trigger Condition
- **Open:** `[[LYT_TOP_01]]` 내 `File` 버튼 클릭 또는 `Alt+F`
- **Close:** 외부 영역 클릭, `Esc` 키 입력, 또는 하위 `CMD` 실행 완료 시

## 2. Surface Bindings
*(단축키 · 활성 조건 · 실행 대상은 [[_COMMANDS]]에서 상속한다)*

| seq | item_id | display_override | action_type | ref_id | params_or_note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1-1-1 | `FILE_NEW_NOTE` | *(상속)* | `CMD` | `cmd:workspace.createNote` | `-` |
| 1-1-2 | `FILE_OPEN_REC` | `Open Recent` | `SUBMENU` | `[[LYT_TOP_01_FILE_REC]]` | `disabled_when: recentFiles.length === 0` |
| 1-1-3 | `FILE_EXPORT_PDF` | *(상속)* | `CMD` | `cmd:export.openPdfModal` | `-` |
| 1-1-4 | `FILE_PREF` | `Preferences` | `CMD` | `cmd:ui.openPreferences` | `-` |
| 1-1-5 | `FILE_EXIT` | *(상속)* | `CMD` | `cmd:app.quit` | `-` |

## 3. UI & Behavior Notes
- 항목 `1-1-2`와 `1-1-3` 사이, `1-1-4`와 `1-1-5` 사이에 구분선(`Divider`)을 배치한다.
- `enabled_when` 조건이 `false`인 항목은 클릭 이벤트를 차단하고 비활성 스타일(`opacity: 0.4`)을 적용한다.
