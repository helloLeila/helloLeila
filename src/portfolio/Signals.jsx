import SectionTitle from "./SectionTitle";
import { previewCount, issueLink, findIssue } from "./editions.mjs";
import { PreviewButton } from "./PreviewButton";
import { useEffect, useState } from "react";
import snapshot from "./snapshot.json";
import archive from "./archive.json";
import { Link } from "./Projects";
import { Icon } from "./Icon";
import {
  useRemote,
  getJSON,
  validWeather,
  forecast,
  validFeed,
  mergeEditions,
} from "./live";

const source = "https://helloleila.github.io/helloLeila/";
const distill = (signal) =>
  getJSON(source + "feeds/v1/distillation.json", signal);
const industry = (signal) => getJSON(source + "feeds/v1/industry.json", signal);
const issued = (d) => Date.parse(d.updatedAt);
const observed = (w) =>
  Date.parse(
    w.observedAt.length === 16 ? w.observedAt + "+08:00" : w.observedAt,
  );
async function weather(signal) {
  try {
    const direct = forecast(await getJSON(snapshot.weather.sourceUrl, signal));
    if (validWeather(direct)) return direct;
  } catch {}
  return (await getJSON(source + "live-panel.json", signal)).weather;
}
function useFeed(name, load) {
  const key = name === "distillation" ? "leila.digest.v3" : "leila.industry.v3";
  const record = useRemote(key, snapshot[name], load, validFeed, issued);
  const [local, keep] = useState(() => {
    try {
      const old = JSON.parse(localStorage.getItem(key + ".history"));
      if (Array.isArray(old))
        return mergeEditions(old)
          .filter((issue) => issued(issue) <= issued(record.data))
          .slice(0, 31);
    } catch {}
    return [];
  });
  useEffect(() => {
    if (issued(record.data) > issued(snapshot[name])) {
      keep((prev) => mergeEditions([record.data, ...prev]).slice(0, 31));
    }
  }, [record.data, name]);
  useEffect(() => {
    if (local.length)
      try {
        localStorage.setItem(key + ".history", JSON.stringify(local));
      } catch {}
  }, [local, key]);
  const editions = mergeEditions([
    record.data,
    ...local,
    snapshot[name],
    ...archive[name],
  ]);
  return { ...record, editions };
}
export function useEditions() {
  return {
    weather: useRemote(
      "leila.weather.v3",
      snapshot.weather,
      weather,
      validWeather,
      observed,
    ),
    distillation: useFeed("distillation", distill),
    industry: useFeed("industry", industry),
  };
}
function statusLabel(status, t) {
  return status === "loading"
    ? t("同步中", "Checking")
    : status === "saved"
      ? t("本地存档", "Saved")
      : t("已同步", "Synced");
}
export function WeatherLink({ data, t }) {
  const { data: w, status } = data.weather;
  return (
    <a
      className="weatherLink"
      href="#weather"
      title={t("深圳七天天气", "Shenzhen forecast")}
    >
      <span>
        {t("深圳", "Shenzhen")} {Math.round(w.temperature)}°C{" "}
        <span className="sky">{t(w.condition.zh, w.condition.en)}</span>
      </span>
      <small>
        {status === "saved" ? t("存档 ", "Saved ") : ""}
        {w.observedAt.slice(5, 16).replace("T", " ")}
      </small>
    </a>
  );
}

