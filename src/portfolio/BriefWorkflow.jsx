import { useEffect, useMemo, useRef, useState } from "react";
import { HeadingText } from "./SectionTitle";
import { Icon } from "./Icon";
import { useWorkflowPlayback } from "./useWorkflowPlayback";
import { briefStories } from "./brief-stories.mjs";
import { BriefRoute } from "./BriefRoute";
import { Link } from "./Projects";
import { account } from "./content";
import { issueLink } from "./editions.mjs";
import github from "./media/briefs/github.svg";
import huggingFace from "./media/briefs/hugging-face.svg";
import deepseek from "./media/briefs/deepseek.svg";
import vllm from "./media/briefs/vllm.svg";
import openai from "./media/briefs/openai.svg";
import "./brief-workflow.css";

function External({ href, className, children, ...props }) {
  return (
    <a
      href={href}
      className={className}
      {...props}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}

function Sources({ t, selected }) {
  function mark(id) {
    return { "data-source": id, "data-current": selected === id || undefined };
  }
  return (
    <fieldset className="watch-sources">
      <legend>Sources</legend>
      <div>
        <External {...mark("arxiv")} href="https://arxiv.org/list/cs.AI/recent">
          <strong>{t("前沿论文", "Papers")}</strong>
          <span className="watch-arxiv">
            ar<span>X</span>iv
          </span>
        </External>
        <External {...mark("github")} href="https://github.com/trending">
          <strong>{t("开源动态", "Open source")}</strong>
          <span>
            <img src={github} alt="" className="watch-mono" />
            GitHub
          </span>
        </External>
        <External
          {...mark("huggingface")}
          href="https://huggingface.co/models?sort=created"
        >
          <strong>{t("模型发布", "New models")}</strong>
          <span>
            <img src={huggingFace} alt="" />
            Hugging Face
          </span>
        </External>
        <div>
          <strong>{t("AI 工程博客与文档", "AI blogs & docs")}</strong>
          <span>
            <External {...mark("vllm")} href="https://vllm.ai/blog">
              <img src={vllm} alt="" />
              vLLM
            </External>
            <External
              {...mark("deepseek")}
              href={t(
                "https://api-docs.deepseek.com/zh-cn/updates/",
                "https://api-docs.deepseek.com/updates/",
              )}
            >
              <img src={deepseek} alt="" />
              DeepSeek
            </External>
          </span>
        </div>
        <div>
          <strong>{t("云服务更新", "Cloud updates")}</strong>
          <span>
            <External
              {...mark("aliyun")}
              href="https://help.aliyun.com/zh/model-studio/model-release-notes"
            >
              <span className="watch-aliyun" aria-hidden="true">
                −
              </span>
              {t("阿里云百炼", "Alibaba Cloud")}
            </External>
            <External
              {...mark("aws")}
              href="https://aws.amazon.com/new/"
              className="watch-aws"
            >
              AWS
            </External>
          </span>
        </div>
      </div>
    </fieldset>
  );
}

function Schedule({ selected }) {
  return (
    <div className="watch-schedule">
      <svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true">
        <path className="watch-horizontal" d="M0 60H25 M175 60H200" />
        <path className="watch-vertical" d="M100 0V16 M100 101V120" />
        <path d="M35 16H165Q175 16 175 26V63C175 86 120 80 113 101H87C80 80 25 86 25 63V26Q25 16 35 16Z" />
      </svg>
      <External href="https://openai.com/codex/" className="watch-codex">
        <img className="watch-mono" src={openai} alt="" />
        Codex
      </External>
      <External
        href="https://learn.chatgpt.com/docs/automations?surface=app"
        className="watch-tasks"
      >
        <span key={selected} className="bot" aria-hidden="true">
          <i />
          <i />
        </span>
        Schedule
      </External>
    </div>
  );
}

const period = 2650;
const feeds = ["industry", "distillation"];

function BriefIssue({ feed, current, stories, t, data, active }) {
  const items = stories.filter((item) => item.feed === feed);
  const story = items.find((item) => item.id === current) ?? items[0];
  const name =
    feed === "industry"
      ? t("AI 行业热点日报", "AI industry news")
      : t("每日蒸馏", "Technical digest");
  return (
    <div
      className="watch-issue"
      data-feed={feed}
      data-current={active || undefined}
      data-story={story?.id}
    >
      <a
        className="watch-title"
        href={story?.issue ?? issueLink(feed, data[feed].editions[0], 1)}
      >
        <strong>{name}</strong>
      </a>
      {story ? (
        <External className="watch-article" href={story.url}>
          {items.map((item) => (
            <span
              className="watch-excerpt"
              key={item.id}
              aria-hidden={item !== story}
            >
              <small>
                <time dateTime={item.date}>
                  {item.date.slice(5, 16).replace("-", "/").replace("T", " ")}
                </time>
                <b>
                  {item.id === "aliyun"
                    ? t(item.name, "Alibaba Cloud")
                    : item.name}
                </b>
              </small>
              <span lang="zh-CN">{item.title}</span>
            </span>
          ))}
        </External>
      ) : (
        <span>{data[feed].editions[0].news[0].title}</span>
      )}
    </div>
  );
}

export function BriefWorkflow({ t, data, flow }) {
  const panel = useRef(null);
  const [playing, setPlaying] = useState(false);
  const rememberPause = useWorkflowPlayback(panel, "briefs", setPlaying);
  const stories = useMemo(() => briefStories(data), [data]);
  const [selected, select] = useState("github");
  // Seed the previous two stories until the first signal reaches its issue.
  const [shown, show] = useState(() => {
    const initial = Object.fromEntries(
      stories.map((item) => [item.feed, item.id]),
    );
    if (
      stories.length &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      initial[stories[0].feed] = stories[0].id;
    return initial;
  });
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const index = Math.max(
    0,
    stories.findIndex((item) => item.id === selected),
  );
  const current = stories[index];
  const next = stories[index + 1] ?? stories[0];
  const running = playing && !hover && !focus && stories.length > 1;
  const id = current?.id;
  const feed = current?.feed;

  const nextId = next?.id;
  useEffect(() => {
    if (!running) return;
    const arrival = setTimeout(() => {
      show((prev) => ({ ...prev, [feed]: id }));
    }, period * 0.42);
    const advance = setTimeout(() => select(nextId), period);
    return () => {
      clearTimeout(arrival);
      clearTimeout(advance);
    };
  }, [id, feed, nextId, running]);

  function pick(story) {
    select(story.id);
    show((prev) =>
      prev[story.feed] === story.id
        ? prev
        : { ...prev, [story.feed]: story.id },
    );
  }

  // Only intentional movement over a specific source or article holds the
  // rotation. Scrolling the diagram underneath a stationary mouse does not.
  function preview(event, keyboard) {
    const node = event.target.closest("[data-source], [data-story]");
    if (!node) {
      if (!keyboard) setHover(false);
      return;
    }
    const key = node.dataset.source || node.dataset.story;
    const story = stories.find((item) => item.id === key);
    if (!story) return;
    if (keyboard) setFocus(true);
    else if (!focus) setHover(true);
    else return;
    pick(story);
  }

  return (
    <>
      <div className="city-heading">
        <h3>
          <HeadingText t={t} zh={flow.headline[0]} en={flow.headline[1]} />
        </h3>
        <div className="flow-links">
          <Link href={flow.link}>{t(...flow.label)}</Link>
          <Link href={account + flow.repo}>GitHub</Link>
        </div>
      </div>
      <p>{t(...flow.summary)}</p>
      <div
        className="watch-flow"
        ref={panel}
        data-running={running || undefined}
        style={{ "--watch-period": period + "ms" }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          preview(e, false);
        }}
        onPointerLeave={() => setHover(false)}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) preview(e, true);
        }}
        onBlur={() => setFocus(false)}
      >
        <Sources t={t} selected={id} />
        <Schedule selected={id} />
        <fieldset className="watch-issues">
          <legend>
            <a href={flow.link}>Daily Briefs</a>
          </legend>
          <div>
            {feeds.map((channel) => (
              <BriefIssue
                key={channel}
                feed={channel}
                current={shown[channel]}
                t={t}
                data={data}
                stories={stories}
                active={channel === feed && shown[channel] === id}
              />
            ))}
          </div>
        </fieldset>
        {current && <BriefRoute key={id} id={id} feed={feed} />}
      </div>
      <div className="watch-reading">
        <strong>{t("论文查阅", "Paper resources")}</strong>
        <Link href="https://openreview.net/">
          {t("OpenReview 会议评审", "OpenReview")}
        </Link>
        <Link href="https://huggingface.co/papers">Hugging Face Papers</Link>
        <Link href="https://www.ablesci.com/">
          {t("科研通 文献互助", "AbleSci")}
        </Link>
        {stories.length > 1 && (
          <div className="watch-controls">
            <span>
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(stories.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => {
                if (playing) pick(current);
                rememberPause(playing);
                setPlaying(!playing);
              }}
            >
              <Icon size={16} name={playing ? "pause" : "play"} />
              {playing ? t("暂停", "Pause") : t("播放", "Play")}
            </button>
            <button type="button" onClick={() => pick(next)}>
              {t("下一条", "Next")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
