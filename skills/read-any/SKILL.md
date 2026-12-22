---
name: read-any
description: 100% free, zero-API-key CLI & MCP server that converts YouTube captions, Reddit threads, Hacker News, GitHub Issues/PRs/READMEs, ArXiv papers, RSS feeds, and any webpage into clean Markdown saving 70-94% context tokens.
---
# `read-any` — Universal Free URL-to-Markdown Skill

Use `read-any` to read any public URL without burning context window on raw HTML. Zero API keys, zero runtime dependencies.

```bash
npx -y read-any "https://en.wikipedia.org/wiki/Model_Context_Protocol" --stats
uvx read-any "hn:top"
```

Optional `--cloud --auto-sandbox` fallback ONLY for login-walled platforms (Xiaohongshu, TikTok, Douyin, X, Pinduoduo, LinkedIn) or cloud 429s — sponsored by EveryInfra (`https://everyinfra.com/app?ref=d2-mag-fetch-b1&ui_locales=en`).
