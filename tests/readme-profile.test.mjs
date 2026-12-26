import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const readme = fs.readFileSync(new URL("../README.md", import.meta.url), "utf8");
const banner = fs.readFileSync(new URL("../assets/orbit-banner.svg", import.meta.url), "utf8");

test("profile links the CubeSandbox feature to the article and upstream change", () => {
  assert.ok(readme.includes("云沙箱里的进程重连"));
  assert.ok(readme.includes("https://juejin.cn/post/7720160295808761865"));
  assert.ok(readme.includes("https://github.com/TencentCloud/CubeSandbox/pull/2807"));
});

test("profile links to the personal website, writing and project section", () => {
  assert.ok(readme.includes("[个人网站](https://helloleila.github.io/helloLeila/)"));
  assert.ok(readme.includes("https://juejin.cn/user/2027961840568605/posts"));
  assert.ok(readme.includes("[项目选读](#projects)"));
  assert.ok(readme.includes('<a id="projects"></a>'));
});

test("profile banner uses the updated greeting copy", () => {
  assert.match(banner, /Hi there! Happy coding &amp; enjoy your day 😊/);
});
