#!/usr/bin/env python3
"""实时面板抓取脚本。

使用公开 API、RSS 与公开新闻页合规抓取深圳七天天气和指定新闻源，
每天 07:00（北京时间）刷新 `public/live-panel.json`。
"""

from __future__ import annotations

import json
import os
import re
from datetime import datetime
from html import unescape
from ipaddress import ip_address
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urljoin, urlparse
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
from zoneinfo import ZoneInfo


SHENZHEN = {
    "city": "Shenzhen",
    "latitude": 22.5431,
    "longitude": 114.0579,
}
TIMEZONE = "Asia/Shanghai"
PANEL_PATH = Path(__file__).resolve().parents[1] / "public" / "live-panel.json"
OPEN_METEO_SOURCE = "Open-Meteo"
OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
NMC_TYPHOON_SOURCE = "中央气象台台风网"
NMC_TYPHOON_WEB_URL = "https://typhoon.nmc.cn/web.html"
NMC_WEATHER_SERVICE_URL = "https://typhoon.nmc.cn/weatherservice"
NMC_WARNING_URL = f"{NMC_WEATHER_SERVICE_URL}/fetch_json/warning/json"
NMC_TYPHOON_LIST_URL = f"{NMC_WEATHER_SERVICE_URL}/typhoon/jsons/list_default"
TYPHOON_ALERT_UNAVAILABLE = {"en": "Typhoon alert source unavailable", "zh": "台风预警源暂不可用"}
TYPHOON_ALERT_CLEAR = {"en": "No Shenzhen typhoon alert", "zh": "暂无深圳台风预警"}
WARNING_LEVELS = ("红色", "橙色", "黄色", "蓝色")
HEADERS = {
    "User-Agent": "github-profile-home-live-panel/1.0",
    "Accept": "application/json",
}
AI_DAILY_DEFAULT_PATH = Path(__file__).resolve().parents[1] / "ai-daily" / "latest.json"
INDUSTRY_DAILY_PATH = AI_DAILY_DEFAULT_PATH.with_name("industry.json")
NEWS_CARD_COUNT = 5
AI_NEWS_REQUIRED_FIELDS = ("title", "url", "summaryZh", "summaryEn", "whyItMattersZh")
AI_NEWS_MAX_TITLE = 160
AI_NEWS_MAX_SUMMARY_ZH = 120
AI_NEWS_MAX_SUMMARY_EN = 180
AI_NEWS_MAX_REASON_ZH = 160
AI_NEWS_MAX_TAGS = 4
PUBLIC_HOSTNAME_PATTERN = re.compile(
    r"^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$"
)


# 天气代码映射为中英文文案，方便页面直接使用。
WEATHER_CODE_MAP = {
    0: {"en": "Clear", "zh": "晴"},
    1: {"en": "Mainly clear", "zh": "晴间多云"},
    2: {"en": "Partly cloudy", "zh": "多云"},
    3: {"en": "Overcast", "zh": "阴"},
    45: {"en": "Fog", "zh": "雾"},
    48: {"en": "Rime fog", "zh": "雾凇"},
    51: {"en": "Light drizzle", "zh": "毛毛雨"},
    53: {"en": "Drizzle", "zh": "小雨"},
    55: {"en": "Dense drizzle", "zh": "细密小雨"},
    61: {"en": "Light rain", "zh": "小雨"},
    63: {"en": "Rain", "zh": "中雨"},
    65: {"en": "Heavy rain", "zh": "大雨"},
    71: {"en": "Light snow", "zh": "小雪"},
    73: {"en": "Snow", "zh": "中雪"},
    75: {"en": "Heavy snow", "zh": "大雪"},
    80: {"en": "Rain showers", "zh": "阵雨"},
    81: {"en": "Heavy showers", "zh": "强阵雨"},
    82: {"en": "Violent showers", "zh": "暴雨"},
    95: {"en": "Thunderstorm", "zh": "雷暴"},
}


