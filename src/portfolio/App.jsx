import FooterSites from "./FooterSites";
import AboutPortrait from "./AboutPortrait";
import { useSounds, SoundSwitch } from "./Sounds";
import SectionTitle from "./SectionTitle";
import {
  pageForSection,
  SectionIndex,
  useReadingPosition,
} from "./ReadingPosition";
import { PreviewButton } from "./PreviewButton";
import Daily, { Issue } from "./Daily";
import { readIssueLink } from "./editions.mjs";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Projects, Link } from "./Projects";
import { Workflows } from "./Workflows";
import Research from "./Research";
import Contributions from "./Contributions";
import Journal from "./Journal";
import Signals, { useEditions, WeatherLink } from "./Signals";
import { Carrot, Icon } from "./Icon";
import { account, milestones } from "./content";
import { createFlow, enterHome, transitionIntro } from "../studies/visual";
import {
  sections,
  normalize,
  pageFor,
  pageTitle,
} from "./routes.mjs";

function Header({
  current,
  sounds,
  sectionIds,
  data,
  t,
  english,
  dark,
  toggleLanguage,
  toggleTheme,
}) {
  const { progress, active, compact, project } = useReadingPosition(sectionIds, current);
  const highlighted = current === "top" && active ? pageForSection(active) : current;
  const marker = highlighted === current ? "page" : "location";
  return (
    <header data-active={current} data-project={project}>
      <div className="wrap bar">
        <a href="#top" className="brand">
          <Carrot />
          <span className="miniBot" aria-hidden="true">
            <i />
            <i />
          </span>
          helloLeila
        </a>
        <WeatherLink data={data} t={t} />
        <nav aria-label={t("页面导航", "Sections")}>
          {sections.map(([id, zh, en, brief]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={id === highlighted ? marker : undefined}
            >
              {english && brief ? (
                <>
                  <span className="long-label">{en}</span>
                  <span className="brief-label">{brief}</span>
                </>
              ) : (
                t(zh, en)
              )}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button
            id="language"
            onClick={toggleLanguage}
            aria-label={english ? "切换到中文" : "English"}
          >
            <Icon name="globe" />
            {english ? "中文" : "EN"}
          </button>
          <button
            id="theme"
            aria-label={t("深色模式", "Dark mode")}
            aria-pressed={dark}
            onClick={toggleTheme}
          >
            <Icon name={dark ? "sun" : "moon"} size={20} />
          </button>
          <SoundSwitch sounds={sounds} t={t} />
          <a
            href={account}
            className="github"
            aria-label="GitHub"
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="github" size={20} />
            <span>GitHub</span>
            <Icon name="external" size={14} />
          </a>
        </div>
      </div>
      <div
        className="reading-progress"
        ref={progress}
        role="progressbar"
        aria-label={t("页面阅读进度", "Reading progress")}
      />
      {active && !compact && (
        <SectionIndex sectionIds={sectionIds} active={active} t={t} />
      )}
    </header>
  );
}

function Welcome({ t, hidden }) {
  const canvas = useRef(null);
  const next = useRef(0);
  useLayoutEffect(() => {
    const draw = createFlow(canvas.current);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame,
      visible = true;
    function paint(ms) {
      if (!visible) return;
      const reduce = motion.matches;
      x = reduce ? 0 : x + (tx - x) * 0.09;
      y = reduce ? 0 : y + (ty - y) * 0.09;
      root.style.setProperty("--x", x);
      root.style.setProperty("--y", y);
      draw(
        reduce ? 0 : ms / 1000,
        x,
        y,
        reduce ? 0 : Math.min(1, scrollY / innerHeight),
        next.current,
        reduce,
      );
      if (!reduce) frame = requestAnimationFrame(paint);
    }
    function move(e) {
      tx = (2 * e.clientX) / innerWidth - 1;
      ty = (2 * e.clientY) / innerHeight - 1;
    }
    function restart() {
      cancelAnimationFrame(frame);
      paint(performance.now());
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    observer.observe(canvas.current);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", move);
    addEventListener("resize", restart);
    motion.addEventListener("change", restart);
    restart();
    const stop = enterHome([
      ".welcome h1",
      ".welcome p",
      "#projects .section-heading",
      "#knowledge",
    ]);
    return () => {
      stop?.();
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
      removeEventListener("resize", restart);
      motion.removeEventListener("change", restart);
    };
  }, []);
  function visit() {
    const id = ["knowledge", "moonforge", "flowdesk"][next.current];
    next.current = (next.current + 1) % 3;
    if (location.hash === "#" + id)
      document.getElementById(id).scrollIntoView();
    else location.hash = id;
  }
  const label = t("切换到下一个项目", "Go to the next project");
  return (
    <div className="intro-slot" hidden={hidden}>
      <div className="welcome">
        <canvas aria-hidden="true" ref={canvas} />
        <h1>
          Hi, I’m Leila<span>.</span>
          <button
            className="bot"
            aria-label={label}
            title={label}
            onClick={visit}
          >
            <i />
            <i />
          </button>
        </h1>
        <p>
          {t("AI Agent 全栈工程师", "Full-stack AI Agent Engineer")}
          <span>
            {t(" · 知识检索与任务编排", " · Knowledge retrieval & task orchestration")}
          </span>
        </p>
      </div>
    </div>
  );
}

// Hash routes work both in the standalone file and on GitHub Pages.
function usePage() {
  const [route, set] = useState(() => ({
    hash: normalize(location.hash),
    issueFrom: history.state?.issueFrom,
    initial: true,
  }));
  const { hash, caseFrom, issueFrom } = route;
  const page = pageFor(caseFrom?.hash || hash);
  const previous = useRef({ page });
  useEffect(() => {
    function change() {
      set({
        hash: normalize(location.hash),
        caseFrom: history.state?.caseFrom,
        issueFrom: history.state?.issueFrom,
        traversal: true,
      });
    }
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  function follow(e) {
    const a = e.target.closest('a[href^="#"]');
    if (
      !a ||
      e.defaultPrevented ||
      e.button ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey
    )
      return;
    e.preventDefault();
    if (issueFrom && a.closest(".issue-heading") && history.length > 1) {
      history.back();
      return;
    }
    const dest = normalize(a.hash);
    const issue = readIssueLink(dest);
    if (issue?.item === 1 && dest === hash.replace(/\d+$/, "1")) {
      // The footer and skip link move within this issue. Keep its return entry.
      history.replaceState(history.state, "", a.hash);
      set({ hash: dest, issueFrom });
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("issue-title").focus({ preventScroll: true });
      return;
    }
    const origin = a.closest("nav")?.querySelector("[aria-current]");
    if (
      origin &&
      origin !== a &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const from = origin.getBoundingClientRect(),
        to = a.getBoundingClientRect();
      a.style.setProperty(
        "--drift-from",
        from.left + from.width / 2 - to.left - to.width / 2 + "px",
      );
      a.classList.add("drift");
      a.addEventListener("animationend", () => a.classList.remove("drift"), {
        once: true,
      });
    }
    let start;
    if (page === "top" && dest === "#work") {
      start = transitionIntro("home", "flow", "", "#work");
    } else if (page === "work" && dest === "#top") {
      start = transitionIntro("flow", "home", "", "#work");
    }
    // Keep the originating page mounted behind the project dialog. Shared
    // links opened directly still resolve to the standalone Projects page.
    let entry = dest.startsWith("#case/")
      ? { caseFrom: { hash, scrollY: window.scrollY } }
      : null;
    const source = issue && a.closest("#weather, #work");
    if (source) {
      const from = source.id === "weather"
        ? "#weather"
        : page === "work" ? "#work/briefs" : "#top";
      if (hash !== from) history.replaceState(null, "", from);
      entry = {
        issueFrom: { hash: from, trigger: dest, top: source.getBoundingClientRect().top },
      };
    }
    if (location.hash !== a.hash) history.pushState(entry, "", a.hash);
    set({ hash: dest, start, ...entry });
  }
  useLayoutEffect(() => {
    const changedPage = previous.current.page !== page;
    const { caseFrom: origin, issueFrom: source } = previous.current;
    previous.current = { page, caseFrom, issueFrom };
    if (origin?.hash === hash) {
      // Browser Back can scroll to the hash anchor before hashchange fires.
      window.scrollTo({ top: origin.scrollY, behavior: "instant" });
      return;
    }
    if (changedPage) {
      document.querySelectorAll("video").forEach((video) => video.pause());
    }
    const trigger = source && readIssueLink(source.trigger);
    if (route.traversal && trigger && source.hash === hash) {
      // The section is stable even when a hovered story lifts or a feed rotates.
      const daily = hash === "#weather";
      const section = document.getElementById(daily ? "weather" : "work");
      const link = daily
        ? section.querySelector(`a[href="${source.trigger}"]`)
        : section.querySelector(`.watch-issue[data-feed="${trigger.feed}"] .watch-title`);
      window.scrollBy({ top: section.getBoundingClientRect().top - source.top, behavior: "instant" });
      link?.focus({ preventScroll: true });
      return;
    }
    // The issue reader and dialogs handle their own focus and scroll position.
    if (readIssueLink(hash) || /^#(case|read)\//.test(hash)) return;
    if (
      !changedPage &&
      hash.startsWith("#work/") &&
      document.activeElement.closest("#choices")
    )
      return;
    if (route.initial && !location.hash) return;

    const id = hash.slice(1).split("/")[0];
    const anchor = id !== page && document.getElementById(id);
    const target = anchor || document.querySelector("main");
    if (anchor) anchor.scrollIntoView({ block: "start", behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    if (route.start) {
      const slot = document.querySelector(".intro-slot");
      slot.style.setProperty("--slot", slot.offsetHeight + "px");
      route.start();
    }
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }, [route, hash, page, caseFrom, issueFrom]);
  return [hash, page, follow, issueFrom];
}

const newYear = Date.parse("2027-01-01T00:00:00+08:00");

function MilestoneDetail({ t, title, description, details = {} }) {
  const { role, emphasis, href, label } = details;
  const name = t(...title);
  const copy = t(...description).split(emphasis);
  return (
    <>
      <div className="tenure">
        <h3>
          {name.includes("与")
            ? name.split(/(?=与)/).map((part) => <span key={part}>{part}</span>)
            : name}
        </h3>
        {role && <div className="tenure-info">{t(...role)}</div>}
      </div>
      <div className="work-note">
        <p>{copy.map((part, i) => i % 2 ? <b key={i}>{part}</b> : part)}</p>
        {href && <Link href={href}>{t(...label)}</Link>}
      </div>
    </>
  );
}

function Milestones({ t }) {
  const [year, select] = useState(milestones.at(-1)[0]);
  const [upcoming, setUpcoming] = useState(() => Date.now() < newYear);
  useEffect(() => {
    if (!upcoming) return;
    let timer;
    function checkDate() {
      const remaining = newYear - Date.now();
      if (remaining <= 0) setUpcoming(false);
      else timer = setTimeout(checkDate, Math.min(remaining, 86400000));
    }
    checkDate();
    return () => clearTimeout(timer);
  }, [upcoming]);

  // Keep the new year separate from the list of completed work.
  const next = [
    "2027",
    upcoming ? ["2027，即将开启", "2027 is almost here"] : ["你好，2027", "Hello, 2027"],
    ["给新年的第一条记录留个位置。", "Saving this spot for my first entry of the year."],
  ];
  const entries = [...milestones, next];
  return (
    <div id="milestones">
      <div className="years" role="group" aria-label={t("按年份查看经历", "Explore by year")}>
        {entries.map(([id]) => (
          <PreviewButton
            key={id}
            className={upcoming && id === next[0] ? "upcoming" : undefined}
            aria-label={id === next[0] ? t(...next[1]) : undefined}
            aria-pressed={year === id}
            onPreview={() => select(id)}
          >
            {id}
          </PreviewButton>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {entries.map(([id, title, description, details]) => (
          <div key={id} aria-hidden={year !== id}>
            <MilestoneDetail
              t={t}
              title={title}
              description={description}
              details={details}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function About({ t }) {
  return (
    <section id="about">
      <SectionTitle section="about" t={t} />
      <div className="about-art">
        <AboutPortrait />
      </div>
      <div className="about-copy">
        <p>
          {t(
            "我是 Leila，目前在深圳从事 AI Agent 全栈开发，主要关注智能体系统的设计与工程实现。",
            "I’m Leila, a full-stack developer based in Shenzhen. I design and build AI agent systems.",
          )}
        </p>
        <p>
          {t(
            "过去几年，我参与了企业管理中台、流程门户及智能体平台的研发，工作涵盖技术架构设计、业务流程编排与应用开发。其中，我参与重构的流程门户服务于 31 家省级分公司。",
            "Over the past few years, I’ve worked on enterprise operations, workflow and AI agent platforms. My work has ranged from system architecture and workflow orchestration to application development. One workflow portal I helped rebuild serves 31 provincial branches.",
          )}
        </p>
        <p>
          {t(
            "企业级软件的研发经历也延续到了我对 Agent 系统的设计中。随着模型逐渐承担任务规划和决策的职责，我更加关注系统如何组织上下文、约束执行行为，以及在长周期任务中维持状态的一致性与可追溯性。",
            "My experience building enterprise software shapes how I design agents. As models take on more planning and decision-making, I pay close attention to how systems manage context and limit what agents can do. For long-running tasks, I also care about keeping state consistent and tracing how it changed.",
          )}
        </p>
        <p>
          {t(
            "目前的研究兴趣集中在 Agentic RAG、Agentic RL 和具身智能。除了跟进相关研究，我也参与开源项目的开发，从模型推理、智能体基础设施到训练与评估，了解不同技术方案在实际系统中的表现。",
            "My research interests include agentic RAG, agentic reinforcement learning and embodied AI. Alongside reading papers, I contribute to open source to see how different approaches to model inference, agent infrastructure, training and evaluation work in practice.",
          )}
        </p>
        <p>
          {t(
            "工作之外，我长期保持着技术写作和独立开发的习惯，也在持续完善自己的知识管理与 AI 工作流。这个网站记录了其中一部分，也保留了我在不同阶段对技术的理解和思考。",
            "Outside work, I write about technology, build my own software and refine how I organize knowledge and work with AI. This site collects some of that work and shows how my thinking has changed over time.",
          )}
        </p>
        <div className="flow-links">
          <Link href="#open-source">{t("查看开源贡献", "Contributions")}</Link>
          <Link href={account}>GitHub · helloLeila</Link>
        </div>
      </div>
      <Milestones t={t} />
    </section>
  );
}

const phrases = [
  "I build AI agents.",
  "I work with robots.",
  "I love open source.",
];
function Signature({ t }) {
  const ref = useRef(null);
  const [paused, pause] = useState(false);
  const [visible, show] = useState(false);
  const [reduced, reduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [word, setWord] = useState(0);
  const [length, cut] = useState(phrases[0].length);
  const [typing, type] = useState(false);
  const active = visible && !reduced && !paused;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let inside = false;
    const sync = () => {
      show(inside && !document.hidden);
      reduce(media.matches);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inside = entry.isIntersecting;
      sync();
    });
    observer.observe(ref.current);
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    const full = length === phrases[word].length;
    const id = setTimeout(
      () => {
        if (typing && !full) cut(length + 1);
        else if (length > 0) {
          type(false);
          cut(length - 1);
        } else {
          setWord((word + 1) % phrases.length);
          type(true);
          cut(1);
        }
      },
      full ? 2100 : typing ? 88 : 48,
    );
    return () => clearTimeout(id);
  }, [active, length, typing, word]);
  const label = paused
    ? t("继续打字动画", "Resume typing")
    : t("暂停打字动画", "Pause typing");
  return (
    <button
      id="signature"
      className={active ? "signature typing" : "signature"}
      ref={ref}
      disabled={reduced}
      onClick={() => pause((p) => !p)}
      title={reduced ? undefined : label}
      aria-label={reduced ? phrases[0] : phrases.join(" ") + " · " + label}
    >
      {reduced
        ? phrases[0]
        : active
          ? phrases[word].slice(0, length)
          : phrases[word]}
    </button>
  );
}

function preference(key, initial) {
  try {
    return localStorage.getItem(key) ?? initial;
  } catch {
    return initial;
  }
}
export default function App() {
  const sounds = useSounds();
  const [english, setEnglish] = useState(
    () => preference("leila-language", "zh") === "en",
  );
  const [dark, setDark] = useState(
    () => preference("leila-theme", "light") === "dark",
  );
  const [hash, page, follow, issueFrom] = usePage();
  const issue = readIssueLink(hash);
  const fromBriefs = issueFrom && issueFrom.hash !== "#weather";
  const home = page === "top";
  const showSites = home || page === "about";
  const data = useEditions();
  useLayoutEffect(() => {
    document.title = pageTitle(hash, english);
  }, [hash, english]);
  const t = (zh, en) => (english && en ? en : zh);
  useLayoutEffect(() => {
    document.documentElement.lang = english ? "en" : "zh-CN";
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("leila-language", english ? "en" : "zh");
      localStorage.setItem("leila-theme", dark ? "dark" : "light");
    } catch {}
  }, [english, dark]);
  const pageTop = issue ? hash.replace(/\d+$/, "1") : "#" + page;
  const pages = {
    projects: <Projects t={t} hash={hash} />,
    "open-source": <Contributions t={t} hash={hash} />,
    work: <Workflows t={t} hash={fromBriefs ? "#work/briefs" : hash} inline={home} data={data} />,
    blog: <Journal t={t} hash={hash} />,
    research: <Research t={t} />,
    weather: <Signals data={data} t={t} issue={issue} />,
    about: <About t={t} />,
  };
  return (
    <div id="top" onClick={follow} onClickCapture={sounds.feedback} data-page={page}>
      <a className="skip" href={home ? "#projects" : pageTop}>
        {home
          ? t("跳到项目", "Skip to projects")
          : t("跳到正文", "Skip to content")}
      </a>
      <Header
        current={page}
        sounds={sounds}
        sectionIds={home ? Object.keys(pages) : []}
        data={data}
        t={t}
        english={english}
        dark={dark}
        toggleLanguage={() => setEnglish(!english)}
        toggleTheme={() => setDark(!dark)}
      />
      <main>
        <Welcome t={t} hidden={!home} />
        {issue ? (
          <Issue data={data} t={t} issue={issue} backTo={fromBriefs ? "#work/briefs" : issueFrom?.hash} />
        ) : (
          page === "daily" && <Daily data={data} t={t} />
        )}
        {/* Keep experiments, workflow selection, and article filters across page changes. */}
        {Object.entries(pages).map(([id, content]) => (
          <div className="wrap" key={id} hidden={!home && page !== id}>
            {content}
          </div>
        ))}
      </main>
      <footer className={showSites ? "wrap with-sites" : "wrap"} id="contact">
        {showSites && (
          <>
            <FooterSites t={t} />
            <span className="footer-motto">
              {t("保持专注，保持好奇。", "Stay focused. Stay curious.")}
            </span>
          </>
        )}
        <Signature t={t} />
        <a
          href={account + "helloLeila/issues/new"}
          target="_blank"
          rel="noreferrer"
        >
          {t("GitHub 公开留言", "Leave a public note on GitHub")}
        </a>
        <a href={pageTop}>{t("回到顶部", "Back to top")}</a>
      </footer>
    </div>
  );
}
