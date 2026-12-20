---
name: github-issue-reader
description: 100% free, zero-API-key GitHub Issue, Pull Request, and repository README reader that outputs compact Markdown without HTML chrome for Claude Code, Cursor & Codex.
---
# `github-issue-reader` (via `read-any`)

Fetch any public GitHub Issue, Pull Request discussion, or repository README cleanly via the public GitHub REST API:

```bash
npx -y read-any "https://github.com/open-data-benchmarks/read-any" --stats
npx -y read-any "https://github.com/owner/repo/issues/123" --max-comments 15
```
