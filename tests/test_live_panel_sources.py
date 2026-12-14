import importlib.util
import json
from datetime import datetime
from pathlib import Path
import unittest
from unittest.mock import patch

from scripts import blog_feeds, publish_ai_daily


ROOT = Path(__file__).resolve().parents[1]
SCRIPT_PATH = ROOT / "scripts" / "fetch_live_panel.py"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "ai-daily-latest.json"
DEFAULT_AI_DAILY_PATH = ROOT / "ai-daily" / "latest.json"


def load_module():
    spec = importlib.util.spec_from_file_location("fetch_live_panel", SCRIPT_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class LivePanelSourceTests(unittest.TestCase):
    def setUp(self):
        self.module = load_module()

    def test_codex_daily_json_normalizes_first_five_items(self):
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        items = self.module.normalize_codex_daily_news(payload, limit=5)

        self.assertEqual(len(items), 5)
        self.assertEqual(
            [item["url"] for item in items],
            [
                "https://github.blog/changelog/2026-07-07-github-copilot-app-available-to-all/",
                "https://www.axios.com/2026/07/07/report-ai-safety-pledges",
                "https://www.wsj.com/tech/ai/killer-robots-must-be-banned-u-n-secretary-general-says-00603020",
                "https://www.businessinsider.com/vercel-ceo-guillermo-rauch-ai-lab-partner-outdated-2026-7",
                "https://www.businessinsider.com/openai-hiring-expert-investment-banking-job-pay-experience-2026-7",
            ],
        )
        self.assertEqual(items[0]["title"], "GitHub Copilot app 面向所有套餐开放")
        self.assertEqual(items[0]["source"], "GitHub Blog")
        self.assertEqual(items[0]["summaryZh"], "GitHub 将 Copilot app 推向所有套餐，并新增按用户设置 cost center 预算的能力。")
        self.assertEqual(items[0]["summaryEn"], "GitHub opened the Copilot app to all plans and added per-user cost-center budgets.")
        self.assertEqual(items[0]["whyItMattersZh"], "AI 编程工具正从个人效率工具进入企业级治理和成本控制阶段。")
        self.assertEqual(items[0]["tags"], ["AI Coding", "GitHub", "Enterprise"])
        self.assertNotIn("OpenAI 招聘投行专家", [item["title"] for item in items[0:4]])
        for item in items:
            self.assertNotIn("example.com", item["url"])
            for field in ["title", "url", "source", "summaryZh", "summaryEn", "whyItMattersZh"]:
                self.assertIn(field, item)
                self.assertIsInstance(item[field], str)
                self.assertTrue(item[field].strip())
            self.assertIn("tags", item)
            self.assertIsInstance(item["tags"], list)
            self.assertTrue(item["tags"])
            for tag in item["tags"]:
                self.assertIsInstance(tag, str)
                self.assertTrue(tag.strip())

    def test_repository_default_codex_daily_json_is_valid(self):
        payload = json.loads(DEFAULT_AI_DAILY_PATH.read_text(encoding="utf-8"))
        items = self.module.normalize_codex_daily_news(payload, limit=5)

        self.assertEqual(len(items), 5)
        self.assertIsNotNone(self.module.codex_daily_timestamp(payload).utcoffset())
        self.assertTrue(all(item["summaryZh"] for item in items))
        self.assertTrue(all(item["whyItMattersZh"] for item in items))

    def test_build_news_returns_codex_and_public_streams(self):
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        public_news = [
            {"title": "公开新闻一", "url": "https://www.oschina.net/news/471539"},
            {"title": "公开新闻二", "url": "https://www.oschina.net/news/471531"},
            {"title": "公开新闻三", "url": "https://my.oschina.net/u/3874284/blog/19715962"},
            {"title": "公开新闻四", "url": "https://www.oschina.net/news/471519/codeforge-26-4-0-released"},
            {"title": "公开新闻五", "url": "https://www.oschina.net/news/471516"},
        ]
        self.module.load_codex_daily_payload = lambda: payload
        self.module.load_industry_daily_payload = lambda: {}
        self.module.fetch_fallback_news = lambda previous_panel, limit=5: public_news[:limit]

        ai_status, codex_news, current_news, codex_updated_at, industry_updated_at = self.module.build_news({})

        self.assertEqual(ai_status, "codex")
        self.assertEqual(len(codex_news), 5)
        self.assertEqual(codex_updated_at, payload["updatedAt"])
        self.assertEqual(industry_updated_at, "")
        self.assertEqual([item["url"] for item in current_news], [item["url"] for item in public_news])

    def test_invalid_batch_preserves_previous_digest_and_its_date(self):
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        previous = {"codexNews": payload["news"][:5], "codexUpdatedAt": payload["updatedAt"]}
        self.module.load_codex_daily_payload = lambda: {"updatedAt": "2026-07-09T09:00:00+08:00", "news": payload["news"][:4]}
        industry = json.loads((ROOT / "ai-daily" / "industry.json").read_text(encoding="utf-8"))
        industry["news"].append({**industry["news"][-1], "url": "https://github.com/vllm-project/vllm/releases/tag/v0.34.0"})
        self.module.load_industry_daily_payload = lambda: industry

        status, items, industry_items, updated_at, industry_updated_at = self.module.build_news(previous)
        self.assertEqual(status, "codex")
        self.assertEqual(items, self.module.normalize_codex_daily_news(payload, limit=5))
        self.assertEqual(updated_at, payload["updatedAt"])
        self.assertEqual(industry_items, self.module.normalize_codex_daily_news(industry, limit=5))
        self.assertEqual(industry_updated_at, industry["updatedAt"])

    def test_fetch_weather_marks_open_meteo_data_as_live_source(self):
        captured_urls = []

        def fake_fetch_json(url):
            captured_urls.append(url)
            return {
                "current": {
                    "time": "2026-07-08T11:00",
                    "temperature_2m": 28.4,
                    "relative_humidity_2m": 85,
                    "weather_code": 95,
                },
                "hourly": {
                    "time": [
                        "2026-07-08T06:00",
                        "2026-07-08T18:00",
                        "2026-07-09T06:00",
                        "2026-07-09T18:00",
                    ],
                    "temperature_2m": [26.0, 29.0, 26.5, 30.5],
                },
            }

        self.module.fetch_json = fake_fetch_json
        self.module.fetch_text = lambda url: "fetch_json_warning_json([])" if "warning" in url else "typhoon_jsons_list_default(({\"typhoonList\":[]}))"

        weather = self.module.fetch_weather({})

        self.assertEqual(weather["source"], "Open-Meteo")
        self.assertIn("api.open-meteo.com/v1/forecast", weather["sourceUrl"])
        self.assertEqual(weather["sourceUrl"], captured_urls[0])
        self.assertEqual(weather["observedAt"], "2026-07-08T11:00")
        self.assertFalse(weather["isFallback"])
        self.assertEqual(weather["condition"]["zh"], "雷暴")
        self.assertEqual(weather["temperature"], 28)
        self.assertEqual(weather["humidity"], 85)
        self.assertEqual(weather["typhoonAlert"]["source"], "中央气象台台风网")
        self.assertEqual(weather["typhoonAlert"]["status"], "clear")
        self.assertFalse(weather["typhoonAlert"]["isFallback"])
        self.assertEqual(weather["typhoonEta"]["zh"], "暂无深圳台风预警")

    def test_fetch_weather_marks_previous_data_when_api_falls_back(self):
        previous_panel = {
            "updatedAt": "2026-07-08T07:00:00+08:00",
            "weather": {
                "city": "Shenzhen",
                "temperature": 27,
                "humidity": 70,
                "source": "Open-Meteo",
                "sourceUrl": "https://api.open-meteo.com/v1/forecast?old=1",
                "observedAt": "2026-07-08T06:45",
                "condition": {"en": "Partly cloudy", "zh": "多云"},
                "typhoonEta": {"en": "Alert source not connected", "zh": "暂未接入台风预警源"},
                "typhoonAlert": {
                    "status": "active",
                    "source": "中央气象台台风网",
                    "sourceUrl": "https://typhoon.nmc.cn/web.html",
                    "observedAt": "2026年07月08日06时30分",
                    "alertUrl": "https://typhoon.nmc.cn/weatherservice/publish/alarm/44030041600000_20260708063000.html",
                    "activeAlerts": [
                        {
                            "title": "广东省深圳市发布台风蓝色预警信号",
                            "publishedAt": "2026年07月08日06时30分",
                            "description": "深圳市气象台发布台风蓝色预警信号。",
                            "url": "https://typhoon.nmc.cn/weatherservice/publish/alarm/44030041600000_20260708063000.html",
                            "type": "台风",
                            "level": "蓝色",
                        }
                    ],
                    "activeTyphoons": [{"id": "3257931", "nameZh": "巴威", "nameEn": "BAVI", "number": "2609", "status": "start"}],
                    "isFallback": False,
                },
                "daily": self.module.DEFAULT_DAILY,
            },
        }
        self.module.fetch_json = lambda url: (_ for _ in ()).throw(self.module.URLError("offline"))
        self.module.fetch_text = lambda url: (_ for _ in ()).throw(self.module.URLError("offline"))

        weather = self.module.fetch_weather(previous_panel)

        self.assertEqual(weather["source"], "Open-Meteo")
        self.assertEqual(weather["sourceUrl"], "https://api.open-meteo.com/v1/forecast?old=1")
        self.assertEqual(weather["observedAt"], "2026-07-08T06:45")
        self.assertTrue(weather["isFallback"])
        self.assertEqual(weather["temperature"], 27)
        self.assertEqual(weather["humidity"], 70)
        self.assertEqual(weather["typhoonAlert"]["status"], "active")
        self.assertTrue(weather["typhoonAlert"]["isFallback"])
        self.assertEqual(weather["typhoonEta"]["zh"], "广东省深圳市发布台风蓝色预警信号")

    def test_parse_nmc_warning_jsonp_filters_shenzhen_alerts_and_links_original_notice(self):
        payload = (
            'fetch_json_warning_json([["广东省深圳市发布台风蓝色预警信号","","","","",'
            '"2026年07月08日06时30分","/alarm/p0010004.png","22.547","114.0859",'
            '"深圳市气象台发布台风蓝色预警信号。","1","/publish/alarm/44030041600000_20260708063000.html"],'
            '["广东省广州市发布雷雨大风黄色预警信号","","","","","2026年07月08日06时20分",'
            '"/alarm/p0015003.png","23.1307","113.2545","广州预警正文","1",'
            '"/publish/alarm/44010041600000_20260708062000.html"]])'
        )

        alerts = self.module.parse_nmc_warning_alerts(payload)

        self.assertEqual(len(alerts), 1)
        self.assertEqual(alerts[0]["title"], "广东省深圳市发布台风蓝色预警信号")
        self.assertEqual(alerts[0]["type"], "台风")
        self.assertEqual(alerts[0]["level"], "蓝色")
        self.assertEqual(alerts[0]["publishedAt"], "2026年07月08日06时30分")
        self.assertEqual(alerts[0]["url"], "https://typhoon.nmc.cn/weatherservice/publish/alarm/44030041600000_20260708063000.html")

    def test_build_typhoon_alert_summary_prefers_active_shenzhen_typhoon_warning(self):
        alerts = [
            {
                "title": "广东省深圳市发布台风蓝色预警信号",
                "publishedAt": "2026年07月08日06时30分",
                "description": "深圳市气象台发布台风蓝色预警信号。",
                "url": "https://typhoon.nmc.cn/weatherservice/publish/alarm/44030041600000_20260708063000.html",
                "type": "台风",
                "level": "蓝色",
            }
        ]
        active_typhoons = [{"id": "3257931", "nameZh": "巴威", "nameEn": "BAVI", "number": "2609", "status": "start"}]

        summary = self.module.build_typhoon_alert_summary(alerts, active_typhoons)

        self.assertEqual(summary["status"], "active")
        self.assertEqual(summary["typhoonEta"]["zh"], "广东省深圳市发布台风蓝色预警信号")
        self.assertEqual(summary["alertUrl"], "https://typhoon.nmc.cn/weatherservice/publish/alarm/44030041600000_20260708063000.html")
        self.assertEqual(summary["observedAt"], "2026年07月08日06时30分")
        self.assertEqual(summary["activeTyphoons"][0]["nameZh"], "巴威")

    def test_build_typhoon_alert_summary_reports_non_typhoon_shenzhen_alerts_truthfully(self):
        alerts = [
            {
                "title": "广东省深圳市发布雷雨大风黄色预警信号",
                "publishedAt": "2026年07月08日11时42分",
                "description": "深圳市气象台发布雷雨大风黄色预警信号。",
                "url": "https://typhoon.nmc.cn/weatherservice/publish/alarm/44030041600000_20260708114238.html",
                "type": "雷雨大风",
                "level": "黄色",
            }
        ]
        active_typhoons = [{"id": "3257931", "nameZh": "巴威", "nameEn": "BAVI", "number": "2609", "status": "start"}]

        summary = self.module.build_typhoon_alert_summary(alerts, active_typhoons)

        self.assertEqual(summary["status"], "clear")
        self.assertEqual(summary["typhoonEta"]["zh"], "暂无深圳台风预警；现有：雷雨大风黄色预警信号")
        self.assertIn("Active cyclone", summary["typhoonEta"]["en"])
        self.assertEqual(summary["alertUrl"], "https://typhoon.nmc.cn/weatherservice/publish/alarm/44030041600000_20260708114238.html")

    def test_parse_nmc_typhoon_list_extracts_active_typhoons(self):
        payload = (
            'typhoon_jsons_list_default(({"typhoonList":['
            '[3257931,"BAVI","巴威","2609","2609",null,"位于越南北部的山脉","start"],'
            '[3252248,"HIGOS","海高斯","2608","2608",null,"无花果","stop"]]}))'
        )

        active_typhoons = self.module.parse_nmc_active_typhoons(payload)

        self.assertEqual(active_typhoons, [
            {
                "id": "3257931",
                "nameEn": "BAVI",
                "nameZh": "巴威",
                "number": "2609",
                "status": "start",
                "url": "https://typhoon.nmc.cn/web.html?tid=3257931",
            }
        ])

    def test_codex_daily_json_rejects_incomplete_payloads(self):
        payload = {
            "news": [
                {
                    "title": "Only one item",
                    "url": "https://www.oschina.net/news/471539",
                    "source": "Codex Daily",
                    "summaryZh": "只有一条。",
                    "whyItMattersZh": "没有完整的双语摘要。",
                    "tags": ["AI"]
                }
            ]
        }

        self.assertEqual(self.module.normalize_codex_daily_news(payload, limit=5), [])

    def test_publisher_validates_shanghai_date_and_rejects_duplicate_urls(self):
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        payload["news"] = payload["news"][:5]
        now = datetime.fromisoformat("2026-07-08T02:00:00+00:00")
        self.assertEqual(len(publish_ai_daily.validate(payload, now)["news"]), 5)

        with self.assertRaisesRegex(ValueError, "today"):
            publish_ai_daily.validate(payload, datetime.fromisoformat("2026-07-09T02:00:00+00:00"))

        with self.assertRaisesRegex(ValueError, "at least 5"):
            publish_ai_daily.validate({**payload, "news": payload["news"][:4]}, now)

        payload["news"].append({**payload["news"][0], "url": "https://arxiv.org/abs/2607.00001"})
        self.assertEqual(len(publish_ai_daily.validate(payload, now)["news"]), 6)
        payload["news"].append(payload["news"][0])
        with self.assertRaisesRegex(ValueError, "distinct"):
            publish_ai_daily.validate(payload, now)

    def test_publisher_does_not_commit_same_batch_again(self):
        import base64

        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        daily = {"news": self.module.normalize_codex_daily_news(payload, limit=len(payload["news"])), "updatedAt": payload["updatedAt"]}
        existing = {"content": base64.b64encode(json.dumps(payload).encode()).decode()}
        with patch.object(publish_ai_daily, "github", return_value=existing) as github:
            self.assertEqual(publish_ai_daily.publish(daily, "industry")["status"], "unchanged")
        github.assert_called_once_with(f"repos/{publish_ai_daily.REPO}/contents/ai-daily/industry.json?ref=main")

    def test_event_publication_uses_fork_and_only_exposes_public_fields(self):
        import base64

        now = datetime.fromisoformat("2026-12-14T08:00:00+08:00")
        batch = {
            "updatedAt": now.isoformat(),
            "events": [{
                "title": "Workshop", "city": "Shenzhen", "location": "City library",
                "summary": "Workshop about inference", "organizer": "Example organizer",
                "sourceUrl": "https://example.org/workshop", "registrationUrl": None,
                "startAt": "2026-12-20", "privateNotes": "local only",
            }],
        }
        event_feed = blog_feeds.validate_events(batch, now)
        self.assertNotIn("privateNotes", event_feed["events"][0])
        self.assertEqual(event_feed["events"][0]["startAt"], "2026-12-20")

        old = {"updatedAt": "2026-12-13T00:00:00+08:00", "events": []}
        current = {"content": base64.b64encode(json.dumps(old).encode()).decode(), "sha": "original"}
        with patch.object(publish_ai_daily, "github", side_effect=[current, {"commit": {"sha": "new"}}]) as github:
            self.assertEqual(publish_ai_daily.publish(event_feed, "events", repo="reader/blog")["commit"], "new")
        self.assertEqual(github.call_args_list[0].args, ("repos/reader/blog/contents/data/blog-events.json?ref=main",))
        self.assertEqual(github.call_args_list[1].args[0], "repos/reader/blog/contents/data/blog-events.json")
        self.assertEqual(github.call_args_list[1].args[1]["sha"], "original")

        batch["events"].append(batch["events"][0])
        with self.assertRaisesRegex(ValueError, "distinct public sourceUrl"):
            blog_feeds.validate_events(batch, now)

    def test_codex_daily_json_rejects_entries_without_http_urls(self):
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        payload["news"][0]["url"] = "javascript:alert(1)"

        self.assertEqual(self.module.normalize_codex_daily_news(payload, limit=5), [])

    def test_codex_daily_json_rejects_required_fields_that_clean_to_blank_or_are_not_strings(self):
        invalid_values = [
            "   ",
            "<span></span>",
            True,
            {},
        ]

        for value in invalid_values:
            with self.subTest(value=value):
                payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
                payload["news"][0]["summaryZh"] = value

                self.assertEqual(self.module.normalize_codex_daily_news(payload, limit=5), [])

    def test_codex_daily_json_rejects_local_or_private_http_urls(self):
        blocked_urls = [
            "http://127.0.0.1/story",
            "http://localhost/story",
            "http://192.168.1.20/story",
            "http:///missing-host",
            "http://100.64.0.1/x",
            "http://2130706433/x",
            "http://0177.0.0.1/x",
        ]

        for url in blocked_urls:
            with self.subTest(url=url):
                payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
                payload["news"][0]["url"] = url

                self.assertEqual(self.module.normalize_codex_daily_news(payload, limit=5), [])

    def test_codex_daily_json_rejects_malformed_or_deceptive_public_urls(self):
        blocked_urls = [
            "https://example.com:bad/x",
            "https://www.oschina.net@evil.com/x",
            "https://www.oschina.net/news/471539\nhttps://evil.com",
            "https://www.oschina.net/news/471539 bad",
        ]

        for url in blocked_urls:
            with self.subTest(url=url):
                payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
                payload["news"][0]["url"] = url

                self.assertEqual(self.module.normalize_codex_daily_news(payload, limit=5), [])

    def test_codex_daily_json_ignores_invalid_items_after_limit(self):
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        payload["news"][5]["url"] = "javascript:late"

        items = self.module.normalize_codex_daily_news(payload, limit=5)

        self.assertEqual(len(items), 5)
        self.assertEqual(items[0]["url"], "https://github.blog/changelog/2026-07-07-github-copilot-app-available-to-all/")
        self.assertEqual(items[-1]["url"], "https://www.businessinsider.com/openai-hiring-expert-investment-banking-job-pay-experience-2026-7")

    def test_codex_daily_json_rejects_invalid_items_within_limit(self):
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        payload["news"][4]["url"] = "javascript:early"

        self.assertEqual(self.module.normalize_codex_daily_news(payload, limit=5), [])


if __name__ == "__main__":
    unittest.main()
