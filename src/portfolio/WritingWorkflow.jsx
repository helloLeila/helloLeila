import { Fragment, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { account } from "./content";
import "./writing-workflow.css";

const examples = [
  {
    skill: "HumanWrite", slug: "humanwrite",
    heading: ["项目改稿", "Editing"],
    purpose: [
      "从项目记录里找出我负责的功能，再用一次用户操作说明它的作用。",
      "Check the project record to explain my part and what changed for the user."
    ],
    before: ["推进工程化落地与验证。", "Drove implementation and validation."],
    after: [
      "我负责在差旅表单之间传递行程信息。用户只改目的地时，表单会保留出发日期。",
      "I passed trip details between forms. If you change only the destination, the next form keeps your original departure date."
    ],
  },
  {
    skill: "Scene Explain", slug: "scene-explain",
    heading: ["源码讲解", "Code walkthroughs"],
    purpose: [
      "跟着一次请求读代码，讲清程序从哪里取值，又改了哪些字段。",
      "Follow one request through the code to show where values come from and which ones change."
    ],
    before: ["前端根据上下文动态更新表单。", "The form updates based on context."],
    after: [
      "用户说「晚一天出发」。前端按 sceneCode 加载表单，读出「5 月 1 日去深圳」，只把日期改成 5 月 2 日。",
      "The user says “leave a day later.” The app uses sceneCode to load the May 1 trip to Shenzhen and changes only the date to May 2."
    ],
  },
  {
    skill: "PR Submit", slug: "pr-submit",
    heading: ["PR 说明", "Pull requests"],
    purpose: [
      "按仓库惯例说明本次代码改动，附上维护者能复查的测试用例。",
      "Match the repository’s style and give reviewers a regression test that demonstrates the fix."
    ],
    before: ["修复了 grad 评分器的数字解析问题。", "Fixed number parsing in the grad scorer."],
    after: [
      "评分器曾把 1.2e3 误读成 3。修复后，模型输出 1.2e3，参考答案为 1200 时得 1 分，为 3 时得 0 分。",
      "The scorer read 1.2e3 as 3. After the fix, the same output scores 1 against a reference of 1200 and 0 against a reference of 3."
    ],
  },
  {
    skill: "study-skill", repo: "study-skill",
    heading: ["知识速通", "Crash course"],
    purpose: [
      "学新概念、读论文或写代码时，我会让 AI 先出一道题，再根据我的回答举例讲解我没弄懂的地方。等我能用自己的话讲清原题的思路，AI 会换个条件继续追问，看看我能不能举一反三。",
      "Whether I’m learning a concept, reading a paper or tracing code, the AI starts with a question. If I get stuck, it explains that step with an example and asks me to try again. Once I can explain my reasoning, it changes one condition and asks a follow-up."
    ],
    prompt: [
      "结合当前项目源码，带我掌握 Agent 的任务调度与失败恢复机制",
      "Teach me how the agent schedules tasks and recovers from failures using this project’s source code."
    ],
    source: "tongtong · test_tool_dispatcher.py:103",
    dialogue: [
      [["AI 提问", "AI asks"], [
        "同一计划里，三个任务调用同一个工具。前两个并发查询「retry」，第三个用第一个返回的「retry」再查。首次调用超时，重试一次成功。工具实际调用了几次？",
        "Three tasks in one plan use the same tool. Two query “retry” concurrently. The third uses the first task’s output, also “retry”, as its query. The first call times out and the retry succeeds. How many calls reach the tool?"
      ]],
      [["我的回答", "My answer"], [
        "三个任务各调一次，再加一次重试，一共 4 次。",
        "One call per task plus one retry makes four."
      ]],
      [["源码纠错", "Code review"], [
        "你把每个任务都算成了一次调用。ToolDispatcher 让同名同参的请求共用一把异步锁。先拿到锁的任务重试成功后写入缓存，另一个任务拿到锁时就能直接读缓存。第三个任务的查询词相同，也命中缓存。",
        "You counted a call for every task. ToolDispatcher uses one async lock per tool name and argument set. The first lock holder retries and caches the result. The waiting task reads it once it acquires the lock. The third task has the same query, so it hits the cache too."
      ]],
      [["原题重答", "My retry"], [
        "只有先拿到锁的任务调用了工具。首次超时，重试成功，共 2 次。其余两个任务都复用了结果。",
        "Only the first lock holder calls the tool. One timeout and one successful retry make two calls. Both other tasks reuse the result."
      ], "skill-result"],
      [["深入追问", "Follow-up"], [
        "如果去掉异步锁，只保留结果缓存，还能保证并发请求去重吗？",
        "If we remove the lock and keep only the cache, can we still guarantee that concurrent requests share one execution?"
      ]]
    ],
  },
];

function keepValues(text) {
  return text.split(/(5 月 [12] 日|[01] 分|1\.2e3|sceneCode|深圳|用户只改目的地时|May [12])/g).map((part, i) =>
    i % 2 ? <span className="writing-value" key={i}>{part}</span> : part
  );
}

function StudyPrompt({ prompt, t }) {
  const command = useRef(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2400);
    return () => clearTimeout(timer);
  }, [message]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(command.current.textContent);
      setMessage(t("已复制", "Copied"));
    } catch {
      if (!command.current) return;
      const range = document.createRange();
      range.selectNodeContents(command.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setMessage(t("请手动复制", "Copy manually"));
    }
  }

  return (
    <button
      type="button"
      className="study-prompt"
      onClick={copyPrompt}
      title={t("复制指令", "Copy prompt")}
      aria-label={t("复制输入指令", "Copy prompt") + " $study " + prompt}
    >
      <span className="prompt-label">
        {t("输入指令", "Prompt")}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1" />
        </svg>
        <span role="status">{message}</span>
      </span>
      <span ref={command}><strong>$study</strong>{" "}{prompt}</span>
    </button>
  );
}

