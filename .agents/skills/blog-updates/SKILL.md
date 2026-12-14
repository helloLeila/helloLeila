---
name: blog-updates
description: Set up this repository's daily AI news, AI distillation, and tech events schedules in Codex, or connect the resulting public feeds to an existing blog.
---

# Blog updates

For setup, open [the three task templates](../../../docs/blog-automation-prompts.md). Use the repository root as the Codex project.

1. Resolve `origin` to a GitHub `OWNER/REPO`. If it points to `helloLeila/helloLeila`, guide the user to fork it and open their fork. Check `python3`, `curl`, `gh`, and GitHub authentication. Verify the target repo has a `main` branch and the current GitHub user can push. If sign-in is needed, let the user complete `gh auth login --web` locally and then resume.
2. Read the fork's Pages settings with `gh api repos/OWNER/REPO/pages`. Enable GitHub Actions as the Pages source if necessary and permitted. Use the Pages `html_url`, including the project path, as `SITE_URL`. Dispatch with `gh workflow run pages.yml --repo OWNER/REPO --ref main` for the initial deployment. If API access is unavailable, give the exact Pages Settings and Actions steps from the guide and resume when the site URL is known.
3. Find the native `list_projects` and `automation_update` tools. Resolve the project for this checkout and use a model available to the user. Create each schedule as an active standalone project automation (`kind: cron`) with local execution. Set 06:30 for industry, 06:50 for events, and 18:00 for distillation in Asia/Shanghai. If the scheduler only offers local wall time, convert from Asia/Shanghai and confirm the displayed next execution time. Copy the shared prompt followed by one task section, replacing `TARGET_REPO` and `SITE_URL` in the text. If the user supplies a region, use it in the events task. Verify the resulting schedules and keep their IDs in the ignored `.blog-updates/` directory so reruns can update them. If the app finds an existing match for the same project, reuse it. When the app tools are unavailable, give the user the three complete prompts and times for manual entry in the Codex Automations screen.
4. Report the site URL, the three feed URLs, the task status, and any manual work. The public feeds need no reader credentials. For optional notifications use the [notification tool kit](https://github.com/helloLeila/codex-feishu-automation-kit) with user-supplied local credentials and add its documented commands to the relevant schedules.

For integration only, use the feed contract and example in [the setup guide](../../../docs/blog-updates.md).
