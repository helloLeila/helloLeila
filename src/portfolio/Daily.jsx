import SectionTitle from "./SectionTitle";
import { findIssue, previewCount } from "./editions.mjs";
import "./issue.css";
import { useLayoutEffect, useState } from "react";
import { PreviewButton } from "./PreviewButton";

const channels = [
  ["distillation", "每日蒸馏", "Technical digest"],
  ["industry", "AI 行业热点日报", "AI industry news"],
];

function BriefList({ current, t, numbered = false }) {
  const items = current.news.map((row, index) => {
    const domain = new URL(row.url).hostname.replace(/^www\./, "");
    return (
      <a
        id={numbered ? "brief-" + (index + 1) : undefined}
        key={row.url}
        href={row.url}
        target="_blank"
        rel="noreferrer"
        className="briefItem project-entry"
      >
        <div className="briefBody" onPointerMove={followBriefLine}>
          <b lang="zh-CN">{row.title}</b>
          <p>{t(row.summaryZh, row.summaryEn)}</p>
          {row.whyItMattersZh && (
            <p lang="zh-CN" className="commentary">
              {row.whyItMattersZh}
            </p>
          )}
          <div className="briefMeta">
            <small>{row.source || domain}</small>
            <div className="topics">
              {Array.isArray(row.tags) &&
                row.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
            <span className="sourceReveal">
              <span>{domain}</span>
              <span>{t("查看原文", "Read original")} ↗</span>
            </span>
          </div>
        </div>
      </a>
    );
  });
  return (
    <div className="briefList" key={current.updatedAt}>
      {numbered ? (
        <>
          {items.slice(0, previewCount)}
          <div className="issue-rest">{items.slice(previewCount)}</div>
        </>
      ) : (
        items
      )}
    </div>
  );
}

function Column({ editions, t, title, id }) {
  const [selected, pick] = useState(null);
  const dates = editions.slice(0, 3);
  const current = dates.find((item) => item.updatedAt === selected) || dates[0];
  return (
    <div className="briefColumn" id={id}>
      <div className="briefTitle">
        <h3>{title}</h3>
        <div
          className="filters"
          role="group"
          aria-label={title + t("日期", " editions")}
        >
          {dates.map((item, i) => (
            <PreviewButton
              key={item.updatedAt}
              aria-pressed={current === item}
              onPreview={() => pick(i ? item.updatedAt : null)}
            >
              <time dateTime={item.updatedAt}>
                {item.updatedAt
                  .slice(5, 16)
                  .replace("-", "/")
                  .replace("T", " ")}
              </time>
            </PreviewButton>
          ))}
        </div>
      </div>
      <BriefList current={current} t={t} />
    </div>
  );
}
export default function Daily({ data, t }) {
  return (
    <section className="wrap daily-page" id="daily-picks">
      <div className="section-heading">
        <SectionTitle section="daily" t={t} />
      </div>
      <div className="briefColumns">
        {channels.map(([key, zh, en]) => (
          <Column
            key={key}
            id={key}
            t={t}
            title={t(zh, en)}
            editions={data[key].editions}
          />
        ))}
      </div>
    </section>
  );
}
function followBriefLine(event) {
  if (event.pointerType !== "mouse") return;
  const item = event.currentTarget;
  const text = event.target.closest("p, b");
  if (!text) return;
  const bounds = text.getBoundingClientRect();
  const height = parseFloat(getComputedStyle(text).lineHeight);
  const count = Math.max(1, Math.round(bounds.height / height));
  const line = Math.max(
    0,
    Math.min(count - 1, Math.floor((event.clientY - bounds.top) / height)),
  );
  const top = bounds.top - item.getBoundingClientRect().top + height * line;
  item.style.setProperty("--line-top", top + "px");
  item.style.setProperty("--line-height", height + "px");
}

export function Issue({ data, t, issue, backTo = "#daily" }) {
  const { feed, day, item } = issue;
  const record = data[feed];
  const current = findIssue(record.editions, day);
  const title =
    feed === "distillation"
      ? t("技术蒸馏", "Technical digest")
      : t("AI 行业热点", "AI industry news");
  const total = current?.news.length || 0;
  useLayoutEffect(() => {
    const id = item >= 1 && item <= total ? "brief-" + item : "issue-title";
    const element = document.getElementById(id);
    // The sticky heading can already be pinned when arriving from the homepage.
    if (id === "issue-title" || item === 1)
      window.scrollTo({ top: 0, behavior: "instant" });
    else element.scrollIntoView({ block: "start", behavior: "instant" });
    element.focus({ preventScroll: true });
  }, [feed, day, item, total]);
  return (
    <section id="daily-picks" className="wrap daily-page issue-page">
      <div className="issue-heading">
        <h2 id="issue-title" tabIndex={-1}>
          {title}
        </h2>
        <time dateTime={day}>
          {day}
          {current && " · " + total + t(" 条", " items")}
        </time>
        <a href={backTo}>
          ← {backTo === "#work/briefs"
            ? t("返回工作流", "Back to workflows")
            : t("返回每日精选", "Back to daily picks")}
        </a>
      </div>
      {current ? (
        <BriefList current={current} t={t} numbered />
      ) : (
        <p role="status">
          {record.status === "loading"
            ? t("正在同步这一期。", "Loading this issue.")
            : t(
                "这一天的存档暂不可用，请返回每日精选查看最新内容。",
                "This edition is unavailable. Return to daily picks for the latest stories.",
              )}
        </p>
      )}
    </section>
  );
}
