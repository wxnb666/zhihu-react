import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 监听 0.0.0.0，局域网可用本机 IP 访问，例如 http://192.168.5.59:5173
    host: true,
    port: 5173,
    proxy: {
      // 前端请求 /api/** → 本机 Express（与用 localhost 还是 192.168 打开页面无关）
      "/api": {
        target: "http://192.168.5.59:3000",
        changeOrigin: true,
        // 若后端没有 /api 前缀（例如直接 http://localhost:3000/login），取消下一行注释：
        // rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
