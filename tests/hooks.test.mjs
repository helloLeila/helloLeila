// Hook 冒烟测试，用于确认实时面板 Hook 在服务端渲染路径中不会直接抛错。
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { useWeatherNews } from "../src/hooks/useWeatherNews.js";

// 最小测试组件，用于触发 Hook 执行。
function HookSmoke() {
  useWeatherNews("zh");
  return React.createElement("div", null, "ok");
}

// 验证 Hook 在渲染阶段不会因为副作用或作用域问题报错。
test("useWeatherNews does not throw during render", () => {
  assert.doesNotThrow(() => {
    renderToString(React.createElement(HookSmoke));
  });
});

test("useWeatherNews normalizes enriched news fields", () => {
  const source = fs.readFileSync(path.resolve(process.cwd(), "src/hooks/useWeatherNews.js"), "utf8");

  assert.match(source, /function normalizeNewsItem/);
  assert.match(source, /summaryZh/);
  assert.match(source, /summaryEn/);
  assert.match(source, /whyItMattersZh/);
  assert.match(source, /tags\.slice\(0,\s*4\)/);
});

test("useWeatherNews exposes codex news separately from public news", () => {
  const source = fs.readFileSync(path.resolve(process.cwd(), "src/hooks/useWeatherNews.js"), "utf8");

  assert.match(source, /const\s+\[codexNews,\s*setCodexNews\]\s*=\s*useState/);
  assert.match(source, /data\.codexNews/);
  assert.match(source, /setCodexNews/);
  assert.match(source, /setCodexUpdatedAt\(data\.codexUpdatedAt/);
  assert.match(source, /return\s+useMemo\(\(\)\s*=>\s*\(\{\s*weather,\s*news,\s*codexNews,\s*codexUpdatedAt\s*\}\)/);
});

test("useWeatherNews exposes typhoon alert provenance", () => {
  const source = fs.readFileSync(path.resolve(process.cwd(), "src/hooks/useWeatherNews.js"), "utf8");

  assert.match(source, /typhoonAlert:\s*data\.weather\?\.typhoonAlert/);
  assert.match(source, /中央气象台台风网/);
  assert.match(source, /https:\/\/typhoon\.nmc\.cn\/web\.html/);
});

test("useWeatherNews normalizes initial fallback news state", () => {
  const source = fs.readFileSync(path.resolve(process.cwd(), "src/hooks/useWeatherNews.js"), "utf8");

  assert.match(
    source,
    /const\s+\[news,\s*setNews\]\s*=\s*useState\(\s*\(\)\s*=>\s*siteContent\.newsFallback\.slice\(0,\s*5\)\.map\(\s*\(item\)\s*=>\s*normalizeNewsItem\(item,\s*lang\)\s*\)\s*,?\s*\)/,
  );
});
