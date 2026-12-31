// Public sources and bilingual copy used by both the overview and the case views.
export const account = "https://github.com/helloLeila/";
export const rag = "KnowledgeAgenticRAG/blob/HEAD/backend/";
export const nodes = rag + "app/nodes/";
export const gate = "MoonForge/blob/HEAD/";
export const city = "http://47.115.33.37:8080/";
export const editor = "https://47.115.33.37/";
export const projects = [
  {
    id: "knowledge",
    name: ["KnowledgeAgenticRAG"],
    icon: "layers",
    tags: ["Agentic RAG", "LangGraph", "Python"],
    repo: "KnowledgeAgenticRAG",
    summary: [
      "企业知识智能体。LangGraph 将身份校验、混合检索和引用核验串入同一条执行路径。检索分数相同，内部制度和公开问题也可能走向不同的节点。",
      "An enterprise knowledge agent built on LangGraph. Identity scopes retrieval, and the same low relevance score can route a policy question and a public query to different nodes."
    ],
    design: [
      "我用 session_id 作为 LangGraph 的线程标识，通过检查点恢复对话和任务状态。检索节点传入已认证的 current_user，按 ACL 限定知识范围。重写查询后，RRF 融合关键词和向量召回结果，再按原问题重排。召回不足时可触发补检。评分前，系统按 chunk_id 等标识把短引用对齐到完整父块，补回页码和重排分数。",
      "Each session_id identifies a LangGraph thread. Checkpoints restore conversation and task state. Retrieval passes the authenticated user to the ACL filter. After query rewriting, reciprocal rank fusion combines keyword and vector hits for reranking. Low recall can trigger another search. The grader maps snippets back to parent chunks with their page and reranking score."
    ],
    boundary: [
      "评分链支持模型结构化判定。没有模型评分时，系统将最高分与 min(0.28, 0.6 / 2) 比较。未命中时，内部语境或 forbid_web_fallback 会阻止联网。生成后检查引用编号，并在原问题和证据里查找带单位的数字。失败时发送 reset，带反馈重写。默认第 3 次失败后给出保守答复。",
      "The grader supports structured model output. Without model grading, the fallback cutoff is min(0.28, 0.6 / 2). An internal cue or forbid_web_fallback blocks web search after a miss. Verification checks citation indices and looks for quantities in the query and sources. A reset clears a failed draft before regeneration. The third failure ends in a cautious response by default."
    ],
    check: [
      "以允许联网的公开查询为例，最高分为 0.27 时会转向联网搜索，达到 0.28 时直接使用检索结果。差旅审批前先校验行程。interrupt 暂停任务供人决定，取消会返回 cancelled，确认后按用户、会话、审批单与行程生成幂等键，再调用订单服务。",
      "For a public query with web access, a top score of 0.27 triggers web search. At 0.28, the agent uses the retrieved evidence. Trip checks run before travel approval. An interrupt waits for review. Cancelling returns a cancelled flag. Approval derives an idempotency key from the user, session, review and itinerary before calling the order service."
    ],
    sources: [rag + "app/agents/office_assistant_graph.py", rag + "app/chains/rag_chain.py", rag + "app/chains/grading_chain.py", nodes + "grader_node.py", nodes + "travel_booking_node.py", nodes + "hallucination_check_node.py", rag + "tests/test_knowledge_rag_node.py"]
  },
  {
    id: "moonforge",
    name: ["MoonForge"],
    icon: "branch",
    tags: ["Agent Harness", "MoonBit", "CLI"],
    repo: "MoonForge",
    summary: [
      "面向 Coding Agent 的变更门禁。我把仓库策略和任务模板编译成一次任务的有效约束，对照 Git Diff、测试命令和交付材料，区分越界拒绝、人工审批与可恢复失败。",
      "A change gate for coding agents. MoonForge combines repository policy and task templates, then checks the Git diff, command results and required artifacts to distinguish policy violations from recoverable failures."
    ],
    design: [
      "build_effective_task 展开路径组和任务目标，文件数量取模板与仓库上限的较小值。check_scope 逐项检查实际变更路径，数量等于上限时仍然合规。风险路径、文件类型、材料和命令检查分别产生违规记录，决策器汇总处理。",
      "build_effective_task expands path groups and task targets, using the stricter file limit. check_scope evaluates each changed path. A patch exactly at the limit still passes that check. Other checkers report risks, file types, artifacts and command failures to the decision builder."
    ],
    boundary: [
      "同一份补丁可以同时越界、需要审批且缺少报告。决策按 Reject、NeedHumanApproval、Retryable、Accept 的优先级合并，保留每条触发原因。先移出越界改动，再处理审批和缺失材料，每次修复后用同一套规则重查。",
      "One patch may cross scope, require review and lack a report. Reject takes precedence over NeedHumanApproval, then Retryable and Accept. All findings remain visible so the agent can remove a prohibited edit and rerun the gate before addressing review or evidence."
    ],
    check: [
      "示例复现路径、扩展名、数量、审批、命令和材料规则的子集。保留 UserList 和 UserCard，把模板上限设为 1，对照 scope_checker_test 中的超限用例。改回 2，取消测试报告，观察决策转为 Retryable。再加入 App.java，检查拒绝原因和缺失材料是否同时保留。",
      "This demo implements a subset of the gate. Keep UserList and UserCard, set the limit to 1 and compare the result with scope_checker_test. Restore 2, then remove the test report for Retryable. Add App.java and check that the rejection retains the missing artifact finding."
    ],
    sources: [gate + "src/checkers/gate.mbt", gate + "src/checkers/decision_builder.mbt", gate + "tests/unit/scope_checker_test.mbt", gate + "tests/unit/decision_builder_test.mbt", gate + "tests/integration/gate_flow_test.mbt"]
  },
  {
    id: "tongtong",
    name: ["企业智能体", "Enterprise Agent"],
    icon: "chat",
    tags: ["Agent UI", "Context Engineering"],
    summary: [
      "对话式业务前端。通过 sceneCode 选择表单，将上一轮参数、用户修订和服务返回值衔接起来，处理跨步骤的字段继承与回显。",
      "A conversational UI that selects forms by sceneCode and carries prior values, user edits and service responses across steps."
    ],
    design: [
      "前端根据 sceneCode 选出表单组件，用已有参数初始化字段。用户确认或修改表单后，业务服务返回处理结果，界面继续展示下一步。",
      "The frontend selects a form by sceneCode and populates fields from prior parameters. After the user edits or confirms, the service returns the result to the same interface."
    ],
    boundary: [
      "一次提交里会同时出现沿用的值和改过的值。检查回显时，需要对照本次提交、服务返回值和下一张表的初始值。",
      "A submission can mix inherited and edited values. To diagnose a stale field, compare the submitted values, the service response and the next form’s defaults."
    ],
    check: [
      "以下用虚构行程模拟两张表之间的参数传递。把目的地从深圳改为广州，检查下一步能否保留日期并显示新的城市。",
      "The fictional itinerary below illustrates field handoff. Change Shenzhen to Guangzhou and check the next form for the same date and the new city."
    ],
    sources: []
  }
];