export function WritingWorkflow({ flow, t }) {
  const [pinned, setPinned] = useState(null);

  useEffect(() => {
    if (!pinned) return;
    function clear(event) {
      if (event.key === "Escape") setPinned(null);
    }
    document.addEventListener("keydown", clear);
    return () => document.removeEventListener("keydown", clear);
  }, [pinned]);

  function toggle(skill) {
    setPinned((current) => current === skill ? null : skill);
  }

  return (
    <>
      <h3>{t(...flow.headline)}</h3>
      <p>{t(...flow.summary)}</p>
      <div className="writing-examples">
        {examples.map(({ skill, slug, repo, heading, purpose, prompt, source, dialogue, before, after }, index) => (
          <div
            key={skill}
            className="writing-example"
            data-pinned={pinned === skill || undefined}
            onClick={(event) => {
              if (event.target.closest("a, button") || !window.getSelection()?.isCollapsed) return;
              toggle(skill);
            }}
          >
            <div className="skill-intro">
              <h4>
                <button
                  type="button"
                  className="skill-number"
                  aria-label={t(`高亮 ${skill} 示例`, `Highlight ${skill} example`)}
                  aria-pressed={pinned === skill}
                  title={pinned === skill ? t("取消固定", "Unpin") : t("固定高亮", "Pin highlight")}
                  onClick={() => toggle(skill)}
                >
                  {index + 1}
                </button>
                <a href={repo ? account + repo : account + flow.repo + "/blob/main/" + slug + "/SKILL.md"} target="_blank" rel="noopener noreferrer">
                  {skill}<Icon name="external" size={13} />
                </a>
                <span>{t(...heading)}</span>
              </h4>
              <p>{t(...purpose)}</p>
              {prompt && <StudyPrompt key={t(...prompt)} prompt={t(...prompt)} t={t} />}
              {source && <p className="study-source">{source}</p>}
            </div>
            <dl>
              {(dialogue ?? [
                [["改写前", "Before"], before],
                [["改写后", "After"], after, "skill-result"],
              ]).map(([label, text, className]) => (
                <Fragment key={label[0]}>
                  <dt className={className}>{t(...label)}</dt>
                  <dd>{keepValues(t(...text))}</dd>
                </Fragment>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}
