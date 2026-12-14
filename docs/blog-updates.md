# 开箱接入每日更新

## 一. 启用自己的日报和活动

1. Fork `helloLeila/helloLeila`，克隆自己的 Fork，用 Codex 桌面版打开该文件夹。准备好 Python 3.12、`curl`、Git 和已登录的 GitHub CLI。GitHub 的 Actions 第一次可能需要在 Fork 中点一下启用。
2. 在该项目的 Codex 对话里发送下面这一句。仓库带了 `$blog-updates` Skill。

   ```text
   $blog-updates 初始化这个 Fork 的博客和三条每日更新定时任务。
   ```

3. 按 Codex 提示完成 GitHub 登录或项目授权。Pages 地址生成后，打开自己的首页和活动入口。三条任务应出现在项目的 Automations 面板。

如果当前会话无法调用自动化工具，在 Codex 的 Automations 页面选择这个项目，按[三个任务模板](blog-automation-prompts.md)新建，复制通用提示词与各任务的提示词。Pages 在 GitHub 仓库的 **Settings → Pages → Source → GitHub Actions** 启用，再到 **Actions → Deploy Pages → Run workflow** 手动跑首次部署。Codex 定时任务用本机环境执行，届时需要能访问项目和 GitHub。

首个部署会展示仓库已有的两份示例日报，日期保留原始值。新实例的活动从空列表开始，首轮任务完成后填入自己的来源。要换成自己的品牌，编辑首页文案和链接即可。要在已有博客上用同一套内容，可以只消费下面的接口。

## 二. 博客接口

以自己的 Pages 地址作为 `SITE_URL`。接口接受 HTTP `GET` 并直接返回 UTF-8 JSON，无客户端密钥。每份都有 `schemaVersion` 和 `updatedAt`。跨站访问取决于托管服务的 CORS 设置，也可以由博客的构建脚本读取。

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

三条自动化可独立运行。项目默认用 `data/blog-events.json` 发布活动。GitHub Actions 根据 Fork 的仓库名称推导部署路径。使用自定义域名时可在 `.env.production` 设置 `VITE_SITE_BASE_PATH=/`。

自建 CityActivi 时，可以在构建环境里设置 `BLOG_CITYACTIVI_EVENTS_URL` 为自己的公开活动 API，让导出器读取城事的已发布数据。可在 `.env.production` 设置 `VITE_EVENT_HUB_URL` 来配置首页入口。

飞书和 Server 酱是可选渠道。使用[公开通知工具包](https://github.com/helloLeila/codex-feishu-automation-kit)配置自己的凭据，把对应的 Markdown 推送命令加到任务末尾。对各渠道分开记录实际响应和投递状态。

本地验证使用 `npm ci`、`npm test`、`npm run build`。首次上线后分别检查三个 API 返回、三个任务的下次执行时间，以及自己的首页数据和活动入口。
