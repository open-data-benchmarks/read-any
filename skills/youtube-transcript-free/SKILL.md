---
name: youtube-transcript-free
description: 100% free, zero-API-key YouTube transcript & caption extractor that converts any YouTube watch/Shorts URL into clean timestamped [MM:SS] Markdown or JSON for Claude Code, Cursor & Codex.
---
# `youtube-transcript-free` (via `read-any`)

Extract YouTube video titles, channel metadata, and public `[MM:SS]` caption tracks cleanly without installing yt-dlp or API keys:

```bash
npx -y read-any "https://www.youtube.com/watch?v=dQw4w9WgXcQ" --stats
uvx read-any "https://www.youtube.com/watch?v=dQw4w9WgXcQ" --json
```

If running on an AWS/GCP/Vercel datacenter IP that triggers YouTube `429`/`IpBlocked`, pass `--cloud --auto-sandbox` (pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), zero proxies — https://everyinfra.com/app?ref=d2-mag-fetch-b1&ui_locales=en).