export const contributions = [
  ["jd-opensource/AnyDive", 15, "2026-12-19",
    ["在指令更新时保留提示词前缀，并记录首个 token 耗时和缓存命中率。", "Preserve the prompt prefix across instruction updates and record first-token latency and cache hits."]],
  ["jd-opensource/AnyDive", 16, null,
    ["按任务阶段调节推理，支持语音打断、暂停和恢复。", "Proposed phase-aware reasoning controls with speech interruption, pause and resume."]],
  ["Tencent/WePocketModel", 25, "2026-12-09",
    ["为项目加入 AirGapDocRAG，在本地检索文档页面、检查证据并回答图表问题。", "Contributed AirGapDocRAG for local page retrieval, evidence checks and questions about charts."]],
  ["TencentCloud/CubeSandbox", 2807, null,
    ["为 Python、Node.js 和 Go SDK 补充后台命令管理，支持断开后按进程 ID 重连。", "Proposed background command management and reconnection by process ID in the Python, Node.js and Go SDKs."]]
];

export const workflowGroups = [
  {
    id: "discovery",
    heading: ["信息获取与决策", "Information and decisions"],
    items: [
      {
        id: "events", icon: "calendar",
        title: ["多源活动追踪与筛选", "Track and filter events"],
        note: ["每日", "Daily"],
        headline: ["城事 · 大湾区技术活动日历", "Tech Events Calendar"],
        summary: ["一个面向粤港澳大湾区的技术活动聚合平台，覆盖技术分享、开发者大会、学术研讨会及黑客松等活动。通过多源信息检索、内容核验、活动去重与结构化整理，提供按城市、日期及技术方向筛选的活动日历。", "CityActivi brings together tech talks, developer conferences, academic seminars and hackathons across the Guangdong–Hong Kong–Macao Greater Bay Area. It checks listings from multiple sources, removes duplicates and organizes events by city, date and topic."],
        delivery: ["自动化采集与分发", "Automation & Delivery"],
        description: ["基于 ChatGPT Schedule 构建每日自动化任务，持续追踪未来两周的技术活动，更新至 CityActivi，并同步推送至飞书、微信及个人 ChatGPT 助手「一一」。", "A daily task in ChatGPT Schedule tracks tech events over the next two weeks. It updates CityActivi and sends the same listings to Feishu, WeChat and Yiyi, my personal ChatGPT assistant."],
        repo: "ActivitySearchAndFilter/blob/HEAD/SKILL.md", calendarRepo: "CityActivi", link: city, label: ["打开城事", "Open CityActivi"]
      },
      {
        id: "briefs", icon: "news",
        title: ["AI 行业观察", "AI industry watch"],
        note: ["每日两期", "Twice daily"],
        headline: ["AI 行业观察", "AI Industry Watch"],
        summary: ["我用 Codex 跟踪模型发布、开源项目和云服务更新。早报汇总过去 24 小时的变化，傍晚的《每日蒸馏》选读论文和工程博客，附上实验条件、主要结论和原文链接。", "I use Codex to track model releases, open-source projects and cloud services. The morning brief covers the past 24 hours. The evening digest looks at experiments and findings in papers and engineering blogs, with links to the originals."],
        repo: "blog-updates-starter", link: "#daily", label: ["阅读每日精选", "Read daily picks"]
      }
    ]
  },
  {
    id: "publishing",
    heading: ["知识加工与表达", "Writing and publishing"],
    items: [
      {
        id: "writing", icon: "edit",
        title: ["技术文章写作与内容学习", "Technical writing and learning"],
        note: ["4 个 Skill", "4 skills"],
        headline: ["我怎么学新技术，又怎么把它讲清楚", "How I learn and explain new technology"],
        summary: ["我把写作和自学的方法整理成了四个 Skill。下面用差旅表单、grad 评分器和 tongtong 的工具调度测试举例。", "I turned my writing and study methods into four skills. These examples draw on a travel form, the grad scorer and a tool dispatch test in tongtong."],
        repo: "no-ai-tone-skills", link: "#work/wechat", label: ["去公众号排版", "Publishing workflow"]
      },
      {
        id: "wechat", icon: "layout",
        title: ["公众号排版与同步", "WeChat formatting and sync"],
        note: ["Markdown 转公众号", "From Markdown"],
        headline: ["Markdown 排版与公众号同步", "Markdown to WeChat"],
        summary: [
          "在个人技术写作工作流中，我将 Markdown 作为统一的内容源，通过自研编辑器完成从 Markdown 到微信公众号富文本的转换。我把代码高亮、表格样式和移动端排版规则封装为可复用的主题，目前以绿色系为主。\n实时预览、复制与草稿同步共用同一套渲染逻辑，文章修改后无需重复排版，可直接通过公众号接口同步至草稿箱。最终形成了从 Markdown 原稿到微信公众号发布的技术写作自动化闭环。",
          "I keep a single Markdown source for each technical article. I built an editor that converts it to WeChat rich text and packages code styling, tables and mobile typography into reusable themes, mostly in shades of green. Live preview, copying and draft sync share the same rendering logic. After a revision, I can send the formatted article straight to WeChat’s draft box via the API. That automates the work between writing in Markdown and reviewing the draft for publication.",
        ],
        steps: [
          [["Markdown"], ["导入 Markdown 原稿，编辑器将标题和正文转换为 HTML。", "Import the Markdown source to convert headings and body text to HTML."], ["Markdown","## Finder","<h2>Finder</h2>"]],
          [["预览排版", "Preview"], ["应用「清晰阅读」主题，切换到手机预览，核对标题、段落和配图。", "Apply the Clear Reading theme and review the headings, paragraphs and images in the mobile preview."], ["Preview","HTML + CSS","inline CSS"]],
          [["同步草稿", "Sync draft"], ["选好封面后，通过微信 API 同步至草稿箱。发布前，我在公众号后台核对封面和正文，再手动发布。", "Select a cover and sync the draft via the WeChat API. I check the cover and article in WeChat before publishing manually."], ["WeChat API","HTML + cover","draft → review"]]
        ],
        repo: "WeChat-Markdown-Convert-Editor", link: editor, label: ["公众号编辑器", "Editor (ZH)"]
      }
    ]
  },
  {
    id: "memory",
    heading: ["学习与 Agent 记忆评测", "Learning and agent memory evaluation"],
    items: [
      {
        id: "anki", icon: "layers",
        title: ["沙拉查词与 Anki 同步插件", "Saladict vocabulary + Anki add-on sync"],
        headline: ["沙拉浏览器查词与 Anki 增量同步", "Saladict and incremental sync with Anki"],
        chapters: [
          { start: 0, label: ["划词收藏", "Save"] },
          { start: 10.7, label: ["插件同步", "Sync"] },
          { start: 21.15, label: ["翻卡复习", "Review"] },
        ],
        repo: "anki-addon-manually-sync-saladict-from-chrome-to-anki/blob/HEAD/sync.py"
      },
      {
        id: "memo", icon: "database",
        title: ["Agent 跨会话记忆与任务交接", "Agent memory and handoff"],
        note: ["MemoHub", "MemoHub"],
        headline: ["MemoHub 如何把一个未完成的任务交给下个会话？", "Where should the next agent pick up?"],
        summary: ["给 Anki 补词时，桌面脚本测过导入新词，插件只测过去重。如果交接时只写「同步已验证」，接手的人很容易漏掉插件的新词测试。我用 MemoHub 分开保存执行入口、输入和实测结果，把自动摘要单独存放。Codex 或 Gemini 接手时，先读双方确认过的任务记录。", "The desktop script imported new words, but the add-on was only checked for duplicates. I use MemoHub to preserve the entry point, input and result separately from generated summaries. Codex or Gemini picks up from the last confirmed task record."],
        steps: [
          [["任务记录", "Task record"], ["在 Obsidian 里按任务写进度。会话结束时，自动摘要先单独保存。", "I track progress by task in Obsidian and store generated session summaries separately."], ["Obsidian","sync.md","script ✓ · plugin ?"]],
          [["MemoHub"], ["两边都改了同一条记录时，先比较差异，核实测试用的入口和数据。", "When both sides edit an entry, I compare changes and verify the entry point and test inputs."], ["MemoHub","plugin ? + summary ✓","diff → plugin ?"]],
          [["确认交接", "Handoff"], ["接手时读确认版。比如桌面脚本导入了新词，插件只测过去重，下一步就该在插件里试一个新词。", "Read the confirmed entry. If the desktop script imported new words but the add-on only skipped duplicates, test a new word in the add-on next."], ["Codex / Gemini","plugin ?","test: plugin + new word"]]
        ],
        link: "#read/memory", label: ["交接笔记", "Handoff notes"]
      },
      {
        id: "papers", icon: "book",
        title: ["跨会话记忆评测", "Memory evaluation"],
        note: ["识别漏测用例", "Spot missing tests"],
        headline: ["只看「同步已验证」，Agent 能发现漏测了什么吗？", "Can an agent spot a missing test after reading “Sync verified”?"],
        summary: ["桌面脚本测过新词导入，Anki 插件只测过去重。我设计了两组交接场景，一组只给接手的 Agent 看模拟摘要「同步已验证」，另一组再附上原始测试记录。两组都问同一个问题，下一步该用哪个入口、测什么词？", "The desktop script imported a new word, but the Anki add-on was only tested with duplicates. In one proposed handoff the agent sees just the simulated summary “Sync verified”. In the other it also sees the original test records. Both ask which tool and which word to try next."],
        steps: [
          [["准备记录", "Records"], ["保留桌面脚本和插件各自的测试记录，再写一条模拟摘要「同步已验证」。", "Keep the script and add-on test records separate and add the simulated summary “Sync verified”."], ["MemoHub","script + new word · add-on + duplicate","Sync verified"]],
          [["对照交接", "Handoff"], ["给两个新会话相同的问题，分别提供摘要、摘要加原始记录。记录 Agent 推荐的入口和输入。", "Ask the same question in two new sessions, one with the summary alone and one with the original records too. Record the proposed tool and input."], ["Test design","summary / summary + records","next test?"]],
          [["判定标准", "Rubric"], ["分别检查是否选择 Anki 插件、是否使用从未导入过的生词。两项都符合，才算找对了漏测用例。", "Check separately for the Anki add-on and a never-imported word. Both choices must be correct to identify the missing test."], ["Rubric","entry + input","Anki add-on + new word"]]
        ],
        link: "#work/memo", label: ["查看 MemoHub 交接记录", "MemoHub handoff"]
      }
    ]
  },
];

