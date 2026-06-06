/**
 * labs/ 配下を配信するだけの最小静的サーバー。依存ゼロ（Bun だけ）。
 * Lab の host.html を実際のブラウザで開いて iframe + postMessage の挙動を体感するために使う。
 */
const ROOT = `${import.meta.dir}/labs`;
const PORT = Number(process.env.PORT) || 5319;

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    const file = Bun.file(ROOT + path);
    if (await file.exists()) return new Response(file);
    return new Response("Not found", { status: 404 });
  },
});

console.log(`mcp-app-lab viewer → http://localhost:${server.port}`);
