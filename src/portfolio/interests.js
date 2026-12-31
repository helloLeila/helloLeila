// The research topic is the author's interest. The project and contribution have distinct scopes.
export const interests = [
  {
    name: "Agentic RL",
    id: "grad",
    organization: ["PostHog 旗下品牌 Gradiated", "Gradiated, a PostHog brand"],
    question: [
      "模型答对了，为什么奖励却是 0？训练和评测怎样识别同一个数的不同写法？",
      "Why can a correct answer earn zero reward? How should training and evaluation handle different ways to write the same number?",
    ],
    purpose: [
      "grad 是一套开源的模型后训练工具。开发者可以用自己的数据训练、评测和部署专用模型。",
      "grad is an open-source post-training toolkit. Developers use their own data to train, evaluate and deploy models for specific tasks.",
    ],
    summary: [
      "我修复了 GRPO 训练和离线评测共用的评分器。它原来把 1.2e3 拆成 1.2 和 3，只取 3 判分。现在模型输出和参考答案都支持科学计数法。回归测试中，1.2e3 对照 1,200 得 1 分，对照 3 得 0 分。",
      "I fixed the grader shared by GRPO training and offline evaluation. It read 1.2e3 as 1.2 and 3, then scored only the 3. It now handles exponents in both answers and references. In regression tests, 1.2e3 scores 1 against 1,200 and 0 against 3.",
    ],
  },
  {
    name: "Agentic RAG",
    id: "dspine",
    organization: ["腾讯优图实验室 · 上海交通大学 · 厦门大学", "Tencent YouTu Lab · Shanghai Jiao Tong University · Xiamen University"],
    question: [
      "在 RAG 问答中，检索结束后怎样加快答案生成？模型还在验证候选内容时，哪些字可以先显示？",
      "Once retrieval returns the evidence, how can we speed up generation? Which characters can we display while the model verifies the rest?",
    ],
    purpose: [
      "DSpine 通过推测解码加速大模型推理。草稿模型并行预测多个 token，主模型再批量验证。",
      "DSpine accelerates language model inference with speculative decoding. A draft model predicts several tokens in parallel for the main model to verify in one pass.",
    ],
    summary: [
      "我为 DSpine2 的两种 MLX 引擎接入了 Qwen4 流式输出，只把验证通过的 token 交给增量解码器。测试「A中」时，A 可以立即显示。「中」的字节分三次到达，解码器等字节齐了再输出一次，避免乱码和重复。",
      "I added Qwen4 streaming to both DSpine2 MLX engines. Only verified tokens reach the decoder. In my “A中” test, A appears immediately. The bytes for 中 arrive in three callbacks, so the decoder buffers them and prints the complete character once.",
    ],
  },
  {
    name: "Embodied AI",
    id: "ora",
    organization: ["亚马逊前沿 AI 与机器人团队（Amazon FAR）", "Amazon Frontier AI & Robotics (FAR)"],
    question: [
      "仿真结束后，只想复查部分任务的结果。哪些试验记录可以放在一起统计？",
      "After a simulation ends, which saved trials can be combined to review a subset of tasks?",
    ],
    purpose: [
      "Ora 是一个 90 亿参数的机器人控制模型，能结合相机画面和语言指令，一边控制双臂，一边推理下一步。",
      "Ora is a 9-billion-parameter model that uses camera views and language instructions to control both arms of a robot while reasoning about what to do next.",
    ],
    summary: [
      "我给仿真评测工具加了离线报告功能。比如只复查随机种子 0 和 2，程序会按任务和种子筛选记录，再核对仿真时钟等配置。记录齐全且配置一致就能重建 report.json，有冲突则指出问题文件并保留原报告。",
      "I added offline reporting to the evaluation suite. To review seeds 0 and 2, it filters saved trials by task and seed, then checks the simulation settings. Complete, consistent records are enough to rebuild report.json. If settings conflict, the tool flags the file and keeps the original report.",
    ],
  },
  {
    name: "AI infra",
    id: "cache",
    organization: ["京东探索研究院", "JD.com · Joy Future Academy"],
    question: [
      "机器人中途换了一条指令，之前两路相机拍下的图像也要重算吗？",
      "When a robot gets a new instruction, must it process the earlier frames from both cameras again?",
    ],
    purpose: [
      "AnyDive 是一套通用操作智能体框架。用户可以用语音控制电脑、手机和机器人，随时打断或修改指令。",
      "AnyDive is an agent framework for controlling computers, phones and robots by voice. Users can interrupt a task and change instructions while it runs.",
    ],
    summary: [
      "我在基准测试中加入 --stable-prefix 开关。机器人中途换目标时，程序保留首条系统消息，把新指令追加到末尾，让之前的图像和对话继续命中前缀缓存。下图对比两种做法在第 5 轮的表现。",
      "Changing the first system message on each new instruction broke the shared prefix before the first camera frame. I added --stable-prefix to keep that message and append the new goal as an event, then compared first-token latency and cache hits on turn five.",
    ],
  },
];

export const metrics = [
  {
    label: ["首个 token 耗时", "Time to first token"],
    unit: " ms",
    max: 800,
    values: [713, 197],
    explanation: [
      "保留前缀后，模型提前 516 ms 开始输出。计时到第一个 token 为止，后续生成和机器人执行动作的时间另计。",
      "The first token arrived 516 ms sooner with a stable prefix. This measures the wait for output to start and excludes subsequent generation and robot motion.",
    ],
  },
  {
    label: ["缓存命中率", "Cache hit rate"],
    unit: "%",
    max: 100,
    values: [7.2, 84.4],
    explanation: [
      "保留前缀后，缓存命中率提高了 77.2 个百分点。这一轮有更多输入可以复用之前的计算，实际节省的等待时间可以切到「首个 token 耗时」查看。",
      "The cache hit rate rose by 77.2 percentage points. More of the input could reuse earlier computation on this turn. Switch to time to first token to see the measured change in latency.",
    ],
  },
];