export const workflows = workflowGroups.flatMap((group) => group.items);

export const notes = [
  {
    id:"reliability", type:["Agent Harness"], title:["多条规则冲突时，哪一种失败应该先处理？","Which failure takes priority when policies conflict?"],
    body:["当越界改动和材料缺失同时发生时，只让 Agent 补交报告会掩盖权限问题。MoonForge 把所有违规保存在一次检查中。可以逐个移除违规，观察剩余问题怎样改变下一步动作。","Asking an agent for a report first can hide a scope violation. MoonForge preserves each finding. Remove violations one at a time and watch how the remaining findings change the next action."],
    link:"#moonforge", label:["验证决策优先级","Try policy conflicts"]
  },
  {
    id:"evidence", type:["Agentic RAG"], title:["找到相关段落，就能采信回答里的金额吗？","Does a relevant passage support every amount in an answer?"],
    body:["相关性评分决定能否进入生成，引用和数字核验发生在生成之后。当两份草稿都引用 C1，一份写 500 元，另一份写 800 元，只有前者的数字能在示例证据中找到。数值出现过也可能对应另一个城市，限定条件的匹配仍值得单独评估。","Relevance governs generation. Citation and numeric checks follow it. Two drafts cite C1, but only one amount appears in the sample evidence. Even a matching number could belong to a different city. Matching the applicable conditions is a separate evaluation problem."],
    link:"#knowledge",label:["对照检索与核验","Compare retrieval and verification"]
  },
  {
    id:"foundation",type:["Foundation Models · 长期兴趣","Foundation Models · Research interest"],
    title:["换一个基座模型，长上下文中的指令更新还有效吗？","How does a model change affect instruction updates in long contexts?"],
    body:["我想固定图像序列和工具集合，在不同模型上改变新指令的位置，分别记录目标切换是否正确、首个 token 耗时以及前缀复用率。AnyDive 的单模型记录提供了一个起点。","I would keep observations and tools fixed, vary the position of an instruction update across models and measure goal switching, time to first token and prefix reuse separately. The single-model AnyDive replay is a starting point."],
    link:"#benchmark",label:["查看单模型记录","Inspect the single-model replay"]
  },
  {
    id: "memory", type: ["Memory · 评测设计", "Memory · Evaluation design"],
    title: ["当两次测试被压缩成一句「已验证」", "What gets lost in “sync verified”?"],
    body: ["我想比较只读摘要和同时读取原始记录两种条件。给出同一段 Anki 交接记录，让 Agent 提出下一条测试。分别记录它是否选对了程序入口和测试数据，观察较新的摘要会不会盖过更具体的记录。", "I’d compare a summary alone with a summary plus the original Anki handoff. Ask for the next test, then score the choice of entry point and input separately. Does a newer summary outweigh the specific evidence?"],
    link: "#work/papers", label: ["查看评测步骤", "Evaluation steps"]
  },
  {
    id: "labarm", type: ["具身智能", "Embodied AI"],
    title: ["离线回放能告诉我们多少机械臂的动作误差？", "What can offline replay tell us about action errors?"],
    body: ["LabArm 基于 LeRobot。离线评估脚本加载 π₀.₅ 基座策略、适配器和记录的观测。我关注的问题是，哪些离线动作偏差会在真实交互里逐步累积？", "LabArm builds on LeRobot. The offline evaluation script loads the π₀.₅ base policy, an adapter and recorded observations. Which deviations would compound during physical interaction?"],
    link: account + "LabArm/blob/HEAD/eval_pi05_offline.py", label: ["评估脚本", "Evaluation script"]
  },
  {
    id: "learning", type: ["Agentic RL · 长期兴趣", "Agentic RL · Research interest"],
    title: ["Agentic RL 能让智能体学会何时重试吗？", "Can an agent learn when to retry?"],
    body: ["调用工具后迟迟收不到结果，继续等待、查询状态和重新提交各有代价。我想研究怎样用环境反馈训练这个选择，以及换一个基座模型后，策略还能保留多少。", "After a tool times out, waiting, inspecting state and resubmitting each have a cost. Can reinforcement learning use environmental feedback to learn this choice, and how well would the policy transfer to another foundation model?"]
  }
];

