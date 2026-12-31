import SectionTitle from "./SectionTitle";
import { useLayoutEffect, useRef, useState } from "react";
import { account } from "./content";
import { featured } from "./featured";
import { Ticket } from "./FlowDeskTicket";
import { Print } from "./Print";
import { Icon } from "./Icon";
import { ArchitectureDialog, ArchitecturePreview } from "./KnowledgeArchitecture";
import {
  gateDecision,
  files,
  allowed,
  protectedPath,
  approvalPath,
} from "./engine";

export function Link({ href, children }) {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      className="more"
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      {children}
      <Icon size={15} name={external ? "external" : "right"} />
    </a>
  );
}

const verdictText = {
  Reject: [
    "移除越界、受保护或超限的改动，再重新检查。",
    "Remove prohibited edits or split an oversized change.",
  ],
  NeedHumanApproval: [
    "审批路径已命中，等待人工复核。",
    "A review path requires human approval.",
  ],
  Retryable: [
    "补全测试材料或修复失败命令，再次提交检查。",
    "Supply the report or fix the failing command, then run again.",
  ],
  Accept: [
    "当前改动通过本示例的全部检查。",
    "The patch passes every check in this example.",
  ],
};
function Gate({ t }) {
  const [picked, setPicked] = useState([0, 1]);
  const [maxFiles, setLimit] = useState(2);
  const [report, setReport] = useState(true);
  const [tests, setTests] = useState(true);
  const paths = picked.map((i) => files[i][0]);
  const { verdict, rules, limit } = gateDecision({
    paths,
    maxFiles,
    report,
    tests,
  });
  function toggle(i) {
    setPicked((old) =>
      old.includes(i) ? old.filter((n) => n !== i) : [...old, i],
    );
  }
  return (
    <div className="gate">
      {paths.length > 0 && (
        <a className="compact-verdict" href="#gate-result">
          <output data-verdict={verdict}>{verdict}</output>
          <span>
            {rules.length} {t("项触发", "findings")} ↓
          </span>
        </a>
      )}
      <div className="rules">
        <h4>{t("任务约束", "Task scope")}</h4>
        <p>
          {t(
            "为用户列表增加筛选。仅允许下列路径组内的 .tsx 文件。",
            "Add a user filter. Only .tsx files in these groups are allowed.",
          )}
        </p>
        {allowed.map((prefix) => (
          <code key={prefix}>{prefix}**</code>
        ))}
        <label>
          {t("模板上限", "Template limit")}
          <select
            value={maxFiles}
            onChange={(e) => setLimit(Number(e.target.value))}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <div className="fine">
          {t("仓库上限 3 · 生效上限", "Repo limit 3 · Effective limit")} {limit}
        </div>
        <label>
          <input
            type="checkbox"
            checked={report}
            onChange={(e) => setReport(e.target.checked)}
          />
          test-report.md
        </label>
        <label>
          <input
            type="checkbox"
            checked={tests}
            onChange={(e) => setTests(e.target.checked)}
          />
          {t("npm test 通过", "npm test passed")}
        </label>
      </div>
      <div className="patch">
        <h4>
          {t("暂存区", "Staged files")}{" "}
          <span>
            {paths.length} / {limit}
          </span>
        </h4>
        {files.map(([path], i) => {
          let hint = "";
          if (path.startsWith(protectedPath)) hint = t("保护", "Protected");
          else if (path.startsWith(approvalPath)) hint = t("审批", "Review");
          else if (!allowed.some((prefix) => path.startsWith(prefix)))
            hint = t("越界", "Outside");
          return (
            <label key={path} title={path}>
              <input
                type="checkbox"
                checked={picked.includes(i)}
                onChange={() => toggle(i)}
              />
              <code>{path.split("/").slice(-2).join("/")}</code>
              <small>{hint}</small>
            </label>
          );
        })}
        <details>
          <summary>Diff · {t("简化示例", "Example")}</summary>
          <div className="diff">
            {picked.map((i) => (
              <div key={i}>
                <code>{files[i][0]}</code>
                <del>− {files[i][1]}</del>
                <ins>+ {files[i][2]}</ins>
              </div>
            ))}
          </div>
        </details>
      </div>
      <div id="gate-result" className="decision" aria-live="polite">
        <h4>{t("检查结果", "Decision")}</h4>
        {paths.length ? (
          <>
            <output key={verdict} data-verdict={verdict}>
              {verdict}
            </output>
            <p>{t(...verdictText[verdict])}</p>
            {rules.map(([code, path]) => (
              <div key={code + path}>
                <b>{code}</b>
                <code>{path}</code>
              </div>
            ))}
            {rules.length === 0 && <code>violations = []</code>}
          </>
        ) : (
          <p>
            {t(
              "选择至少一个文件以检查补丁。",
              "Select a file to check the patch.",
            )}
          </p>
        )}
      </div>
    </div>
  );
}
function CaseNotes({ project, t, close, showArchitecture }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const description = document.querySelector('meta[name="description"]');
    const original = description.content;
    description.content = t(...project.summary);
    return () => {
      description.content = original;
      dialog.close();
    };
  }, [project]);
  return (
    <dialog
      ref={ref}
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal-head">
        {t("项目详解", "System design")}
        <button aria-label={t("关闭", "Close")} onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div id="case-body">
        <h2 id="case-title">{t(...project.name)}</h2>
        <p>{t(...project.summary)}</p>
        {project.id === "knowledge" && (
          <ArchitecturePreview t={t} onExpand={showArchitecture} />
        )}
        {[
          ["design", "执行结构", "Execution"],
          ["boundary", "判断与恢复", "Decisions & recovery"],
          ["check", "复核方法", "Verification"],
        ].map(([key, zh, en]) => (
          <div key={key}>
            <h3>{t(zh, en)}</h3>
            <p>{t(...project[key])}</p>
          </div>
        ))}
        {project.sources.length > 0 && (
          <div className="sources">
            {project.sources.map((path) => (
              <Link href={account + path} key={path}>
                {path.split("/").pop()}
              </Link>
            ))}
          </div>
        )}
        {project.url && (
          <p>
            <Link href={project.url}>
              {t("进入 FlowDesk · 需登录", "FlowDesk · Sign in")}
            </Link>
          </p>
        )}
        <button className="primary" onClick={close}>
          {project.id === "knowledge"
            ? t("返回项目", "Back to project")
            : t("回到交互示例", "Back to example")}
        </button>
      </div>
    </dialog>
  );
}

