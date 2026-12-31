import { projects } from "./content.js";
export const featured = [
  {
    ...projects[0],
    short: ["企业知识助手", "Knowledge"],
    tags: [...projects[0].tags, "FastAPI", "Milvus", "PostgreSQL", "Vue 3"],
    summary: [
      "我基于 FastAPI 和 LangGraph 构建了企业办公智能体。系统结合多轮对话识别意图，支持制度问答、人事薪酬查询、差旅预订、联网检索与文稿生成。前端通过 SSE 实时展示执行进度、正文和引用来源。",
      "I built an enterprise assistant with FastAPI and LangGraph. It uses conversation history to route requests to policy search, HR and payroll services, travel booking, web search or document drafting. The Vue client streams progress, responses and citations over SSE.",
    ],
    capabilities: [
      {
        title: ["制度问答", "Policy questions"],
        text: [
          "系统按访问权限（ACL）和文档版本筛选资料，通过 RRF 融合 BM25 与 Milvus 向量检索结果。重排后还原完整条款和表头，标注原文页码。引用或关键数值核验失败时，模型根据反馈重写，达到重试上限后拒答。",
          "Access and version filters limit the search scope. Reciprocal rank fusion combines BM25 and Milvus results. After reranking, the system restores full clauses, table headers and page numbers. Failed citation or numeric checks trigger a rewrite. If retries run out, the assistant declines to answer.",
        ],
      },
      {
        title: ["业务办理", "Business operations"],
        text: [
          "人事薪酬查询先校验访问权限，再按角色对敏感字段脱敏。差旅服务从制度原文提取限额，拦截超预算申请。需要审批时，LangGraph 通过检查点保存进度，获批后恢复执行并携带幂等键提交订单。",
          "HR and payroll queries require authorization and mask sensitive fields by role. The travel service checks budgets against limits in the retrieved policy. When approval is required, LangGraph saves a checkpoint, resumes on approval and submits the order with an idempotency key.",
        ],
      },
      {
        title: ["任务编排", "Task orchestration"],
        text: [
          "后端校验模型拟定的计划与工具权限，按任务依赖图（DAG）并行执行独立步骤。缺少参数时暂停任务，待用户补齐后恢复。起草申请所需的条款不全时，系统最多调整两次检索计划，仍缺依据则停止起草。",
          "The backend validates the model’s plan and tool permissions, then runs independent steps in parallel using a DAG. Tasks pause for missing inputs and resume once supplied. If a draft lacks required policy evidence, the agent can replan the search twice before stopping.",
        ],
      },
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
    tagGroups: [
      {
        label: ["企业项目", "Enterprise"],
        tags: ["Spring Boot", "Java", "MySQL", "Redis", "Docker"],
      },
      {
        label: ["FlowDesk"],
        tags: ["Node.js", "SQLite", "React", "TypeScript", "Vite", "CSS Grid"],
      },
    ],
    url: "https://47.115.33.37/flowdesk/",
    summary: [
      "FlowDesk 面向企业流程管理与巡检，按审批节点分析工单积压情况，按业务流程组织咨询帖与应答记录。",
      "FlowDesk tracks backlogs at each approval step and organizes staff questions and responses by business process.",
    ],
    highlights: [
      {
        title: ["FlowDesk · 流程巡检与协作", "FlowDesk · Workflow monitoring"],
        points: [
          [
            "看板按审批节点统计待办量、超时量和平均等待时长。巡检人员定位积压节点后，可查看工单的当前处理人和办理时限，结合流转记录核对退回原因。",
            "The dashboard shows pending and overdue tickets and average wait times at each approval step. Reviewers can locate a backlog, check a ticket’s assignee and deadline, and see why it was returned.",
          ],
          [
            "员工可按流程检索历史问答，也可关联流程发帖并指定应答人。帖子审核通过后自动进入应答人的待办列表，发帖人可在原帖追问并评价答复。",
            "Staff can search past discussions by workflow or link a new question to a workflow and choose a respondent. Once approved, the post appears in the respondent’s inbox. The author can follow up and rate the reply in the same thread.",
          ],
        ],
      },
      {
        title: ["企业项目 · 决策事项管理", "Enterprise project · Decision management"],
        points: [
          [
            "负责 3 个模块共 7 项功能的前端开发与接口联调，涵盖两级待办审批和决策事项进度跟踪。设计并实现稽核分析看板，汇总展示 8 项稽核指标。",
            "I built the front end and integrated APIs for seven features across three modules, including two levels of approval and progress tracking. I also designed and built a dashboard that tracks eight audit metrics.",
          ],
          [
            "参与开发历史项目复核流程。项目经理核实并补录决策标记后，关联会议与议题，逐级提交审批。申请被退回时，可按审批意见修改并重新提交。",
            "I helped build a review workflow for past projects. Project managers can verify and flag prior decisions, link projects to meetings and agenda items, and route them for approval. They can revise and resubmit returned records.",
          ],
        ],
      },
    ],
    design: [
      "流程中心、待办列表与巡检统计共用同一份工单记录。以设备采购为例，申请退回补件期间如遇模板更新，重新提交后仍由原审批人初审。任务转发仅变更当前节点的办理人，后续预算复核与终审顺序保持不变。",
      "The workflow catalog, inbox and dashboard share a ticket record. If a purchase request comes back for a missing budget sheet, the original reviewer still gets the resubmission even if the template changed in the meantime. Reassigning the current step leaves the budget and final reviews in their original order.",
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
