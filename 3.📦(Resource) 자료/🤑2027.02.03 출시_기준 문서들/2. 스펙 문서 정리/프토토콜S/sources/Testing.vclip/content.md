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
# Testing

The [agentclientprotocol/acp-tck](https://github.com/agentclientprotocol/acp-tck)
repository provides a Test Compatibility Kit (TCK) for ACP agents. It launches
your agent as a stdio subprocess, drives it through the protocol (initialization,
session lifecycle, prompt turns, cancellation, error handling, and transport
hygiene), and reports which requirements pass, fail, don’t apply, or were never
exercised.
Each requirement is reported with its spec citation and a tier: mandatory
behavior, behavior that applies only to capabilities the agent advertises,
recommended behavior, and informational probes.
See the [README](https://github.com/agentclientprotocol/acp-tck#readme) for
all options, the exact list of covered requirements, and how verdicts are
computed.

Libraries

# Testing

Check an agent implementation against the Agent Client Protocol
