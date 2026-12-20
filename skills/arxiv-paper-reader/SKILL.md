---
name: arxiv-paper-reader
description: 100% free, zero-API-key ArXiv paper metadata & abstract extractor using the official ArXiv Atom API, outputting clean Markdown with authors, categories, PDF link and abstract (-51% tokens).
---
# `arxiv-paper-reader` (via `read-any`)

Turn any `arxiv.org/abs/...` or `/pdf/...` URL into structured Markdown via the official ArXiv API (0 API keys):

```bash
npx -y read-any "https://arxiv.org/abs/1706.03762" --stats
uvx read-any "https://arxiv.org/abs/1706.03762" --json
```
