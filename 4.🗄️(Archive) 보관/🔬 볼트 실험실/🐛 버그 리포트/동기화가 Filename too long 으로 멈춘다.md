---
유형: 할일
구역: 4.archive
분류:
  - 🐛 버그 리포트
주제:
  - 플러그인
  - 동기화
상태: 확인 필요
요약: 민규 서가 올린 긴 경로 폴더(VibeDocStudio kdeck archive) 때문에 동기화가 Filename too long 으로 멈췄다. 윈도우 260자 제한 — git 에 core.longpaths 를 켜서 고쳤다
작성일: 2026-12-01
마감:
커버:
상위:
링크:
담당:
  - "[[Rin]]"
작성자:
  - "[[bug]]"
  - "[[Claude]]"
# ── 이외 속성 (유형별 고유값 · 통일 대상 아님) ──
일정:
---

## 무슨 일이 났나

- Rin 컴퓨터(윈도우)에서 동기화를 누르니 `git merge --ff-only` 가 `error: cannot stat ... Filename too long` 을 줄줄이 내고 멈췄다.
- 걸린 파일은 `99.🥸(Agent) 작업 공간/VibeDocStudio 구현 작업/.../2.공공SW사업-제안요청서-작성을-위한-요구사항-가이드-20210219.kdeck/build/archive/...` 아래 26개. 전체 경로가 최대 273자.

## 이렇게 하면 다시 난다

1. 윈도우에서 `core.longpaths` 가 꺼진 git 으로
2. 볼트 폴더 경로까지 합쳐 260자가 넘는 파일이 든 커밋을 동기화로 받는다

## 이래야 맞다

- 경로가 길어도 그대로 받아진다.

## 알아낸 것

- 윈도우는 경로 260자(MAX_PATH)를 넘으면 기본으로 못 다룬다. Git for Windows 는 `core.longpaths=true` 일 때만 넘긴다. 맥에서는 이 제한이 없어 민규 서 쪽에서는 안 난다.
- 머지는 시작 전에 멈춰서 볼트는 그대로였다 (HEAD `ed4bdac`, 깨진 파일 없음).
- 고친 것 두 가지:
  - Rin 볼트의 `.git/config` 에 `core.longpaths = true`.
  - `gaeddong-sync` 의 git 부르는 두 곳(`gitAsync` · `gitRun`)에 `-c core.longpaths=true` 를 붙였다 — 컴퓨터마다 설정하지 않아도 되게.
- 그 뒤 같은 머지(`35d6260`)를 손으로 앞당겨 받았고, 26개 파일 모두 열리는 것을 확인했다.
- 남은 것: 옵시디언에서 플러그인을 다시 켜고(또는 옵시디언 재시작) 동기화를 한 번 더 눌러 올리기까지 되는지 Rin 이 확인.
