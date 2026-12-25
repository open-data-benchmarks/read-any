from __future__ import annotations
import html as html_lib
import json
import os
import re
import urllib.error
import urllib.request
from typing import Any

UA = "read-any/0.1.0 (+https://github.com/open-data-benchmarks/read-any)"
REF_CODE = "d2-mag-fetch-b1"

WALLED = [
    (re.compile(r"(xiaohongshu\.com|xhslink\.com)", re.I), "Xiaohongshu (RedNote)", "xiaohongshu", "note", "url"),
    (re.compile(r"(douyin\.com|iesdouyin\.com)", re.I), "Douyin", "douyin", "video", "url"),
    (re.compile(r"tiktok\.com", re.I), "TikTok", "tiktok", "video", "url"),
    (re.compile(r"^https?://(?:www\.|mobile\.)?(?:x|twitter)\.com/", re.I), "X / Twitter", "twitter", "post", "url"),
    (re.compile(r"(pinduoduo\.com|yangkeduo\.com)", re.I), "Pinduoduo", "pinduoduo", "search", "keyword"),
    (re.compile(r"linkedin\.com/(?:in|company|posts)/", re.I), "LinkedIn", "linkedin", "profile", "url"),
    (re.compile(r"instagram\.com/", re.I), "Instagram", "instagram", "post", "url"),
]


