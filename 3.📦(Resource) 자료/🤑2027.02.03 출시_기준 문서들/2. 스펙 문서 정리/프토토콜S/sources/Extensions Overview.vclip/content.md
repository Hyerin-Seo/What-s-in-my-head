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
# MCP Extensions

MCP extensions are optional additions to the specification that define capabilities beyond the core protocol. Extensions enable functionality that may be modular (e.g., distinct features like authentication), specialized (e.g., industry-specific logic), or experimental (e.g., features being incubated for potential core inclusion).
Extensions are identified using a unique *extension identifier*with the format:

`{vendor-prefix}/{extension-name}`, e.g. `io.modelcontextprotocol/oauth-client-credentials`. Identifiers follow the same rules as [`_meta` keys](https://modelcontextprotocol.io/specification/draft/basic/index#_meta), with a mandatory prefix. Official extensions use the

`io.modelcontextprotocol` vendor prefix.
## Extension Lifecycle

Every extension is at one of three stages, and may later be promoted into the core specification. The stage decides which changes are allowed, who approves them, and what implementers can expect. For full details, see [SEP-3392: Extension Lifecycle](https://modelcontextprotocol.io/seps/3392-extension-lifecycle).

An extension starts as Experimental and must pass through Beta, unless the Core Maintainers waive that requirement by a recorded vote. From Beta it either becomes Stable, or a Standards Track SEP promotes it into the core specification. A Stable extension can also be promoted later. Each Beta extension states its intended destination, Stable or Core, which may change while it is in Beta.
An extension’s identifier does not change when its stage changes.

## Official Extension Repositories

Official extensions live inside the [Model Context Protocol GitHub organization](https://github.com/modelcontextprotocol/)in repositories with the

`ext-` prefix. One repository can hold several related extensions at different stages. Inside the repository, the directory that holds an extension’s specification shows its stage: `specification/experimental/`, `specification/beta/` or `specification/stable/`. Extensions that were promoted to the core specification or have ended move to `specification/archived/`.
Repositories that predate the lifecycle are still moving to this layout, so the tables below are the reference for each extension’s current stage.
### MCP Authorization Extensions

## modelcontextprotocol/ext-auth

Extensions for supplementary authorization mechanisms beyond the core
specification.

### MCP Apps

## modelcontextprotocol/ext-apps

Extensions for interactive UI elements in conversational MCP clients.

To get started building MCP Apps, see the

[quickstart guide](https://modelcontextprotocol.io/extensions/apps/build#getting-started)or read the full

[MCP Apps documentation](https://apps.extensions.modelcontextprotocol.io/api/documents/Quickstart.html).

### MCP Tasks

## modelcontextprotocol/ext-tasks

Extensions for long-running operations.

### Skills over MCP

## modelcontextprotocol/ext-skills

Discover and read Agent Skills from MCP servers.

See the

[Skills overview](https://modelcontextprotocol.io/extensions/skills/overview)to get started and the

[client matrix](https://modelcontextprotocol.io/extensions/client-matrix)for implementation support.

### MCP Server Cards

## modelcontextprotocol/ext-server-card

HTTP discovery of MCP server metadata.

### MCP Events

## modelcontextprotocol/ext-events

Subscriptions to events in upstream systems.

## Experimental Extensions

Experimental extensions provide an incubation pathway for [Working Groups and Interest Groups](https://modelcontextprotocol.io/community/working-interest-groups)to prototype ideas and collaborate on extension concepts before or alongside a SEP. An Experimental extension lives either under

`specification/experimental/` in an existing `ext-` repository, or in its own repository with the `experimental-ext-` prefix (e.g., `experimental-ext-interceptors`). Everything in an `experimental-ext-` repository is Experimental.
The following repositories hold Experimental work:
### Ground Rules

- Every experimental extension needs to be associated with a Working Group or Interest Group
- An `experimental-ext-` repository needs to clearly indicate its experimental status (e.g., in the README), and published packages need names that indicate it too
- Implementers should pin to a tag or commit, because two revisions of an Experimental extension need not be compatible
- [Core Maintainers](https://modelcontextprotocol.io/community/contributor-ladder#core-maintainer) retain oversight of experimental extensions, including the ability to archive or remove them

## Creating Extensions

1. **Prototype**: Add the extension under `specification/experimental/` in an `ext-` repository, or create an `experimental-ext-` repository.
2. **Propose Beta**: Create a SEP in the main MCP repository using the [standard SEP guidelines](https://modelcontextprotocol.io/community/sep-guidelines) with type **Extensions Track**. State whether the extension is intended to become Stable or to be promoted to Core.
3. **Implement**: Build at least one reference implementation in an official SDK. This is required before the SEP can be reviewed.
4. **Review**: [Core Maintainers](https://modelcontextprotocol.io/community/contributor-ladder#core-maintainer) review the SEP and have final authority over inclusion.
5. **Publish**: Once the SEP is accepted, open a PR that moves the extension to `specification/beta/` in an `ext-` repository. A Core Maintainer approves the move.
6. **Gather evidence**: During Beta, keep a public list of known implementations and the feedback received from them.
7. **Stabilize or promote**: A second Extensions Track SEP moves the extension to Stable. It needs two independent, interoperating implementations (one client-side, one server-side) and a [conformance scenario](https://modelcontextprotocol.io/community/sep-guidelines#conformance-test-requirement). Alternatively, a Standards Track SEP promotes the extension into the core specification.

### Requirements

- Extension specifications need to use RFC 2119 language (MUST, SHOULD, MAY)
- Extensions must have an associated working group or interest group, and at least one Extension Maintainer listed in the repository’s `MAINTAINERS.md`

### SDK Implementation

SDKs can choose to implement extensions, but it’s not required for protocol conformance. SDK maintainers have full autonomy over which extensions they support. Where an SDK does support extensions, SDK documentation should list which extensions are supported.
Extensions are always disabled by default and require explicit opt-in from the developer, at every stage.

### Evolution

Changes to an extension are approved by its Extension Maintainers and don’t require Core Maintainer review. The one exception is a stage change, which a Core Maintainer approves. What may change depends on the stage:
- **Experimental**: anything, at any time.
- **Beta**: prefer additive changes, such as new optional fields or capability flags in the settings object. Breaking changes are allowed but should be rare and batched, announced in the Working Group or Interest Group first, and recorded in a changelog.
- **Stable**: published as revisions keyed to core protocol revisions, such as `specification/stable/<name>/2026-07-28/`. A published revision is immutable. Changes accumulate in a `draft/` directory and take effect only with a new core protocol revision. The behavior of the extension for a pair of peers is the behavior defined for the protocol revision they negotiate.

Breaking changes keep the extension’s identifier. A new identifier (e.g.,

`io.modelcontextprotocol/my-extension-v2`) is used only when old and new behavior must coexist under one protocol revision.
An Experimental or Beta extension that makes a breaking change should add or increment a `revision` string in its settings object, so that peers can detect a mismatch. An absent `revision` means the initial revision, and a peer that receives a `revision` it does not know should not enable the extension.
A **breaking change**is any modification that would cause existing implementations to fail or behave incorrectly, including:

- Removing or renaming fields
- Changing field types
- Altering the semantics of existing behavior
- Adding new required fields

### Promotion to Core

When a Standards Track SEP promotes an extension into the core specification in protocol revision R, the feature is core behavior for requests that declare R or later, whether or not the extension is advertised. For earlier revisions, the extension’s final revision still applies, so a client that supports earlier revisions should keep advertising the extension. The extension’s specification moves to `specification/archived/` once R is released.
## Negotiation

Clients and servers advertise their support for extensions in the `extensions` field within their respective capability declarations.
The examples below use protocol version `2026-07-28` and later. For `2025-11-25` and earlier, see [Initialization-Based Versions](https://modelcontextprotocol.io/extensions/overview#initialization-based-versions).

### Client Capabilities

Clients advertise extension support in `_meta["io.modelcontextprotocol/clientCapabilities"]` within each request:
### Server Capabilities

Servers advertise extension support in the `server/discover` response:
### Initialization-Based Versions

Extensions became an official part of the protocol in version `2026-07-28`. Before that, many SDKs, clients, and servers already negotiated extensions on `2025-11-25` and earlier during the [`initialize` handshake](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#initialization), using

`params.capabilities.extensions` in the request and `result.capabilities.extensions` in the response. The extension identifiers and settings objects follow the same rules as above.
The `extensions` field is not part of the published schemas for these protocol versions, and supporting it is not required for conformance. SDKs that can carry `capabilities.extensions` through `initialize` are encouraged to do so, so that extensions work consistently across protocol versions. Check that your SDK can send and receive this field, and that the extension supports the negotiated protocol version. If the other side’s capabilities omit `extensions`, or omit a given extension, treat that extension as unsupported and follow [Graceful Degradation](https://modelcontextprotocol.io/extensions/overview#graceful-degradation).

**Client request**Clients advertise extension support in the

`initialize` request:
**Server response**Servers advertise extension support in the

`initialize` response:
