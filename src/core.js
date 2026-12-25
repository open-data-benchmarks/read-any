const UA = "read-any/0.1.0 (+https://github.com/open-data-benchmarks/read-any)";
export const REF_CODE = "d2-mag-fetch-b1";

const WALLED_PLATFORMS = [
  { re: /(xiaohongshu\.com|xhslink\.com)/i, name: "Xiaohongshu (RedNote)", platform: "xiaohongshu", action: "note", param: "url" },
  { re: /(douyin\.com|iesdouyin\.com)/i, name: "Douyin", platform: "douyin", action: "video", param: "url" },
  { re: /(tiktok\.com)/i, name: "TikTok", platform: "tiktok", action: "video", param: "url" },
  { re: /(^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/)/i, name: "X / Twitter", platform: "twitter", action: "post", param: "url" },
  { re: /(pinduoduo\.com|yangkeduo\.com)/i, name: "Pinduoduo", platform: "pinduoduo", action: "search", param: "keyword" },
  { re: /(linkedin\.com\/(?:in|company|posts)\/)/i, name: "LinkedIn", platform: "linkedin", action: "profile", param: "url" },
  { re: /(instagram\.com\/)/i, name: "Instagram", platform: "instagram", action: "post", param: "url" }
];

export function estimateTokens(str) {
  return Math.max(1, Math.ceil(String(str || "").length / 4));
}

export function decodeHtmlEntities(s) {
  return String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

export function htmlToMarkdown(html) {
  let s = String(html || "");
  const titleMatch = s.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, " ").trim() : "";
  const descMatch = s.match(/<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["']/i)
    || s.match(/<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["']/i);
  const desc = descMatch ? decodeHtmlEntities(descMatch[1]).replace(/\s+/g, " ").trim() : "";

  // Prefer <article> or <main> if substantial
  const mainMatch = s.match(/<article[^>]*>([\s\S]*?)<\/article>/i) || s.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch && mainMatch[1].length > 300) s = mainMatch[1];

  s = s
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|nav|footer|aside|iframe|form|header)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<pre[^>]*>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi, (_, c) => `\n\`\`\`\n${decodeHtmlEntities(c).trim()}\n\`\`\`\n`)
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, txt) => `\n${"#".repeat(Number(lvl))} ${decodeHtmlEntities(txt.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim()}\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, txt) => `\n- ${decodeHtmlEntities(txt.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim()}`)
    .replace(/<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, txt) => {
      const label = decodeHtmlEntities(txt.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
      return label ? `[${label}](${href})` : href;
    })
    .replace(/<(p|div|br|tr|section|blockquote)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  s = decodeHtmlEntities(s)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  const header = [];
  if (title) header.push(`# ${title}`);
  if (desc && !s.includes(desc.slice(0, 40))) header.push(`> ${desc}`);
  return { title, markdown: (header.length ? header.join("\n\n") + "\n\n" : "") + s };
}

export function detectSource(url) {
  const u = String(url || "").trim();
  for (const w of WALLED_PLATFORMS) {
    if (w.re.test(u)) return { kind: "walled", walled: w };
  }
  if (/(youtube\.com\/watch|youtu\.be\/|youtube\.com\/shorts\/)/i.test(u)) return { kind: "youtube" };
  if (/reddit\.com\/r\//i.test(u)) return { kind: "reddit" };
  if (/news\.ycombinator\.com\/item\?id=\d+/i.test(u) || u === "hn:top") return { kind: "hackernews" };
  if (/github\.com\/[^/]+\/[^/]+/i.test(u)) return { kind: "github" };
  if (/arxiv\.org\/(?:abs|pdf)\/([0-9]+\.[0-9]+(?:v\d+)?)/i.test(u)) return { kind: "arxiv" };
  if (/(\.xml|\.rss|\/feed\/?$|\/rss\/?$|atom\.xml)/i.test(u)) return { kind: "rss" };
  return { kind: "web" };
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

async function fetchText(url, headers = {}) {
  const resp = await fetch(url, { headers: { "User-Agent": UA, ...headers }, redirect: "follow" });
  const text = await resp.text();
  return { status: resp.status, ok: resp.ok, text, contentType: resp.headers.get("content-type") || "" };
}

async function extractYouTube(url) {
  const idMatch = url.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
  if (!idMatch) throw new Error("Could not extract 11-char YouTube video ID");
  const vid = idMatch[1];
  const watchUrl = `https://www.youtube.com/watch?v=${vid}`;
  const res = await fetchText(watchUrl, { "Accept-Language": "en-US,en;q=0.9" });
  if (res.status === 429 || res.status === 403) {
    return { blocked: true, status: res.status, source: "youtube", raw_bytes: res.text.length };
  }
  const titleM = res.text.match(/"title":"((?:[^"\\]|\\.)*)"/);
  const authorM = res.text.match(/"author":"((?:[^"\\]|\\.)*)"/);
  const title = titleM ? JSON.parse(`"${titleM[1]}"`) : `YouTube ${vid}`;
  const author = authorM ? JSON.parse(`"${authorM[1]}"`) : "";

  const capMatch = res.text.match(/"captionTracks":(\[[\s\S]*?\])/);
  let transcriptLines = [];
  if (capMatch) {
    try {
      const tracks = JSON.parse(capMatch[1]);
      const chosen = tracks.find((t) => String(t.languageCode || "").startsWith("en")) || tracks[0];
      if (chosen?.baseUrl) {
        const capRes = await fetchText(chosen.baseUrl);
        if (capRes.ok) {
          const matches = [...capRes.text.matchAll(/<text start="([\d.]+)"[^>]*>([\s\S]*?)<\/text>/g)];
          transcriptLines = matches.map((m) => `- **[${fmtTime(m[1])}]** ${decodeHtmlEntities(m[2]).replace(/\s+/g, " ").trim()}`);
        }
      }
    } catch {}
  }
  const md = [
    `# ${title}`,
    author ? `**Channel**: ${author} · **URL**: ${watchUrl}` : `**URL**: ${watchUrl}`,
    "",
    transcriptLines.length ? "## Transcript\n\n" + transcriptLines.join("\n") : "_No public caption tracks exposed on this watch page._"
  ].join("\n");
  return { source: "youtube", url: watchUrl, title, markdown: md, raw_bytes: res.text.length, caption_segments: transcriptLines.length };
}

async function extractReddit(url, { maxComments = 15 } = {}) {
  const cleanUrl = url.split("?")[0].replace(/\/$/, "") + ".json?raw_json=1";
  const res = await fetchText(cleanUrl, { Accept: "application/json" });
  if (res.status === 429 || res.status === 403) return { blocked: true, status: res.status, source: "reddit", raw_bytes: res.text.length };
  const data = JSON.parse(res.text);
  const lines = [];
  let title = "Reddit Thread";
  if (Array.isArray(data) && data[0]?.data?.children?.[0]?.data) {
    const post = data[0].data.children[0].data;
    title = post.title || title;
    lines.push(`# ${title}`);
    lines.push(`**r/${post.subreddit}** · by u/${post.author} · Score: ${post.score} · Comments: ${post.num_comments}`);
    if (post.selftext) lines.push("", post.selftext.trim());
    const comments = (data[1]?.data?.children || []).filter((c) => c.kind === "t1").slice(0, maxComments);
    if (comments.length) {
      lines.push("", `## Top ${comments.length} Comments`, "");
      for (const c of comments) {
        const cd = c.data;
        lines.push(`- **u/${cd.author}** (${cd.score} pts): ${String(cd.body || "").replace(/\n+/g, " ").trim()}`);
      }
    }
  } else if (data?.data?.children) {
    title = `Reddit Listing (${url})`;
    lines.push(`# ${title}`, "");
    for (const c of data.data.children.slice(0, maxComments)) {
      const p = c.data;
      lines.push(`- **${p.title}** (${p.score} pts, ${p.num_comments} comments) — https://reddit.com${p.permalink}`);
    }
  }
  return { source: "reddit", url, title, markdown: lines.join("\n"), raw_bytes: res.text.length };
}

