import { issueLink } from "./editions.mjs";

// Alternate the morning and evening editions where possible. Only use
// articles that actually appeared in the site's current or archived feeds.
const sources = [
  ["github", "GitHub", "github.com"],
  ["vllm", "vLLM", "vllm.ai"],
  ["huggingface", "Hugging Face", "huggingface.co"],
  ["arxiv", "arXiv", "arxiv.org"],
  ["aws", "AWS", "aws.amazon.com"],
  ["deepseek", "DeepSeek", "deepseek.com"],
  ["aliyun", "阿里云百炼", "help.aliyun.com"],
];

export function briefStories(data) {
  const bySource = new Map();
  const editions = ["industry", "distillation"]
    .flatMap((feed) => data[feed].editions.map((issue) => ({ feed, issue })))
    .sort(
      (a, b) => Date.parse(b.issue.updatedAt) - Date.parse(a.issue.updatedAt),
    );
  for (const { feed, issue } of editions) {
    issue.news.forEach(({ title, url }, index) => {
      const host = new URL(url).hostname;
      const source = sources.find(
        ([, , domain]) => host === domain || host.endsWith("." + domain),
      );
      if (!source) return;
      const [id, name] = source;
      if (bySource.has(id)) return;
      bySource.set(id, {
        id,
        name,
        feed,
        title,
        url,
        date: issue.updatedAt,
        issue: issueLink(feed, issue, index + 1),
      });
    });
    if (bySource.size === sources.length) break;
  }
  return sources.map(([id]) => bySource.get(id)).filter(Boolean);
}
