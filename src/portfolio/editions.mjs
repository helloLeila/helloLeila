export const previewCount = 4;

export function issueLink(feed, issue, item = previewCount + 1) {
  return "#daily/" + feed + "/" + issue.updatedAt.slice(0, 10) + "/" + item;
}

export function readIssueLink(hash) {
  const match =
    /^#daily\/(distillation|industry)\/(\d{4}-\d{2}-\d{2})\/(\d+)$/.exec(hash);
  if (!match) return null;
  return { feed: match[1], day: match[2], item: Number(match[3]) };
}

export function findIssue(editions, day) {
  return editions.find((issue) => issue.updatedAt.slice(0, 10) === day);
}