export const milestones = [
  [
    "MDOP",
    ["MDOP 管理运营平台", "MDOP operations platform"],
    [
      "8 个子系统共用一个入口，员工能看到哪些菜单、点击后加载哪个应用，都要与角色权限一致。我参与搭建了基于 qiankun 的门户，按菜单路径配置子应用的激活规则，还开发了租户用户查询和角色授权功能。",
      "Eight systems shared one portal. I configured qiankun to load the right app for each menu path and tied menu visibility to user roles. I also built tools for administrators to look up users within a tenant and assign roles.",
    ],
    {
      role: ["前端开发", "Frontend developer"],
      emphasis: /(8 个子系统|Eight systems|qiankun)/,
    },
  ],
  [
    "2022",
    ["DataV 运营驾驶舱与风险防控大屏", "Operations and risk dashboards in DataV"],
    [
      "我为不动产运营驾驶舱接入 SQL 数据源，为智慧党建大屏接入 API，并完成风险防控大屏的布局和接口联调。我用区域编码把地图、指标卡和排行榜关联起来，切换地区时，地图高亮区域、指标和排名同步更新。",
      "I used region codes to keep the map, metric cards and rankings in sync as viewers switched regions. I used SQL for the real estate dashboard and an API for the Party affairs dashboard. For the risk dashboard, I built the layout and tested the data connections.",
    ],
    {
      role: ["前端开发", "Frontend developer"],
      emphasis: /(区域编码|region codes)/,
    },
  ],
  [
    "2023",
    ["流程管理门户与知识专区", "Workflow portal and knowledge base"],
    [
      "我参与重构了服务 31 家省级分公司的流程管理门户，负责知识专区和讨论区的前后端开发。我用 React 和 Quill 搭建图文编辑器，接入附件上传与预览，再用 Spring Boot 实现发帖与评论接口。员工可以按流程查制度、看培训视频，也可以在讨论区提问和应答。",
      "I helped rebuild a workflow portal for 31 provincial branches. I built the knowledge base and discussion forum, using React and Quill for rich text editing, adding attachment previews and writing the publishing and comment APIs in Spring Boot. Staff could find policies and training videos by workflow and ask questions in the forum.",
    ],
    {
      role: ["前端架构 / 全栈开发", "Frontend architecture / Full-stack development"],
      emphasis: /(31 家省级分公司|31 provincial branches)/,
    },
  ],
  [
    "2024",
    ["决策管理系统与审批工作台", "Decision management and approvals"],
    [
      "同一份申请退回重提后，可能再次经过同一个审批节点。原审批人仍要能查进度，但旧待办不能再用来审批。我搭建了工作台的前端框架，也参与了后端开发。系统通过待办编码判断当前可执行的操作，按项目和流程实例查询历次审批记录。",
      "A resubmitted request can revisit the same approval step. Reviewers still need to see its progress, but their old tasks must no longer accept decisions. I built the frontend framework and contributed to backend development. The system uses the current task ID to determine which actions are available and retrieves earlier decisions by project and workflow instance.",
    ],
    {
      role: ["前端架构 / 后端开发", "Frontend architecture / Backend development"],
      emphasis: /(待办编码|current task ID)/,
    },
  ],
  [
    "2025",
    ["通通智能体 · 企业办公助手", "TongTong · Enterprise assistant"],
    [
      "我负责薪酬查询、个人信息查询、公文写作和差旅申请四个场景的 Agent 开发，通过 Spring Boot 中台对接 HR 和 OA 系统。我设计了 sceneCode 映射规则，将 Agent 从对话中提取的参数填入对应的业务表单，并统一处理 5 类 SSE 消息。员工可以在同一段对话里发起差旅申请、修改行程、提交并查看办理结果。",
      "I built TongTong’s agent workflows for payroll and employee record lookups, document drafting and travel requests. I connected the agent to HR and office systems through Spring Boot, designed the sceneCode mapping that fills forms from conversation data and unified handling for five SSE message types. Employees can start a travel request, revise the itinerary, submit it and see the result in one conversation.",
    ],
    {
      role: ["Agent 应用全栈开发", "Full-stack agent developer"],
      emphasis: /(四个场景的 Agent 开发|agent workflows|5 类 SSE 消息|five SSE message types)/,
      href: "#knowledge",
      label: ["相关项目 · 企业知识助手", "Related project · Knowledge assistant"],
    },
  ],
  [
    "2026",
    ["Agent 应用开发与技术研究", "Agent development and research"],
    [
      "围绕企业知识检索与智能体长期记忆开发了企业知识助手、跨会话记忆系统 MemoHub 等 Agent 项目，在持续参与开源项目的过程中，我逐渐将研究方向聚焦于智能体架构、模型推理和知识管理，并结合前沿论文与工程实验探索不同技术方案在实际应用中的表现与局限。",
      "My work on enterprise knowledge retrieval and long-term agent memory includes an enterprise knowledge assistant and MemoHub, a system that helps agents retain information across sessions. As I continued contributing to open source, my research interests shifted toward agent architecture, model inference and knowledge management. I draw on recent papers and hands-on experiments to understand how different approaches perform in practice and where they fall short.",
    ],
    {
      role: ["全栈工程师", "Full-stack engineer"],
      emphasis: /(企业知识助手|MemoHub|enterprise knowledge assistant)/,
      href: "#daily",
      label: ["查看每日精选", "Read the daily brief"],
    },
  ],
];

export const workLinks = [
  { type: "models", label: "Hugging Face", href: "https://huggingface.co/" },
  { type: "models", label: "Qwen", href: "https://help.aliyun.com/en/model-studio/models" },
  { type: "inference", label: "vLLM", href: "https://docs.vllm.ai/en/latest/" },
  { type: "papers", label: "arXiv", href: "https://arxiv.org/" },
  { type: "review", label: "OpenReview", href: "https://openreview.net/" },
  { type: "framework", label: "React", href: "https://react.dev/" },
  { type: "chat", label: "ChatGPT", href: "https://chatgpt.com/?temporary-chat=true" },
  { type: "blog", label: "Juejin", href: "https://juejin.cn" },
  { type: "component", label: "Ant Design", href: "https://ant.design/" },
  { type: "skills", label: "Skills", href: "https://skills.sh" },
  { type: "api", label: "OpenAI Docs", href: "https://platform.openai.com/docs" },
  { type: "build", label: "Vite", href: "https://vite.dev/guide/" },
  { type: "language", label: "MoonBit", href: "https://docs.moonbitlang.com/zh-cn/latest/pilot/moonbit-pilot/getting-started.html#model-configuration" },
  { type: "community", label: "GitHub", href: "https://github.com/helloLeila" }
];
