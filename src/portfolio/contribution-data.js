import { workflows } from "./content.js";
import { featured } from "./featured.js";
import { interests } from "./interests.js";

// Each project points to its own public pull requests in pulls.json.
export const upstream = [
  {
    id: "air",
    repo: "Tencent/WePocketModel",
    stars: 1311,
    title: ["跨页比较为什么漏掉了第 7 页？", "Why was page 7 missing?"],
    copy: [
      "我为腾讯 WePocketModel 开发了 AirGapDocRAG。用户可以直接问本地文档里的图表。设备只需常驻一个 2B 模型，我让它依次完成页面检索、证据重排和带页码的回答。",
      "I built AirGapDocRAG for WePocketModel. One resident 2B model retrieves pages, reranks evidence and answers chart questions with page references, all on the device.",
    ],
    field: "Visual RAG",
    detail: [
      "有一道题需要从第 7 页读显存占用，再和第 10 页的耗电量一起比较。MLX 给第 7 页打了 0.4971 分，刚好低于 0.50 的门槛。系统只拿到了耗电数据，因而拒答。",
      "One question requires memory figures on page 7 and battery use on page 10. On MLX, page 7 scored 0.4971, just below the 0.50 cutoff. With only battery data in hand, the system abstained.",
    ],
    result: [
      "同一组 9 道双语题，CUDA 答对 9 道，MLX 答对 8 道。把阈值调到 0.45 能恢复这道题的对照。要改默认值，还需要检查无关页面会不会一起入选。",
      "CUDA passed nine of nine bilingual cases. MLX passed eight. Lowering the cutoff to 0.45 recovered this comparison. I would check for unrelated pages before changing the default.",
    ],
  },
  {
    id: "sdk",
    repo: "TencentCloud/CubeSandbox",
    stars: 13794,
    title: [
      "断开输出流后，怎样重新接上原进程？",
      "Reconnect to the original background process",
    ],
    copy: [
      "接口测试需要先启动 Web 服务，同步调用却会一直等服务退出。我给 Python、Node.js 和 Go SDK 提交了后台命令管理的实现。启动后先返回句柄，断线时保留进程，再用同一沙箱里的 PID 重新订阅输出。",
      "A synchronous command blocks the next API test until the web server exits. My SDK proposal for Python, Node.js and Go returns a process handle and lets clients subscribe again by PID inside the same sandbox.",
    ],
    link: "#read/sdk",
    label: ["三端 SDK 实现笔记", "SDK notes"],
    field: "Cloud Sandbox",
    detail: [
      "三个 SDK 需要共同回答一个问题。断开输出时，究竟是释放客户端连接，还是终止沙箱里的服务？我把两种操作分开，断开后保留进程。重连前先核对沙箱和进程 ID，避免误把快照回滚前的进程当成当前服务。",
      "Disconnecting closes the client stream while leaving the process alive. Before reconnecting, check that the PID still belongs to the same sandbox, especially after a snapshot restore.",
    ],
    result: [
      "在这次提交里，我还把 Go 的标准输入限定在 Start 调用中，并为 Python 前台命令补了超时参数传递的测试。",
      "I limited Go stdin support to Start and added a test for timeout forwarding on Python foreground calls.",
    ],
  },
  {
    id: "cache",
    repo: "jd-opensource/AnyDive",
    stars: 1069,
    title: [
      "机器人中途换了指令，之前的图像还要重算吗？",
      "Can earlier frames stay cached after a new instruction?",
    ],
    copy: [
      "机器人已经看过两路相机画面，这时用户换了目标。如果把新目标写回第一条系统消息，后面相同的图像和对话也很难命中前缀缓存。我在 AnyDive 里加入 --stable-prefix，把新指令作为事件追加在末尾。",
      "When a new goal replaces the system message, subsequent images and messages lose their shared prefix. I added --stable-prefix to append goals as events instead.",
    ],
    link: "#benchmark",
    label: ["对照实验数据", "Compare metrics"],
    field: "Multimodal inference",
    detail: [
      "在一次本地 vLLM 冷启动对照中，第 5 轮的命中率从 7.2% 提高到 84.4%，首个 token 的等待时间从 713 ms 缩短到 197 ms。这组数字记录的是同一轮对照。",
      "In one local cold-start vLLM comparison, turn-five cache hits rose from 7.2% to 84.4% and time to first token dropped from 713 ms to 197 ms.",
    ],
    result: [
      "后续的 PR #16 把问题延伸到任务执行中。机器人收到语音打断时，如何暂停、恢复，并根据阶段调整推理强度？",
      "In PR #16 I proposed phase-aware reasoning, pausing and resuming when a spoken instruction interrupts the task.",
    ],
  },
  {
    id: "guardrail",
    repo: "alibaba/open-guardrail",
    stars: 311,
    title: [
      "Go 客户端如何识别矛盾的策略响应？",
      "Spot inconsistent policy responses in Go",
    ],
    copy: [
      "我先补了只读查询接口，让调用方在执行前看到当前生效的策略。根据维护者反馈，我又加了一层返回值校验。服务端如果同时返回「策略已停用」和策略 ID，客户端会直接报错。",
      "I added a read-only policy lookup. Following maintainer feedback, I added response validation that rejects a disabled policy carrying a policy ID.",
    ],
    field: "Go SDK",
    detail: [
      "比如返回体写着 enabled 为 false，却同时带着 policyId。只检查 HTTP 状态会把这次查询当作成功。我在 Go SDK 里把策略状态、策略 ID 和版本放在一起核对，遇到矛盾就把错误交给调用方。",
      "A successful HTTP response can still pair enabled=false with a policy ID. I validate state, ID and revision together and surface inconsistencies to the caller.",
    ],
    result: [
      "回归测试还覆盖了策略版本为空、未知的执行模式和来源缺失，确保正常的停用响应仍能通过。",
      "The regression suite covers missing revisions, unknown modes and missing selection sources while preserving valid disabled results.",
    ],
  },
  {
    id: "vision",
    repo: "antgroup/ai-vision",
    stars: 119,
    title: [
      "同一个用户，为什么会话列表少了记录？",
      "Keep session filters consistent across ID types",
    ],
    copy: [
      "同一个 ID 可能以数字 42 或字符串 “42” 出现。我统一了分组和筛选时的转换规则，又修复了预编译查询里布尔值 false 漏掉记录的问题，让列表与筛选结果按同一种 ID 比对。",
      "I normalized numeric and string IDs for both grouping and filtering and fixed prepared queries that missed records for a boolean false ID.",
    ],
    field: "Trace observability",
    detail: [
      "第二次修复落在预编译查询上。布尔值 false 和字符串「false」应该匹配同一组记录，但首字母大写的「False」是另一个文本 ID。简单地把所有值都转成小写，会把不同用户合并。",
      "In prepared queries, boolean false and the string “false” identify the same records. The string “False” is a different ID. Lowercasing everything would merge distinct users.",
    ],
    result: [
      "我用这三种输入分别检查等值筛选和集合筛选，确认列表和筛选器对同一条记录给出一致的结果。",
      "I checked both equality and set membership with these values so the filters agree with the session list.",
    ],
  },
  {
    id: "dspine",
    repo: "Tencent/DSpine",
    stars: 432,
    title: [
      "流式输出时，一个汉字被拆成了两次回调",
      "Stream complete Chinese characters",
    ],
    copy: [
      "我给两种 MLX 引擎的 Qwen4 生成路径接入增量解码。只处理已经验证的 token，保留尚未完整的字符。等后续片段到齐，再把这个字一次交给客户端。",
      "I connected incremental decoding to both Qwen4 MLX engines. Verified tokens feed the decoder, which buffers partial characters until it can emit them exactly once.",
    ],
    field: "Speculative decoding",
    detail: [
      "我用「A中」做回归测试。A 可以立刻输出，后面的「中」会被拆成多次回调。解码器先攒下不完整的字节，等字符齐了再输出，避免读者先看到乱码，随后又看到重复内容。",
      "My regression test splits the bytes in “A中” across callbacks. A can appear immediately. The decoder holds incomplete bytes until it can emit 中 once.",
    ],
    result: [
      "命令行还有一个容易忽略的边界。下游只想收到模型回答，因此诊断信息需要单独输出。下游关闭管道后，生成端也要停止写入。",
      "The CLI keeps diagnostics separate from the answer and stops writing when the consumer closes the pipe.",
    ],
  },
  {
    id: "ora",
    repo: "amazon-far/Ora",
    stars: 1027,
    title: [
      "仿真已经关掉，如何重建评测报告？",
      "Rebuild a report after shutting down the simulator",
    ],
    copy: [
      "我把已保存的试验结果接回无界面评测流程。选中的任务和随机种子都有记录时，可以直接在本地重建 report.json，保留原来的过滤条件，省去重新启动仿真工作进程的步骤。",
      "I added offline report generation from saved trials. When the selected tasks and seeds are complete, the suite rebuilds report.json without launching simulation workers.",
    ],
    field: "Embodied AI · Evaluation",
    detail: [
      "假设一次评测已经留下三份记录，这次只选随机种子 0 和 2。我会先按请求筛掉 1，再核对剩余记录的运行配置。这样重新统计时，其他试验不会混进报告。",
      "With three saved runs and seeds 0 and 2 selected, the report skips seed 1 and checks the remaining runs for matching configurations.",
    ],
    result: [
      "如果混入不同的仿真时钟配置，程序会指出冲突的记录，保留原报告。测试还检查了记录齐全时不会启动仿真进程。",
      "When simulation clocks conflict, the tool identifies the offending file and preserves the previous report. A regression test also checks that a complete selection never starts a worker.",
    ],
  },
  {
    id: "grad",
    repo: "Gradiated/grad",
    stars: 1749,
    title: [
      "科学计数法被拆开后，奖励给错了答案",
      "Correct scientific notation in numerical rewards",
    ],
    copy: [
      "GRPO 训练和评测共用的 final_number 评分器曾把 1.2e3 拆成两个数，只取最后的 3。我把指数纳入数值解析，同时处理模型答案和参考值，让训练奖励和离线评测都按 1200 判分。",
      "The shared final_number grader read 1.2e3 as two numbers and took 3. I fixed exponent parsing for both model answers and references so GRPO rewards and evaluations score it as 1200.",
    ],
    field: "Agentic RL · GRPO",
    detail: [
      "我给评分器补了成对的测试。模型输出 1.2e3，参考答案是 1,200 时应得 1 分。只把参考答案换成 3，结果就应是 0 分。这样可以同时检查漏判和误判。",
      "I paired two tests. An answer of 1.2e3 should receive 1 against 1,200 and 0 against 3. Together they catch both missed matches and false positives.",
    ],
    result: [
      "参考答案也可能被程序写成科学计数法。为此，我还核对了小数、带符号的指数和数值溢出，确保训练与评测沿用相同规则。",
      "I also covered decimal references, signed exponents and overflow because reference answers can themselves use scientific notation.",
    ],
  },
];

// Preserve the editorial order within each group, regardless of the PR sync order.
const shownElsewhere = new Set(
  [...featured, ...workflows, ...interests].map(({ id }) => id),
);
export const primaryContributions = upstream.filter(({ id }) => !shownElsewhere.has(id));
export const foldedContributions = upstream.filter(({ id }) => shownElsewhere.has(id));