# 作为抓取失败时的安全回退，保证 workflow 不因第三方波动直接失败。
DEFAULT_NEWS = [
    {"title": "36氪最新资讯", "url": "https://36kr.com/feed"},
    {"title": "掘金热榜文章", "url": "https://juejin.cn/hot/articles"},
    {"title": "开源中国资讯", "url": "https://www.oschina.net/news"},
    {"title": "InfoQ 中文资讯", "url": "https://www.infoq.cn/"},
    {"title": "机器之心资讯", "url": "https://www.jiqizhixin.com/"},
]

DEFAULT_DAILY = [
    {"date": "2026-04-12", "labelEn": "Sun", "labelZh": "周日", "morningTemperature": 23, "eveningTemperature": 28, "swing": 5},
    {"date": "2026-04-13", "labelEn": "Mon", "labelZh": "周一", "morningTemperature": 24, "eveningTemperature": 29, "swing": 5},
    {"date": "2026-04-14", "labelEn": "Tue", "labelZh": "周二", "morningTemperature": 24, "eveningTemperature": 30, "swing": 6},
    {"date": "2026-04-15", "labelEn": "Wed", "labelZh": "周三", "morningTemperature": 25, "eveningTemperature": 31, "swing": 6},
    {"date": "2026-04-16", "labelEn": "Thu", "labelZh": "周四", "morningTemperature": 25, "eveningTemperature": 30, "swing": 5},
    {"date": "2026-04-17", "labelEn": "Fri", "labelZh": "周五", "morningTemperature": 24, "eveningTemperature": 29, "swing": 5},
    {"date": "2026-04-18", "labelEn": "Sat", "labelZh": "周六", "morningTemperature": 23, "eveningTemperature": 28, "swing": 5},
]


# 发起一个 GET 请求并解析 JSON，避免引入额外依赖。
def fetch_json(url: str) -> object:
    request = Request(url, headers=HEADERS)
    with urlopen(request, timeout=20) as response:
        return json.loads(response.read().decode("utf-8"))


# 发起一个 GET 请求并返回文本内容，用于 RSS 或公开页面抓取。
def fetch_text(url: str) -> str:
    request = Request(url, headers=HEADERS)
    with urlopen(request, timeout=20) as response:
        return response.read().decode("utf-8", errors="ignore")


# 读取已有 live panel，给失败场景提供兜底值。
def load_previous_panel() -> dict:
    if not PANEL_PATH.exists():
        return {}

    try:
        return json.loads(PANEL_PATH.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {}


# 按时间窗口聚合温度，避免单个整点取值被四舍五入后看起来早晚相同。
def pick_window_temperature(entries: list[tuple[str, float]], start_hour: int, end_hour: int) -> float:
    window_values = [
        temp
        for time_text, temp in entries
        if start_hour <= int(time_text[11:13]) <= end_hour
    ]

    if not window_values:
        fallback_values = [
            item[1]
            for item in sorted(entries, key=lambda item: abs(int(item[0][11:13]) - start_hour))[:3]
        ]
        window_values = fallback_values or [entries[0][1]]

    return round(sum(window_values) / len(window_values), 1)


# 将 Open-Meteo 小时级温度整理成七天早晚温差数据。
def build_daily_weather(hourly_times: list[str], hourly_temps: list[float]) -> list[dict]:
    grouped: dict[str, list[tuple[str, float]]] = {}
    for time_text, temp in zip(hourly_times, hourly_temps):
        grouped.setdefault(time_text[:10], []).append((time_text, temp))

    daily = []
    weekday_en = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekday_zh = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]

    for date_text in sorted(grouped.keys())[:7]:
        entries = grouped[date_text]
        morning = pick_window_temperature(entries, 6, 9)
        evening = pick_window_temperature(entries, 18, 21)
        day_index = datetime.fromisoformat(date_text).weekday()
        daily.append(
            {
                "date": date_text,
                "labelEn": weekday_en[day_index],
                "labelZh": weekday_zh[day_index],
                "morningTemperature": morning,
                "eveningTemperature": evening,
                "swing": round(evening - morning, 1),
            }
        )

    return daily


