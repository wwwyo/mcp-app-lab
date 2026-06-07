/**
 * Lab 03 — 実 SDK（@modelcontextprotocol/ext-apps）で MCP App を提供する stdio サーバー。
 *
 * Lab 02 は base SDK の primitive で `_meta.ui.resourceUri` と `text/html;profile=mcp-app` を
 * 手で組み立てた。ここでは ext-apps のヘルパ（registerAppTool / registerAppResource）が
 * それらを自動でやる。UI は Vite でバンドルした単一 HTML（dist/mcp-app.html）を返す。
 */
import {
  RESOURCE_MIME_TYPE,
  registerAppResource,
  registerAppTool,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { CallToolResult, ReadResourceResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

const RESOURCE_URI = "ui://transfer/confirm";
const VIEW_HTML_PATH = `${import.meta.dir}/dist/mcp-app.html`;

const server = new McpServer({ name: "mcp-app-lab-03", version: "0.0.0" });

// confirm_transfer: MCP App tool。_meta.ui と mimeType はヘルパが面倒を見る。
registerAppTool(
  server,
  "confirm_transfer",
  {
    title: "Confirm transfer",
    description: "送金確認のインタラクティブ UI を返す",
    inputSchema: { amount: z.number(), to: z.string() },
    _meta: { ui: { resourceUri: RESOURCE_URI } },
  },
  async ({ amount, to }): Promise<CallToolResult> => ({
    content: [{ type: "text", text: `送金確認 UI: ¥${amount} → ${to}` }],
    structuredContent: { amount, to },
  }),
);

// UI 本体（バンドル済み単一 HTML）を ui:// リソースとして返す。
registerAppResource(
  server,
  "transfer-confirm-ui",
  RESOURCE_URI,
  { mimeType: RESOURCE_MIME_TYPE },
  async (): Promise<ReadResourceResult> => ({
    contents: [
      { uri: RESOURCE_URI, mimeType: RESOURCE_MIME_TYPE, text: await Bun.file(VIEW_HTML_PATH).text() },
    ],
  }),
);

// execute_transfer: UI のボタンから呼ばれる実行 tool（UI を持たないので base SDK の registerTool）。
server.registerTool(
  "execute_transfer",
  {
    title: "Execute transfer",
    description: "送金を実行する（このラボではログのみ）",
    inputSchema: { amount: z.number(), to: z.string() },
  },
  async ({ amount, to }) => ({
    content: [{ type: "text", text: `✓ 送金実行: ¥${amount.toLocaleString("ja-JP")} → ${to}` }],
  }),
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("mcp-app-lab-03 MCP server: listening on stdio");
