---
유형: 명세
구역: 3.resource
분류:
  - "🤑2027.02.03 출시"
주제:
  - "UI-Spec"
상태: 초안
요약: "상단 고정 메뉴 바 (Top Menu Bar)"
작성일: 2026-12-07
마감:
커버:
상위: "[[_SCHEMA]]"
링크:
  - "[[_COMMANDS]]"
  - "[[REF_Obsidian_TopMenu.outline]]"
  - "[[REF_AntigravityIDE_TopMenu.outline]]"
담당:
작성자:
  - "[[민규 서]]"
ui_id: LYT_TOP_01
ui_type: SHELL
ui_targets:
  - "[[LYT_TOP_01_FILE]]"
---

# LYT_TOP_01: 상단 메뉴 바 (Top Menu Bar)

## 1. Layout & Visibility
- **Position:** 워크스페이스 최상단 고정 영역 (디스크립션 넘버링 `1-x` 고정)
- **Visibility:** 모든 화면 상태에서 상시 노출 *(Windows 기본 커스텀 프레임에서는 접힘/햄버거 또는 `Alt` 호출, macOS는 OS 시스템 메뉴바 상시 노출)*

## 2. Surface Bindings

| seq | item_id | display_override | action_type | ref_id | params_or_note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1-1 | `TOP_MENU_FILE` | `File` (`Alt+F`) | `SUBMENU` | `[[LYT_TOP_01_FILE]]` | `-` |
| 1-2 | `TOP_MENU_EDIT` | `Edit` (`Alt+E`) | `SUBMENU` | `TBD` | `-` |
| 1-3 | `TOP_MENU_VIEW` | `View` (`Alt+V`) | `SUBMENU` | `TBD` | `-` |

## 3. UI & Behavior Notes
- 메뉴 항목이 열린 상태에서 인접 상위 메뉴(`Edit`, `View`)에 호버하면 즉시 해당 드롭다운으로 전환한다.