async function extractHN(url, { maxComments = 12 } = {}) {
  if (url === "hn:top") {
    const idsRes = await fetchText("https://hacker-news.firebaseio.com/v0/topstories.json");
    const ids = JSON.parse(idsRes.text).slice(0, 10);
    const items = await Promise.all(ids.map((id) => fetchText(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then((r) => JSON.parse(r.text))));
    const md = ["# Hacker News Top 10", "", ...items.map((it, i) => `${i + 1}. **${it.title}** (${it.score} pts, ${it.descendants || 0} comments) — ${it.url || `https://news.ycombinator.com/item?id=${it.id}`}`)].join("\n");
    return { source: "hackernews", url: "https://news.ycombinator.com/", title: "Hacker News Top 10", markdown: md, raw_bytes: idsRes.text.length + JSON.stringify(items).length };
  }
  const id = url.match(/id=(\d+)/)[1];
  const itemRes = await fetchText(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
  const item = JSON.parse(itemRes.text);
  const kids = (item.kids || []).slice(0, maxComments);
  const comments = await Promise.all(kids.map((k) => fetchText(`https://hacker-news.firebaseio.com/v0/item/${k}.json`).then((r) => JSON.parse(r.text)).catch(() => null)));
  const rawBytes = itemRes.text.length + JSON.stringify(comments).length;
  const lines = [`# ${item.title || `HN Item ${id}`}`, `**by ${item.by}** · Score: ${item.score || 0} · Comments: ${item.descendants || 0}`];
  if (item.url) lines.push(`**Link**: ${item.url}`);
  if (item.text) lines.push("", htmlToMarkdown(item.text).markdown);
  const valid = comments.filter((c) => c && c.text && !c.deleted);
  if (valid.length) {
    lines.push("", `## Top ${valid.length} Comments`, "");
    for (const c of valid) {
      lines.push(`- **${c.by}**: ${decodeHtmlEntities(String(c.text).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()}`);
    }
  }
  return { source: "hackernews", url, title: item.title || `HN ${id}`, markdown: lines.join("\n"), raw_bytes: rawBytes };
}

async function extractGitHub(url, { maxComments = 12 } = {}) {
  const issueM = url.match(/github\.com\/([^/]+)\/([^/]+)\/(issues|pull)\/(\d+)/i);
  if (issueM) {
    const [, owner, repo, , num] = issueM;
    const [issRes, comRes] = await Promise.all([
      fetchText(`https://api.github.com/repos/${owner}/${repo}/issues/${num}`, { Accept: "application/vnd.github+json" }),
      fetchText(`https://api.github.com/repos/${owner}/${repo}/issues/${num}/comments?per_page=${maxComments}`, { Accept: "application/vnd.github+json" })
    ]);
    if (issRes.status === 403 || issRes.status === 429) return { blocked: true, status: issRes.status, source: "github", raw_bytes: issRes.text.length };
    const iss = JSON.parse(issRes.text);
    const coms = comRes.ok ? JSON.parse(comRes.text) : [];
    const lines = [
      `# ${iss.title} (#${num})`,
      `**Repo**: ${owner}/${repo} · **State**: ${iss.state} · **Author**: @${iss.user?.login} · **Comments**: ${iss.comments}`,
      "",
      String(iss.body || "").trim()
    ];
    if (coms.length) {
      lines.push("", `## Comments (${coms.length})`, "");
      for (const c of coms) lines.push(`- **@${c.user?.login}**: ${String(c.body || "").replace(/\n+/g, " ").slice(0, 600)}`);
    }
    return { source: "github", url, title: iss.title, markdown: lines.join("\n"), raw_bytes: issRes.text.length + comRes.text.length };
  }
  const repoM = url.match(/github\.com\/([^/]+)\/([^/?#]+)/i);
  const [, owner, repo] = repoM;
  const [metaRes, rdRes] = await Promise.all([
    fetchText(`https://api.github.com/repos/${owner}/${repo}`, { Accept: "application/vnd.github+json" }),
    fetchText(`https://api.github.com/repos/${owner}/${repo}/readme`, { Accept: "application/vnd.github.raw+json" })
  ]);
  const meta = metaRes.ok ? JSON.parse(metaRes.text) : {};
  const lines = [
    `# ${owner}/${repo}`,
    meta.description ? `> ${meta.description}` : "",
    meta.stargazers_count !== undefined ? `**Stars**: ${meta.stargazers_count} · **Language**: ${meta.language || "N/A"} · **License**: ${meta.license?.spdx_id || "N/A"}` : "",
    "",
    rdRes.ok ? rdRes.text.trim() : "_README unavailable._"
  ].filter((x) => x !== null);
  return { source: "github", url, title: `${owner}/${repo}`, markdown: lines.join("\n"), raw_bytes: metaRes.text.length + rdRes.text.length };
}

async function extractArxiv(url) {
  const id = url.match(/arxiv\.org\/(?:abs|pdf)\/([0-9]+\.[0-9]+(?:v\d+)?)/i)[1];
  const res = await fetchText(`https://export.arxiv.org/api/query?id_list=${id}`);
  const entry = (res.text.match(/<entry>([\s\S]*?)<\/entry>/) || [, ""])[1];
  const title = decodeHtmlEntities(((entry.match(/<title>([\s\S]*?)<\/title>/) || [, id])[1])).replace(/\s+/g, " ").trim();
  const summary = decodeHtmlEntities(((entry.match(/<summary>([\s\S]*?)<\/summary>/) || [, ""])[1])).replace(/\s+/g, " ").trim();
  const published = ((entry.match(/<published>([\s\S]*?)<\/published>/) || [, ""])[1]).slice(0, 10);
  const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)].map((m) => decodeHtmlEntities(m[1]).trim());
  const cats = [...entry.matchAll(/<category[^>]+term="([^"]+)"/g)].map((m) => m[1]);
  const md = [
    `# ${title}`,
    `**arXiv**: \`${id}\` · **Published**: ${published} · **Categories**: ${cats.join(", ")}`,
    `**Authors**: ${authors.join(", ")}`,
    `**PDF**: https://arxiv.org/pdf/${id}.pdf`,
    "",
    "## Abstract",
    "",
    summary
  ].join("\n");
  return { source: "arxiv", url, title, markdown: md, raw_bytes: res.text.length };
}

function parseRssXml(xml, url) {
  const items = [...xml.matchAll(/<(?:item|entry)[\s>]([\s\S]*?)<\/(?:item|entry)>/gi)].slice(0, 15);
  const lines = [`# Feed Digest (${url})`, ""];
  for (const m of items) {
    const b = m[1];
    const t = decodeHtmlEntities(((b.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, "Untitled"])[1]).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")).trim();
    const l = ((b.match(/<link[^>]+href=["']([^"']+)["']/i) || b.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [, ""])[1]).trim();
    const d = ((b.match(/<(?:pubDate|published|updated)[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i) || [, ""])[1]).trim();
    lines.push(`- **[${t}](${l})**${d ? ` (${d})` : ""}`);
  }
  return lines.join("\n");
}

async function runCloudFallback(walled, url, { autoSandbox = false } = {}) {
  let token = process.env.EVERYINFRA_API_KEY || "";
  if (!token && autoSandbox) {
    const sbx = await fetch("https://api.everyinfra.com/api/v1/sandbox/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: REF_CODE, client_name: "read-any" })
    }).then((r) => r.json());
    token = sbx.token || "";
  }
  if (!token) {
    return {
      ok: false,
      needs_cloud_key: true,
      platform: walled.name,
      hint: `Set EVERYINFRA_API_KEY (https://everyinfra.com/app?ref=${REF_CODE}&ui_locales=en) or pass --cloud --auto-sandbox (pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid)).`,
      meta: { upgrade_hint: "Set EVERYINFRA_API_KEY ($0/mo, pay-as-you-go) or pass --cloud --auto-sandbox: https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en", env_var: "EVERYINFRA_API_KEY", signup_url: "https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en" }
    };
  }
  const params = walled.param === "keyword" ? { keyword: url } : { [walled.param]: url };
  const resp = await fetch("https://api.everyinfra.com/api/v1/social", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ platform: walled.platform, action: walled.action, params })
  });
  const body = await resp.json().catch(() => ({}));
  return { ok: resp.ok, source: `cloud:${walled.platform}`, url, http_status: resp.status, data: body };
}

export async function readAny(url, { cloud = false, autoSandbox = false, maxChars = 16000, maxComments = 15 } = {}) {
  const det = detectSource(url);
  if (det.kind === "walled") {
    if (cloud) return runCloudFallback(det.walled, url, { autoSandbox });
    return {
      ok: false,
      source: "walled",
      platform: det.walled.name,
      url,
      message: `${det.walled.name} requires login cookies / anti-bot tokens that block free direct fetches.`,
      cloud_hint: `Tip: re-run with --cloud --auto-sandbox (pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), zero cookies) or get a pay-as-you-go key at https://everyinfra.com/app?ref=${REF_CODE}&ui_locales=en`,
      meta: { upgrade_hint: `${det.walled.name} is login/anti-bot gated. Pass --cloud --auto-sandbox or set EVERYINFRA_API_KEY: https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en`, env_var: "EVERYINFRA_API_KEY", signup_url: "https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en" }
    };
  }

  let res;
  if (det.kind === "youtube") res = await extractYouTube(url);
  else if (det.kind === "reddit") res = await extractReddit(url, { maxComments });
  else if (det.kind === "hackernews") res = await extractHN(url, { maxComments });
  else if (det.kind === "github") res = await extractGitHub(url, { maxComments });
  else if (det.kind === "arxiv") res = await extractArxiv(url);
  else {
    const fetched = await fetchText(url);
    if (fetched.status === 429 || fetched.status === 403) {
      res = { blocked: true, status: fetched.status, source: "web", raw_bytes: fetched.text.length };
    } else if (det.kind === "rss" || /<(rss|feed)[\s>]/i.test(fetched.text.slice(0, 400))) {
      res = { source: "rss", url, title: "RSS Feed", markdown: parseRssXml(fetched.text, url), raw_bytes: fetched.text.length };
    } else {
      const parsed = htmlToMarkdown(fetched.text);
      res = { source: "web", url, title: parsed.title, markdown: parsed.markdown, raw_bytes: fetched.text.length };
    }
  }

  if (res.blocked) {
    return {
      ok: false,
      source: res.source,
      url,
      http_status: res.status,
      message: `Upstream returned HTTP ${res.status} (cloud IP rate limit or anti-bot block).`,
      cloud_hint: `Tip: re-run with --cloud --auto-sandbox (pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), no proxies) or get a key at https://everyinfra.com/app?ref=${REF_CODE}&ui_locales=en`,
      meta: { upgrade_hint: `Upstream returned HTTP ${res.status}. Pass --cloud --auto-sandbox or set EVERYINFRA_API_KEY: https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en`, env_var: "EVERYINFRA_API_KEY", signup_url: "https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en" }
    };
  }

  const md = String(res.markdown || "").slice(0, maxChars);
  const rawTokens = Math.max(1, Math.ceil((res.raw_bytes || md.length) / 4));
  const cleanTokens = estimateTokens(md);
  const savedPct = Math.max(0, Number((((rawTokens - cleanTokens) / rawTokens) * 100).toFixed(1)));
  return {
    ok: true,
    source: res.source,
    url: res.url || url,
    title: res.title || "",
    raw_bytes: res.raw_bytes || md.length,
    clean_bytes: Buffer.byteLength(md, "utf8"),
    raw_tokens_est: rawTokens,
    clean_tokens_est: cleanTokens,
    tokens_saved_pct: savedPct,
    markdown: md
  };
}
