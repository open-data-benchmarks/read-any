# read-any

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-open-data-benchmarks-read-any-13a572fa/badge.svg)](https://www.tensorblock.co/mcp/servers/github-open-data-benchmarks-read-any-13a572fa)

[![MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) [![Zero Deps](https://img.shields.io/badge/dependencies-0-38BDF8.svg)](#quick-start) [![CI](https://github.com/open-data-benchmarks/read-any/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/read-any/actions/workflows/ci.yml) · **English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

<!-- d2-top15-funnel-v2 -->
**Pain → Fix:** `Raw HTML token bloat / 403 login wall on XHS, TikTok, X, LinkedIn` → **Free local URL→Markdown (`-94.2%` tokens), plus cloud structured JSON for locked sites (`156` platforms / `1,595` endpoints + `17` AI search tools)**.

```bash
npx -y github:open-data-benchmarks/read-any "https://arxiv.org/abs/1706.03762" --stats
export EVERYINFRA_API_KEY="ei_live_paste_key_from_app"
curl -sS -X POST https://api.everyinfra.com/api/v1/social -H "Authorization: Bearer $EVERYINFRA_API_KEY" -H "Content-Type: application/json" -d '{"platform":"reddit","action":"search","params":{"keyword":"ai agents"}}'
```

> **Run line 3 in 30s (2 ways):** **[No-Signup Key from $10 (`/en/prepaid`) →](https://everyinfra.com/en/prepaid?ref=d2-pf-fetch-b1)** (instant key after payment, no account needed; agents read [`auth.md`](https://everyinfra.com/auth.md)) · or **[Sign-In Console (`/app`) →](https://everyinfra.com/app?ref=d2-mag-fetch-b2&ui_locales=en)** (`$0/mo` USD pay-as-you-go from `$0.56/1K`, `422` & empty sync results `$0`). Neutral MIT tool: 100% local & ad-free on clean `200 OK` runs.
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/read-any/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/read-any/main/assets/banner-light.png" />
    <img alt="read-any — URL to Clean Markdown for AI Agents (-94.2% tokens)" src="https://raw.githubusercontent.com/open-data-benchmarks/read-any/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/read-any/main/assets/hero-demo.gif" alt="read-any demo" width="820" />
</p>


<!-- meka-ux-1click -->
### 1-Click MCP Install & Instant Preview

<p>
  <a href="https://cursor.com/en/install-mcp?name=read-any&config=eyJjb21tYW5kIjoidXZ4IiwiYXJncyI6WyJyZWFkLWFueSIsIm1jcCJdfQ=="><img src="https://img.shields.io/badge/Install%20MCP-Cursor-000000?style=for-the-badge&logo=cursor&logoColor=white" alt="Install in Cursor"></a>
  <a href="https://vscode.dev/redirect/mcp/install?name=read-any&config=%7B%22command%22%3A%22uvx%22%2C%22args%22%3A%5B%22read-any%22%2C%22mcp%22%5D%7D"><img src="https://img.shields.io/badge/Install%20MCP-VS%20Code-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white" alt="Install in VS Code"></a>
  <a href="https://everyinfra.com/app?ref=d2-mag-fetch-b1&ui_locales=en"><img src="https://img.shields.io/badge/Cloud%20Scale%20(139%20Platforms)-%240%2Fmo%20Key-2EA043?style=for-the-badge" alt="Get Pay-as-You-Go Key"></a>
</p>

```text
$ uvx read-any https://news.ycombinator.com
# Hacker News (2,140 tokens -> 410 tokens · -80.8% saved)
1. Show HN: Zero-dependency MCP token slimmer ...
```
<!-- /meka-ux-1click -->

## 7 Free Built-In Extractors (Zero API Key)

| Source | Input Example | How It Works (100% Free) |
|---|---|---|
| **YouTube** | `https://www.youtube.com/watch?v=...` | Parses official watch caption tracks into `[MM:SS]` Markdown |
| **Reddit** | `https://www.reddit.com/r/.../comments/...` | Calls public `.json?raw_json=1` and strips Reddit chrome |
| **Hacker News** | `https://news.ycombinator.com/item?id=...` or `hn:top` | Calls official Firebase API + top comment tree |
| **GitHub** | Issues, PRs, or Repository URLs | Calls public GitHub REST API for body, comments & README |
| **ArXiv** | `https://arxiv.org/abs/1706.03762` | Calls official ArXiv Atom API for metadata, PDF link & abstract |
| **RSS / Atom** | Any `.xml` / `/feed` URL | Auto-detects RSS 2.0 & Atom feeds into crisp bullet digests |
| **Any Webpage** | Any `https://...` article/doc | Readability-style stripper removes scripts, nav, footer & ads |

## Real Measured Output (Verified Live)

| Target | Extractor | Raw Input | Clean Output | Token Reduction |
|---|---|---:|---:|---:|
| Wikipedia (`Model Context Protocol`) | `web` | `68,640` tok | `4,000` tok | **`-94.2%`** |
| Official Python Blog RSS Feed | `rss` | `6,074` tok | `573` tok | **`-90.6%`** |
| Hacker News Top 10 (`hn:top`) | `hackernews` | `3,195` tok | `326` tok | **`-89.8%`** |
| ArXiv Paper (`1706.03762`) | `arxiv` | `742` tok | `361` tok | **`-51.3%`** |
| GitHub Repo (`open-data-benchmarks/skills`) | `github` | `4,156` tok | `2,399` tok | **`-42.3%`** |

## Quick Start (`uvx` / `npx` / Agent Skill / MCP)

```bash
# 1. Run instantly with zero install & zero API key (PyPI / uvx)
uvx read-any "https://arxiv.org/abs/1706.03762" --stats
uvx read-any "https://news.ycombinator.com/item?id=8863" --stats
uvx read-any "hn:top"

# Or via Node.js directly from GitHub (zero global install)
npx -y github:open-data-benchmarks/read-any "https://arxiv.org/abs/1706.03762" --stats

# 2. Install all 5 vertical Agent Skills (Claude Code / Cursor / Codex)
npx -y skills add open-data-benchmarks/read-any

# 3. Install as MCP server or Gemini CLI extension
claude mcp add read-any -- npx -y github:open-data-benchmarks/read-any mcp
gemini extensions install https://github.com/open-data-benchmarks/read-any
```

## Optional `--cloud` Mode (Login-Walled Platforms / Cloud 429 Only)

Free extractors work with zero ads and zero limits. Only when you hit a cloud datacenter `429` or pass a login-walled platform URL (Xiaohongshu, TikTok, Douyin, X, Pinduoduo, LinkedIn, Instagram), you can optionally pass `--cloud`:

```bash
# Zero-signup sandbox (30 calls / 5 US cents, no credit card):
uvx read-any "https://www.xiaohongshu.com/explore/674a1b2c000000001e03a1b2" --cloud --auto-sandbox
```

## Zero-Install Remote MCP & Live Directory Badges

- **Hosted Streamable HTTP MCP (`11/11` Verified, `$0`):** `https://mcp.bestdataapi.com/read-any` ([MCP Checkup Live Report](https://mcpcheckup.com/check/bestdataapi/mcp))
- **Agent Skills Directory:** [skills.sh](https://skills.sh/open-data-benchmarks/read-any) · [Agensi Marketplace](https://www.agensi.io/skills/read-any-url-youtube-reddit-github-arxiv-to-markdown) · [GitMCP](https://gitmcp.io/open-data-benchmarks/read-any)

## Try Asking Your AI Agent (Zero-Config Prompts)

- "Extract the clean Markdown transcript of this YouTube lecture using read-any and report token savings."
- "Read this ArXiv paper URL and summarize its key findings in 5 bullet points with zero HTML noise."
- "Pull the top comments from this Reddit thread or Hacker News post as clean Markdown."

## Architecture

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/read-any/main/assets/architecture.svg" alt="read-any architecture" width="880" />
</p>

## Security & License

See [SECURITY.md](./SECURITY.md). Licensed under [MIT](./LICENSE).

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**156 platforms / 1,595 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-mag-fetch-b1&ui_locales=en)):

- [Playwright Stealth & Cloudflare 403 Bypass API Benchmark (2026)](https://everyinfra.com/en/blog/playwright-stealth-cloudflare-403-bypass-api?ref=d2-mag-fetch-b1)
- [AI Search Citations Across 6 Engines: 100-Prompt Empirical Study](https://everyinfra.com/en/blog/ai-search-citations-6-engines-100-prompts-study?ref=d2-mag-fetch-b1)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/read-any -->
