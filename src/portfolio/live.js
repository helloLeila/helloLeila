import { useEffect, useState } from "react";
import codes from "./weather-codes.json" with { type: "json" };

const finite = Number.isFinite;
const stamp = (value) => typeof value === "string" && finite(Date.parse(value));
const nonEmpty = (value) =>
  typeof value === "string" && value.trim().length > 0;
export function validFeed(data) {
  return (
    stamp(data?.updatedAt) &&
    Array.isArray(data.news) &&
    data.news.length >= 5 &&
    data.news.every(
      (row) =>
        nonEmpty(row?.title) &&
        nonEmpty(row.summaryZh) &&
        nonEmpty(row.source) &&
        typeof row.url === "string" &&
        /^https?:\/\//.test(row.url) &&
        URL.canParse(row.url) &&
        ["whyItMattersZh", "summaryEn"].every(
          (key) => !row[key] || nonEmpty(row[key]),
        ),
    ) &&
    new Set(data.news.map((row) => row.url)).size === data.news.length
  );
}

// Archive only complete issues. If an edition is revised, keep the last copy for that date.
export function mergeEditions(issues) {
  const dates = new Map();
  for (const issue of issues) {
    if (!validFeed(issue)) continue;
    const day = issue.updatedAt.slice(0, 10);
    const prev = dates.get(day);
    if (!prev || Date.parse(prev.updatedAt) < Date.parse(issue.updatedAt))
      dates.set(day, issue);
  }
  return [...dates.values()].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );
}

export function validWeather(w) {
  return (
    stamp(w?.observedAt) &&
    !w.isFallback &&
    finite(w.temperature) &&
    finite(w.humidity) &&
    nonEmpty(w.condition?.zh) &&
    nonEmpty(w.condition?.en) &&
    Array.isArray(w.daily) &&
    w.daily.length >= 7 &&
    w.daily.every(
      (d) =>
        stamp(d?.date) &&
        finite(d.morningTemperature) &&
        finite(d.eveningTemperature),
    )
  );
}

// The same 06–09 and 18–21 local time windows as scripts/fetch_live_panel.py.
export function forecast({ current, hourly }) {
  const days = new Map();
  hourly.time.forEach((time, i) => {
    const date = time.slice(0, 10);
    if (!days.has(date)) days.set(date, []);
    days.get(date)[Number(time.slice(11, 13))] = hourly.temperature_2m[i];
  });
  function avg(temps, hour) {
    const window = temps.slice(hour, hour + 4);
    if (window.length !== 4 || window.filter(finite).length !== 4)
      throw Error("Missing hourly data");
    return Math.round(window.reduce((a, b) => a + b, 0) * 2.5) / 10;
  }
  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    observedAt: current.time,
    condition: codes[current.weather_code],
    daily: [...days].map(([date, h]) => ({
      date,
      morningTemperature: avg(h, 6),
      eveningTemperature: avg(h, 18),
    })),
  };
}

export async function getJSON(url, signal) {
  const response = await fetch(url, {
    signal,
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error("HTTP " + response.status);
  return response.json();
}

// Each source owns its timer and last good record. Never let a stale response roll it back.
export function useRemote(key, initial, load, validate, date, period = 900000) {
  const [view, show] = useState(() => {
    try {
      const cached = JSON.parse(localStorage.getItem(key));
      if (validate(cached) && date(cached) > date(initial))
        return { data: cached, status: "saved" };
    } catch {}
    return { data: initial, status: "saved" };
  });
  const [generation, set] = useState(0);
  useEffect(() => {
    let active,
      last = 0,
      disposed = false;
    async function sync() {
      if (document.hidden || active) return;
      last = Date.now();
      const ctl = (active = new AbortController());
      const timer = setTimeout(() => ctl.abort(), 12000);
      show((prev) => ({ ...prev, status: "loading" }));
      try {
        const result = await load(ctl.signal);
        if (disposed || ctl.signal.aborted || !validate(result))
          throw Error("Invalid data");
        show((prev) =>
          date(result) < date(prev.data)
            ? { ...prev, status: "saved" }
            : { data: result, status: "current" },
        );
      } catch {
        if (!disposed) show((prev) => ({ ...prev, status: "saved" }));
      } finally {
        clearTimeout(timer);
        active = null;
      }
    }
    const visible = () => {
      if (Date.now() - last >= period) sync();
    };
    const interval = setInterval(sync, period);
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("online", sync);
    sync();
    return () => {
      disposed = true;
      active?.abort();
      clearInterval(interval);
      window.removeEventListener("online", sync);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [key, generation, period, load, validate, date]);
  useEffect(() => {
    if (view.status === "current")
      try {
        localStorage.setItem(key, JSON.stringify(view.data));
      } catch {}
  }, [key, view]);
  return { ...view, refresh: () => set((n) => n + 1) };
}
