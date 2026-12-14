# 个人主页的 Codex 定时任务

本文件记录个人主页使用的任务和发布命令。部署自己的站点时，请使用[独立日更模板](https://github.com/helloLeila/blog-updates-starter)及其内置任务。

每条任务由「通用提示词」和对应任务的提示词组成。维护本主页时，将 `TARGET_REPO` 填为部署仓库的 `OWNER/REPO`，将 `SITE_URL` 填为对应的 Pages 地址，包含仓库路径。

## 一. 通用提示词

按 Asia/Shanghai 的实际日期运行。只发布到 `TARGET_REPO` 的 `main`，上线地址为 `SITE_URL`。用 GitHub 仓库中的同类源文件了解上期内容。读取每个候选的公开原文，留下实际来源链接和日期。把事实与解读分开，无法核验的内容留在本地。

先将同一期 Markdown 和 JSON 保存到忽略提交的 `.blog-updates/`，按日期和类型命名。运行对应的校验命令，校验通过后加 `--publish --repo TARGET_REPO`。脚本 `committed` 时，等待 `pages.yml` 部署；部署完成后用同一个文件执行 `--verify-live --site-url SITE_URL`。`unchanged` 时记录为无变化。部署未完成或核对失败时，保留档案和提交号，报告实际状态。不要提交本地归档、提示词运行日志或任何凭据。

## 二. AI 行业热点日报

每天北京时间 **06:30**。优先核验过去 24 小时的官方公告、产品变更、开源版本、云服务和政策变化。收录至少 5 条不同来源链接的已核验条目，最重要的放在前面。如果来源覆盖扩大后仍不足，可以补近期未发布且相关的条目，逐条注明原始日期；最终仍不足 5 条时保留上一期。JSON 结构是 `updatedAt` 和 `news`。每条需要 `title`, `url`, `source`, `summaryZh`, `summaryEn`, `whyItMattersZh`, `tags`。时间戳用真实生成时刻并带 `+08:00`。校验命令为 `python3 -m scripts.publish_ai_daily <批次路径> --edition industry`。

## 三. 活动搜寻

每天北京时间 **06:50**。围绕已配置的城市搜集未来 30 天的技术活动，默认深圳、广州、香港和可远程参加的活动。优先阅读主办方、大学、社区和会议官网。核验活动标题、开办日期、地点和主办方。地点未公布但城市与活动已经核验时，在地点字段明确注明。报名地址未核验填 `null`。将来源失败与确实没有活动分开处理，来源大面积不可用时保留上期并报告。去重后发布全部合格活动，未确认候选留在 Markdown。

JSON 结构是 `updatedAt` 和 `events`。每条需要 `title`, `city`, `location`, `organizer`, `summary`, `sourceUrl`, `registrationUrl`, `startAt`。同批 `sourceUrl` 不重复。同一官方页面有多个场次时，使用可区分的官方场次链接，或把同一活动合为一条。`startAt` 可填 `YYYY-MM-DD`，有明确时间时使用带时区的 ISO 时间。校验命令为 `python3 -m scripts.publish_ai_daily <批次路径> --edition events`。

## 四. 每日蒸馏

每天北京时间 **18:00**。重点阅读 Agent 工程、推理和部署、AI Coding、检索、开源工具的原始论文、文档和工程博客。优先选择过去一天公开或明确新增的内容。结构与行业热点日报相同，至少 5 条已核验条目。区分论文实验、作者报告和建议。素材不足时按行业日报的补充和保留规则执行。周五可根据最近七天的本地蒸馏归档另外生成深度周报，留在本地。校验命令为 `python3 -m scripts.publish_ai_daily <批次路径> --edition distillation`。
