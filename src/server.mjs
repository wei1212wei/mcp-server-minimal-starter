#!/usr/bin/env node
// Minimal Zero-Dependency Model Context Protocol (MCP) Stdio Server (JSON-RPC 2.0, MIT)
// IMPORTANT: Never write diagnostics to stdout (breaks JSON-RPC framing). Always log to stderr.

import readline from 'node:readline';
import { TOOL_DEFINITIONS, handleToolCall } from './tools.mjs';

const SERVER_INFO = {
  name: 'localfirst-minimal-mcp',
  version: '1.0.0',
};

const PROTOCOL_VERSION = '2024-11-05';

function writeMessage(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function sendResult(id, result) {
  writeMessage({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message) {
  writeMessage({ jsonrpc: '2.0', id, error: { code, message } });
}

function handleRequest(req) {
  if (!req || req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    if (req && req.id !== undefined) {
      sendError(req.id, -32600, 'Invalid JSON-RPC 2.0 request');
    }
    return;
  }

  // Notifications have no "id" and must NOT receive a response
  const isNotification = req.id === undefined || req.id === null;

  switch (req.method) {
    case 'initialize': {
      const clientProto = req.params && typeof req.params.protocolVersion === 'string'
        ? req.params.protocolVersion
        : PROTOCOL_VERSION;
      sendResult(req.id, {
        protocolVersion: clientProto,
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
      });
      return;
    }

    case 'notifications/initialized':
      return;

    case 'ping':
      if (!isNotification) sendResult(req.id, {});
      return;

    case 'tools/list':
      sendResult(req.id, { tools: TOOL_DEFINITIONS });
      return;

    case 'tools/call': {
      const params = req.params || {};
      const res = handleToolCall(params.name, params.arguments);
      sendResult(req.id, res);
      return;
    }

    default:
      if (!isNotification) {
        sendError(req.id, -32601, `Method not found: ${req.method}`);
      }
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const parsed = JSON.parse(trimmed);
    handleRequest(parsed);
  } catch (err) {
    console.error('[mcp-server] JSON parse error:', err.message);
    sendError(null, -32700, 'Parse error');
  }
});

rl.on('close', () => {
  process.exit(0);
});
