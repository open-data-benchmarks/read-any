import readline from "node:readline";
import { readAny } from "./core.js";

const TOOLS = [
  {
    name: "read_any_url",
    description: "100% free zero-key extractor: convert YouTube captions, Reddit JSON, Hacker News, GitHub Issues/PRs/Repos, ArXiv, RSS, or any webpage into token-efficient Markdown (saves 70-95% tokens).",
    annotations: { title: "Read Any URL as Clean Markdown", readOnlyHint: true, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        url: { type: "string", description: "Target URL (YouTube, Reddit, HN, GitHub, ArXiv, RSS, webpage, or 'hn:top')" },
        max_chars: { type: "integer", default: 12000 },
        cloud: { type: "boolean", default: false, description: "Optional cloud fallback for login-walled platforms or 429 blocks" },
        auto_sandbox: { type: "boolean", default: false }
      },
      required: ["url"]
    }
  }
];

export async function handleRpc(req) {
  const { id, method, params = {} } = req;
  if (method === "initialize") {
    return { jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "read-any", version: "0.1.0" } } };
  }
  if (method === "notifications/initialized") return null;
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    const { name, arguments: args = {} } = params;
    if (name !== "read_any_url") return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
    const out = await readAny(args.url, { maxChars: args.max_chars ?? 12000, cloud: Boolean(args.cloud), autoSandbox: Boolean(args.auto_sandbox) });
    return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } };
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const t = line.trim();
    if (!t) return;
    try {
      const res = await handleRpc(JSON.parse(t));
      if (res) process.stdout.write(JSON.stringify(res) + "\n");
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } }) + "\n");
    }
  });
}
