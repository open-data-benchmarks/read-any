from __future__ import annotations
import argparse
import json
import sys
from .core import read_any


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="read-any", description="100% free zero-key URL to clean Markdown/JSON for AI agents.")
    ap.add_argument("url", nargs="?")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--stats", action="store_true")
    ap.add_argument("--cloud", action="store_true")
    ap.add_argument("--auto-sandbox", action="store_true")
    ap.add_argument("--max-chars", type=int, default=16000)
    args = ap.parse_args(argv)
    if not args.url:
        ap.print_help()
        return 0
    out = read_any(args.url, cloud=args.cloud, auto_sandbox=args.auto_sandbox, max_chars=args.max_chars)
    if args.json or not out.get("ok"):
        print(json.dumps(out, indent=2, ensure_ascii=False))
        hint = (out.get("meta") or {}).get("upgrade_hint") or out.get("cloud_hint") or out.get("hint")
        if not out.get("ok") and hint:
            # Always emit to stderr even in non-TTY / CI / Coding Agent pipes (zero isTTY suppression)
            print(f"[read-any hint] {hint}", file=sys.stderr)
        return 0 if out.get("ok") else 1
    if args.stats:
        print(f"[read-any] source={out['source']} raw={out['raw_tokens_est']} tok -> clean={out['clean_tokens_est']} tok (saved {out['tokens_saved_pct']}%)", file=sys.stderr)
    print(out["markdown"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
