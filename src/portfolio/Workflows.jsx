import SectionTitle, { HeadingText } from "./SectionTitle";
import { PreviewButton } from "./PreviewButton";
import { useRef, useState } from "react";
import { account, workflowGroups, workflows } from "./content";
import { Playback } from "./Playback";
import { Link } from "./Projects";
import { WorkflowMedia, Zoom } from "./Media";
import wechatDraft from "./media/wechat-draft.png";
import { Icon } from "./Icon";
import { CityWorkflow } from "./CityWorkflow";
import { AnkiWorkflow } from "./AnkiWorkflow";
import { BriefWorkflow } from "./BriefWorkflow";
import { WritingWorkflow } from "./WritingWorkflow";
import { WorkflowPlayback } from "./useWorkflowPlayback";

function WeChatDraft({ t }) {
  const article = "mac常见AI操作与开发命令";
  const status = t("已同步至公众号草稿箱", "Synced to WeChat drafts");
  return (
    <Zoom src={wechatDraft} title={`${status} · ${article}`}>
      <img src={wechatDraft} width="3016" height="1588" alt="" />
      <strong>
        {status}
        <Icon name="expand" size={16} />
      </strong>
      <span>{article}</span>
    </Zoom>
  );
}

function WorkflowRun({ flow, t, onSwitch }) {
  function resource(href, label) {
    if (!onSwitch || !href.startsWith("#work/"))
      return <Link href={href}>{label}</Link>;
    return (
      <button
        type="button"
        className="more"
        aria-controls="workflow"
        onClick={() => onSwitch(href.slice(6))}
      >
        {label}
        <Icon name="right" size={15} />
      </button>
    );
  }
  const steps = flow.steps.map(([label, desc, [tool, input, output]]) => ({
    tool,
    input,
    output,
    name: t(...label),
    why: t(...desc),
  }));
  const showDraft = flow.id === "wechat";
  const replay = (
    <div className="workflow-replay">
      <div className="lab-title">
        <span>
          {flow.id === "papers"
            ? t("评测设计 · 尚未实测", "Evaluation plan · Not yet run")
            : t("步骤回放 · 示例数据", "Step replay · Sample data")}
        </span>
      </div>
      <Playback name={t(...flow.title)} steps={steps} t={t} />
    </div>
  );
  return (
    <>
      <h3>
        {showDraft ? (
          <HeadingText t={t} zh={flow.headline[0]} en={flow.headline[1]} />
        ) : t(...flow.headline)}
      </h3>
      <p>{t(...flow.summary)}</p>
      <div className={showDraft ? "workflow-demo wechat-demo" : "workflow-demo"}>
        <WorkflowMedia id={flow.id} t={t} />
        {showDraft ? <WeChatDraft t={t} /> : replay}
      </div>
      <div className="workflow-resources">
        <details>
          <summary>
            {t("完整步骤", "All steps")}
            <Icon name="arrow" />
          </summary>
          {showDraft && replay}
          {steps.map((step) => (
            <p key={step.name}>
              <b>{step.name}</b>　{step.why}
            </p>
          ))}
        </details>
        <div className="flow-links">
          {flow.link && resource(flow.link, t(...flow.label))}
          {flow.id === "memo" &&
            resource("#work/papers", t("查看跨会话记忆评测", "Memory evaluation"))}
          {flow.repo && <Link href={account + flow.repo}>GitHub</Link>}
        </div>
      </div>
    </>
  );
}

export function Workflows({ hash, t, inline, data }) {
  const pauses = useRef(new Set());
  const [selected, setSelected] = useState("events");
  const fromUrl = hash.startsWith("#work/") && hash.slice(6);
  const flow = workflows.find((item) => item.id === selected) || workflows[0];
  const [lastHash, rememberHash] = useState(null);
  if (lastHash !== hash) {
    rememberHash(hash);
    if (fromUrl && workflows.some((item) => item.id === fromUrl))
      setSelected(fromUrl);
  }
  return (
    <section id="work">
      <div className="section-heading">
        <SectionTitle section="work" t={t} />
      </div>
      <div className="flow-board">
        <div className="workflow-aside">
          <div id="choices">
            {workflowGroups.map((group) => (
              <div
                className="flow-group"
                role="group"
                key={group.id}
                aria-labelledby={"flows-" + group.id}
              >
                <h3 id={"flows-" + group.id}>{t(...group.heading)}</h3>
                {group.items.map((item) => (
                  <PreviewButton
                    data-flow={item.id}
                    key={item.id}
                    aria-controls="workflow"
                    aria-pressed={flow === item}
                    onPreview={() => setSelected(item.id)}
                    onClick={() => {
                      setSelected(item.id);
                      if (!inline) location.hash = "work/" + item.id;
                    }}
                  >
                    <Icon name={item.icon} />
                    <span className="flow-label">
                      {t(...item.title)}
                      {item.note && (
                        <span className="flow-note">
                          {t("（", " (")}
                          {t(...item.note)}
                          {t("）", ")")}
                        </span>
                      )}
                    </span>
                    <Icon name="right" size={15} />
                  </PreviewButton>
                ))}
              </div>
            ))}
          </div>
        </div>
        <article id="workflow">
          <WorkflowPlayback.Provider value={{ pauses, id: flow.id, inline }}>
            {flow.id === "events" ? (
              <CityWorkflow flow={flow} t={t} />
            ) : flow.id === "anki" ? (
              <AnkiWorkflow flow={flow} t={t} />
            ) : flow.id === "briefs" ? (
              <BriefWorkflow flow={flow} data={data} t={t} />
            ) : flow.id === "writing" ? (
              <WritingWorkflow flow={flow} t={t} />
            ) : (
              <WorkflowRun
                key={flow.id}
                flow={flow}
                t={t}
                onSwitch={inline ? setSelected : undefined}
              />
            )}
          </WorkflowPlayback.Provider>
        </article>
      </div>
    </section>
  );
}
