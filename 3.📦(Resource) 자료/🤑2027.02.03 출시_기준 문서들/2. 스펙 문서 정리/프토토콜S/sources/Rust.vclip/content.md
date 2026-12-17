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
# Rust

The

[agent-client-protocol](https://crates.io/crates/agent-client-protocol)Rust crate provides implementations of both sides of the Agent Client Protocol that you can use to build your own agent server or client. To get started, add the crate as a dependency to your project’s

`Cargo.toml`.
No features are enabled by default, so turn on the transport you need:
[`Agent`](https://docs.rs/agent-client-protocol/latest/agent_client_protocol/role/acp/struct.Agent.html)or

[`Client`](https://docs.rs/agent-client-protocol/latest/agent_client_protocol/role/acp/struct.Client.html)role. Call

`Agent.v1()` or `Client.v1()` to get a
[builder](https://docs.rs/agent-client-protocol/latest/agent_client_protocol/v1/type.Builder.html)that registers handlers for the ACP methods you support and connects to your counterpart. The

[`simple_agent`](https://github.com/agentclientprotocol/rust-sdk/blob/main/src/agent-client-protocol/examples/simple_agent.rs)and

[`yolo_one_shot_client`](https://github.com/agentclientprotocol/rust-sdk/blob/main/src/agent-client-protocol/examples/yolo_one_shot_client.rs)examples are runnable starting points. Both use

[Tokio](https://tokio.rs)as their async runtime.

`yolo_one_shot_client` approves every permission request
without asking. Your own Client should show these requests to the user instead.
You can read the full documentation for the `agent-client-protocol` crate on
[docs.rs](https://docs.rs/agent-client-protocol/latest/agent_client_protocol/).

## Users

The `agent-client-protocol` crate powers the integration with external agents in
the [Zed](https://zed.dev)editor.
