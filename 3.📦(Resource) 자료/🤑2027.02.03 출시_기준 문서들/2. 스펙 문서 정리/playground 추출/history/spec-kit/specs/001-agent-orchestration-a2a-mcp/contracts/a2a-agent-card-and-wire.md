---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Contract
  - A2A
  - Agent Card
상태: 초안 완료
요약: Feature 001 A2A 프로토콜 인터페이스 계약 — Agent Card 표준 스키마, Task 송수신·스트리밍·취소 메서드, readPathsDelta 병합 및 KernelEffect 버블링 규약
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/plan]]"
  - "[[01. A2A 프로토콜 및 Agent Card 계약 명세]]"
담당:
작성자:
---

# Contract: A2A Agent Card 및 와이어 규약

* **Feature**: `001-agent-orchestration-a2a-mcp`
* **Standard**: `a2aproject/A2A` (JSON-RPC 2.0 over HTTP + SSE Streaming)

---

## 1. Agent Card 계약 (`GET /.well-known/agent-card.json`)

모든 전문 서브에이전트는 아래 필드를 포함하는 Agent Card를 제공한다. Lead는 이 카드의 `description` · `skills[]` · `x-kernel`만 읽어 라우팅한다.

```json
{
  "name": "<agent-id>",
  "description": "<1줄 라우팅 설명>",
  "url": "<a2a-endpoint-or-local-uri>",
  "version": "1.0.0",
  "capabilities": {
    "streaming": true,
    "pushNotifications": false,
    "stateTransitionHistory": true
  },
  "defaultInputModes": ["text/plain", "application/json"],
  "defaultOutputModes": ["text/plain", "application/json"],
  "skills": [
    { "id": "<skill-id>", "name": "<표시명>", "description": "<역할>", "tags": ["..."] }
  ],
  "x-kernel": {
    "attachTargets": [".outline | .pdf | vault | deck"],
    "riskCeiling": "read | read_plus_mark | stage | write",
    "mcpServers": ["mcp-resource"],
    "defaultBudget": { "maxRounds": 8, "timeoutSec": 90 }
  }
}
```

### 등록 에이전트 카드 프로필
| `name` | `skills[].id` | `attachTargets` | `riskCeiling` | `mcpServers` |
| --- | --- | --- | --- | --- |
| `resource-agent` | `vault-investigation`, `kdeck-deep-analysis` | `vault`, `.pdf`, `.md`, `.csv`, `.vclip`, `deck` | `read_plus_mark` | `mcp-vault-fs`, `mcp-resource`, `[mcp-kdeck]` |
| `outline-agent` | `outline-tree-patch` | `.outline` | `stage` | `mcp-outline` |

---

## 2. A2A 메서드 및 페이로드 바인딩

| 메서드 | 방향 | 용도 | 페이로드 매핑 |
| --- | --- | --- | --- |
| `tasks/sendSubscribe` | Lead → Subagent | 기본 비동기 스트리밍 위임 | `Message.parts = [TextPart(goal), DataPart(HandoffPacket)]` |
| `tasks/send` | Lead → Subagent | `input-required` 승인 결정 전달 후 재개 | `DataPart({ decision: "approved\|rejected", comment? })` |
| `tasks/cancel` | Lead → Subagent | 사용자 `AbortSignal` 즉시 전파 | `taskId` 지정 취소 → `status: canceled` |
| SSE `TaskStatusUpdate` | Subagent → Lead | 실시간 `run.progress` 및 `KernelEffect` 버블링 | `status.message.parts = [DataPart({ effects: [...] })]` |
| SSE `TaskArtifactUpdate` | Subagent → Lead | 완료/부분 결과 반환 | `Artifact.parts = [TextPart(summaryForLead), DataPart(HandoffResult)]` |

---

## 3. 프로세스 경계 불변 규칙

1. **열람 이력 무손실 병합**: 서브에이전트는 실행 중 읽은 경로를 반드시 `HandoffResult.readPathsDelta[]`로 반환하고, Lead는 이를 세션 `RuntimeContext.readPaths`에 합산한 뒤 후속 서브에이전트의 `HandoffPacket.readPathsSnapshot`에 주입한다.
2. **인프로세스 ↔ 원격 동일 계약**: Phase 1(단일 서버) 인프로세스 호출도 동일한 `HandoffPacket` / `HandoffResult` 스키마를 사용해 Phase 2 HTTP/SSE A2A 분리 시 오케스트레이터 무수정을 보장한다.
3. **인증·추적 헤더**: 원격 A2A 요청 시 `Authorization`, `X-Vibe-Session-Id`, `X-Vibe-Run-Id`, `traceparent`(OTel)을 필수 전파한다.
