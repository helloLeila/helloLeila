<p align="center">
  <img src="./assets/orbit-banner.svg" alt="Leila profile banner" width="100%" />
</p>

# Leila

<kbd>AI Agent 应用开发工程师</kbd>　<kbd>AI Agent 开发者</kbd>　<kbd>全栈开发者</kbd>

我擅长把复杂的业务流程做成能跨会话执行的 AI Agent。从前端交互、后端服务到模型推理，我尤其关注三个问题：Agent 依据什么做决定、哪些操作需要人确认、任务中断后怎样安全地继续。

## Harness Engineering

- **上下文与跨会话记忆**　把已确认的决策、验证记录和待办事项按任务组织。新会话接手时，Agent 可以沿着摘要回查原始记录，判断哪些步骤还需要验证。
- **Agentic RAG**　按用户权限限定检索范围，对候选文档重排，再核对回答中的引用和数字，让业务结论能追溯到原文。
- **工具调用与任务恢复**　把需要用户确认的操作设为工作流暂停点，保存参数和执行状态。用户确认后，从暂停处继续执行。
- **执行边界与自动验收**　把仓库规则和任务要求转成可执行的检查，对照 Git diff、测试结果和交付物，决定拒绝变更、转人工审批、允许重试或通过验收。

## 技术兴趣

- **Agentic RL**　工具调用超时后，Agent 如何从执行反馈中学会何时等待、查询状态或重试？学到的策略能否迁移到不同的基座模型？
- **Embodied AI · 具身智能**　从机械臂遥操作采集、π₀.₅ 微调到真机部署，我关注视觉语言动作模型（VLA）的预测误差如何在连续控制中累积。
- **AI Infra · 推理优化**　我研究多轮视觉推理中的前缀缓存复用，关注指令更新后的任务切换准确率和首个 token 延迟。

[个人网站](https://helloleila.github.io/helloLeila/) · [掘金技术手记](https://juejin.cn/user/2027961840568605/posts)

<details>
<summary>技术栈 · Agent、检索与全栈工程</summary>

<a id="skill-map"></a>


### Agent 与检索

<p>
  <a href="https://docs.langchain.com/oss/python/langchain/overview"><kbd>🦜 LangChain</kbd></a>
  <a href="https://docs.langchain.com/oss/python/langgraph/overview"><kbd>🔀 LangGraph</kbd></a>
  <a href="https://milvus.io/"><kbd>🗄️ Milvus</kbd></a>
  <a href="https://docs.langchain.com/oss/python/deepagents/retrieval"><kbd>📚 RAG</kbd></a>
  <a href="https://milvus.io/docs/multi-vector-search.md"><kbd>🔎 混合检索</kbd></a>
  <a href="https://docs.langchain.com/oss/python/langchain/tools"><kbd>🛠️ Tool Calling</kbd></a>
  <a href="https://developers.openai.com/api/docs/guides/function-calling"><kbd>⚙️ Function Calling</kbd></a>
</p>

### Frontend

<p>
  <a href="https://react.dev/"><kbd>⚛️ React 18</kbd></a>
  <a href="https://vuejs.org/"><kbd>💚 Vue 3</kbd></a>
  <a href="https://www.typescriptlang.org/"><kbd>🔷 TypeScript</kbd></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><kbd>🟨 JavaScript ES6+</kbd></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/HTML"><kbd>🧱 HTML5</kbd></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/CSS"><kbd>🎨 CSS3</kbd></a>
  <a href="https://echarts.apache.org/"><kbd>📊 ECharts</kbd></a>
  <a href="https://ant.design/"><kbd>🧩 Ant Design</kbd></a>
  <a href="https://sass-lang.com/"><kbd>💠 Sass</kbd></a>
  <a href="https://lesscss.org/"><kbd>🔹 Less</kbd></a>
</p>

### Backend

<p>
  <a href="https://www.java.com/"><kbd>☕ Java</kbd></a>
  <a href="https://www.python.org/"><kbd>🐍 Python</kbd></a>
  <a href="https://fastapi.tiangolo.com/"><kbd>⚡ FastAPI</kbd></a>
  <a href="https://www.mysql.com/"><kbd>🗄️ MySQL</kbd></a>
  <a href="https://www.tencentcloud.com/products/cos"><kbd>☁️ Tencent COS</kbd></a>
  <a href="https://www.docker.com/"><kbd>🐳 Docker</kbd></a>
  <a href="https://nginx.org/"><kbd>🛡️ Nginx</kbd></a>
  <a href="https://nginx.org/"><kbd>🛡️ linux</kbd></a>
</p>


### Engineering

<p>
  <a href="https://v3.umijs.org/"><kbd>🛠️ Umi 3</kbd></a>
  <a href="https://reactrouter.com/"><kbd>🧭 React Router 6</kbd></a>
  <a href="https://redux-toolkit.js.org/"><kbd>🧰 Redux Toolkit</kbd></a>
  <a href="https://dvajs.com/"><kbd>🌀 Dva</kbd></a>
  <a href="https://vite.dev/"><kbd>⚡ Vite</kbd></a>
  <a href="https://webpack.js.org/"><kbd>📦 Webpack</kbd></a>
  <a href="https://git-scm.com/"><kbd>🌿 Git</kbd></a>
  <a href="https://qiankun.umijs.org/"><kbd>🧬 qiankun</kbd></a>
</p>

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/helloLeila/helloLeila/output/github-snake-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/helloLeila/helloLeila/output/github-snake.svg" />
  <img alt="github contribution snake" src="https://raw.githubusercontent.com/helloLeila/helloLeila/output/github-snake.svg" />
</picture>
