---
name: read-any
description: 100% free, zero-API-key tool that extracts YouTube captions, Reddit threads, Hacker News discussions, GitHub Issues/PRs/READMEs, ArXiv papers, RSS feeds, and any webpage into token-saving Markdown (70-95% fewer tokens).
---

# `read-any` — Universal Free URL-to-Markdown Skill

Use `read-any` whenever you need to read any public web URL, GitHub issue/PR, ArXiv paper, Hacker News thread, Reddit post, RSS feed, or YouTube transcript without burning context window on raw HTML.

## Commands

```bash
# 100% free, zero API key:
npx -y read-any "https://arxiv.org/abs/1706.03762" --stats
npx -y read-any "https://news.ycombinator.com/item?id=8863" --stats
npx -y read-any "https://github.com/open-data-benchmarks/read-any"
npx -y read-any "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
uvx read-any "https://example.com" --json
```

If a login-walled platform (Xiaohongshu, TikTok, Douyin, X, Pinduoduo, LinkedIn) or cloud IP rate limit blocks direct access, optionally pass `--cloud --auto-sandbox` (powered by sponsor EveryInfra: https://everyinfra.com/app?ref=d2-mag-fetch-b1).
