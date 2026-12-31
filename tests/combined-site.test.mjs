import { sections, normalize, pageFor, pageTitle } from "../src/portfolio/routes.mjs";
import { interests, metrics } from "../src/portfolio/interests.js";
import {
  previewCount,
  issueLink,
  readIssueLink,
  findIssue,
} from "../src/portfolio/editions.mjs";
import { workLinks, workflowGroups, workflows } from "../src/portfolio/content.js";
import { bayDate, matchPublicEvents, validCalendar, weeklyEvents } from "../src/portfolio/city-events.mjs";
import cityArchive from "../src/portfolio/city-events.json" with { type: "json" };
import { statSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {
  featured,
  ticketActions,
  ticketHistory,
  ticketStart,
  ticketStep,
} from "../src/portfolio/featured.js";
import {
  upstream,
  primaryContributions,
  foldedContributions,
} from "../src/portfolio/contribution-data.js";
import { complete, keyOf, search } from "../src/portfolio/github.mjs";
import pulls from "../src/portfolio/pulls.json" with { type: "json" };
import {
  validFeed,
  mergeEditions,
  validWeather,
  forecast,
} from "../src/portfolio/live.js";
import snapshot from "../src/portfolio/snapshot.json" with { type: "json" };
import archive from "../src/portfolio/archive.json" with { type: "json" };
import { briefStories } from "../src/portfolio/brief-stories.mjs";
import { agentNotes } from "../src/portfolio/agent-notes.js";

test("journal includes all Agent notes once, with readable sections and valid related posts", async (t) => {
  // The original reading notes import a browser module with a motion preference.
  if (!globalThis.matchMedia) {
    globalThis.matchMedia = () => ({ matches: false });
    t.after(() => { delete globalThis.matchMedia; });
  }
  const { collection, groups, topics } = await import("../src/portfolio/article-catalog.js");
  const agent = groups[topics.findIndex(([name]) => name === "Agent 工程")];
  const ids = new Set(collection.map((item) => item.id));
  assert.equal(ids.size, collection.length);
  assert.equal(new Set(collection.map((item) => item.post)).size, collection.length);
  assert.deepEqual(groups[0], collection);
  assert.equal(groups.slice(1).flat().length, collection.length);
  assert.ok(collection.every((item, i) => !i || collection[i - 1].date >= item.date));
  for (const id of ["sdk", "vm", "trace", "router", "search", "gx10", "rag-index", "intent-routing"]) {
    assert.ok(agent.some((item) => item.id === id), id);
  }
  for (const note of agentNotes) {
    assert.ok(agent.includes(note), note.id);
    assert.match(note.post, /^\d{19}$/);
    assert.ok(note.originalTitle && note.series && note.lead && note.sections.length);
    assert.ok(note.sections.every(([heading, body]) => heading && body));
    for (const [, url] of note.links) {
      if (url.startsWith("#read/")) assert.ok(ids.has(url.split("/")[1]), url);
    }
  }
});

test("FlowDesk holds the ticket at its current step when the template changes", () => {
  const v2 = ticketStep(ticketStart, "publish");
  assert.deepEqual(v2, { ...ticketStart, version: 2 });
  assert.equal(ticketStep(v2, "forward"), v2);
  const returned = ticketStep(v2, "back");
  assert.equal(ticketStep(returned, "approve"), returned);
  const reassigned = ["submit", "forward"].reduce(ticketStep, returned);
  assert.equal(reassigned.stage, 3);
  assert.deepEqual(reassigned.log, ["back", "submit", "forward"]);
  const done = ["approve", "approve", "approve"].reduce(ticketStep, reassigned);
  assert.equal(done.stage, 6);
  assert.equal(ticketStep(done, "approve"), done);
  assert.equal(ticketStep(done, "reset"), ticketStart);
  assert.deepEqual(ticketStart.log, []);
});

test("FlowDesk returns from budget review and purchase confirmation restart with the reassigned reviewer", () => {
  const handedOff = ["back", "publish", "submit", "forward"].reduce(ticketStep, ticketStart);
  for (const [approvals, returnedFrom] of [[1, 4], [2, 5]]) {
    const reviewing = Array(approvals).fill("approve").reduce(ticketStep, handedOff);
    const returned = ticketStep(reviewing, "back");
    assert.deepEqual(ticketHistory(returned.log).at(-1), { stage: returnedFrom, action: "back" });
    assert.equal(ticketStep(returned, "approve"), returned);
    const restarted = ticketStep(returned, "submit");
    assert.equal(restarted.stage, handedOff.stage);
    assert.equal(restarted.version, 2);
    const done = ["approve", "approve", "approve"].reduce(ticketStep, restarted);
    assert.equal(done.stage, 6);
    assert.deepEqual(ticketHistory(done.log).slice(-3).map((item) => item.stage), [3, 4, 5]);
    assert.deepEqual(ticketActions(done), {});
  }
});

test("FlowDesk preserves the original reviewer on resubmission and closes withdrawn requests", () => {
  const returned = ["approve", "back", "publish"].reduce(ticketStep, ticketStart);
  const restarted = ticketStep(returned, "submit");
  assert.equal(restarted.stage, 2);
  assert.deepEqual(ticketHistory(restarted.log), [
    { stage: 0, action: "approve" },
    { stage: 4, action: "back" },
    { stage: 1, action: "submit" },
  ]);
  const withdrawn = ticketStep(returned, "withdraw");
  assert.deepEqual(ticketActions(withdrawn), {});
  for (const op of ["submit", "approve", "forward", "back", "publish"]) {
    assert.equal(ticketStep(withdrawn, op), withdrawn);
  }
  assert.equal(ticketStep(withdrawn, "reset"), ticketStart);
});

test("featured work and public contributions have distinct anchors and linked records", () => {
  const ids = [...featured, ...upstream].map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(
    featured.map((f) => f.id),
    ["knowledge", "moonforge", "flowdesk"],
  );
  assert.equal(new URL(featured[2].url).pathname, "/flowdesk/");
  assert.deepEqual(
    new Set(upstream.map((row) => row.repo)),
    new Set(pulls.items.map((item) => item.repo)),
  );
  assert.equal(new Set(pulls.items.map(keyOf)).size, pulls.total);
  assert.ok(complete(pulls));
  assert.equal(
    complete({ ...pulls, total: pulls.total - 1, items: pulls.items.slice(1) }),
    false,
  );
});

test("an incomplete GitHub result or a different author cannot replace saved contributions", async () => {
  const item = {
    html_url: "https://github.com/Tencent/WePocketModel/pull/25",
    number: 25,
    user: { login: "someone-else" },
    pull_request: { merged_at: null },
    created_at: "2026-12-09T00:00:00Z",
    title: "Demo",
    state: "open",
  };
  const query = (incomplete_results) =>
    search(undefined, async () => ({
      ok: true,
      json: async () => ({ incomplete_results, total_count: 1, items: [item] }),
    }));
  await assert.rejects(query(true), /Incomplete/);
  await assert.rejects(query(false), /Invalid public PR/);
});

test("every saved edition includes readable summaries, source links and context", () => {
  for (const name of ["industry", "distillation"]) {
    const issues = [snapshot[name], ...archive[name]];
    assert.deepEqual(mergeEditions(issues), issues);
    for (const issue of issues) {
      assert.ok(validFeed(issue));
      assert.ok(
        issue.news.every(
          (row) => row.whyItMattersZh?.trim() && row.summaryEn?.trim(),
        ),
      );
    }
  }
});

test("industry watch links each source to the newest matching issue and entry", () => {
  const entry = (host) => ({ title: host, url: "https://" + host + "/article" });
  const stories = briefStories({
    industry: { editions: [
      { updatedAt: "2026-12-30T06:30:00+08:00", news: [entry("github.com")] },
      { updatedAt: "2026-12-31T06:30:00+08:00", news: [entry("notgithub.com"), entry("github.com"), entry("github.com")] },
    ] },
    distillation: { editions: [
      { updatedAt: "2026-12-31T18:00:00+08:00", news: [entry("arxiv.org.example.com"), entry("blog.vllm.ai")] },
    ] },
  });
  assert.deepEqual(stories.map(({ id, issue }) => [id, issue]), [
    ["github", "#daily/industry/2026-12-31/2"],
    ["vllm", "#daily/distillation/2026-12-31/2"],
  ]);
  assert.equal(stories[1].url, "https://blog.vllm.ai/article");
});

test("daily archive selects the newest complete revision and rejects duplicate sources", () => {
  const latest = snapshot.industry;
  const prev = archive.industry[0];
  const stale = {
    ...latest,
    updatedAt: latest.updatedAt.slice(0, 10) + "T00:01:00+08:00",
  };
  const duplicate = {
    ...latest,
    news: [latest.news[1], ...latest.news.slice(1)],
  };
  const invalid = {
    ...latest,
    news: latest.news.map((x) => ({ ...x, summaryZh: "" })),
  };
  assert.ok(!validFeed(duplicate));
  assert.ok(!validFeed(invalid));
  assert.deepEqual(
    mergeEditions([null, prev, invalid, stale, duplicate, latest, prev]),
    [latest, prev],
  );
});

test("Shenzhen forecast requires all four local hours in each morning and evening window", () => {
  assert.ok(validWeather(snapshot.weather));
  const current = {
    time: "2026-12-01T10:00",
    temperature_2m: 20,
    relative_humidity_2m: 64,
    weather_code: 0,
  };
  const hours = Array.from({ length: 168 }, (_, i) => i % 24);
  const hourly = {
    time: hours.map((h, i) =>
      new Date(Date.UTC(2026, 11, 1, i)).toISOString().slice(0, 16),
    ),
    temperature_2m: hours,
  };
  const weather = forecast({ current, hourly });
  assert.ok(validWeather(weather));
  assert.deepEqual(weather.daily[0], {
    date: "2026-12-01",
    morningTemperature: 7.5,
    eveningTemperature: 19.5,
  });
  hourly.temperature_2m[7] = null;
  assert.throws(() => forecast({ current, hourly }), /Missing hourly/);
});

test("tools and MemoHub belong to the workflow explorer and each upstream project has its own case video", () => {
  assert.deepEqual(
    upstream.map((row) => row.id),
    ["air", "sdk", "cache", "guardrail", "vision", "dspine", "ora", "grad"],
  );
  const ids = workflows.map((row) => row.id);
  assert.equal(new Set(ids).size, 7);
  for (const id of ["memo", "wechat", "writing", "anki", "events"])
    assert.ok(ids.includes(id));
  assert.equal(workflows.find((row) => row.id === "memo").note[0], "MemoHub");
  for (const row of upstream) {
    assert.ok(row.detail.every(Boolean) && row.result.every(Boolean));
    assert.ok(
      statSync(
        new URL("../src/portfolio/media/" + row.id + ".webm", import.meta.url),
      ).size > 0,
    );
  }
});

test("Saladict uses the recorded workflow and both Anki card faces", () => {
  const anki = workflows.find(({ id }) => id === "anki");
  assert.equal(anki.headline[0], "沙拉浏览器查词与 Anki 增量同步");
  assert.equal(anki.steps, undefined);
  assert.deepEqual(anki.chapters.map(({ start, label }) => [start, ...label]), [
    [0, "划词收藏", "Save"],
    [10.7, "插件同步", "Sync"],
    [21.15, "翻卡复习", "Review"],
  ]);
  for (const name of ["saladict-anki.mp4", "anki-front.png", "anki-back.png"]) {
    assert.ok(statSync(new URL("../src/portfolio/media/" + name, import.meta.url)).size > 0);
  }
});

test("seven workflow choices stay in their three editorial groups", () => {
  assert.deepEqual(
    workflowGroups.map(({ heading, items }) => [
      heading[0],
      items.map((item) => item.id),
    ]),
    [
      ["信息获取与决策", ["events", "briefs"]],
      ["知识加工与表达", ["writing", "wechat"]],
      ["学习与 Agent 记忆评测", ["anki", "memo", "papers"]],
    ],
  );
  const [events, briefs, , , , , evaluation] = workflows;
  assert.deepEqual(events.note, ["每日", "Daily"]);
  assert.deepEqual(events.headline, ["城事 · 大湾区技术活动日历", "Tech Events Calendar"]);
  assert.equal(events.calendarRepo, "CityActivi");
  assert.equal(events.steps, undefined);
  assert.equal(briefs.note[0], "每日两期");
  assert.equal(briefs.steps, undefined);
  assert.match(evaluation.title[0], /跨会话记忆评测/);
  assert.match(evaluation.steps.at(-1)[1][0], /Anki 插件.*从未导入/);
});

test("CityActivi uses Hong Kong publication weeks across year boundaries and shows the latest three by event date", () => {
  const now = "2026-12-31T13:00:00+08:00";
  const event = (id, publishedAt, startAt) => ({
    sourceUrl: "https://example.org/" + id, title: id, city: "香港", publishedAt, startAt,
  });
  const rows = [
    event("last-week", "2026-12-27T15:59:59Z", "2026-12-31"),
    event("monday", "2026-12-27T16:00:00Z", "2027-01-02"),
    event("third", "2026-12-28T03:00:00Z", "2027-01-09"),
    event("second", "2026-12-29T07:00:00Z", "2027-01-07T16:00:00Z"),
    event("first", "2026-12-30T05:00:00Z", "2027-01-06"),
    event("later", "2027-01-01T07:00:00Z", "2027-01-04"),
  ];
  assert.equal(bayDate(rows[3].startAt), "2027-01-08");
  assert.deepEqual(weeklyEvents(rows.slice(0, 2), now), [rows[1]]);
  assert.deepEqual(weeklyEvents([...rows, rows[4]], now), [rows[4], rows[3], rows[2]]);
  assert.deepEqual(weeklyEvents(rows, "2027-01-04T00:00:00+08:00"), []);
});

test("the CityActivi feed cannot turn a refreshed or unrelated event into a new listing", () => {
  assert.ok(validCalendar(cityArchive));
  const { publishedAt, ...event } = cityArchive.events[0];
  const feed = { updatedAt: cityArchive.updatedAt, events: [
    { ...event, title: "Updated" },
    { ...event, startAt: "2099-01-01" },
    { ...event, sourceUrl: "https://example.com/unmatched" },
  ] };
  const matched = matchPublicEvents(feed, cityArchive);
  assert.deepEqual(matched.events, [{ ...event, title: "Updated", publishedAt }]);
  assert.ok(validCalendar(matched));
  assert.ok(validCalendar({ ...feed, events: [] }));
  for (const change of [{ sourceUrl: "javascript:void(0)" }, { publishedAt: "invalid" }, { title: "" }]) {
    assert.equal(validCalendar({ ...feed, events: [{ ...event, publishedAt, ...change }] }), false);
  }
});

test("archive links start after four previews in the same channel and edition", () => {
  assert.equal(previewCount, 4);
  for (const feed of ["distillation", "industry"]) {
    const issues = mergeEditions([snapshot[feed], ...archive[feed]]);
    for (const issue of issues) {
      const link = readIssueLink(issueLink(feed, issue));
      assert.equal(link.feed, feed);
      assert.equal(link.item, 5);
      const selected = findIssue(issues, link.day);
      assert.equal(selected, issue);
      assert.ok(selected.news[link.item - 1].url);
      for (let item = 1; item <= previewCount; item++) {
        const preview = readIssueLink(issueLink(feed, issue, item));
        assert.deepEqual(preview, { ...link, item });
      }
    }
    assert.equal(findIssue(issues, "2000-01-01"), undefined);
  }
  for (const hash of ["#daily", "#live-news", "#daily/weather/2026-12-30/4"]) {
    assert.equal(readIssueLink(hash), null);
  }
});

test("research projects come last in the collapsed open source list", () => {
  assert.deepEqual(
    interests.map(({ name, id }) => [name, id]),
    [
      ["Agentic RL", "grad"],
      ["Agentic RAG", "dspine"],
      ["Embodied AI", "ora"],
      ["AI infra", "cache"],
    ],
  );
  const ids = (rows) => rows.map(({ id }) => id);
  assert.deepEqual(ids(primaryContributions), ["air", "sdk", "guardrail", "vision"]);
  assert.deepEqual(ids(foldedContributions), ["cache", "dspine", "ora", "grad"]);
  assert.deepEqual(new Set(ids(foldedContributions)), new Set(ids(interests)));
  assert.deepEqual(
    ids([...primaryContributions, ...foldedContributions]).sort(),
    ids(upstream).sort(),
  );
  assert.equal(foldedContributions.find(({ id }) => id === "cache").link, "#benchmark");
});

test("research entries separate project attribution, purpose and contribution in both languages", () => {
  for (const { id, organization, purpose, summary } of interests) {
    for (const field of [organization, purpose, summary]) {
      assert.equal(field.length, 2, id);
      assert.ok(field.every((text) => text.trim().length > 0), id);
      assert.notEqual(field[0], field[1], id);
    }
    const project = upstream.find((item) => item.id === id).repo.split("/")[1];
    for (const lang of [0, 1]) {
      assert.ok(purpose[lang].includes(project), id);
      assert.notEqual(purpose[lang], summary[lang], id);
    }
  }
});

test("the AnyDive chart compares the two turn-five readings in the same order", () => {
  const [latency, hits] = metrics;
  assert.deepEqual(latency.values, [713, 197]);
  assert.deepEqual(hits.values, [7.2, 84.4]);
  for (const metric of metrics) {
    const difference = Math.abs(metric.values[1] - metric.values[0]);
    for (const explanation of metric.explanation) {
      assert.ok(explanation.includes(String(difference)));
    }
  }
});

test("each navigation link opens its own page, including direct and legacy URLs", () => {
  assert.equal(pageFor(normalize("")), "top");
  for (const [key] of sections) {
    assert.equal(pageFor(normalize("#" + key)), key);
  }
  const page = (url) => pageFor(normalize(url));
  for (const flow of workflows) assert.equal(page("#work/" + flow.id), "work");
  for (const project of featured) {
    assert.equal(page("#" + project.id), "projects");
    assert.equal(page("#case/" + project.id), "projects");
  }
  for (const item of upstream) assert.equal(page("#" + item.id), "open-source");
  assert.equal(page("#project/flowdesk"), "projects");
  assert.equal(page("#flow/city"), "work");
  assert.equal(page("#read/sdk/2"), "blog");
  assert.equal(page("#benchmark"), "research");
  assert.equal(page("#daily/industry/2026-12-31/4"), "daily");
  assert.equal(page("#career"), "about");
  assert.equal(pageTitle("#case/knowledge", true), "KnowledgeAgenticRAG · Leila");
  assert.equal(pageTitle("#knowledge", false), "项目 · Leila");
  assert.equal(pageTitle("#open-source", false), "开源贡献 · Leila");
});

test("daily picks has a single navigation entry and handles the old archive URLs", () => {
  assert.deepEqual(
    sections.filter(([key]) => key === "daily" || key === "live-news"),
    [["daily", "AI 日报", "Daily picks", "Picks"]],
  );
  for (const hash of ["#daily", "#daily-picks", "#live-news", "#feed", "#radar", "#section-coverage"]) {
    assert.equal(normalize(hash), "#daily");
    assert.equal(pageFor(normalize(hash)), "daily");
    assert.equal(pageTitle(normalize(hash), false), "AI 日报 · Leila");
  }
  assert.equal(workflows.find(({ id }) => id === "briefs").link, "#daily");
});

test("favorite sites include model, inference, paper and review tools without duplicates", () => {
  const sites = new Map(workLinks.map(({ label, href }) => [label, new URL(href).hostname]));
  assert.equal(sites.size, workLinks.length);
  assert.equal(sites.get("Hugging Face"), "huggingface.co");
  const qwen = workLinks.find(({ label }) => label === "Qwen");
  assert.equal(qwen?.type, "models");
  assert.equal(qwen.href, "https://help.aliyun.com/en/model-studio/models");
  assert.ok(![...sites.values()].includes("www.qianwen.com"));
  assert.equal(sites.get("vLLM"), "docs.vllm.ai");
  assert.equal(sites.get("arXiv"), "arxiv.org");
  assert.equal(sites.get("OpenReview"), "openreview.net");
  assert.ok(![...sites.values()].some((host) => host.endsWith("markdownguide.org")));
});
