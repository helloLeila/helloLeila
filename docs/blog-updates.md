# 开箱接入每日更新

## 一. 启用自己的日报和活动

1. 打开[独立日更模板](https://github.com/helloLeila/blog-updates-starter)，选择 **Use this template**。克隆自己的新仓库，用 Codex 桌面版打开。
2. 在模板项目的 Codex 对话里发送下面这一句。

   ```text
   $blog-updates 初始化这个模板的站点和三条定时任务。
   ```

3. 按提示授权自己的 GitHub 仓库，在 Automations 查看三条任务。模板预览页带有标注的演示数据。首次真实更新后，相应栏目会替换成自己的内容。

模板的手动安装步骤和任务提示词见[模板说明](https://github.com/helloLeila/blog-updates-starter#readme)。下文描述本主页的接口与部署。

## 二. 博客接口

将部署站点的 Pages 地址用作 `SITE_URL`。接口接受 HTTP `GET` 并直接返回 UTF-8 JSON，无客户端密钥。每份都有 `schemaVersion` 和 `updatedAt`。跨站访问取决于托管服务的 CORS 设置，也可以由博客的构建脚本读取。

| 路径 | 数据 | 页面显示 |
| --- | --- | --- |
| `/feeds/v1/distillation.json` | `news[]` 技术蒸馏 | 取前 5 条 |
| `/feeds/v1/industry.json` | `news[]` 行业新闻 | 取前 5 条 |
| `/feeds/v1/events.json` | `events[]` 技术活动 | 按日期展示 |

React、Astro、Hugo 或其他博客都可以按同一契约读取。在部署子路径时，`SITE_URL` 要包含仓库名。

```js
const siteUrl = "https://YOUR_ACCOUNT.github.io/YOUR_REPO";
const response = await fetch(`${siteUrl}/feeds/v1/industry.json`);
if (!response.ok) throw new Error(`Feed returned HTTP ${response.status}`);
const { updatedAt, news } = await response.json();
const cards = news.slice(0, 5);
```

将 `cards` 交给博客的列表组件，用 `title`, `url`, `summaryZh` 和 `source` 渲染。活动页面使用 `startAt`, `location`, `sourceUrl` 和 `registrationUrl`。以 `updatedAt` 显示批次日期。

## 三. 推送、部署与验收

本主页的[三条自动化](blog-automation-prompts.md)可独立运行，默认用 `data/blog-events.json` 发布活动。GitHub Actions 根据仓库名称推导部署路径。使用自定义域名时可在 `.env.production` 设置 `VITE_SITE_BASE_PATH=/`。

自建 CityActivi 时，可以在构建环境里设置 `BLOG_CITYACTIVI_EVENTS_URL` 为自己的公开活动 API，让导出器读取城事的已发布数据。可在 `.env.production` 设置 `VITE_EVENT_HUB_URL` 来配置首页入口。

飞书和 Server 酱是可选渠道。使用[公开通知工具包](https://github.com/helloLeila/codex-feishu-automation-kit)配置自己的凭据，把对应的 Markdown 推送命令加到任务末尾。对各渠道分开记录实际响应和投递状态。

本地验证使用 `npm ci`、`npm test`、`npm run build`。首次上线后分别检查三个 API 返回、三个任务的下次执行时间，以及自己的首页数据和活动入口。
