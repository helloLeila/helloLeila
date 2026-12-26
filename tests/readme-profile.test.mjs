import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const readme = fs.readFileSync(new URL("../README.md", import.meta.url), "utf8");
const banner = fs.readFileSync(new URL("../assets/orbit-banner.svg", import.meta.url), "utf8");

test("profile leads with Agent engineering and research interests", () => {
  const intro = readme.split("<details>")[0];
  for (const topic of ["AI Agent 应用开发工程师", "AI Agent 开发者", "全栈开发者",
    "RAG", "AI Infra", "Harness Engineering", "Agentic RL", "Embodied AI"]) {
    assert.ok(intro.includes(topic), topic);
  }
  assert.ok(intro.includes("| 技术栈 |"));
  assert.doesNotMatch(intro, /项目选读|CubeSandbox/);
});

test("profile links to the personal website and writing", () => {
  assert.ok(readme.includes("[个人网站](https://helloleila.github.io/helloLeila/)"));
  assert.ok(readme.includes("https://juejin.cn/user/2027961840568605/posts"));
});

test("profile banner uses the updated greeting copy", () => {
  assert.match(banner, /Hi there! Happy coding &amp; enjoy your day 😊/);
});
