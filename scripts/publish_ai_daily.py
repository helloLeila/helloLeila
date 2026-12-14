#!/usr/bin/env python3
"""Validate, publish, and verify a blog feed."""

import argparse
import base64
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

from .blog_feeds import FEEDS, public_feed, validate_events
from .fetch_live_panel import NEWS_CARD_COUNT, TIMEZONE, codex_daily_timestamp, normalize_codex_daily_news


REPO = "helloLeila/helloLeila"
LIVE_PANEL = "https://helloleila.github.io/helloLeila/live-panel.json"
EDITIONS = {
    "distillation": ("codexNews", "codexUpdatedAt"),
    "industry": ("news", "industryUpdatedAt"),
}


def validate(payload: object, now: datetime, *, require_today: bool = True) -> dict:
    if not isinstance(payload, dict) or not isinstance(payload.get("news"), list):
        raise ValueError("Expected a JSON object with a news array")
    published_at = codex_daily_timestamp(payload)
    local_now = now.astimezone(ZoneInfo(TIMEZONE))
    if require_today and (published_at.astimezone(local_now.tzinfo).date() != local_now.date() or published_at > local_now):
        raise ValueError("updatedAt must refer to today in Asia/Shanghai and may not be in the future")
    items = normalize_codex_daily_news(payload, limit=len(payload["news"]))
    if len(items) < NEWS_CARD_COUNT or len(items) != len(payload["news"]):
        raise ValueError(f"Expected at least {NEWS_CARD_COUNT} valid cards with distinct public URLs and both summaries")
    return {"updatedAt": published_at.astimezone(local_now.tzinfo).isoformat(), "news": items}


def github(path: str, body: dict | None = None) -> dict:
    command = ["gh", "api", path]
    if body is not None:
        command.extend(["--method", "PUT", "--input", "-"])
    result = subprocess.run(
        command, input=json.dumps(body) if body is not None else None,
        text=True, stdout=subprocess.PIPE, check=True, timeout=30,
    )
    return json.loads(result.stdout)


def publish(daily: dict, edition: str, *, repo: str = REPO) -> dict:
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repo):
        raise ValueError("--repo must be in OWNER/REPO form")
    filename, key = FEEDS[edition]
    file_api = f"repos/{repo}/contents/{filename}"
    previous = github(f"{file_api}?ref=main")
    old_daily = json.loads(base64.b64decode(previous["content"]))
    old_items = old_daily[key]
    if edition != "events":
        old_items = normalize_codex_daily_news(old_daily, limit=len(old_items))
    if old_items == daily[key]:
        return {"status": "unchanged", "updatedAt": old_daily["updatedAt"]}
    if codex_daily_timestamp(old_daily) >= codex_daily_timestamp(daily):
        raise ValueError("main already has a batch with an equal or newer timestamp")
    encoded = json.dumps(daily, ensure_ascii=False, indent=2) + "\n"
    result = github(file_api, {
        "message": f"Publish {edition} feed for {daily['updatedAt'][:10]}",
        "content": base64.b64encode(encoded.encode()).decode(),
        "sha": previous["sha"],
        "branch": "main",
    })
    return {"status": "committed", "commit": result["commit"]["sha"], "count": len(daily[key])}


def verify_live(daily: dict, edition: str, *, site_url: str | None = None) -> dict:
    timestamp = int(codex_daily_timestamp(daily).timestamp())
    if site_url or edition == "events":
        base = (site_url or LIVE_PANEL.rsplit("/", 1)[0]).rstrip("/")
        parsed = urlparse(base)
        if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.query or parsed.fragment:
            raise ValueError("--site-url must be an HTTPS site base without credentials, query or fragment")
        url = f"{base}/feeds/v1/{edition}.json?batch={timestamp}"
        expected = public_feed(daily, edition)
    else:
        feed_key, date_key = EDITIONS[edition]
        url = f"{LIVE_PANEL}?{edition}={timestamp}"
        expected = {date_key: daily["updatedAt"], feed_key: daily["news"][:NEWS_CARD_COUNT]}
    response = subprocess.run(
        ["curl", "--fail", "--silent", "--show-error", "--max-time", "15",
         "--", url],
        text=True, stdout=subprocess.PIPE, check=True, timeout=20,
    )
    panel = json.loads(response.stdout)
    if any(panel.get(key) != value for key, value in expected.items()):
        raise ValueError(f"The live blog does not yet contain this {edition} batch")
    count = len(daily[FEEDS[edition][1]]) if site_url or edition == "events" else NEWS_CARD_COUNT
    return {"status": "live", "updatedAt": daily["updatedAt"], "count": count}


def origin_repo() -> str:
    origin = subprocess.run(["git", "remote", "get-url", "origin"], check=True,
                            capture_output=True, text=True, timeout=10).stdout.strip()
    match = re.fullmatch(r"(?:https://github\.com/|git@github\.com:|ssh://git@github\.com/)([^/]+/[^/]+?)(?:\.git)?", origin)
    if not match:
        raise ValueError("Cannot read a GitHub repository from origin; supply --repo OWNER/REPO")
    return match[1]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("batch", type=Path)
    parser.add_argument("--edition", choices=FEEDS, default="distillation")
    parser.add_argument("--repo", help="GitHub OWNER/REPO to publish to (defaults to Git origin)")
    parser.add_argument("--site-url", help="Verify a versioned feed at this HTTPS site base")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--publish", action="store_true")
    mode.add_argument("--verify-live", action="store_true")
    args = parser.parse_args()
    try:
        validator = validate_events if args.edition == "events" else validate
        daily = validator(
            json.loads(args.batch.read_text(encoding="utf-8")),
            datetime.now(ZoneInfo(TIMEZONE)),
            require_today=not args.verify_live,
        )
        if args.publish:
            result = publish(daily, args.edition, repo=args.repo or origin_repo())
        elif args.verify_live:
            result = verify_live(daily, args.edition, site_url=args.site_url)
        else:
            result = {"status": "validated", "updatedAt": daily["updatedAt"], "count": len(daily[FEEDS[args.edition][1]])}
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        parser.exit(1, f"AI daily {args.edition}: {type(error).__name__}: {error}\n")
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
