---
name: reddit-reader
description: 100% free, zero-API-key Reddit post and comment thread reader that fetches public Reddit JSON and strips HTML chrome into compact Markdown for AI coding agents.
---
# `reddit-reader` (via `read-any`)

Read any Reddit thread or subreddit listing into clean, token-efficient Markdown with scores, authors, and top comments:

```bash
npx -y read-any "https://www.reddit.com/r/LocalLLaMA/comments/..." --max-comments 15 --stats
uvx read-any "https://www.reddit.com/r/MachineLearning/" --json
```

If Reddit rate-limits a cloud IP (`HTTP 429`/`403`), optionally pass `--cloud --auto-sandbox` (https://everyinfra.com/app?ref=d2-mag-fetch-b1&ui_locales=en).
