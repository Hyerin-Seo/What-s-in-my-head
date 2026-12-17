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
# Overview

The Agent Client Protocol allows

[Agents](https://agentclientprotocol.com/protocol/v1/overview#agent)and

[Clients](https://agentclientprotocol.com/protocol/v1/overview#client)to communicate by exposing methods that each side can call and sending notifications to inform each other of events. The key words

**MUST**,

**MUST NOT**,

**REQUIRED**,

**SHALL**,

**SHALL NOT**,

**SHOULD**,

**SHOULD NOT**,

**RECOMMENDED**,

**NOT RECOMMENDED**,

**MAY**, and

**OPTIONAL**in the protocol pages and schema descriptions are to be interpreted as described in

[RFC 2119](https://datatracker.ietf.org/doc/html/rfc2119)and

[RFC 8174](https://datatracker.ietf.org/doc/html/rfc8174)when, and only when, they appear in all capitals, as shown here.

## Communication Model

The protocol follows the [JSON-RPC 2.0](https://www.jsonrpc.org/specification)specification with two types of messages:

- Methods are request-response pairs that expect a result or error.
- Notifications are one-way messages that don’t expect a response.

## Message flow

A typical flow follows this pattern:
1

Initialization Phase

- Client → Agent: `initialize` to establish connection
- Client: completes an advertised authentication flow if required. For example,
`authenticate` for an Agent-handled method or launch and reconnect for a
terminal method

2

Session Setup - either:

- Client → Agent: `session/new` to create a new session
- Client → Agent: `session/load` to resume an existing session if supported

3

Prompt Turn

- Client → Agent: `session/prompt` to send user message
- Agent → Client: `session/update` notifications for progress updates and user-facing notices
- Agent → Client: File operations or permission requests as needed
- Client → Agent: `session/cancel` to interrupt processing if needed
- Turn ends and the Agent sends the `session/prompt` response with a stop reason

## Agent

Agents are programs that use generative AI to autonomously modify code. They typically run as subprocesses of the Client.
### Baseline methods

[Send user prompts](https://agentclientprotocol.com/protocol/v1/prompt-turn#1-user-message)to the Agent.

### Optional methods

[Load an existing session](https://agentclientprotocol.com/protocol/v1/session-setup#loading-sessions)(requires

`loadSession` capability).
[List known sessions](https://agentclientprotocol.com/protocol/v1/session-list)(requires

`agentCapabilities.sessionCapabilities.list` capability).
[Resume an existing session without replaying history](https://agentclientprotocol.com/protocol/v1/session-setup#resuming-sessions)(requires

`agentCapabilities.sessionCapabilities.resume` capability).
[Close an active session](https://agentclientprotocol.com/protocol/v1/session-setup#closing-active-sessions)(requires

`agentCapabilities.sessionCapabilities.close` capability).
[Delete a session](https://agentclientprotocol.com/protocol/v1/session-delete)(requires

`agentCapabilities.sessionCapabilities.delete` capability).
[End the current authenticated state](https://agentclientprotocol.com/protocol/v1/authentication#logging-out)(requires

`agentCapabilities.auth.logout` capability).
[Query the Agent’s authentication status](https://agentclientprotocol.com/protocol/v1/authentication#authentication-status)(requires

`agentCapabilities.auth.status` capability).
[Get the config options a session would start with](https://agentclientprotocol.com/protocol/v1/session-config-options#options-before-a-session-exists)(requires

`agentCapabilities.sessionCapabilities.options` capability).
[Set the title of a session](https://agentclientprotocol.com/protocol/v1/session-titles)(requires

`agentCapabilities.sessionCapabilities.title` capability).
### Notifications

[Cancel ongoing operations](https://agentclientprotocol.com/protocol/v1/prompt-turn#cancellation)(no response expected).

## Client

Clients provide the interface between users and agents. They are typically code editors (IDEs, text editors) but can also be other UIs for interacting with agents. Clients manage the environment, handle user interactions, and control access to resources.
### Baseline methods

[Request user authorization](https://agentclientprotocol.com/protocol/v1/tool-calls#requesting-permission)for tool calls.

### Optional methods

[Read file contents](https://agentclientprotocol.com/protocol/v1/file-system#reading-files)(requires

`fs.readTextFile` capability).
[Write file contents](https://agentclientprotocol.com/protocol/v1/file-system#writing-files)(requires

`fs.writeTextFile` capability).
[Create a new terminal](https://agentclientprotocol.com/protocol/v1/terminals)(requires

`terminal`
capability).
[Request structured information from the user](https://agentclientprotocol.com/protocol/v1/elicitation)(requires the matching

`elicitation` mode capability).
### Notifications

[Report completion of an out-of-band URL interaction](https://agentclientprotocol.com/protocol/v1/elicitation#url-completion)(no response expected).

[Report a change to the Agent’s authentication status](https://agentclientprotocol.com/protocol/v1/authentication#status-updates)(no response expected).

[Send session updates](https://agentclientprotocol.com/protocol/v1/prompt-turn#3-agent-reports-output)to inform the Client of changes (no response expected). This includes:

## Argument requirements

- All file paths in the protocol **MUST** be absolute.
- Line numbers are 1-based

## Error handling

All methods follow standard JSON-RPC 2.0 [error handling](https://www.jsonrpc.org/specification#error_object):

- Successful responses include a `result` field
- Errors include an `error` object with `code` and `message`
- Notifications never receive responses (success or error)

See

[Errors](https://agentclientprotocol.com/protocol/v1/error)for the error codes ACP uses and when to use them.

## Conventions

Unless explicitly defined otherwise in the schema, ACP-defined JSON object property keys use `camelCase`. String values carried by discriminator fields use `snake_case`. The JSON-RPC envelope fields (`jsonrpc`, `id`, `method`, `params`, `result`, and `error`) follow the JSON-RPC 2.0 specification.
## Extensibility

Implementations can extend the protocol without breaking compatibility:
- Add custom data using `_meta` fields
- Create custom methods by prefixing their name with underscore (`_`)
- Advertise custom capabilities during initialization

See

[Extensibility](https://agentclientprotocol.com/protocol/v1/extensibility)for details.

## Next steps

- [Security Considerations](https://agentclientprotocol.com/protocol/v1/security) covers the trust model. Read it before shipping an Agent or Client.
- [Initialization](https://agentclientprotocol.com/protocol/v1/initialization) covers version and capability negotiation.
- [Session Setup](https://agentclientprotocol.com/protocol/v1/session-setup) covers creating and loading sessions.
- [Prompt Turn](https://agentclientprotocol.com/protocol/v1/prompt-turn) covers the prompt turn lifecycle.
- [Extensibility](https://agentclientprotocol.com/protocol/v1/extensibility) covers custom data, methods, and capabilities.
- The [Test Compatibility Kit](https://agentclientprotocol.com/libraries/testing) checks an Agent implementation against the protocol.
