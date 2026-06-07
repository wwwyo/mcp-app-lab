/**
 * Lab 02 — 最小の MCP サーバー（stdio）。
 *
 * MCP Apps の核を、ベース SDK の primitive だけで体験する:
 *   - UI（HTML）を `ui://` リソースとして「事前申告」する（ホストが prefetch / 審査できる）
 *   - ツールが呼ばれたら、その UI を embedded resource として返す
 *
 * 上位ヘルパ（`text/html;profile=mcp-app` の宣言など）は MCP Apps 拡張 / `@mcp-ui/server` が提供する。
 * ここでは依存を増やさず仕組みだけを見る。
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const UI_URI = "ui://transfer/confirm";
// SEP-1865: UI リソースの mimeType は素の "text/html" ではなく
// "text/html;profile=mcp-app" でなければホストに MCP App UI として認識されない。
const UI_MIME = "text/html;profile=mcp-app";

/**
 * MCP app の UI（HTML）。本物のホストでは sandboxed iframe で描画され、
 * postMessage 上の JSON-RPC でホストにツール呼び出しを依頼する。
 */
function confirmUI(amount: number, to: string): string {
  const yen = `¥${amount.toLocaleString("ja-JP")}`;
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8" />
<style>
  body { font-family: system-ui, sans-serif; margin: 12px; }
  .card { border: 1px solid #ccc; border-radius: 8px; padding: 12px; }
  .amt { font-size: 1.4rem; font-weight: 700; }
  button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 0; background: #2563eb; color: #fff; cursor: pointer; margin-top: 8px; }
</style></head>
<body>
  <div class="card">
    <div>送金の確認</div>
    <div class="amt">${yen} → ${to}</div>
    <button id="approve">承認する</button>
  </div>
  <script>
    document.getElementById('approve').addEventListener('click', () => {
      parent.postMessage({
        jsonrpc: '2.0',
        method: 'tools/call',
        params: { name: 'execute_transfer', arguments: { amount: ${amount}, to: ${JSON.stringify(to)} } }
      }, '*');
    });
  </script>
</body></html>`;
}

const server = new McpServer({ name: "mcp-app-lab", version: "0.0.0" });

// UI テンプレートを ui:// リソースとして宣言（事前申告）
server.registerResource(
  "transfer-confirm-ui",
  UI_URI,
  { title: "Transfer confirm UI", description: "送金確認の UI テンプレート", mimeType: UI_MIME },
  async () => ({
    contents: [{ uri: UI_URI, mimeType: UI_MIME, text: confirmUI(1000, "acct_alice") }],
  }),
);

// ツール: 呼ばれると UI を embedded resource として返す
server.registerTool(
  "confirm_transfer",
  {
    title: "Confirm transfer",
    description: "送金確認のインタラクティブ UI を返す",
    inputSchema: { amount: z.number().describe("金額(円)"), to: z.string().describe("送金先") },
    // SEP-1865: この _meta が付くと、tool は「MCP App」としてホストに認識される。
    // ホストは resourceUri が指す ui:// を iframe で描画する。base SDK の primitive に
    // annotation を1個足すだけで標準に乗る（後方互換な拡張設計）。
    _meta: { ui: { resourceUri: UI_URI } },
  },
  async ({ amount, to }) => ({
    content: [
      { type: "text", text: `送金確認 UI を表示します: ¥${amount} → ${to}` },
      { type: "resource", resource: { uri: UI_URI, mimeType: UI_MIME, text: confirmUI(amount, to) } },
    ],
  }),
);

// UI から呼ばれる実行ツール（postMessage → tools/call の着地点）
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
console.error("mcp-app-lab MCP server: listening on stdio");
