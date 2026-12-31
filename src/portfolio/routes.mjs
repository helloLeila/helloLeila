import { upstream } from "./contribution-data.js";
import { featured } from "./featured.js";

export const sections = [
  ["top", "首页", "Home"],
  ["projects", "项目", "Projects", "Work"],
  ["open-source", "开源贡献", "OSS"],
  ["work", "工作流", "Workflows", "Flow"],
  ["daily", "AI 日报", "Daily picks", "Picks"],
  ["blog", "文章", "Posts"],
  ["research", "研究", "Research"],
  ["about", "关于我", "About"],
];
const aliases = {
  "live-news": "daily",
  "daily-picks": "daily",
  "section-breakdown": "projects",
  "section-signal-cloud": "top",
  "section-coverage": "daily",
  "section-roadmap": "about",
  "section-workflow": "work",
  radar: "daily",
  feed: "daily",
  "project/rag": "knowledge",
  "project/gate": "moonforge",
  "project/tongtong": "knowledge",
  "project/flowdesk": "flowdesk",
  "project/air": "air",
  "project/cache": "cache",
  "project/sdk": "sdk",
  "project/arm": "read/train",
  "project/hand": "research",
  "project/memory": "work/memo",
  memory: "work/memo",
  editor: "work/wechat",
  skills: "work/writing",
  saladict: "work/anki",
  films: "work/events",
  "film-events": "work/events",
  "film-wechat": "work/wechat",
  "film-writing": "work/writing",
  "flow/city": "work/events",
  "flow/skills": "work/writing",
  workflows: "work",
  reading: "blog",
  writing: "blog",
  contributions: "open-source",
  career: "about",
};
export function normalize(hash) {
  const name = hash.slice(1);
  const id = Object.hasOwn(aliases, name)
    ? aliases[name]
    : name.replace(/^flow(?=\/|$)/, "work");
  return "#" + (id || "top");
}

// A detail URL belongs to the same page as the list that contains it.
export function pageFor(hash) {
  const id = hash.slice(1).split("/")[0];
  if (sections.some(([key]) => key === id)) return id;
  if (id === "read") return "blog";
  if (id === "benchmark") return "research";
  if (
    id === "case" ||
    id === "gate-result" ||
    featured.some((p) => p.id === id)
  )
    return "projects";
  if (upstream.some((p) => p.id === id)) return "open-source";
  return "top";
}

export function pageTitle(hash, english) {
  const page = pageFor(hash);
  if (page === "top") return "Leila · AI Agents & Systems";
  const project = featured.find((p) => hash === "#case/" + p.id);
  const [, zh, en] = sections.find(([id]) => id === page);
  const [name, translated] = project?.name || [zh, en];
  return (english && translated ? translated : name) + " · Leila";
}