// Enlarge the existing details link without putting an overlay over selectable
// text, adding a second tab stop or intercepting the source and demo links.
function openFromCover(event) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.target.closest("a, button, input, select, summary") ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey ||
    window.getSelection()?.type === "Range"
  )
    return;
  event.currentTarget.querySelector(".case-link").click();
}

export function Projects({ t, hash }) {
  const current = featured.find((p) => hash === "#case/" + p.id);
  const architecture = useRef(null);
  function showArchitecture() {
    architecture.current.showModal();
  }
  function close() {
    if (history.state?.caseFrom) history.back();
    else location.replace("#" + current.id);
  }
  function info(p) {
    return (
      <div className="project-info" onClick={openFromCover}>
        <div className="project-title">
          <Print n={featured.indexOf(p)} />
          <h3>{t(...p.name)}</h3>
        </div>
        <div className="project-text">
          {p.highlights ? (
            p.highlights.map(({ title, points }) => (
              <div className="project-group" key={title[0]}>
                <h4>{t(...title)}</h4>
                <ul>
                  {points.map((point) => (
                    <li key={point[0]}>{t(...point)}</li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <>
              <p>{t(...p.summary)}</p>
              {p.capabilities?.map(({ title, text }) => (
                <p key={title[0]}>
                  <strong>{t(...title)}</strong>{" "}{t(...text)}
                </p>
              ))}
              {p.story && <p>{t(...p.story)}</p>}
            </>
          )}
        </div>
        <div className={p.tagGroups ? "project-stacks" : "tags"}>
          {p.tagGroups ? p.tagGroups.map(({ label, tags }) => (
            <div className="tags" key={label[0]}>
              <small>{t(...label)}</small>
              {tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
          )) : p.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="project-links">
          <a
            className="more case-link"
            href={"#case/" + p.id}
            aria-haspopup="dialog"
            aria-label={t("项目详解", "Design notes") + " · " + t(...p.name)}
          >
            {t("项目详解", "Design notes")}
            <Icon name="right" size={15} />
          </a>
          {p.repo && (
            <Link href={account + p.repo}>
              <Icon name="github" size={16} />
              {t("源码", "Code")}
            </Link>
          )}
          {p.url && (
            <Link href={p.url}>
              {t("打开 FlowDesk · 需登录", "Visit FlowDesk · Sign in")}
            </Link>
          )}
        </div>
      </div>
    );
  }
  return (
    <section id="projects">
      <div className="section-heading">
        <SectionTitle section="projects" t={t} />
      </div>
      <article id="knowledge" className="feature">
        {info(featured[0])}
        <ArchitecturePreview t={t} onExpand={showArchitecture} />
      </article>
      <article id="moonforge" className="feature">
        {info(featured[1])}
        <div className="gate-demo">
          <div className="eyeline">
            {t(
              "模拟提交 · 勾选文件或修改任务约束，查看门禁判定",
              "Sample patch · Change the selected files and rules to rerun the gate",
            )}
          </div>
          <Gate t={t} />
        </div>
      </article>
      <article id="flowdesk">
        {info(featured[2])}
        <Ticket t={t} />
      </article>
      {current && (
        <CaseNotes
          project={current}
          t={t}
          close={close}
          showArchitecture={showArchitecture}
        />
      )}
      <ArchitectureDialog key={hash} dialogRef={architecture} t={t} />
    </section>
  );
}