# 通过 Open-Meteo 获取深圳天气，完全基于公开 API。
def build_weather_url() -> str:
    params = urlencode(
        {
            "latitude": SHENZHEN["latitude"],
            "longitude": SHENZHEN["longitude"],
            "current": "temperature_2m,relative_humidity_2m,weather_code",
            "hourly": "temperature_2m",
            "timezone": TIMEZONE,
            "forecast_days": 7,
        }
    )
    return f"{OPEN_METEO_FORECAST_URL}?{params}"


def parse_jsonp_payload(text: str) -> object:
    start = text.find("(")
    end = text.rfind(")")
    if start < 0 or end <= start:
        raise ValueError("JSONP payload missing wrapper")

    payload = text[start + 1:end].strip()
    while payload.startswith("(") and payload.endswith(")"):
        payload = payload[1:-1].strip()

    return json.loads(payload)


def infer_warning_type_and_level(title: str) -> tuple[str, str]:
    level = next((item for item in WARNING_LEVELS if item in title), "")
    text = title.split("发布", 1)[1] if "发布" in title else title
    text = text.replace("预警信号", "").replace("预警", "")
    for item in WARNING_LEVELS:
        text = text.replace(item, "")
    text = text.strip(" ：:[]【】")
    return text or "天气", level


def full_nmc_url(path: object) -> str:
    if not isinstance(path, str) or not path.strip():
        return NMC_TYPHOON_WEB_URL
    return urljoin(f"{NMC_WEATHER_SERVICE_URL}/", path.strip().lstrip("/"))


def parse_nmc_warning_alerts(text: str) -> list[dict]:
    payload = parse_jsonp_payload(text)
    if not isinstance(payload, list):
        return []

    alerts = []
    for row in payload:
        if not isinstance(row, list) or len(row) < 12:
            continue

        title = clean_title(row[0])
        description = clean_title(row[9])
        if "深圳" not in title and "深圳" not in description:
            continue

        alert_type, level = infer_warning_type_and_level(title)
        alerts.append(
            {
                "title": title,
                "publishedAt": clean_title(row[5]),
                "description": description,
                "url": full_nmc_url(row[11]),
                "type": alert_type,
                "level": level,
            }
        )

    return alerts


def parse_nmc_active_typhoons(text: str) -> list[dict]:
    payload = parse_jsonp_payload(text)
    typhoon_list = payload.get("typhoonList", []) if isinstance(payload, dict) else []
    active = []

    for item in typhoon_list:
        if not isinstance(item, list) or len(item) < 8 or item[7] != "start":
            continue

        typhoon_id = str(item[0])
        active.append(
            {
                "id": typhoon_id,
                "nameEn": clean_title(item[1]),
                "nameZh": clean_title(item[2]),
                "number": clean_title(item[4] or item[3]),
                "status": clean_title(item[7]),
                "url": f"{NMC_TYPHOON_WEB_URL}?tid={typhoon_id}",
            }
        )

    return active


def format_alert_label(alert: dict) -> str:
    label = f"{alert.get('type', '')}{alert.get('level', '')}预警信号"
    return clean_title(label) or alert.get("title", "天气预警")


def format_active_typhoon_names(active_typhoons: list[dict]) -> str:
    names = []
    for typhoon in active_typhoons[:3]:
        name = typhoon.get("nameZh") or typhoon.get("nameEn") or typhoon.get("number")
        if name:
            names.append(name)
    return "、".join(names)


def is_unavailable_typhoon_eta(value: object) -> bool:
    if not isinstance(value, dict):
        return True
    text = f"{value.get('zh', '')} {value.get('en', '')}"
    return "未接入" in text or "暂不可用" in text or "unavailable" in text.lower() or "not connected" in text.lower()


