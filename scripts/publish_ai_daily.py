#!/usr/bin/env python3
"""Validate, publish, and verify the blog's AI daily distillation."""

import argparse
import base64
import json
import subprocess
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from .fetch_live_panel import TIMEZONE, codex_daily_timestamp, normalize_codex_daily_news


REPO = "helloLeila/helloLeila"
FILE_API = f"repos/{REPO}/contents/ai-daily/latest.json"
LIVE_PANEL = "https://helloleila.github.io/helloLeila/live-panel.json"


def validate(payload: object, now: datetime, *, require_today: bool = True) -> dict:
    if not isinstance(payload, dict) or not isinstance(payload.get("news"), list):
        raise ValueError("Expected a JSON object with a news array")
    published_at = codex_daily_timestamp(payload)
    local_now = now.astimezone(ZoneInfo(TIMEZONE))
    if require_today and (published_at.astimezone(local_now.tzinfo).date() != local_now.date() or published_at > local_now):
        raise ValueError("updatedAt must refer to today in Asia/Shanghai and may not be in the future")
    items = normalize_codex_daily_news(payload)
    if not 1 <= len(payload["news"]) <= 5 or len(items) != len(payload["news"]):
        raise ValueError("Expected 1–5 valid news cards with distinct public URLs and both summaries")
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


def publish(daily: dict) -> dict:
    previous = github(f"{FILE_API}?ref=main")
    old_daily = json.loads(base64.b64decode(previous["content"]))
    old_items = normalize_codex_daily_news(old_daily)
    if {item["url"] for item in old_items} == {item["url"] for item in daily["news"]}:
        return {"status": "unchanged", "updatedAt": old_daily["updatedAt"]}
    if codex_daily_timestamp(old_daily) >= codex_daily_timestamp(daily):
        raise ValueError("main already has a batch with an equal or newer timestamp")
    encoded = json.dumps(daily, ensure_ascii=False, indent=2) + "\n"
    result = github(FILE_API, {
        "message": f"Publish AI daily distillation for {daily['updatedAt'][:10]}",
        "content": base64.b64encode(encoded.encode()).decode(),
        "sha": previous["sha"],
        "branch": "main",
    })
    return {"status": "committed", "commit": result["commit"]["sha"], "count": len(daily["news"])}


def verify_live(daily: dict) -> dict:
    timestamp = int(codex_daily_timestamp(daily).timestamp())
    response = subprocess.run(
        ["curl", "--fail", "--silent", "--show-error", "--max-time", "15",
         f"{LIVE_PANEL}?distillation={timestamp}"],
        text=True, stdout=subprocess.PIPE, check=True, timeout=20,
    )
    panel = json.loads(response.stdout)
    if panel.get("codexUpdatedAt") != daily["updatedAt"] or panel.get("codexNews") != daily["news"]:
        raise ValueError("The live blog does not yet contain this distillation")
    return {"status": "live", "updatedAt": daily["updatedAt"], "count": len(daily["news"])}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("batch", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--publish", action="store_true")
    mode.add_argument("--verify-live", action="store_true")
    args = parser.parse_args()
    try:
        daily = validate(
            json.loads(args.batch.read_text(encoding="utf-8")),
            datetime.now(ZoneInfo(TIMEZONE)),
            require_today=not args.verify_live,
        )
        if args.publish:
            result = publish(daily)
        elif args.verify_live:
            result = verify_live(daily)
        else:
            result = {"status": "validated", "updatedAt": daily["updatedAt"], "count": len(daily["news"])}
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        parser.exit(1, f"AI daily distillation: {type(error).__name__}: {error}\n")
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
