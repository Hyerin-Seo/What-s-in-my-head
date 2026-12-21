---
유형: 자료
구역: 3.resource
분류:
  - 🤑2027.02.03 출시_기준 문서들
주제:
상태:
요약:
작성일: 2026-12-21
마감:
커버:
상위:
링크:
담당:
  - "[[민규 서]]"
작성자:
  - "[[민규 서]]"
---
# claude-in-chrome 방식

> 2026-12-21 · "특정 사이트 내용을 전부 가져와라" 같은 크롤링을 Claude Code가 틀림없이 해내는 패턴 정리

Chrome 툴바의 주황색 아이콘은 **Claude in Chrome**이다. Anthropic이 만든 Chrome 확장 프로그램으로, Claude Code가 **사용자의 실제 Chrome을 직접 조작**하게 해 준다.

## 어떻게 작동하나
확장 프로그램이 Claude Code에 브라우저 조작 도구를 MCP로 열어 준다.

| 도구 | 하는 일 |
|---|---|
| `navigate`, `tabs_*` | 주소 이동, 탭 열고 닫기 |
| `read_page` | 페이지를 접근성 트리로 읽는다. 버튼·링크마다 번호(ref)가 붙어 정확히 집어 누를 수 있다. |
| `get_page_text` | 본문 텍스트만 뽑는다. |
| `find`, `computer` | 요소 찾기, 클릭·입력·스크롤, 스크린샷 |
| `javascript_tool` | 그 페이지 안에서 JS를 실행한다. |
| `read_network_requests` | 페이지가 주고받은 요청과 응답을 읽는다(REA의 웹 기능과 같은 일). |

## "특정 사이트 전부 가져오기"에서 실패하지 않는 이유
1. **진짜 브라우저다.** JS로 그리는 페이지, 무한 스크롤, "더보기" 버튼이 모두 그대로 작동한다.
2. **사용자의 로그인 상태를 쓴다.** 로그인해야 보이는 카페 글, 사내 위키, 유료 구독 글도 사용자가 보는 범위만큼 읽는다.
3. **봇 차단에 거의 걸리지 않는다.** 서버 입장에서는 평소 쓰던 사람의 Chrome이다.
4. **에이전트가 눈으로 확인하며 진행한다.** 목록 페이지 → 링크 수집 → 하나씩 열어 본문 저장 → 다음 페이지 순서로 돌고, 막히면 스크린샷을 보고 방법을 바꾼다.
5. **대량일 때는 지름길을 쓴다.** `read_network_requests`로 사이트의 내부 API를 찾은 뒤, `javascript_tool`로 그 페이지 안에서 `fetch`를 반복해 JSON을 한꺼번에 받는다. 같은 출처·같은 쿠키라 막히지 않는다.

## 우리 앱에 주는 의미
이 패턴은 확장 프로그램 없이 우리 구조로 그대로 옮길 수 있다.
- **브라우저:** Electron `WebContentsView`. 앱 안의 Chromium이라, 사용자가 앱 안에서 로그인하면 그 세션을 쓴다.
- **도구:** 위 표와 같은 브라우저 도구 묶음을 에이전트 포트에 등록한다. `webContents.debugger`(DevTools Protocol)로 접근성 트리, 네트워크, JS 실행이 모두 된다.

### 참고할 오픈소스 구현
| 후보 | 라이선스 | 비고 |
|---|---|---|
| `@playwright/mcp` (Microsoft) | Apache-2.0 | 접근성 트리 + ref 방식의 원조 격 |
| `chrome-devtools-mcp` (Google Chrome 팀) | BSD-3-Clause | DevTools Protocol 기반, 네트워크·성능 분석 |
| `@browserbasehq/stagehand` | MIT | "이 버튼 눌러" 같은 자연어 조작 |
| `browser-use` | MIT | Python·Node 모두 있는 브라우저 에이전트 |

## 정리
web-crawler는 두 갈래가 된다.
- **배경 수집:** `crawlee` + `defuddle`. 빠르다.
- **에이전트가 직접 브라우저를 모는 수집:** claude-in-chrome 방식. 틀림없이 해내지만 느리다.
