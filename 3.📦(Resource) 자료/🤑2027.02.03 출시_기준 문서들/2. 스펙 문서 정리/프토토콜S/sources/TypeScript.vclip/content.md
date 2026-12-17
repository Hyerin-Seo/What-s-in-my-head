---
유형: 할일
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
상태: to do
요약:
작성일: 2026-12-16
마감:
커버:
상위:
링크:
담당:
작성자:
# ── 이외 속성 (유형별 고유값 · 통일 대상 아님) ──
일정:
시작:
---
# TypeScript

The

[@agentclientprotocol/sdk](https://www.npmjs.com/package/@agentclientprotocol/sdk)npm package provides implementations of both sides of the Agent Client Protocol that you can use to build your own agent server or client. To get started, add the package as a dependency to your project:

[`agent()`](https://agentclientprotocol.github.io/typescript-sdk/functions/agent.html)or

[`client()`](https://agentclientprotocol.github.io/typescript-sdk/functions/client.html)function to register typed handlers for the ACP methods you support and connect to your counterpart. The

[examples directory](https://github.com/agentclientprotocol/typescript-sdk/tree/main/src/examples)contains runnable implementations of both sides that can be driven from your terminal or from an ACP Client like

[Zed](https://zed.dev), making them great starting points for your own integration! Browse the

[TypeScript library reference](https://agentclientprotocol.github.io/typescript-sdk)for detailed API documentation.

## Users

For a complete, production-ready implementation of an ACP agent, check out [Gemini CLI](https://github.com/google-gemini/gemini-cli/tree/main/packages/cli/src/acp).
