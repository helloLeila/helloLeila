import SectionTitle from "./SectionTitle";
import { useRef, useState } from "react";
import {
  primaryContributions,
  foldedContributions,
} from "./contribution-data";
import { useRemote } from "./live";
import initial from "./pulls.json" with { type: "json" };
import { checked, chinaDate, complete, refreshPRs } from "./github.mjs";
import { Link } from "./Projects";
import { Icon } from "./Icon";
import { Recording } from "./Media";
import air from "./media/air.webm";
import cache from "./media/cache.webm";
import sdk from "./media/sdk.webm";
import guardrail from "./media/guardrail.webm";
import vision from "./media/vision.webm";
import dspine from "./media/dspine.webm";
import ora from "./media/ora.webm";
import grad from "./media/grad.webm";
const clips = { air, cache, sdk, guardrail, vision, dspine, ora, grad };
const stamp = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Shanghai",
  dateStyle: "short",
  timeStyle: "short",
});
const states = {
  merged: ["已合并", "Merged"],
  open: ["开放中", "Open"],
  closed: ["已关闭", "Closed"],
};
function Sync({ pr, t }) {
  return (
    <div className="sync">
      <span aria-live="polite">
        {pr.status === "loading"
          ? t("正在同步 GitHub", "Checking GitHub")
          : pr.status === "current"
            ? t("GitHub 已同步", "GitHub synced")
            : t("PR 存档", "Saved PRs")}{" "}
        · {stamp.format(pr.data.checked)} UTC+8
      </span>
      <button disabled={pr.status === "loading"} onClick={pr.refresh}>
        <Icon name="repeat" size={15} />
        {t("刷新", "Refresh")}
      </button>
    </div>
  );
}
function Contribution({ current, t, pr }) {
  const { repo } = current;
  const prs = pr.data.items.filter((item) => item.repo === repo);
  const base = "https://github.com/" + repo;
  return (
    <article className="case-reading project-entry" id={current.id} tabIndex={-1}>
      <div className="case-facts">
        <div className="case-name">
          <h3>{repo.split("/")[1]}</h3>
          <span className="field">{current.field}</span>
        </div>
        <Recording
          key={current.id}
          src={clips[current.id]}
          showCaption={false}
          title={repo.split("/")[1] + t(" · 用例演示", " · Case walkthrough")}
          t={t}
        />
      </div>
      <div className="case-story" key={current.id}>
        <h3>{t(...current.title)}</h3>
        <div className="repo-record">
          <a
            className="repository"
            href={base}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="github" size={18} />
            {repo}
          </a>
          {prs.map((p) => (
            <a
              className="pr-record"
              key={p.number}
              href={base + "/pull/" + p.number}
              target="_blank"
              rel="noreferrer"
              title={p.title}
            >
              <b>
                PR #{p.number} <Icon name="external" size={14} />
              </b>
              <time dateTime={p.date}>
                {chinaDate(p.date)} · {t(...states[p.state])}
              </time>
            </a>
          ))}
        </div>
        <p>{t(...current.copy)}</p>
        <p>{t(...current.detail)}</p>
        {current.result && <p>{t(...current.result)}</p>}
        <div className="flow-links">
          {repo && (
            <Link href={base + "/pull/" + prs[0].number + "/files"}>
              {t("查看改动", "View changes")}
            </Link>
          )}
          {repo && (
            <Link
              href={
                current.id === "air"
                  ? base + "/issues/24"
                  : base + "/pull/" + prs.at(-1).number
              }
            >
              {t(current.id === "air" ? "评测与讨论" : "PR 讨论", "Discussion")}
            </Link>
          )}
          {current.id === "air" && (
            <Link href={base + "/blob/HEAD/demos/airgap-doc-rag/engine.py"}>
              {t("检索源码", "Source")}
            </Link>
          )}
          {current.link && (
            <Link href={current.link}>{t(...current.label)}</Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Contributions({ t, hash }) {
  const pr = useRemote(
    "leila.prs.3",
    initial,
    refreshPRs,
    complete,
    checked,
    600000,
  );
  const trigger = useRef(null);
  const linked = foldedContributions.some(({ id }) => hash === "#" + id);
  const [visible, setExpanded] = useState(linked);
  const [previousHash, rememberHash] = useState(hash);
  if (previousHash !== hash) {
    rememberHash(hash);
    setExpanded(linked);
  }
  function toggle(event) {
    if (visible && linked) history.replaceState(null, "", "#open-source");
    if (event.currentTarget !== trigger.current) {
      // The bottom control disappears on collapse. Keep focus at the list boundary.
      trigger.current.focus({ preventScroll: true });
      trigger.current.scrollIntoView({ block: "center", behavior: "instant" });
    }
    setExpanded(!visible);
  }
  function renderRow(row) {
    return <Contribution current={row} key={row.id} t={t} pr={pr} />;
  }
  return (
    <section id="open-source" className="case-shelf">
      <div className="section-heading">
        <SectionTitle section="open-source" t={t} />
        <Sync pr={pr} t={t} />
      </div>
      {primaryContributions.map(renderRow)}
      <button
        ref={trigger}
        type="button"
        className="reveal-projects"
        aria-controls="more-projects"
        aria-expanded={visible}
        onClick={toggle}
      >
        {visible
          ? t("收起其余项目", "Show fewer projects")
          : t(
              "展开其余 " + foldedContributions.length + " 个项目",
              "Show " + foldedContributions.length + " more projects",
            )}
        <Icon name="right" size={18} />
      </button>
      <div id="more-projects" hidden={!visible}>
        {visible && foldedContributions.map(renderRow)}
      </div>
      {visible && (
        <button
          type="button"
          className="reveal-projects"
          aria-controls="more-projects"
          aria-expanded="true"
          onClick={toggle}
        >
          {t("收起项目", "Collapse projects")}
          <Icon name="right" size={18} />
        </button>
      )}
    </section>
  );
}