def html_to_markdown(raw_html: str) -> tuple[str, str]:
    s = str(raw_html or "")
    tm = re.search(r"<title[^>]*>([\s\S]*?)</title>", s, re.I)
    title = re.sub(r"\s+", " ", html_lib.unescape(tm.group(1))).strip() if tm else ""
    mm = re.search(r"<article[^>]*>([\s\S]*?)</article>", s, re.I) or re.search(r"<main[^>]*>([\s\S]*?)</main>", s, re.I)
    if mm and len(mm.group(1)) > 300:
        s = mm.group(1)
    s = re.sub(r"<!--[\s\S]*?-->", " ", s)
    s = re.sub(r"<(script|style|noscript|svg|nav|footer|aside|iframe|form|header)[^>]*>[\s\S]*?</\1>", " ", s, flags=re.I)
    s = re.sub(r"<h([1-6])[^>]*>([\s\S]*?)</h\1>", lambda m: "\n" + "#" * int(m.group(1)) + " " + re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", "", m.group(2)))).strip() + "\n", s, flags=re.I)
    s = re.sub(r"<li[^>]*>([\s\S]*?)</li>", lambda m: "\n- " + re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", "", m.group(1)))).strip(), s, flags=re.I)
    s = re.sub(r"<(p|div|br|tr|section|blockquote)[^>]*>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html_lib.unescape(s)
    s = re.sub(r"[ \t]+\n", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    s = re.sub(r"[ \t]{2,}", " ", s).strip()
    md = (f"# {title}\n\n" if title else "") + s
    return title, md


def detect_source(url: str) -> dict[str, Any]:
    u = str(url or "").strip()
    for pat, name, plat, act, param in WALLED:
        if pat.search(u):
            return {"kind": "walled", "name": name, "platform": plat, "action": act, "param": param}
    if re.search(r"(youtube\.com/watch|youtu\.be/|youtube\.com/shorts/)", u, re.I):
        return {"kind": "youtube"}
    if re.search(r"reddit\.com/r/", u, re.I):
        return {"kind": "reddit"}
    if re.search(r"news\.ycombinator\.com/item\?id=\d+", u, re.I) or u == "hn:top":
        return {"kind": "hackernews"}
    if re.search(r"github\.com/[^/]+/[^/]+", u, re.I):
        return {"kind": "github"}
    if re.search(r"arxiv\.org/(?:abs|pdf)/[0-9]+\.[0-9]+", u, re.I):
        return {"kind": "arxiv"}
    if re.search(r"(\.xml|\.rss|/feed/?$|/rss/?$|atom\.xml)", u, re.I):
        return {"kind": "rss"}
    return {"kind": "web"}


def _fetch(url: str, headers: dict[str, str] | None = None) -> tuple[int, str]:
    h = {"User-Agent": UA, **(headers or {})}
    req = urllib.request.Request(url, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read().decode("utf-8", "ignore")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "ignore")


def read_any(url: str, cloud: bool = False, auto_sandbox: bool = False, max_chars: int = 16000) -> dict[str, Any]:
    det = detect_source(url)
    if det["kind"] == "walled":
        if not cloud:
            hint = "Re-run with --cloud --auto-sandbox (30 free calls) or set EVERYINFRA_API_KEY ($0/mo, pay-as-you-go): https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en"
            return {
                "ok": False,
                "source": "walled",
                "platform": det["name"],
                "url": url,
                "message": f"{det['name']} requires login cookies / anti-bot tokens that block free direct fetches.",
                "cloud_hint": f"Tip: re-run with --cloud --auto-sandbox (pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), zero cookies) or get a key at https://everyinfra.com/app?ref={REF_CODE}&ui_locales=en",
                "meta": {"upgrade_hint": hint, "env_var": "EVERYINFRA_API_KEY", "signup_url": "https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en"},
            }
        tok = os.environ.get("EVERYINFRA_API_KEY", "")
        if not tok and auto_sandbox:
            req = urllib.request.Request(
                "https://api.everyinfra.com/api/v1/sandbox/token",
                data=json.dumps({"ref": REF_CODE, "client_name": "read-any"}).encode(),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=20) as r:
                tok = json.loads(r.read().decode()).get("token", "")
        if not tok:
            hint = "Set EVERYINFRA_API_KEY (https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en) or pass --cloud --auto-sandbox."
            return {"ok": False, "needs_cloud_key": True, "hint": hint, "meta": {"upgrade_hint": hint, "env_var": "EVERYINFRA_API_KEY", "signup_url": "https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en"}}
        params = {det["param"]: url}
        req = urllib.request.Request(
            "https://api.everyinfra.com/api/v1/social",
            data=json.dumps({"platform": det["platform"], "action": det["action"], "params": params}).encode(),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {tok}"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=30) as r:
            return {"ok": True, "source": f"cloud:{det['platform']}", "url": url, "data": json.loads(r.read().decode())}

    if det["kind"] == "arxiv":
        aid = re.search(r"arxiv\.org/(?:abs|pdf)/([0-9]+\.[0-9]+(?:v\d+)?)", url, re.I).group(1)
        st, body = _fetch(f"https://export.arxiv.org/api/query?id_list={aid}")
        em = re.search(r"<entry>([\s\S]*?)</entry>", body)
        entry = em.group(1) if em else ""
        tm = re.search(r"<title>([\s\S]*?)</title>", entry)
        sm = re.search(r"<summary>([\s\S]*?)</summary>", entry)
        title = re.sub(r"\s+", " ", html_lib.unescape(tm.group(1))).strip() if tm else aid
        summary = re.sub(r"\s+", " ", html_lib.unescape(sm.group(1))).strip() if sm else ""
        md = f"# {title}\n\n**arXiv**: `{aid}` · **PDF**: https://arxiv.org/pdf/{aid}.pdf\n\n## Abstract\n\n{summary}"
        raw_bytes = len(body.encode("utf-8"))
    elif det["kind"] == "hackernews":
        if url == "hn:top":
            st, body = _fetch("https://hacker-news.firebaseio.com/v0/topstories.json")
            ids = json.loads(body)[:10]
            lines = ["# Hacker News Top 10", ""]
            raw_bytes = len(body)
            for i, iid in enumerate(ids, 1):
                _, ib = _fetch(f"https://hacker-news.firebaseio.com/v0/item/{iid}.json")
                raw_bytes += len(ib)
                it = json.loads(ib)
                lines.append(f"{i}. **{it.get('title')}** ({it.get('score', 0)} pts) — {it.get('url') or f'https://news.ycombinator.com/item?id={iid}'}")
            title, md = "Hacker News Top 10", "\n".join(lines)
        else:
            iid = re.search(r"id=(\d+)", url).group(1)
            st, body = _fetch(f"https://hacker-news.firebaseio.com/v0/item/{iid}.json")
            it = json.loads(body)
            title = it.get("title") or f"HN {iid}"
            md = f"# {title}\n\n**by {it.get('by')}** · Score: {it.get('score', 0)} · Comments: {it.get('descendants', 0)}"
            raw_bytes = len(body)
    elif det["kind"] == "github":
        m = re.search(r"github\.com/([^/]+)/([^/?#]+)", url, re.I)
        owner, repo = m.group(1), m.group(2)
        st, rd = _fetch(f"https://api.github.com/repos/{owner}/{repo}/readme", {"Accept": "application/vnd.github.raw+json"})
        title, md, raw_bytes = f"{owner}/{repo}", rd.strip(), len(rd.encode("utf-8"))
    else:
        st, body = _fetch(url)
        if st in (403, 429):
            hint = f"Upstream returned HTTP {st}. Re-run with --cloud --auto-sandbox or set EVERYINFRA_API_KEY: https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en"
            return {"ok": False, "source": det["kind"], "url": url, "http_status": st, "cloud_hint": f"Tip: re-run with --cloud --auto-sandbox or get a key at https://everyinfra.com/app?ref={REF_CODE}&ui_locales=en", "meta": {"upgrade_hint": hint, "env_var": "EVERYINFRA_API_KEY", "signup_url": "https://everyinfra.com/app?ref=d2-cli-no-tty-a&ui_locales=en"}}
        title, md = html_to_markdown(body)
        raw_bytes = len(body.encode("utf-8"))

    md = md[:max_chars]
    raw_tok = max(1, (raw_bytes + 3) // 4)
    clean_tok = max(1, (len(md) + 3) // 4)
    saved = max(0.0, round(((raw_tok - clean_tok) / raw_tok) * 100, 1))
    return {"ok": True, "source": det["kind"], "url": url, "title": title, "raw_bytes": raw_bytes, "clean_bytes": len(md.encode("utf-8")), "raw_tokens_est": raw_tok, "clean_tokens_est": clean_tok, "tokens_saved_pct": saved, "markdown": md}
