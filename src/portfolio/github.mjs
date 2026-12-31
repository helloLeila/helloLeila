import initial from "./pulls.json" with { type: "json" };
export const account = "helloLeila";
const repos = [...new Set(initial.items.map((item) => "repo:" + item.repo))];
export const filter =
  "author:" + account + " is:pr is:public " + repos.join(" ");
export const allPulls =
  "https://github.com/search?type=pullrequests&q=" + encodeURIComponent(filter);
const stamp = (value) =>
  typeof value === "string" && Number.isFinite(Date.parse(value));
const repoPattern = /^[\w-]+\/[\w.-]+$/;
function valid(item) {
  return (
    item &&
    typeof item.repo === "string" &&
    repoPattern.test(item.repo) &&
    !/\/\.{1,2}$/.test(item.repo) &&
    Number.isSafeInteger(item.number) &&
    item.number > 0 &&
    typeof item.title === "string" &&
    item.title.length > 0 &&
    stamp(item.date) &&
    ["merged", "open", "closed"].includes(item.state) &&
    typeof item.draft === "boolean"
  );
}
export function validSnapshot(value) {
  return (
    value &&
    Number.isSafeInteger(value.checked) &&
    value.checked > 0 &&
    value.checked <= Date.now() + 60000 &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.length <= 1000 &&
    value.items.every(valid) &&
    Number.isSafeInteger(value.total) &&
    Math.min(value.total, 1000) === value.items.length
  );
}
export function keyOf(item) {
  return item.repo.toLowerCase() + "#" + item.number;
}
export function own(item) {
  return item.repo.split("/")[0].toLowerCase() === account.toLowerCase();
}
export function chinaDate(iso) {
  return new Date(Date.parse(iso) + 8 * 3600000).toISOString().slice(0, 10);
}
function parse(pr) {
  const link = /^https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/pull\/(\d+)$/.exec(
    pr?.html_url,
  );
  if (
    !link ||
    pr.number !== Number(link[2]) ||
    pr.user?.login?.toLowerCase() !== account.toLowerCase() ||
    !pr.pull_request ||
    !["closed", "open"].includes(pr.state)
  )
    throw Error("Invalid public PR");
  const merged = pr.pull_request.merged_at;
  if (merged !== null && (!stamp(merged) || pr.state !== "closed"))
    throw Error("Missing merge status");
  const item = {
    repo: link[1],
    number: pr.number,
    title: pr.title,
    state: merged ? "merged" : pr.state,
    draft: pr.draft === true && pr.state === "open",
    date: merged || (pr.state === "closed" ? pr.closed_at : pr.created_at),
  };
  if (!valid(item)) throw Error("Malformed PR");
  return item;
}
export async function search(signal, request = fetch) {
  let total;
  const items = new Map();
  for (let page = 1; page <= 10; page++) {
    const params = new URLSearchParams({
      q: filter,
      sort: "updated",
      order: "desc",
      per_page: 100,
      page,
    });
    const res = await request(
      "https://api.github.com/search/issues?" + params,
      {
        cache: "no-store",
        signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      },
    );
    if (!res.ok) {
      const e = Error("GitHub " + res.status);
      if (res.status === 429 || res.status === 403) {
        const delay = Number(res.headers.get("retry-after")) * 1000;
        const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000;
        e.retryAt =
          Math.max(Date.now() + Math.max(60000, delay || 0), reset || 0) + 2000;
      }
      throw e;
    }
    const data = await res.json();
    if (page === 1) total = data.total_count;
    if (
      !Number.isSafeInteger(total) ||
      total < 1 ||
      total !== data.total_count ||
      data.incomplete_results !== false ||
      !Array.isArray(data.items) ||
      data.items.length !== Math.min(100, total - (page - 1) * 100)
    )
      throw Error("Incomplete GitHub result");
    for (const row of data.items) {
      const item = parse(row);
      if (items.has(keyOf(item))) throw Error("Overlapping GitHub pages");
      items.set(keyOf(item), item);
    }
    if (items.size === total) break;
  }
  const result = {
    items: [...items.values()].sort(
      (a, b) => Date.parse(b.date) - Date.parse(a.date),
    ),
    checked: Date.now(),
    total,
  };
  if (!validSnapshot(result)) throw Error("Invalid result");
  return result;
}

export function complete(pulls) {
  if (!validSnapshot(pulls)) return false;
  const keys = new Set(pulls.items.map(keyOf));
  return initial.items.every((item) => keys.has(keyOf(item)));
}
export const checked = (snapshot) => snapshot.checked;
export async function refreshPRs(signal) {
  const latest = await search(signal);
  const items = initial.items.map((item) =>
    latest.items.find((other) => keyOf(other) === keyOf(item)),
  );
  return { items, total: items.length, checked: latest.checked };
}
