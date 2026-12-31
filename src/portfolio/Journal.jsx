import SectionTitle from "./SectionTitle";
import { PreviewButton } from "./PreviewButton";
import { useState, useRef, useLayoutEffect } from "react";
import { collection, groups, topics, juejin } from "./article-catalog";
import { Icon } from "./Icon";
import { Link } from "./Projects";

const pageSize = 6;
const original = (item) => "https://juejin.cn/post/" + item.post;
function Reader({ item, next, t, part }) {
  const modal = useRef();
  useLayoutEffect(() => {
    const dialog = modal.current;
    dialog.showModal();
    const section = dialog.querySelectorAll("h3")[part];
    if (section) section.scrollIntoView({ block: "start" });
    else dialog.scrollTop = 0;
    return () => dialog.close();
  }, [item, part]);
  function close() {
    location.replace("#blog");
  }
  return (
    <dialog
      ref={modal}
      id="reader"
      aria-labelledby="article-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === modal.current) close();
      }}
    >
      <div className="modal-head">
        {t("Leila · 技术导读", "Leila · Reading notes (Chinese)")}
        <button onClick={close} aria-label={t("关闭", "Close")}>
          <Icon name="close" />
        </button>
      </div>
      <article lang="zh-CN">
        <div className="eyeline">
          {item.series}　/　{item.date}
        </div>
        <h2 id="article-title">{item.originalTitle}</h2>
        <div className="byline">
          <a href="#about">Leila</a>
          <a href={original(item)} target="_blank" rel="noreferrer">
            掘金原文 ↗
          </a>
        </div>
        <p>{item.lead}</p>
        {item.sections.map(([heading, text]) => (
          <div key={heading}>
            <h3>{heading}</h3>
            <p>{text}</p>
          </div>
        ))}
        <div className="flow-links">
          {item.links.map(([label, url]) => (
            <Link key={url} href={url}>
              {label}
            </Link>
          ))}
        </div>
        {next !== item && (
          <a className="next-post" href={"#read/" + next.id}>
            下一篇　{next.originalTitle} →
          </a>
        )}
      </article>
    </dialog>
  );
}
export default function Journal({ hash, t }) {
  const [topic, setTopic] = useState(0);
  const [positions, setPositions] = useState(() => topics.map(() => 0));
  const group = groups[topic];
  const index = positions[topic];
  const start = Math.floor(index / pageSize) * pageSize;
  const rows = group.slice(start, start + pageSize);
  const item = group[index];
  const [, name, section] = hash.split("/");
  const reading =
    hash.startsWith("#read/") && collection.find((row) => row.id === name);
  const list = group.includes(reading) ? group : collection;
  const container = useRef(null);
  const [line, draw] = useState("");
  function select(n) {
    setPositions((prev) => prev.map((value, i) => (topic === i ? n : value)));
  }
  useLayoutEffect(() => {
    if (reading) {
      const dest = group.includes(reading) ? topic : 0;
      setTopic(dest);
      setPositions((prev) =>
        prev.map((v, i) => (i === dest ? groups[dest].indexOf(reading) : v)),
      );
    }
  }, [reading]);
  useLayoutEffect(() => {
    const grid = container.current,
      preview = grid.querySelector(".previewNote");
    const selected = grid.querySelector('[aria-current="true"]');
    function update() {
      const a = selected.getBoundingClientRect(),
        b = preview.getBoundingClientRect(),
        c = grid.getBoundingClientRect();
      if (!b.width || a.right >= b.left) return draw("");
      const x = a.right - c.left,
        y = a.top - c.top + a.height / 2,
        // Ignore the preview's entrance animation when measuring its edge.
        end = preview.offsetLeft - 16,
        mid = (x + end) / 2;
      draw(
        "M" +
          x +
          " " +
          y +
          " C" +
          mid +
          " " +
          y +
          " " +
          mid +
          " 13 " +
          end +
          " 13",
      );
    }
    const observer = new ResizeObserver(update);
    observer.observe(grid);
    observer.observe(selected);
    update();
    return () => observer.disconnect();
  }, [item, t("zh", "en")]);
  return (
    <section id="blog">
      <div className="section-heading">
        <SectionTitle section="blog" t={t} />
        <div
          className="filters"
          role="group"
          aria-label={t("文章分类", "Topics")}
        >
          {topics.map((name, i) => (
            <PreviewButton
              key={i}
              aria-pressed={topic === i}
              onPreview={() => setTopic(i)}
            >
              {t(...name)}
              <sup>{groups[i].length}</sup>
            </PreviewButton>
          ))}
        </div>
        <a
          className="underline"
          href={juejin + "/posts"}
          target="_blank"
          rel="noreferrer"
        >
          {t("去掘金看全部文章", "All posts on Juejin")}
        </a>
      </div>
      <div className="writingGrid" ref={container}>
        <div>
          {rows.map((row, i) => (
            <a
              className="postRow"
              key={row.id}
              href={"#read/" + row.id}
              aria-current={item === row}
              aria-haspopup="dialog"
              onFocus={() => select(start + i)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") select(start + i);
              }}
            >
              <b lang="zh-CN">{row.originalTitle}</b>
              <time dateTime={row.date}>{row.date.replaceAll("-", ".")}</time>
            </a>
          ))}
          <div className="postPages">
            <span role="status">
              {start + 1}–{start + rows.length} / {group.length}{" "}
              {t("篇", "posts")}
            </span>
            <button disabled={!start} onClick={() => select(start - pageSize)}>
              {t("上一页", "Previous")}
            </button>
            <button
              disabled={start + rows.length === group.length}
              onClick={() => select(start + pageSize)}
            >
              {t("下一页", "Next")}
            </button>
          </div>
        </div>
        <svg className="noteWire" aria-hidden="true">
          <defs>
            <marker id="article-dot" refX="4" refY="4" markerWidth="8" markerHeight="8">
              <circle cx="4" cy="4" r="3" fill="currentColor" />
            </marker>
          </defs>
          <path d={line} markerStart="url(#article-dot)" />
        </svg>
        <div className="previewNote" key={item.id} lang="zh-CN">
          <small>
            {item.date}　/　{item.series}
          </small>
          <h3>{item.originalTitle}</h3>
          <p>{item.lead}</p>
          <div className="byline">
            <a href={"#read/" + item.id}>{t("阅读全文", "Read notes")}</a>
            <a href={original(item)} target="_blank" rel="noreferrer">
              {t("掘金原文", "Juejin")}
            </a>
          </div>
          <div className="outline">
            {item.sections.map(([heading], n) => (
              <a href={"#read/" + item.id + "/" + n} key={n}>
                {heading}
              </a>
            ))}
          </div>
        </div>
      </div>
      {reading && (
        <Reader
          item={reading}
          part={section}
          next={list[(list.indexOf(reading) + 1) % list.length]}
          t={t}
        />
      )}
    </section>
  );
}