def build_typhoon_alert_summary(alerts: list[dict], active_typhoons: list[dict], is_fallback: bool = False) -> dict:
    shenzhen_alerts = alerts[:5]
    typhoon_alerts = [
        alert
        for alert in shenzhen_alerts
        if "台风" in alert.get("type", "") or "台风" in alert.get("title", "") or "台风" in alert.get("description", "")
    ]
    primary_alert = typhoon_alerts[0] if typhoon_alerts else (shenzhen_alerts[0] if shenzhen_alerts else None)
    active_names = format_active_typhoon_names(active_typhoons)

    summary = {
        "status": "clear",
        "source": NMC_TYPHOON_SOURCE,
        "sourceUrl": NMC_TYPHOON_WEB_URL,
        "observedAt": primary_alert.get("publishedAt", "") if primary_alert else "",
        "alertUrl": primary_alert.get("url", NMC_TYPHOON_WEB_URL) if primary_alert else NMC_TYPHOON_WEB_URL,
        "activeAlerts": shenzhen_alerts,
        "activeTyphoons": active_typhoons[:3],
        "isFallback": is_fallback,
        "typhoonEta": TYPHOON_ALERT_CLEAR,
    }

    if typhoon_alerts:
        title = primary_alert["title"]
        summary["status"] = "active"
        summary["typhoonEta"] = {
            "en": f"Active Shenzhen typhoon alert: {format_alert_label(primary_alert)}",
            "zh": title,
        }
        return summary

    if shenzhen_alerts:
        labels = "、".join(format_alert_label(alert) for alert in shenzhen_alerts[:2])
        english = f"No Shenzhen typhoon alert; active local alert: {labels}"
        if active_names:
            english = f"{english}; Active cyclone: {active_names}"
        summary["typhoonEta"] = {
            "en": english,
            "zh": f"暂无深圳台风预警；现有：{labels}",
        }
        return summary

    if active_names:
        summary["typhoonEta"] = {
            "en": f"No Shenzhen typhoon alert; Active cyclone: {active_names}",
            "zh": f"暂无深圳台风预警；活动台风：{active_names}",
        }

    return summary


def fallback_typhoon_alert(previous_weather: dict, active_typhoons: list[dict] | None = None) -> dict:
    previous_alert = previous_weather.get("typhoonAlert")
    if isinstance(previous_alert, dict):
        previous_alerts = previous_alert.get("activeAlerts", [])
        previous_typhoon_alert = next(
            (
                alert
                for alert in previous_alerts
                if isinstance(alert, dict)
                and ("台风" in alert.get("type", "") or "台风" in alert.get("title", "") or "台风" in alert.get("description", ""))
            ),
            None,
        )
        typhoon_eta = previous_weather.get("typhoonEta") or previous_alert.get("typhoonEta") or TYPHOON_ALERT_UNAVAILABLE
        if previous_typhoon_alert and is_unavailable_typhoon_eta(typhoon_eta):
            typhoon_eta = {
                "en": f"Active Shenzhen typhoon alert: {format_alert_label(previous_typhoon_alert)}",
                "zh": previous_typhoon_alert.get("title", TYPHOON_ALERT_UNAVAILABLE["zh"]),
            }
        fallback_alert = {
            **previous_alert,
            "source": previous_alert.get("source", NMC_TYPHOON_SOURCE),
            "sourceUrl": previous_alert.get("sourceUrl", NMC_TYPHOON_WEB_URL),
            "activeAlerts": previous_alerts,
            "activeTyphoons": previous_alert.get("activeTyphoons", active_typhoons or []),
            "isFallback": True,
        }
        fallback_alert["typhoonEta"] = typhoon_eta
        return fallback_alert

    return {
        "status": "source-unavailable",
        "source": NMC_TYPHOON_SOURCE,
        "sourceUrl": NMC_TYPHOON_WEB_URL,
        "observedAt": previous_weather.get("observedAt", ""),
        "alertUrl": NMC_TYPHOON_WEB_URL,
        "activeAlerts": [],
        "activeTyphoons": active_typhoons or [],
        "isFallback": True,
        "typhoonEta": previous_weather.get("typhoonEta", TYPHOON_ALERT_UNAVAILABLE),
    }


def fetch_typhoon_alert(previous_weather: dict) -> dict:
    active_typhoons = []

    try:
        alerts = parse_nmc_warning_alerts(fetch_text(NMC_WARNING_URL))
        active_typhoons = parse_nmc_active_typhoons(fetch_text(NMC_TYPHOON_LIST_URL))
        return build_typhoon_alert_summary(alerts, active_typhoons)
    except (HTTPError, URLError, TimeoutError, ValueError, json.JSONDecodeError, TypeError):
        return fallback_typhoon_alert(previous_weather, active_typhoons)


