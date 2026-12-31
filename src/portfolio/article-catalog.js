import { articles } from "../directions/articles.js";
export { juejin } from "../directions/articles.js";
import { frontendNotes } from "../studies/frontend-notes.js";
import { agentNotes } from "./agent-notes.js";

export const collection = [...articles, ...agentNotes, ...frontendNotes].sort(
  (a, b) => b.date.localeCompare(a.date),
);
export const topics = [
  ["全部", "All"],
  ["Agent 工程", "Agent engineering"],
  ["Embodied AI"],
  ["工作流", "Workflows"],
  ["前端", "Frontend"],
];
export const groups = topics.map(([zh], index) =>
  index ? collection.filter((item) => item.topic === zh) : collection,
);
