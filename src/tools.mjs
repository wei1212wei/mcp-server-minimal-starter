// Pure MCP tool definitions & handlers (zero runtime dependencies, MIT)

const SECRET_RULES = [
  { tag: 'ANTHROPIC_KEY', rx: /\bsk-ant-[a-zA-Z0-9_-]{20,}\b/g },
  { tag: 'OPENAI_KEY', rx: /\bsk-(?:proj-|svcacct-)?[a-zA-Z0-9_-]{20,}\b/g },
  { tag: 'GITHUB_TOKEN', rx: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/g },
  { tag: 'AWS_ACCESS_KEY', rx: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { tag: 'STRIPE_SECRET', rx: /\b(?:sk_live|rk_live|sk_test|whsec)_[0-9a-zA-Z]{16,}\b/g },
  { tag: 'DB_URL', rx: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s"'`]+:[^@\s"'`]+@[^\s"'`]+/gi },
  { tag: 'JWT', rx: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
];

export const TOOL_DEFINITIONS = [
  {
    name: 'redact_secrets',
    description: 'Scrub API keys, GitHub tokens, AWS keys, Stripe keys, JWTs, and database credential URLs locally without sending data over the network.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'Raw log, config, or prompt text to sanitize.',
        },
      },
      required: ['text'],
      additionalProperties: false,
    },
  },
  {
    name: 'estimate_tokens',
    description: 'Estimate LLM token count across English, source code, and CJK text and compute percentage of a target context window.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'Text or source code to measure.',
        },
        contextWindow: {
          type: 'number',
          description: 'Target model context window in tokens (defaults to 200000).',
        },
      },
      required: ['text'],
      additionalProperties: false,
    },
  },
];

export function handleToolCall(name, args) {
  const safeArgs = args && typeof args === 'object' ? args : {};

  if (name === 'redact_secrets') {
    if (typeof safeArgs.text !== 'string') {
      return {
        isError: true,
        content: [{ type: 'text', text: 'Invalid argument: "text" must be a string.' }],
      };
    }
    let out = safeArgs.text;
    let count = 0;
    const seen = new Map();
    const counters = new Map();
    for (const rule of SECRET_RULES) {
      out = out.replace(new RegExp(rule.rx.source, rule.rx.flags), (match) => {
        count += 1;
        const k = `${rule.tag}:${match}`;
        if (!seen.has(k)) {
          const idx = (counters.get(rule.tag) || 0) + 1;
          counters.set(rule.tag, idx);
          seen.set(k, `[${rule.tag}_${idx}]`);
        }
        return seen.get(k);
      });
    }
    return {
      isError: false,
      content: [
        {
          type: 'text',
          text: JSON.stringify({ redactedCount: count, redactedText: out }, null, 2),
        },
      ],
    };
  }

  if (name === 'estimate_tokens') {
    if (typeof safeArgs.text !== 'string') {
      return {
        isError: true,
        content: [{ type: 'text', text: 'Invalid argument: "text" must be a string.' }],
      };
    }
    const text = safeArgs.text;
    const cjkChars = (text.match(/[\u3000-\u9fff\uf900-\ufaff]/g) || []).length;
    const otherChars = Math.max(0, text.length - cjkChars);
    const estimatedTokens = Math.ceil(cjkChars * 1.4 + otherChars / 3.8);
    const ctx = Number(safeArgs.contextWindow) > 0 ? Number(safeArgs.contextWindow) : 200000;
    const usagePct = Number(((estimatedTokens / ctx) * 100).toFixed(2));
    return {
      isError: false,
      content: [
        {
          type: 'text',
          text: JSON.stringify({ chars: text.length, cjkChars, estimatedTokens, contextWindow: ctx, usagePct }, null, 2),
        },
      ],
    };
  }

  return {
    isError: true,
    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
  };
}
