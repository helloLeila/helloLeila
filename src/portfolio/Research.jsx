import SectionTitle from "./SectionTitle";
import { Icon } from "./Icon";
import { upstream } from "./contribution-data";
import { PreviewButton } from "./PreviewButton";
import { Fragment, useEffect, useRef, useState } from "react";
import { interests, metrics } from "./interests.js";

import { Link } from "./Projects";

function BenchmarkChart({ t }) {
  const [metric, select] = useState(metrics[0]);
  return (
    <div className="chart">
      <div className="switch" id="metrics">
        {metrics.map((item) => (
          <PreviewButton
            key={item.unit}
            aria-pressed={metric === item}
            onPreview={() => select(item)}
          >
            {t(...item.label)}
          </PreviewButton>
        ))}
      </div>
      <div id="bars" aria-live="polite">
        {metric.values.map((value, i) => (
          <Fragment key={i}>
            <div>
              {i
                ? t("保留前缀", "Stable prefix")
                : t("改写首条消息", "Edit first message")}
              <strong>
                {value}
                {metric.unit}
              </strong>
            </div>
            <div className="track">
              <div style={{ width: (value / metric.max) * 100 + "%" }} />
            </div>
          </Fragment>
        ))}
      </div>
      <p className="metric-note" aria-live="polite">
        {t(...metric.explanation)}
      </p>
    </div>
  );
}

export default function Research({ t }) {
  const [highlight, setHighlight] = useState(null);
  const timeout = useRef(null);
  useEffect(() => () => clearTimeout(timeout.current), []);

  function highlightProject(id) {
    clearTimeout(timeout.current);
    setHighlight(id);
    timeout.current = setTimeout(() => setHighlight(null), 1400);
  }

  return (
    <section id="research">
      <SectionTitle section="research" t={t} />
      <div className="research-list">
        {interests.map(({ name, question, id, organization, purpose, summary }) => {
          const { repo, stars } = upstream.find((item) => item.id === id);
          const project = repo.split("/")[1];
          return (
            <article
              key={id}
              className="research-row"
              data-highlight={highlight === id || undefined}
              id={id === "cache" ? "benchmark" : undefined}
              tabIndex={-1}
            >
              <div>
                <h3>
                  <button
                    type="button"
                    aria-label={t(`${name}，突出显示 ${project}`, `${name}, highlight ${project}`)}
                    aria-controls={`research-${id}`}
                    onClick={() => highlightProject(id)}
                  >
                    {name}
                  </button>
                </h3>
                <p>{t(...question)}</p>
                {id === "cache" && (
                  <>
                    <p className="fine">
                      {t(
                        "第 5 轮 · 单次本地 vLLM 冷启动对照",
                        "Turn 5 · One local vLLM cold-start comparison",
                      )}
                      <br />
                      Qwen3-VL-8B-Instruct-FP8 ·{" "}
                      {t("LIBERO 双摄画面", "LIBERO dual-camera frames")}
                    </p>
                    <Link href={"https://github.com/" + repo + "/pull/15"}>
                      {t("实验记录", "Experiment")} · PR #15
                    </Link>
                  </>
                )}
              </div>
              <div className="research-work" id={`research-${id}`}>
                <a
                  className="research-link"
                  href={"https://github.com/" + repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${repo} · ${t(...organization)} · GitHub`}
                  aria-describedby={`purpose-${id} contribution-${id}`}
                  draggable={false}
                >
                  <div className="research-links">
                    <span className="more">
                      {project}
                      <Icon size={15} name="right" />
                    </span>
                    <span className="research-org">{t(...organization)}</span>
                    <span
                      className="research-repo"
                      title={t("2026 年 12 月 31 日记录", "As of Dec 31, 2026")}
                    >
                      GitHub ↗ · ★ {stars.toLocaleString("en-US")}
                    </span>
                  </div>
                  <p className="research-purpose" id={`purpose-${id}`}>{t(...purpose)}</p>
                  <p id={`contribution-${id}`}>{t(...summary)}</p>
                </a>
                {id === "cache" && <BenchmarkChart t={t} />}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
