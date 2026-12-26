<p align="center">
  <img src="./assets/orbit-banner.svg" alt="Leila profile banner" width="100%" />
</p>

# Leila · AI Application Engineer

我做 AI Agent 开发，关注跨会话记忆、工具执行和任务恢复，也在机械臂上做视觉语言动作模型（VLA）的训练与部署。

[个人网站](https://helloleila.github.io/helloLeila/) · [掘金技术手记](https://juejin.cn/user/2027961840568605/posts) · [项目选读](#projects)

## 云沙箱里的进程重连

**CubeSandbox · Agent Runtime**　客户端断线后，沙箱里的 Web 服务可能还在运行。Agent 怎样接着看日志？

我为 CubeSandbox 的 Python、Node.js 和 Go SDK 提交了后台命令管理方案。用它做接口测试时，启动服务的调用会先返回进程句柄，Agent 随即就能发起测试请求。输出流中断后，只要原沙箱里的服务还在运行，就能用进程 ID 重新订阅输出。

[阅读三端 SDK 实现](https://juejin.cn/post/7720160295808761865) · [查看代码与讨论 #2807](https://github.com/TencentCloud/CubeSandbox/pull/2807)

<a id="projects"></a>

## 项目选读

| 项目 | 我做的工作 |
| --- | --- |
| [WePocketModel · #25](https://github.com/Tencent/WePocketModel/pull/25) | 为 AirGapDocRAG 实现本地文档问答，让模型能从包含图表的页面中检索证据并重排结果。 |
| [AnyDive · #15](https://github.com/jd-opensource/AnyDive/pull/15) | 调整多轮推理中图像和指令的排列顺序，让 vLLM 能复用更多前缀缓存。 |
| [KnowledgeAgenticRAG](https://github.com/helloLeila/KnowledgeAgenticRAG) | 把制度检索、权限校验和人工确认串进商旅流程，让任务能在确认后继续执行。 |
| [LabArm](https://github.com/helloLeila/LabArm) | 用 LeRobot 接入 B601-DM 机械臂，从遥操作采集到 π₀.₅ 微调，再到真机取放试管。 |
| [MoonForge](https://github.com/helloLeila/MoonForge) | 用 MoonBit 在本地提交和 CI 中检查代码改动是否超出允许范围。 |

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