def fetch_weather(previous_panel: dict) -> dict:
    url = build_weather_url()
    previous_weather = previous_panel.get("weather", {})
    typhoon_alert = fetch_typhoon_alert(previous_weather)

    try:
        data = fetch_json(url)
        current = data.get("current", {})
        daily = build_daily_weather(
            data.get("hourly", {}).get("time", []),
            data.get("hourly", {}).get("temperature_2m", []),
        )
        weather_code = current.get("weather_code", 2)
        return {
            "city": SHENZHEN["city"],
            "temperature": round(current.get("temperature_2m", 27)),
            "humidity": round(current.get("relative_humidity_2m", 70)),
            "typhoonEta": typhoon_alert["typhoonEta"],
            "typhoonAlert": typhoon_alert,
            "condition": WEATHER_CODE_MAP.get(weather_code, WEATHER_CODE_MAP[2]),
            "daily": daily or previous_panel.get("weather", {}).get("daily", DEFAULT_DAILY),
            "source": OPEN_METEO_SOURCE,
            "sourceUrl": url,
            "observedAt": current.get("time") or datetime.now(ZoneInfo(TIMEZONE)).replace(second=0, microsecond=0).isoformat(),
            "isFallback": False,
        }
    except (HTTPError, URLError, TimeoutError, ValueError, KeyError):
        return {
            "city": previous_weather.get("city", SHENZHEN["city"]),
            "temperature": previous_weather.get("temperature", 27),
            "humidity": previous_weather.get("humidity", 70),
            "typhoonEta": typhoon_alert["typhoonEta"],
            "typhoonAlert": typhoon_alert,
            "condition": previous_weather.get("condition", WEATHER_CODE_MAP[2]),
            "daily": previous_weather.get("daily", DEFAULT_DAILY),
            "source": previous_weather.get("source", OPEN_METEO_SOURCE),
            "sourceUrl": previous_weather.get("sourceUrl", url),
            "observedAt": previous_weather.get("observedAt", previous_panel.get("updatedAt", "")),
            "isFallback": True,
        }


# 清洗抓取出的标题，避免 HTML 残留。
def clean_title(text: str) -> str:
    text = re.sub(r"<[^>]+>", "", text)
    text = unescape(text).strip()
    return re.sub(r"\s+", " ", text)


def truncate_text(value: object, max_length: int) -> str:
    text = clean_title(str(value or ""))
    return text[:max_length].strip()


def clean_required_text(value: object, max_length: int) -> str:
    if not isinstance(value, str):
        return ""

    text = clean_title(value)
    return text[:max_length].strip()


def clean_optional_text(value: object, max_length: int, default: str = "") -> str:
    text = clean_title(value) if isinstance(value, str) else ""
    if not text:
        text = default
    return text[:max_length].strip()


def is_public_http_url(value: object) -> bool:
    if not isinstance(value, str):
        return False

    text = value
    if text != text.strip():
        return False
    if any(ord(char) < 32 for char in text) or re.search(r"\s", text):
        return False

    try:
        parsed = urlparse(text)
        hostname = parsed.hostname
        parsed.port
    except ValueError:
        return False

    if parsed.scheme not in {"http", "https"} or not hostname:
        return False
    if parsed.username is not None or parsed.password is not None:
        return False

    hostname = hostname.rstrip(".").lower()
    if hostname == "localhost" or hostname.endswith(".localhost"):
        return False

    try:
        address = ip_address(hostname)
    except ValueError:
        if re.fullmatch(r"[0-9.]+", hostname):
            return False
        return PUBLIC_HOSTNAME_PATTERN.fullmatch(hostname) is not None

    return address.is_global


