import test from "node:test";
import assert from "node:assert/strict";
import { detectSource, htmlToMarkdown, readAny } from "../src/core.js";
import { handleRpc } from "../src/mcp.js";

test("detectSource classifies all 7 free sources and walled platforms accurately", () => {
  assert.equal(detectSource("https://www.youtube.com/watch?v=dQw4w9WgXcQ").kind, "youtube");
  assert.equal(detectSource("https://www.reddit.com/r/LocalLLaMA/comments/abc/test/").kind, "reddit");
  assert.equal(detectSource("https://news.ycombinator.com/item?id=8863").kind, "hackernews");
  assert.equal(detectSource("https://github.com/open-data-benchmarks/skills").kind, "github");
  assert.equal(detectSource("https://arxiv.org/abs/1706.03762").kind, "arxiv");
  assert.equal(detectSource("https://example.com/feed.xml").kind, "rss");
  assert.equal(detectSource("https://example.com/blog/post").kind, "web");
  assert.equal(detectSource("https://www.xiaohongshu.com/explore/674a1b2c000000001e03a1b2").kind, "walled");
});

test("htmlToMarkdown strips scripts/nav/footer and preserves clean headings & links", () => {
  const html = "<html><head><title>Test Doc</title><script>var a=1;</script></head><body><nav>Menu</nav><article><h1>Hello</h1><p>Read <a href='https://example.com'>this</a>.</p></article><footer>Copyright</footer></body></html>";
  const out = htmlToMarkdown(html);
  assert.equal(out.title, "Test Doc");
  assert.ok(out.markdown.includes("# Hello"));
  assert.ok(out.markdown.includes("[this](https://example.com)"));
  assert.ok(!out.markdown.includes("var a=1"));
  assert.ok(!out.markdown.includes("Menu"));
});

test("walled URL without --cloud politely hints --cloud with /app?ref=d2-mag-fetch-b1", async () => {
  const out = await readAny("https://www.xiaohongshu.com/explore/674a1b2c000000001e03a1b2");
  assert.equal(out.ok, false);
  assert.equal(out.source, "walled");
  assert.ok(out.cloud_hint.includes("https://everyinfra.com/app?ref=d2-mag-fetch-b1&ui_locales=en"));
});

test("MCP tools/list exposes read_any_url with readOnlyHint", async () => {
  const res = await handleRpc({ id: 1, method: "tools/list" });
  assert.equal(res.result.tools.length, 1);
  assert.equal(res.result.tools[0].annotations.readOnlyHint, true);
});
