---
유형: 명세
구역: 3.resource
분류:
  - "🤑2027.02.03 출시"
주제:
  - "UI-Spec"
상태: 초안
요약: "환경설정 오버레이 (Preferences)"
작성일: 2026-12-07
마감:
커버:
상위:
링크:
  - "[[_COMMANDS]]"
담당:
작성자:
  - "[[민규 서]]"
ui_id: SET_PREF_01
ui_type: OVERLAY
ui_targets:
---

# SET_PREF_01: 환경설정 (Preferences)

## 0. Triggered By
*(모든 진입점은 단일 커맨드 `cmd:ui.openPreferences`를 공유하며, 진입 Surface별로 `params`만 오버라이드한다)*

| source_id | item_id | cmd_id | trigger_type | params_or_note |
| :--- | :--- | :--- | :--- | :--- |
| `[[LYT_TOP_01_FILE]]` | `FILE_PREF` | `cmd:ui.openPreferences` | `MENU_CLICK` | 기본(마지막 탭 복원) |
| `[[LYT_ACT_01]]` | `ACT_VAULT_SETTING` | `cmd:ui.openPreferences` | `ICON_CLICK` | `initialTab="Vault"` |
| `GLOBAL` | `SHORTCUT_PREF` | `cmd:ui.openPreferences` | `KEYBOARD (Ctrl+,)` | 기본(마지막 탭 복원) |

## 1. Layout & States
- **Default State:** 좌측 카테고리 탭 + 우측 설정 상세 폼 (마지막으로 열었던 탭 기억)
- **Close Behavior:** `Esc` 또는 우측 상단 `X` 클릭 시 변경사항 자동 저장 후 닫기

## 2. Internal Components

| seq | comp_id | area | label | control_type | default_value | state_binding |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 5-1 | `PREF_THEME` | Appearance | 테마 설정 | `SELECT` | `dark` | `userConfig.theme` |
| 5-2 | `PREF_AUTOSAVE` | Editor | 자동 저장 | `TOGGLE` | `true` | `userConfig.autoSave` |
| 5-3 | `PREF_AI_MODEL` | AI Agent | 기본 에이전트 모델 | `SELECT` | `default` | `agentConfig.model` |

## 3. Edge Cases
- `cmd:ui.openPreferences({ initialTab: "Vault" })`로 진입한 경우(`ACT_VAULT_SETTING`), 마지막 탭 기억을 무시하고 `Vault` 탭으로 즉시 포커스한다.
