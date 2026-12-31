import { projects } from "./content.js";
export const featured = [
  {
    ...projects[0],
    short: ["企业知识助手", "Knowledge"],
    summary: [
      "员工问「深圳出差一晚能报多少」，紧接着又说「那就帮我订」。我用 FastAPI 和 LangGraph 把这两步接在同一段对话里。查制度时先按员工权限筛选文档，合并关键词和向量检索的结果，再按原问题重排。",
      "An employee asks about the lodging cap in Shenzhen, then asks to book a trip. I used FastAPI and LangGraph to keep both steps in one conversation. Retrieval filters by access, merges lexical and vector hits and reranks against the original question.",
    ],
    story: [
      "最容易出错的是金额和下单时机。示例制度规定上限为 500 元，草稿却报 800 元，即使引用页码正确也要清空重写。进入预订后，系统先保存进度，等用户确认再恢复，用同一个幂等键约束重复提交。",
      "A draft quoting ¥800 against a ¥500 policy must be rewritten even if the page number is correct. Booking pauses at a checkpoint and resumes after confirmation, with an idempotency key to prevent duplicate orders.",
    ],
  },
  {
    ...projects[1],
    short: ["代码准入", "Code review"],
    summary: [
      "假设任务只要求给用户列表加个筛选项，Coding Agent 却连后端接口也改了。即使测试都通过了，这份补丁能提交吗？我用 MoonBit 写了 MoonForge，让本地提交和 PR 复检共用一套规则。每次任务开始时，程序把仓库策略和任务模板合在一起，算出能改的目录、文件数量上限和必须提交的测试材料。",
      "A coding agent changes a backend endpoint while adding a list filter. All tests pass. I built MoonForge in MoonBit to run the same checks locally and on pull requests. It combines repository policy and task constraints into allowed paths, file limits and required evidence.",
    ],
    story: [
      "我让门禁一次列出 Git Diff 里命中的全部问题，再给出一个处理顺序。先移除越界改动，再交给人审批，缺失的报告可以补交。把示例中的文件上限从 2 改成 1，就能看到哪条规则拦住了提交。",
      "The gate keeps every finding and returns one decision. Remove out-of-scope changes first, then review sensitive edits and supply missing evidence. Lower the example limit from two files to one to see the rejection.",
    ],
  },
  {
    id: "flowdesk",
    name: ["智慧流程管理巡检平台", "Workflow management & inspection"],
    short: ["流程巡检", "FlowDesk"],
    tags: ["React", "TypeScript", "Vite", "CSS Grid", "Canvas 2D", "Lucide React", "Node.js", "SQLite"],
    url: "https://47.115.33.37/flowdesk/",
    summary: [
      "以设备采购为例，申请因为缺预算清单被退回。申请人补齐材料时，部门刚好换了审批人，还发布了新版模板。这张单该回到谁的待办里？我在 FlowDesk 里把流程模板、工单实例和办理记录分开，工单发起时就记下当时的版本和审批节点。",
      "A purchase request comes back for a budget sheet. Before the applicant resubmits, the department changes reviewers and publishes a new template. In FlowDesk I separated templates, tickets and action history. Each ticket keeps the version and steps it started with.",
    ],
    story: [
      "巡检时，我先从工单统计找出积压的节点，再沿记录查看退回原因、当前处理人和办理时限。转发只改变这一环节的处理人，原处理人随即失去办理权限。两个窗口同时提交时，服务端校验版本号，提示后提交的人先核对最新状态。",
      "I use queue counts to find a bottleneck, then inspect its return reason, assignee and deadline. Reassignment transfers action rights at the current step. If two windows submit at once, the server checks the revision and asks the second reviewer to reconcile the change.",
    ],
    design: [
      "我把流程中心、待办和工单统计连到同一份工单记录。发布模板时生成新版本，已经发起的申请沿用原节点。申请退回后，申请人补充说明并重新提交。审批人可以转发当前任务，后续的预算复核和终审仍按原顺序执行。",
      "The catalog, inbox and dashboard share a ticket record. New templates affect new tickets. The applicant can resubmit a returned ticket, and a new assignee can take over the current step without bypassing the budget or final review.",
    ],
    boundary: [
      "服务端从登录会话确定操作者，在 SQLite 写事务内检查角色、节点归属和 revision。看得到历史记录的参与者也可能没有当前办理权。无权办理返回 403，版本冲突返回 409 和当前账号可见的最新状态，前端保留核对和重试的机会。",
      "The server resolves the actor from the session and checks role, assignment and revision inside a SQLite write transaction. Past participants may see the ticket without being allowed to act. A forbidden action returns 403 and a stale write returns 409 with the latest permitted view.",
    ],
    check: [
      "站内示例使用虚构成员和工单。先发布模板 v2，观察在途工单仍用 v1。再依次退回、补件、转发，核对每次操作后的待办人和流转记录。公网工作台需要独立账号，示例操作只在浏览器内生效。",
      "The example uses fictional data. Publish v2 and see the active ticket stay on v1. Return, resubmit and forward it, checking the inbox and log after each action. The live site requires an account. This simulation is local.",
    ],
    sources: [],
  },
];

// WO-1042. The walkthrough follows a single handoff from A to E.
// A return restarts review on resubmission, keeping the ticket's own assignees.
export const ticketStart = { stage: 0, version: 1, log: [] };
const ticketStages = [
  { back: 1, approve: 4 },             // 0  Initial review
  { submit: 2, withdraw: 7 },          // 1  With the applicant
  { forward: 3, approve: 4, back: 1 }, // 2  Review after resubmission
  { approve: 4, back: 1 },             // 3  Reassigned review
  { approve: 5, back: 1 },             // 4  Budget review
  { approve: 6, back: 1 },             // 5  Purchase confirmation
  {},                                 // 6  Completed
  {},                                 // 7  Withdrawn
];

function transitions(stage, reassigned) {
  if (stage === 1 && reassigned) return { submit: 3, withdraw: 7 };
  return ticketStages[stage];
}

export function ticketActions({ stage, log }) {
  return transitions(stage, log.includes("forward"));
}

// Keep the original actor and node for each entry, even after a handoff or restart.
export function ticketHistory(log) {
  let stage = ticketStart.stage;
  let reassigned = false;
  return log.map((action) => {
    const entry = { stage, action };
    stage = transitions(stage, reassigned)[action];
    if (action === "forward") reassigned = true;
    return entry;
  });
}

export function ticketStep(state, action) {
  if (action === "reset") return ticketStart;
  if (action === "publish" && state.version === 1 && state.stage < 6)
    return { ...state, version: 2 };
  const next = ticketActions(state)[action];
  return !Number.isInteger(next)
    ? state
    : { ...state, stage: next, log: [...state.log, action] };
}
