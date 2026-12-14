"""Build versioned read-only feeds for this site and other blogs."""

import json
import os
import re
import sys
from datetime import date, datetime
from pathlib import Path
from urllib.request import urlopen
from zoneinfo import ZoneInfo

from .fetch_live_panel import TIMEZONE, clean_required_text, codex_daily_timestamp, is_public_http_url

ROOT = Path(__file__).resolve().parents[1]
FEEDS = {
    "distillation": ("ai-daily/latest.json", "news"),
    "industry": ("ai-daily/industry.json", "news"),
    "events": ("data/blog-events.json", "events"),
}


def public_feed(batch: dict, edition: str) -> dict:
    _, key = FEEDS[edition]
    return {"schemaVersion": 1, "updatedAt": batch["updatedAt"], key: batch[key]}


def validate_events(payload: object, now: datetime, *, require_today: bool = True) -> dict:
    if not isinstance(payload, dict) or not isinstance(payload.get("events"), list):
        raise ValueError("Expected a JSON object with an events array")
    timestamp = codex_daily_timestamp(payload).astimezone(ZoneInfo(TIMEZONE))
    if require_today and (timestamp.date() != now.astimezone(timestamp.tzinfo).date() or timestamp > now):
        raise ValueError(f"updatedAt must be today in {TIMEZONE} and may not be in the future")
    items = []
    seen_urls = set()
    for index, event in enumerate(payload["events"], start=1):
        if not isinstance(event, dict):
            raise ValueError(f"Event {index} must be an object")
        item = {
            key: clean_required_text(event.get(key), limit)
            for key, limit in (("title", 160), ("city", 60), ("location", 160), ("organizer", 120), ("summary", 300))
        }
        if not all(item.values()):
            raise ValueError(f"Event {index} requires title, city, location, organizer and summary")
        source = event.get("sourceUrl")
        if not isinstance(source, str) or not is_public_http_url(source) or source in seen_urls:
            raise ValueError(f"Event {index} requires a distinct public sourceUrl")
        seen_urls.add(source)
        item["sourceUrl"] = source
        registration = event.get("registrationUrl")
        if registration is not None:
            if not isinstance(registration, str) or not is_public_http_url(registration):
                raise ValueError(f"Event {index} registrationUrl must be public or null")
        item["registrationUrl"] = registration
        start = event.get("startAt")
        if not isinstance(start, str):
            raise ValueError(f"Event {index} requires startAt")
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", start):
            date.fromisoformat(start)
        elif datetime.fromisoformat(start).utcoffset() is None:
            raise ValueError(f"Event {index} startAt requires a time zone or a date without a time")
        item["startAt"] = start
        items.append(item)
    return {"updatedAt": timestamp.isoformat(), "events": items}


def cityactivi_batch(payload: dict) -> dict:
    if not isinstance(payload, dict) or not isinstance(payload.get("items"), list):
        raise ValueError("CityActivi must return an items array")
    events = []
    seen = set()
    for item in payload["items"]:
        if not isinstance(item, dict):
            raise ValueError("CityActivi items must be objects")
        if item.get("status") != "published":
            continue
        facts, details = item["facts"], item.get("details", {})
        source = facts["canonical_url"]
        if source in seen:
            continue
        seen.add(source)
        registration = details.get("registration_url")
        events.append({
            "title": facts["title"],
            "city": facts["city"],
            "location": facts.get("venue") or "主办方未公开地点",
            "organizer": facts["organizer"],
            "summary": item.get("enrichment", {}).get("summary") or facts["technical_signal"],
            "sourceUrl": source,
            "registrationUrl": registration if is_public_http_url(registration) else None,
            "startAt": (details.get("start_date") if details.get("time_precision") == "date" else None)
            or facts["start_at"],
        })
    return {"updatedAt": payload["generated_at"], "events": events}


def read_public_json(url: str) -> dict:
    with urlopen(url, timeout=12) as response:
        return json.loads(response.read(2 * 1024 * 1024))


def event_batch(batch: dict, now: datetime) -> dict:
    original_site = os.getenv("GITHUB_REPOSITORY") == "helloLeila/helloLeila"
    city_url = os.getenv("BLOG_CITYACTIVI_EVENTS_URL")
    if city_url is None and original_site:
        city_url = "http://47.115.33.37:8080/api/public/events?coverage_days=30"
    if city_url:
        try:
            return validate_events(cityactivi_batch(read_public_json(city_url)), now, require_today=False)
        except (AttributeError, KeyError, OSError, TypeError, ValueError):
            print("CityActivi feed unavailable. Trying the previous public snapshot.", file=sys.stderr)
        previous_url = os.getenv("BLOG_PREVIOUS_EVENTS_URL")
        if previous_url is None and original_site:
            previous_url = "https://helloleila.github.io/helloLeila/feeds/v1/events.json"
        if previous_url:
            try:
                return validate_events(read_public_json(previous_url), now, require_today=False)
            except (OSError, TypeError, ValueError):
                print("Previous snapshot unavailable. Using the repository snapshot.", file=sys.stderr)
    return validate_events(batch, now, require_today=False)


def build_feeds(root: Path = ROOT) -> None:
    from .publish_ai_daily import validate

    output = root / "public" / "feeds" / "v1"
    output.mkdir(parents=True, exist_ok=True)
    now = datetime.now(ZoneInfo(TIMEZONE))
    for edition, (filename, _) in FEEDS.items():
        batch = json.loads((root / filename).read_text(encoding="utf-8"))
        normalized = event_batch(batch, now) if edition == "events" else validate(batch, now, require_today=False)
        data = public_feed(normalized, edition)
        (output / f"{edition}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    build_feeds()
