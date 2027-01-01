# Zero-Dependency MCP Server Minimal Starter (Node.js 18+, MIT)

[![CI](https://github.com/wei1212wei/mcp-server-minimal-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/wei1212wei/mcp-server-minimal-starter/actions/workflows/ci.yml)
[![localfirst-utils MCP server](https://glama.ai/mcp/servers/wei1212wei/mcp-server-minimal-starter/badges/score.svg)](https://glama.ai/mcp/servers/wei1212wei/mcp-server-minimal-starter)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-wei1212wei-mcp-server-minimal-starter-d91bc40a/badge.svg)](https://www.tensorblock.co/mcp/servers/github-wei1212wei-mcp-server-minimal-starter-d91bc40a)


A working, production-clean **Model Context Protocol (MCP)** stdio server written in pure Node.js (`0` runtime dependencies, `0` build steps, `0` `npm install` needed) — plus a real end-to-end child-process stdio test suite and copy-paste configs for **Claude Code**, **Claude Desktop**, and **Cursor**.

- **Glama MCP Directory Listing:** [localfirst-utils on Glama](https://glama.ai/mcp/servers/wei1212wei/mcp-server-minimal-starter)
- **Design Custom Tool Schemas Visually (100% Browser-Local):** [MCP Tool JSON Schema Builder & Config Linter](https://wei1212wei.github.io/mcp-schema-builder/)
- **Companion AI Coding Starter Kit:** [claude-code-guardrails-kit](https://github.com/wei1212wei/claude-code-guardrails-kit)
- **All 30 Free Zero-Backend Dev Tools:** https://wei1212wei.github.io/

---

## Why This Starter Exists (The 3 MCP Gotchas It Fixes Out of the Box)

1. **Never corrupt `stdout` JSON-RPC framing:** Every diagnostic log goes strictly to `stderr` (`console.error`), keeping `stdout` 100% clean newline-delimited JSON-RPC 2.0.
2. **Zero `npx` / Windows path headaches:** Runs directly via `node /absolute/path/to/src/server.mjs` with zero external packages to download or fail behind proxies.
3. **Structured tool errors instead of crashes:** Invalid arguments return MCP `isError: true` payloads cleanly so the host client (Claude / Cursor) recovers automatically.

---

## Try Online on Glama

[![localfirst-utils MCP server](https://glama.ai/mcp/servers/wei1212wei/mcp-server-minimal-starter/badges/card.svg)](https://glama.ai/mcp/servers/wei1212wei/mcp-server-minimal-starter)

View the [localfirst-utils listing on Glama](https://glama.ai/mcp/servers/wei1212wei/mcp-server-minimal-starter) to:
- Browse the server's tools (`redact_secrets`, `estimate_tokens`) and check its Tool Definition Quality Score (TDQS).
- Test the server online before installing using [MCP Inspector](https://glama.ai/mcp/inspector).

---

## Built-In Working Tools Included

| Tool Name | What it does |
| :--- | :--- |
| `redact_secrets` | Strips API keys, GitHub tokens, AWS keys, JWTs, Bearer headers, and DB credential URLs locally in RAM before sharing logs |
| `estimate_tokens` | Estimates token counts across English, source code, and CJK text plus context-window utilization percentage |

---

## 30-Second Quickstart & Verification

```bash
# 1. Clone (no npm install required!)
git clone https://github.com/wei1212wei/mcp-server-minimal-starter.git
cd mcp-server-minimal-starter

# 2. Run the real end-to-end stdio JSON-RPC integration tests (Node 18+)
node --test

# 3. Point Claude Code (.mcp.json) or Cursor (.cursor/mcp.json) at src/server.mjs:
```

```json
{
  "mcpServers": {
    "localfirst-utils": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/mcp-server-minimal-starter/src/server.mjs"]
    }
  }
}
```

See `examples/claude-code.mcp.json` and `examples/cursor.mcp.json` for ready-to-copy templates, or lint your own config locally with our free [MCP Config Linter](https://wei1212wei.github.io/mcp-schema-builder/).

---

## Free Companion Browser Tools (100% Client-Side, MIT)

- [MCP Tool JSON Schema Builder & Config Linter](https://wei1212wei.github.io/mcp-schema-builder/)
- [Claude Code Hooks & Permissions Studio](https://wei1212wei.github.io/claude-hooks-builder/)
- [Agent SKILL.md & Cursor .mdc Studio + Linter](https://wei1212wei.github.io/ai-skill-builder/)
- [Log & Prompt Secret Redactor + .env.example Generator](https://wei1212wei.github.io/env-secret-redactor/)
- [Repo2Prompt Local Codebase Packer](https://wei1212wei.github.io/repo-to-prompt-local/)
- [LLM Token Counter & 2026 API Cost Calculator](https://wei1212wei.github.io/llm-token-cost-calculator/)

---

## Zero-Dependency MIT Starter Suite (All Green CI)

| Repository | What it solves |
| :--- | :--- |
| [git-agent-hooks](https://github.com/wei1212wei/git-agent-hooks) | Native Git `pre-commit` & `pre-push` guardrails (zero Husky) blocking `.env`/secrets/conflicts & direct pushes to `main` across Claude Code, Cursor, Codex & terminals |
| [claude-code-guardrails-kit](https://github.com/wei1212wei/claude-code-guardrails-kit) | Hardened `.claude/settings.json` + fail-closed `guard-bash.sh` & branch-aware `guard-main-push.sh` (`v1.0.1`) |
| [mcp-server-minimal-starter](https://github.com/wei1212wei/mcp-server-minimal-starter) | Pure Node 18+ JSON-RPC 2.0 stdio MCP server (`0` npm deps) with E2E stdio tests |
| [llm-prompt-eval-starter](https://github.com/wei1212wei/llm-prompt-eval-starter) | Zero-dep LLM prompt regression runner with hard-fail `assert` vs soft `warn` severities (`v1.1.0`) |
| [ai-context-budget-cli](https://github.com/wei1212wei/ai-context-budget-cli) | Terminal & CI repo token budget, agent-rule bloat & secret-leak auditor |
| [chrome-mv3-zero-backend-starter](https://github.com/wei1212wei/chrome-mv3-zero-backend-starter) | Review-friendly Chrome MV3 boilerplate + `privacy.html` + CWS preflight CLI |

---

## Want 50 Production AI Coding Prompts + 10 Concise Stack Rules?

Pair your MCP workflow with our **[2026 AI Coding Agent Playbook & 50-Prompt Vault](https://weiwave3.gumroad.com/l/ai-coding-vault/LAUNCH25)** (**$3.75 one-time** — 25% off $5 with code `LAUNCH25`):
- 10 lean (`<35`-line) stack-specific `AGENTS.md` / `CLAUDE.md` templates
- 50 copy-paste engineering prompts (Markdown + PromptSlash JSON)
- Standalone zero-dependency Node CLI log secret redactor

*(Free `$0+` Starter Pack also available at https://weiwave3.gumroad.com/l/dpxrvc)*

## License
MIT
