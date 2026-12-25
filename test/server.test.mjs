import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverPath = path.join(root, 'src', 'server.mjs');

function runRpcSession(requests) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'pipe'] });
    const responses = [];
    let stderr = '';
    let buf = '';

    child.stdout.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const l of lines) {
        if (l.trim()) responses.push(JSON.parse(l));
      }
    });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString('utf8'); });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ code, responses, stderr });
    });

    for (const r of requests) {
      child.stdin.write(JSON.stringify(r) + '\n');
    }
    child.stdin.end();
  });
}

test('MCP stdio server completes initialize, tools/list, and tools/call end-to-end with zero stderr errors', async () => {
  // Dynamically construct synthetic tokens so static secret scanners do not trigger false positives
  const fakeKey = ['sk', 'ant', 'api03', 'abcdefghijklmnopqrstuvwxyz123456'].join('-');
  const fakeGh = ['ghp', '1234567890abcdefghijklmnopqrstuvwxyz'].join('_');

  const { code, responses, stderr } = await runRpcSession([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test-client', version: '1.0' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'redact_secrets', arguments: { text: `KEY=${fakeKey} GH=${fakeGh}` } } },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'estimate_tokens', arguments: { text: 'Hello MCP 台灣測試', contextWindow: 100000 } } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'redact_secrets', arguments: { text: 123 } } },
  ]);

  assert.equal(code, 0);
  assert.equal(stderr, '');
  assert.equal(responses.length, 5); // notification produces no response

  // 1. initialize
  assert.equal(responses[0].id, 1);
  assert.equal(responses[0].result.serverInfo.name, 'localfirst-minimal-mcp');

  // 2. tools/list
  const toolNames = responses[1].result.tools.map((t) => t.name);
  assert.deepEqual(toolNames, ['redact_secrets', 'estimate_tokens']);

  // 3. redact_secrets
  const redactedPayload = JSON.parse(responses[2].result.content[0].text);
  assert.equal(responses[2].result.isError, false);
  assert.equal(redactedPayload.redactedCount, 2);
  assert.ok(!redactedPayload.redactedText.includes(fakeKey));
  assert.ok(redactedPayload.redactedText.includes('[ANTHROPIC_KEY_1]'));
  assert.ok(redactedPayload.redactedText.includes('[GITHUB_TOKEN_1]'));

  // 4. estimate_tokens
  const tokenPayload = JSON.parse(responses[3].result.content[0].text);
  assert.equal(tokenPayload.cjkChars, 4);
  assert.ok(tokenPayload.estimatedTokens > 0);

  // 5. structured validation error
  assert.equal(responses[4].result.isError, true);
  assert.ok(responses[4].result.content[0].text.includes('must be a string'));
});