function Clocks({ t }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="clocks">
      {[
        ["Asia/Shanghai", "深圳", "Shenzhen"],
        ["Europe/London", "伦敦", "London"],
        ["America/New_York", "纽约", "New York"],
      ].map(([timeZone, zh, en]) => (
        <div key={timeZone}>
          {t(zh, en)}
          <b>
            {time.toLocaleTimeString("en-GB", {
              timeZone,
              hour: "2-digit",
              minute: "2-digit",
            })}
          </b>
        </div>
      ))}
    </div>
  );
}
function Weather({ record, t }) {
  const [day, choose] = useState(0);
  const { data: w, status } = record;
  const week = w.daily.slice(0, 7);
  const pair = week.flatMap((d) => [
    d.morningTemperature,
    d.eveningTemperature,
  ]);
  const low = Math.min(...pair),
    span = Math.max(1, Math.max(...pair) - low);
  const points = (k) =>
    week.map((d, i) => [i * 60 + 30, 96 - (72 * (d[k] - low)) / span]);
  return (
    <aside className="forecast project-entry" tabIndex={-1}>
      <Clocks t={t} />
      <h3>
        {t("深圳", "Shenzhen")}　{w.temperature}°C ·{" "}
        {t(w.condition.zh, w.condition.en)}
      </h3>
      <p>
        {t("湿度", "Humidity")} {w.humidity}%
      </p>
      <time>
        {statusLabel(status, t)} · {w.observedAt.slice(0, 16).replace("T", " ")}{" "}
        UTC+8
      </time>
      <svg className="temps" viewBox="0 0 420 118" aria-hidden="true">
        {["morningTemperature", "eveningTemperature"].map((k, i) => (
          <g key={k} style={{ color: i ? "var(--green)" : "var(--blue)" }}>
            <polyline
              points={points(k)
                .map((p) => p.join(","))
                .join(" ")}
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
            {points(k).map(([x, y], j) => (
              <circle
                cx={x}
                cy={y}
                r={day === j ? 5 : 3}
                key={j}
                fill="currentColor"
              />
            ))}
          </g>
        ))}
      </svg>
      <div className="week">
        {week.map((d, i) => (
          <PreviewButton
            key={d.date}
            aria-pressed={i === day}
            onPreview={() => choose(i)}
          >
            <small>{d.date.slice(5).replace("-", "/")}</small>
            <b>{Math.round(d.morningTemperature)}°</b>
            <span>{Math.round(d.eveningTemperature)}°</span>
          </PreviewButton>
        ))}
      </div>
      <p className="fine" aria-live="polite">
        {week[day].date}　{t("早", "AM")} {week[day].morningTemperature}°C　
        {t("晚", "PM")} {week[day].eveningTemperature}°C
      </p>
      <div className="flow-links">
        <Link href="https://open-meteo.com/">Open-Meteo</Link>
        <Link href="https://typhoon.nmc.cn/web.html">
          {t("台风预警", "Typhoon alerts")}
        </Link>
      </div>
    </aside>
  );
}

export default function Signals({ data, t, issue }) {
  const [feed, select] = useState("distillation");
  const [dates, setDates] = useState({});
  const issueFeed = issue?.feed;
  const issueDay = issue?.day;
  useEffect(() => {
    if (!issueFeed) return;
    select(issueFeed);
    setDates((old) => ({ ...old, [issueFeed]: issueDay }));
  }, [issueFeed, issueDay]);
  const { data: latest, status, editions } = data[feed];
  const chosen = findIssue(editions, dates[feed]) || latest;
  return (
    <section id="weather">
      <div className="section-heading">
        <SectionTitle section="daily" href="#daily" t={t} />
        <time
          dateTime={chosen.updatedAt}
          aria-live="polite"
          className="editions"
        >
          {chosen === latest
            ? statusLabel(status, t)
            : t("历史存档", "Archive")}{" "}
          · {chosen.updatedAt.slice(0, 16).replace("T", " ")} UTC+8 ·{" "}
          {chosen.news.length} {t("条", "items")}
        </time>
        <button
          className="more"
          disabled={Object.values(data).some((s) => s.status === "loading")}
          onClick={() => {
            setDates({});
            Object.values(data).forEach((s) => s.refresh());
          }}
        >
          <Icon name="repeat" />
          {t("同步最新", "Refresh")}
        </button>
      </div>
      <div className="signals">
        <Weather record={data.weather} t={t} />
        <div className="daily-previews">
          <div className="archive-toolbar">
            <div className="filters">
              {[
                ["distillation", "技术蒸馏", "Technical digest"],
                ["industry", "AI 行业热点", "AI news"],
              ].map(([key, zh, en]) => (
                <PreviewButton
                  key={key}
                  aria-pressed={feed === key}
                  onPreview={() => select(key)}
                >
                  {t(zh, en)}
                </PreviewButton>
              ))}
            </div>
            {chosen.news.length > previewCount && (
              <a className="read-issue" href={issueLink(feed, chosen)}>
                {t(
                  "查看其余 " + (chosen.news.length - previewCount) + " 条",
                  "Read " + (chosen.news.length - previewCount) + " more",
                )}
                <Icon name="right" size={17} />
              </a>
            )}
          </div>
          {chosen.news.slice(0, previewCount).map((row, index) => (
            <article className="dispatch project-entry" key={row.url}>
              <div className="dispatch-body">
                <h3 lang="zh-CN">
                  <a
                    className="dispatch-preview"
                    href={issueLink(feed, chosen, index + 1)}
                  >
                    {row.title}
                  </a>
                </h3>
                <p>
                  {t(row.summaryZh, row.summaryEn)}{" "}
                  <Link href={row.url}>{row.source}</Link>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
