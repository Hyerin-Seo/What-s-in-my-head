---
유형: 문서
구역: 3.resource
분류:
  - 🤑2027.02.03 출시
주제:
  - Spec-Kit
  - Contract
  - MCP
  - Driver Server
상태: 초안 완료
요약: Feature 001 MCP 드라이버 서버 인터페이스 계약 — 도메인별 서버 분리, Streamable HTTP 헤더 DI, 0분기 JSON Schema 규칙 및 듀얼 출력(for_llm + structuredContent) 프로토콜
작성일: 2026-12-16
마감:
커버:
상위:
링크:
  - "[[constitution]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/data-model]]"
  - "[[3.📦(Resource) 자료/🤑2027.02.03 출시_기준 문서들/2. 스펙 문서 정리/playground 추출/history/spec-kit/specs/001-agent-orchestration-a2a-mcp/plan]]"
  - "[[02. MCP 도구 · 드라이버 서버 계약 명세]]"
담당:
작성자:
---

# Contract: MCP 드라이버 서버 프로토콜

* **Feature**: `001-agent-orchestration-a2a-mcp`
* **Standard**: Model Context Protocol (Streamable HTTP, JSON-RPC 2.0)

---

## 1. 도메인 MCP 서버 엔드포인트 토폴로지

| 서버 ID | 내부 엔드포인트 | 제공 도구 | 허용 에이전트 | 조건부 마운트 |
| --- | --- | --- | --- | --- |
| `mcp-vault-fs` | `/mcp/vault-fs` | `read_file`, `vf_stat`, `vf_list` | `resource-agent` (공용 읽기) | 상시 |
| `mcp-resource` | `/mcp/resource` | `ws_*` (14종), `res_mark_*` (2종) | `resource-agent` | 상시 |
| `mcp-kdeck` | `/mcp/kdeck` | `knowledge.*` (10종) | `resource-agent` | `hasKnowledgeDecks == true` |
| `mcp-outline` | `/mcp/outline` | `ol_*` (6종) | `outline-agent` | 활성/위임 `.outline` 존재 시 |

---

## 2. 신뢰 경계 헤더 DI 계약 (LLM 인자 주입 금지)

보안·권한·범위 컨텍스트는 MCP 도구 `arguments`에 포함하지 않고, 오직 `Streamable HTTP` 요청 헤더로 커널이 주입한다.

| HTTP 헤더 | 출처 (`RuntimeContext`) | 용도 |
| --- | --- | --- |
| `X-Vibe-Tenant-Id` | `tenantId` | 테넌트 격리 |
| `X-Vibe-Session-Id` | `sessionId` | 세션 상태 · `readPaths` 연결 |
| `X-Vibe-Run-Id` | `runId` | OTel 트레이스 · 취소 전파 |
| `X-Vibe-Vault-Root` | `vaultRoot` | 마운트 루트 탈출 차단(`MOUNT_DENIED`) |
| `X-Vibe-Active-Path` | `activePath` | 상대 경로 기준 및 기본 대상 해석 |
| `X-Vibe-Scope-Json` | `scope` | 선택 범위 잠금(`outOfScope` 차단) |
| `X-Vibe-Permission-Mode` | `permissionMode` | `plan` 모드 쓰기 차단 · `ask` 승인 판정 |

---

## 3. 멀티 모델 0분기 JSON Schema 제약

* 최상위 `inputSchema`는 `type: "object"`, 평탄 `properties`, 명시적 `required`만 허용.
* 금지 키워드: `oneOf`, 다중 중첩 `anyOf`, `allOf`, `patternProperties`, 순환 `$ref`.
* 공급자 내장 빌트인 도구 의존 금지 (전 모델 공통 MCP 도구 사용).

---

## 4. `CallToolResult` 듀얼 출력 계약

```json
{
  "content": [
    { "type": "text", "text": "<for_llm: 모델 판단용 1~3줄 압축 요약 또는 errorCode 교정 안내>" }
  ],
  "isError": false,
  "structuredContent": {
    "ok": true,
    "errorCode": null,
    "warnings": [],
    "readPathsDelta": ["sources/제안요청서.pdf"],
    "effects": [
      { "type": "proposal.staged", "proposalId": "prop_01", "target": "주요 일정.outline" }
    ]
  }
}
```

* **커널 Post-Hook 의무**: `content[0].text`만 LLM 대화 이력에 전달하고, `structuredContent`는 가로채서 `readPathsDelta` 병합 · `warnings` 보고 · `effects` 브로커 송출을 수행한다.
* **권한 필터링**: `permissionMode == "plan"`일 때 MCP 클라이언트 툴셋 필터는 `risk != "read"` 도구를 모델 스키마에서 숨긴다.
