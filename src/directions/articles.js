import { cases } from "./shared.js";

export const github = "https://github.com/helloLeila";
export const juejin = "https://juejin.cn/user/2027961840568605";
export const sandbox = "https://github.com/TencentCloud/CubeSandbox/pull/2807";
export const airgap = "https://github.com/Tencent/WePocketModel/pull/25";
export const labArm = github + "/LabArm";

// Local reading notes link to the author's original posts. Dates refer to the originals.
export const articles = [
  {
    id: "sdk", topic: "Agent 工程", cover: "cube", series: "CubeSandbox 下篇",
    title: "CubeSandbox 三端 SDK 的后台命令与进程重连",
    originalTitle: "AI Infra 云沙箱实践（下）：CubeSandbox 三端 SDK 后台进程管理的设计与实现",
    date: "2026-12-17", post: "7720160295808761865",
    lead: "我给 CubeSandbox 的 Python、Node.js 和 Go SDK 增加了后台命令管理。客户端断开输出流后，服务进程继续运行。重连时，SDK 用原沙箱里的 PID 重新订阅输出。",
    sections: [
      ["启动服务与接口测试", "我用启动 Web 服务、请求接口、关闭服务这三条命令检查 SDK。同步调用会一直等服务退出，后面的请求发不出去。改用后台启动后，第一条调用先返回进程句柄，接口测试就能继续。"],
      ["断开输出流，保留进程", "Python 和 Node.js 支持后台运行选项，Go 通过 Start 返回句柄。connect(pid) 需要原沙箱实例和仍在运行的进程。回滚快照后，先核对进程状态，再决定是否重新连接。"],
      ["Go 的 stdin 和 Python 的超时参数", "Go 的 Run 只返回命令结果，调用方拿不到可写句柄。对等待读取输入的命令开放 stdin 会阻塞执行，因此我把这个选项限定在 Start 上。Python 端另外补了前台调用透传 request_timeout 的回归测试。"]
    ],
    links: [["上游讨论与修订 · #2807", sandbox], ["上篇 · 部署与快照", "#read/vm"]]
  },
  {
    id: "vm", topic: "Agent 工程", cover: "cube", series: "CubeSandbox 上篇",
    title: "在腾讯云 CVM 上部署 CubeSandbox 并验证快照回滚",
    originalTitle: "AI Agent 云沙箱实践（上）：CubeSandbox 底层概念、CVM 部署与快照验证",
    date: "2026-12-17", post: "7720160567352131610",
    lead: "我在腾讯云 CVM 上部署 CubeSandbox，写入文件后创建快照。分别修改原实例和克隆实例，再回滚原实例，逐一检查文件内容。",
    sections: [
      ["从宿主机查起", "应用安装完，模板构建仍然依赖底层环境。我的部署记录从内核、虚拟化能力和文件系统开始，重启后先核验当前运行的内核，再检查模板能否正常构建。"],
      ["给快照留一个可观察的标记", "在原实例写入文件后创建快照，从这份快照克隆出新实例。读取文件只能证明初始状态带了过来，接下来还要单独修改一侧，验证另一侧的文件内容。"],
      ["文件恢复与进程恢复", "删除文件再回滚，先检查文件内容。Agent 还可能在跟踪一条后台命令，需要单独确认原来的 PID 是否仍指向正在运行的进程。下篇记录了 SDK 重连时的处理。"]
    ],
    links: [["下篇 · 进程管理", "#read/sdk"], ["上游项目", "https://github.com/TencentCloud/CubeSandbox"]]
  },
  {
    id: "trace", topic: "Agent 工程", cover: "trace", series: "LangGraph × LangSmith",
    title: "用 LangSmith 追踪一次 LangGraph 调用",
    originalTitle: "LangSmith 教程：让 LangGraph Agent 的运行链路可观测，附配置与排坑",
    date: "2026-12-15", post: "7719353376879788059",
    lead: "同一个 session_id 写入两处。LangGraph 用 configurable.thread_id 恢复会话，LangSmith 用 metadata.thread_id 串联多轮请求。",
    sections: [
      ["在应用里发起请求", "排查一次回答为什么走错分支时，我先在应用里发出能复现问题的消息，再去 LangSmith 按会话找这一次运行。根运行下面能看到节点先后顺序、模型调用和各自的输入输出。"],
      ["检查点与追踪记录共用会话标识", "调用图时，把同一个 session_id 写进 configurable.thread_id 和 metadata.thread_id。前者让 LangGraph 从对应的检查点恢复状态，后者给追踪记录标上会话，方便把几轮调用放到一起看。"],
      ["找不到链路时", "先核对当前工作区与服务配置是否一致，再检查 Agent 路由和旧 Project 路由有没有混用。修改环境配置后重启服务，发一条新消息，观察它落在哪个工作区。"]
    ],
    links: [["会话实现", github + "/KnowledgeAgenticRAG/blob/HEAD/backend/app/services/chat_service.py"], ["意图路由笔记", "#read/router"]]
  },
  {
    id: "router", topic: "Agent 工程", cover: "files", series: "Tool Use",
    title: "一次差旅预订请求的意图路由排查",
    originalTitle: "意图识别技术选型：Embedding 路由 + LLM Function Calling 混合",
    date: "2026-11-14", post: "7707745381978734611",
    lead: "知识助手曾把差旅预订分到了联网搜索。我把制度查询、行程预订和两者混合的请求放到一起，比较向量路由与工具调用的判定结果。",
    sections: [
      ["先看问题在哪一步被分错", "用户要办差旅，执行却进入了联网搜索。即使搜索返回了相关内容，后面的预订工具也没有机会运行。复盘时，先把用户原话和意图路由的输出放到一起看。"],
      ["按意图组织例句", "日常说法变化大时，可以把多种表述归到同一意图下，通过向量相似度召回。困难在于，查差旅制度和按制度预订含有许多相同的词，两个意图的例句可能靠得很近。"],
      ["在工具调用前保留一次判断", "我在选型中把常规表达交给向量分类，需要推导的请求交给模型。实际执行还有程序约束。在知识助手里，复合请求可以携带制度上下文进入差旅节点，检查行程后再等待用户确认。"]
    ],
    links: [["差旅工具实现", github + "/KnowledgeAgenticRAG/blob/HEAD/backend/app/nodes/travel_booking_node.py"], ["检索节点笔记", "#read/search"]]
  },
  {
    id: "arm", topic: "Embodied AI", cover: "arm", series: "LabArm · 部署篇",
    title: "π₀.₅ VLA 真机部署与动作分块执行",
    originalTitle: "从零到「机械臂会放试管」：π0.5 VLA 真机部署完全指南(第二节）",
    date: "2026-10-05", post: "7692852483446472730",
    lead: "B601-DM 每次向推理端发送双路图像和关节状态。π₀.₅ 返回 50 × 7 的动作序列，控制端以 30 Hz 逐帧执行，在两次预测之间重新采集观测。",
    sections: [
      ["从观测到动作块", "在 LabArm 的试管取放任务中，视觉语言动作模型（VLA）结合任务指令、双路相机图像和机械臂关节状态预测动作。控制端采集观测，推理端加载 π₀.₅ 基座与 LoRA 适配器，沿用训练时的归一化统计量，再把输出还原到控制端的尺度。"],
      ["50 × 7 的返回值", "每行对应一帧的七个动作量。本机以每秒 30 帧的设定依次发送，50 帧理论上约占 1.67 秒。当前脚本走完这一块才重新读状态、发起下一次请求，块与块之间会出现等待。这里的 1.67 秒只计执行时间。"],
      ["先检查模型有没有用到画面", "在驱动硬件前，固定状态，分别给真图和灰图，检查返回的动作形状、范围与变化。如果两次结果几乎相同，先回到图像输入和预处理。之后再接入真实观测做干跑，逐层核对关节方向与尺度。"]
    ],
    links: [["上篇 · 遥操作与采集", "#read/train"], ["LabArm 评估脚本", labArm + "/blob/HEAD/eval_pi05_offline.py"]]
  },
  {
    id: "train", topic: "Embodied AI", cover: "arm", series: "LabArm · 训练篇",
    title: "π₀.₅ VLA 遥操作数据采集与 LoRA 微调",
    originalTitle: "具身智能系列之从零到「机械臂会放试管」：π0.5 VLA 真机部署完全指南【第一节】",
    date: "2026-10-05", post: "7692743066845003785",
    lead: "我用主臂的动作作训练标签，把从臂的关节状态和相机画面作为观测。LoRA 微调和真机部署共用一份字段映射和归一化统计量。",
    sections: [
      ["一段示范里的两种数据", "操作者带动 leader，follower 跟随。采集时用 leader 给出动作标签，用 follower 的真实关节状态和相机画面构成观测。即使两条手臂走得很接近，这两组值也承担不同角色。"],
      ["沿着部署时的输入检查字段", "真机推理时只能拿到当前状态和相机画面。核对数据集时，先看这些字段能否和部署端逐一对齐，再看动作与观测的时间关系。"],
      ["把统计量和权重一起带走", "LoRA 适配器保存微调得到的增量。还需要保留同一批数据的统计量，推理时才能沿用训练的归一化约定，并把预测转换回控制端使用的尺度。"]
    ],
    links: [["下篇 · 真机控制", "#read/arm"], ["LabArm", labArm]]
  },
  {
    id: "memory", topic: "工作流", cover: "files", series: "Agent Memory",
    title: "Agent 记忆与跨会话交接：从 Obsidian 到 MemoHub",
    originalTitle: "使用Obsidian+Codex配置个人知识库｜含AI 自动化知识库工作流搭建",
    date: "2026-06-16", post: "7651879292133490697",
    lead: "我把网页剪藏和项目笔记放进 Obsidian，让 Codex 从本地资料里查出处。站内笔记补充了后来用 MemoHub 交接 Anki 插件测试的记录。",
    sections: [
      ["先留下原始上下文", "网页剪藏、外部笔记和定期整理的资料进入 Obsidian 后，可以让 Codex 在本地笔记里查找相关记录。反复使用的整理和写作规则再提取成 Skill。"],
      ["后来在 MemoHub 里遇到的交接问题", "给 Anki 补词时，桌面脚本验证了新词导入，插件只验证了重复词跳过。我把执行入口、输入和观察结果留在任务记录里，把自动摘要单独保存。"],
      ["一个待做的记忆评测", "给同一条记录加上一句较新的摘要「生词同步已验证」。分别让接手的 Agent 只读摘要、同时读原始记录，检查它能否提出用插件导入一条全新生词。按入口和测试数据分别计分。"]
    ],
    links: [["Anki 插件实现", github + "/anki-addon-manually-sync-saladict-from-chrome-to-anki/blob/HEAD/sync.py"]]
  },
  {
    id: "search", topic: "Agent 工程", cover: "files", series: "Agentic RAG",
    title: "拆开 LangGraph 的知识检索节点",
    originalTitle: "从0开始学AI智能体开发框架LangGraph----知识检索节点模块（含python具体实现代码）",
    date: "2026-05-21", post: "7641743586414641161",
    lead: "同一条差旅制度查询会因员工权限得到不同的候选文档。我在召回时传入 current_user，重排后再按 chunk_id 还原引用的父段落和页码。",
    sections: [
      ["在召回时带上身份", "同一条报销制度查询，用户能看的文件范围可能不同。检索节点传入已经认证的 current_user，在召回时按 ACL 限定候选。"],
      ["项目实现中的上下文", "关键词和向量召回通过 RRF 融合，再用原问题重排。短引用便于展示，判断相关性还需要完整语境。评分前按 chunk_id 对齐父块，恢复对应页码和分数。"],
      ["生成后再检查一次", "示例条款写明上限 500 元，回答却带着正确页码写成 800 元。引用编号检查能通过，金额溯源仍会触发重写。如果 800 元出现在另一个城市的条款里，还需要进一步判断适用条件。"]
    ],
    links: [["评分节点", cases.rag.source], ["结果校验", cases.rag.link]]
  },
  {
    id: "sse", topic: "前端", cover: "trace", series: "Vue 3 · SSE",
    title: "Vue 3 流式问答中的 SSE 接收与逐字渲染",
    originalTitle: "SSE AI问答实现打字机效果实践-vue3版",
    date: "2025-04-28", post: "7497845763147792393",
    lead: "SSE 一次可能送来整段文本，页面按自己的节奏逐字显示。每一轮回复单独维护待显示的内容，连接结束后继续显示余下的文字。",
    sections: [
      ["两种节奏", "SSE 把服务端产生的内容分段送到浏览器。一次收到的文本可以很长，界面逐字显示又有自己的节奏。排查时先看网络事件，再看前端消费这段文本的速度。"],
      ["让内容回到对应的消息", "同一页里有多轮问答时，新增内容需要更新对应的回复。网络结束时如果仍有文字等待展示，界面还需要处理剩下的内容。"],
      ["与 Agent 结果核验的连接", "后来的知识助手多了一种状态。草稿已经开始显示，引用核验却可能要求重写。接到 reset 后，旧草稿和仍待显示的片段都需要清掉，下一份回答才能从头开始。"]
    ],
    links: [["知识助手的重写逻辑", cases.rag.link]]
  }
];