def normalize_codex_daily_news(payload: object, limit: int = 5) -> list[dict]:
    if not isinstance(payload, dict):
        return []

    raw_items = payload.get("news") or payload.get("items")
    if not isinstance(raw_items, list):
        return []

    normalized = []
    seen_urls = set()

    for item in raw_items:
        if not isinstance(item, dict):
            return []

        required_text = {
            "title": clean_required_text(item.get("title"), AI_NEWS_MAX_TITLE),
            "summaryZh": clean_required_text(item.get("summaryZh"), AI_NEWS_MAX_SUMMARY_ZH),
            "summaryEn": clean_required_text(item.get("summaryEn"), AI_NEWS_MAX_SUMMARY_EN),
            "whyItMattersZh": clean_required_text(item.get("whyItMattersZh"), AI_NEWS_MAX_REASON_ZH),
        }
        if any(not required_text[field] for field in required_text):
            return []

        url = item.get("url", "")
        if not is_public_http_url(url) or url in seen_urls:
            return []

        tags = item.get("tags", [])
        if not isinstance(tags, list):
            tags = []
        clean_tags = []
        for tag in tags:
            clean_tag = truncate_text(tag, 24)
            if clean_tag:
                clean_tags.append(clean_tag)

        normalized.append(
            {
                "title": required_text["title"],
                "url": url,
                "source": clean_optional_text(item.get("source"), 40, "Codex Daily"),
                "summaryZh": required_text["summaryZh"],
                "summaryEn": required_text["summaryEn"],
                "whyItMattersZh": required_text["whyItMattersZh"],
                "tags": clean_tags[:AI_NEWS_MAX_TAGS],
            }
        )
        seen_urls.add(url)
        if len(normalized) >= limit:
            break

    return normalized


def codex_daily_timestamp(payload: dict) -> datetime:
    timestamp = payload.get("updatedAt")
    if not isinstance(timestamp, str):
        raise ValueError("updatedAt must be an ISO datetime with a timezone")
    value = datetime.fromisoformat(timestamp)
    if value.utcoffset() is None:
        raise ValueError("updatedAt must include a timezone")
    return value


def load_codex_daily_payload() -> object:
    source_url = os.getenv("AI_DAILY_JSON_URL", "").strip()
    source_path = os.getenv("AI_DAILY_JSON_PATH", "").strip()

    if source_url:
        return fetch_json(source_url)

    candidates = []
    if source_path:
        candidates.append(Path(source_path).expanduser())
    candidates.append(AI_DAILY_DEFAULT_PATH)

    for candidate in candidates:
        if candidate.exists():
            return json.loads(candidate.read_text(encoding="utf-8"))

    return {}


# 解析 RSS/Atom 内容，提取标题与链接。
def parse_rss_items(feed_text: str, limit: int) -> list[dict]:
    root = ET.fromstring(feed_text)
    items = []

    for item in root.findall(".//item"):
        title = item.findtext("title")
        link = item.findtext("link")
        if title and link:
          items.append({"title": clean_title(title), "url": link.strip()})
        if len(items) >= limit:
            return items

    namespace_link = "{http://www.w3.org/2005/Atom}link"
    namespace_title = "{http://www.w3.org/2005/Atom}title"
    for entry in root.findall(".//{http://www.w3.org/2005/Atom}entry"):
        title = entry.findtext(namespace_title)
        link_node = entry.find(namespace_link)
        link = link_node.attrib.get("href") if link_node is not None else None
        if title and link:
            items.append({"title": clean_title(title), "url": link.strip()})
        if len(items) >= limit:
            break

    return items


# 通过公开 RSS 抓取中文科技新闻。
def fetch_rss_news(url: str, limit: int) -> list[dict]:
    try:
        return parse_rss_items(fetch_text(url), limit)
    except (HTTPError, URLError, TimeoutError, ValueError, ET.ParseError):
        return []


# 通过公开页面抓取 Juejin / OSC 的热门或最新文章。
def fetch_html_news(url: str, pattern: str, limit: int, prefix: str = "") -> list[dict]:
    try:
        html = fetch_text(url)
    except (HTTPError, URLError, TimeoutError, ValueError):
        return []

    results = []
    seen = set()

    for href, title in re.findall(pattern, html, flags=re.I | re.S):
        link = href if href.startswith("http") else f"{prefix}{href}"
        normalized = link.strip()
        clean = clean_title(title)
        if not clean or normalized in seen:
            continue

        seen.add(normalized)
        results.append({"title": clean, "url": normalized})
        if len(results) >= limit:
            break

    return results


