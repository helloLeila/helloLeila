// 实时面板数据 Hook，负责读取天气与技术快讯，并在失败时回退到本地数据。
import { useEffect, useMemo, useState } from "react";
import { siteContent } from "../data/siteContent.js";
import distillationEdition from "../../ai-daily/latest.json" with { type: "json" };
import industryEdition from "../../ai-daily/industry.json" with { type: "json" };

const NEWS_CARD_COUNT = 5;

function selectEdition(news, updatedAt, bundled) {
  if (Array.isArray(news) && news.length >= NEWS_CARD_COUNT &&
      Date.parse(updatedAt) >= Date.parse(bundled.updatedAt)) {
    return { news, updatedAt };
  }
  return bundled;
}

const DEFAULT_TYPHOON_ALERT = {
  status: "source-unavailable",
  source: "中央气象台台风网",
  sourceUrl: "https://typhoon.nmc.cn/web.html",
  observedAt: "",
  alertUrl: "https://typhoon.nmc.cn/web.html",
  activeAlerts: [],
  activeTyphoons: [],
  isFallback: true,
};
const DEFAULT_TYPHOON_ETA = { en: "Typhoon alert source unavailable", zh: "台风预警源暂不可用" };

// 生成当前部署环境下的实时面板地址，兼容本地预览和 Pages 部署。
function getPanelUrl() {
  const baseUrl = import.meta?.env?.BASE_URL || "/";
  return `${baseUrl.replace(/\/?$/, "/")}live-panel.json`;
}

// 为回退数据生成七天早晚温度结构，保证天气卡片始终可渲染。
function buildFallbackDailyForecast() {
  const weekdayEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weekdayZh = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const seed = [
    [24, 29],
    [23, 28],
    [24, 30],
    [25, 31],
    [25, 30],
    [24, 29],
    [23, 28],
  ];

  return seed.map(([morningTemperature, eveningTemperature], index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);

    return {
      date: date.toISOString().slice(0, 10),
      labelEn: weekdayEn[date.getDay()],
      labelZh: weekdayZh[date.getDay()],
      morningTemperature,
      eveningTemperature,
      swing: eveningTemperature - morningTemperature,
    };
  });
}

function normalizeNewsItem(item, lang) {
  const title = item?.title || (lang === "zh" ? "每日快讯" : "Daily brief");
  const summary = lang === "zh" ? item?.summaryZh : item?.summaryEn;

  return {
    title,
    url: item?.url || "#",
    source: item?.source || "",
    summary: summary || item?.summaryZh || item?.summaryEn || "",
    whyItMatters: item?.whyItMattersZh || "",
    tags: Array.isArray(item?.tags) ? item.tags.slice(0, 4) : [],
  };
}

// 根据语言返回天气与新闻数据，供实时面板模块直接消费。
export function useWeatherNews(lang) {
  const [weather, setWeather] = useState(null);
  const [distillation, setDistillation] = useState(distillationEdition);
  const [industry, setIndustry] = useState(industryEdition);
  const panelUrl = getPanelUrl();

  useEffect(() => {
    let cancelled = false;

    // 拉取每日刷新的实时面板数据，并在失败时回退到默认内容。
    async function loadPanel() {
      try {
        const response = await fetch(panelUrl, { cache: "no-store" });
        if (!response.ok) throw new Error(`Live panel returned HTTP ${response.status}`);
        const data = await response.json();
        if (cancelled) return;

        setWeather({
          city: data.weather?.city || siteContent.weather.city,
          temperature: data.weather?.temperature ?? "--",
          humidity: data.weather?.humidity ?? "--",
          condition: data.weather?.condition?.[lang] || (lang === "zh" ? "实时" : "Live"),
          typhoonEta: data.weather?.typhoonEta || DEFAULT_TYPHOON_ETA,
          typhoonAlert: data.weather?.typhoonAlert || DEFAULT_TYPHOON_ALERT,
          daily: data.weather?.daily || buildFallbackDailyForecast(),
          updatedAt: data.updatedAt || "",
          source: data.weather?.source || "Open-Meteo",
          sourceUrl: data.weather?.sourceUrl || "",
          observedAt: data.weather?.observedAt || data.updatedAt || "",
          isFallback: Boolean(data.weather?.isFallback),
        });
        setDistillation((current) => selectEdition(data.codexNews, data.codexUpdatedAt, current));
        setIndustry((current) => selectEdition(data.news, data.industryUpdatedAt, current));
      } catch {
        if (!cancelled) {
          setWeather({
            city: siteContent.weather.city,
            temperature: 26,
            humidity: 71,
            condition: lang === "zh" ? "网络回退" : "Fallback",
            typhoonEta: DEFAULT_TYPHOON_ETA,
            typhoonAlert: DEFAULT_TYPHOON_ALERT,
            daily: buildFallbackDailyForecast(),
            updatedAt: new Date().toISOString(),
            source: lang === "zh" ? "本地回退" : "Local fallback",
            sourceUrl: "",
            observedAt: new Date().toISOString(),
            isFallback: true,
          });
        }
      }
    }

    loadPanel();

    return () => {
      cancelled = true;
    };
  }, [lang, panelUrl]);

  return useMemo(() => ({
    weather,
    news: industry.news.slice(0, NEWS_CARD_COUNT).map((item) => normalizeNewsItem(item, lang)),
    codexNews: distillation.news.slice(0, NEWS_CARD_COUNT).map((item) => normalizeNewsItem(item, lang)),
    codexUpdatedAt: distillation.updatedAt,
    industryUpdatedAt: industry.updatedAt,
  }), [weather, distillation, industry, lang]);
}
