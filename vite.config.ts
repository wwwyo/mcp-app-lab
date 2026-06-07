import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

/**
 * Lab 03 の View（mcp-app.html + mcp-app.tsx + React + ext-apps SDK）を単一 HTML にバンドルする。
 * 出力 labs/03-mcp-apps-sdk/dist/mcp-app.html を server.ts が ui:// リソースとして返す。
 */
export default defineConfig({
  root: "labs/03-mcp-apps-sdk",
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: { input: "mcp-app.html" },
  },
});