# 轮询合并多个新闻源，优先保留每个源的头部内容，再补齐剩余位。
def interleave_news_lists(news_lists: list[list[dict]], limit: int) -> list[dict]:
    mixed = []
    seen = set()
    max_length = max((len(items) for items in news_lists), default=0)

    for index in range(max_length):
        for items in news_lists:
            if index >= len(items):
                continue
            item = items[index]
            if item["url"] in seen:
                continue
            mixed.append(item)
            seen.add(item["url"])
            if len(mixed) >= limit:
                return mixed

    return mixed


# 聚合用户指定的新闻源，最终输出 5 条。
def fetch_fallback_news(previous_panel: dict, limit: int = 5) -> list[dict]:
    source_lists = [
        fetch_html_news(
            "https://juejin.cn/hot/articles",
            r'href="(/post/[^"]+)".*?>([^<]{4,120})</a>',
            limit=3,
            prefix="https://juejin.cn",
        ),
        fetch_rss_news("https://36kr.com/feed", limit=3),
        fetch_html_news(
            "https://www.oschina.net/news",
            r'href="(https://www\.oschina\.net/news/[^"]+)".*?>([^<]{4,120})</a>',
            limit=3,
        ),
    ]

    mixed = interleave_news_lists(source_lists, limit)
    if mixed:
        return mixed[:limit]

    previous_news = previous_panel.get("news")
    return previous_news[:limit] if isinstance(previous_news, list) and previous_news else DEFAULT_NEWS[:limit]


def complete_edition(load_payload, previous_panel: dict, items_key: str, date_key: str, limit: int) -> tuple[list[dict], str]:
    try:
        payload = load_payload()
        raw_items = payload.get("news") if isinstance(payload, dict) else None
        if isinstance(raw_items, list) and len(raw_items) >= limit:
            candidates = normalize_codex_daily_news(payload, limit=len(raw_items))
            if len(candidates) == len(raw_items):
                return candidates[:limit], codex_daily_timestamp(payload).isoformat()
    except (HTTPError, URLError, TimeoutError, ValueError, OSError):
        pass

    candidates = normalize_codex_daily_news({"news": previous_panel.get(items_key)}, limit=limit)
    if len(candidates) == limit and previous_panel.get(date_key):
        return candidates, previous_panel[date_key]
    return [], ""


def load_industry_daily_payload() -> object:
    return json.loads(INDUSTRY_DAILY_PATH.read_text(encoding="utf-8"))


def build_news(previous_panel: dict, limit: int = NEWS_CARD_COUNT) -> tuple[str, list[dict], list[dict], str, str]:
    codex_news, codex_updated_at = complete_edition(
        load_codex_daily_payload, previous_panel, "codexNews", "codexUpdatedAt", limit,
    )
    industry_news, industry_updated_at = complete_edition(
        load_industry_daily_payload, previous_panel, "news", "industryUpdatedAt", limit,
    )

    public_news = industry_news or fetch_fallback_news(previous_panel, limit=limit)
    return "codex" if codex_news else "fallback", codex_news, public_news, codex_updated_at, industry_updated_at


# 生成完整面板结构并落盘。
def build_panel() -> dict:
    previous_panel = load_previous_panel()
    now = datetime.now(ZoneInfo(TIMEZONE)).replace(second=0, microsecond=0)
    ai_status, codex_news, public_news, codex_updated_at, industry_updated_at = build_news(previous_panel)
    return {
        "updatedAt": now.isoformat(),
        "aiStatus": ai_status,
        "weather": fetch_weather(previous_panel),
        "codexNews": codex_news,
        "codexUpdatedAt": codex_updated_at,
        "industryUpdatedAt": industry_updated_at,
        "news": public_news,
    }


# 主入口：写入 public/live-panel.json。
def main() -> None:
    panel = build_panel()
    PANEL_PATH.write_text(json.dumps(panel, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
