#!/usr/bin/env node
import { readAny } from "../src/core.js";
import { startMcpServer } from "../src/mcp.js";

function parseArgs(argv) {
  const opts = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) opts[k] = true;
      else { opts[k] = next; i++; }
    } else pos.push(a);
  }
  return { pos, opts };
}

async function main() {
  const { pos, opts } = parseArgs(process.argv.slice(2));
  const cmd = pos[0];
  if (!cmd || cmd === "help" || opts.help) {
    console.log("read-any v0.1.0 — 100% free, zero-key URL -> clean Markdown/JSON for AI agents\\nUsage:\\n  read-any <url|hn:top> [--json] [--stats] [--max-chars 16000] [--cloud --auto-sandbox]\\n  read-any mcp");
    return;
  }
  if (cmd === "mcp") { startMcpServer(); return; }
  const out = await readAny(cmd, {
    cloud: Boolean(opts.cloud),
    autoSandbox: Boolean(opts["auto-sandbox"]),
    maxChars: Number(opts["max-chars"] || 16000),
    maxComments: Number(opts["max-comments"] || 15)
  });
  if (opts.json || !out.ok) {
    console.log(JSON.stringify(out, null, 2));
    const hint = (out.meta && out.meta.upgrade_hint) || out.cloud_hint || out.hint;
    if (!out.ok && hint) {
      // Always emit 1-line hint to stderr even in non-TTY / CI / Coding Agent pipes
      console.error(`[read-any hint] ${hint}`);
    }
    if (!out.ok) process.exitCode = 1;
    return;
  }
  if (opts.stats) {
    console.error(`[read-any] source=${out.source} raw=${out.raw_tokens_est} tok -> clean=${out.clean_tokens_est} tok (saved ${out.tokens_saved_pct}%)`);
  }
  console.log(out.markdown);
}

main().catch((err) => { console.error(err.message); process.exit(1); });
