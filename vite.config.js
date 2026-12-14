// Vite 配置文件，根据运行命令切换本地开发和 GitHub Pages 的基路径。
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSourceConfigMiddleware } from "./scripts/source-config-store.mjs";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function pagesBase(repository) {
  const [owner, name] = (repository || "").split("/");
  return name && name.toLowerCase() !== `${owner.toLowerCase()}.github.io` ? `/${name}/` : "/";
}

// 返回当前环境对应的构建配置。
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, rootDir);
  const repository = process.env.GITHUB_REPOSITORY;
  const base = env.VITE_SITE_BASE_PATH || pagesBase(repository);
  const eventHub = env.VITE_EVENT_HUB_URL || (repository === "helloLeila/helloLeila" ? "http://47.115.33.37:8080/" : "");
  return {
    plugins: [
      react(),
      command === "serve" ? {
        name: "local-source-config-api",
        configureServer(server) {
          server.middlewares.use(createSourceConfigMiddleware({
            filePath: path.resolve(rootDir, "data/wechat-event-sources.json"),
          }));
        },
      } : null,
    ].filter(Boolean),
    base: command === "build" ? `${base.replace(/\/$/, "")}/` : "/",
    define: { "import.meta.env.VITE_EVENT_HUB_URL": JSON.stringify(eventHub) },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(rootDir, "index.html"),
          events: path.resolve(rootDir, "events/index.html"),
        },
      },
    },
  };
});
