# mcp-app-lab

MCP Apps（サーバーが返すインタラクティブ UI）を、手を動かして理解するための実験場。

## Getting Started

```bash
mise install      # Bun を入れる（mise.toml に従う）
bun install       # 依存を入れる（Lab 02 用。Lab 01 は依存不要）
```

### Lab 01 — 生の仕組み（依存ゼロ）

```bash
bun run dev       # → http://localhost:5319  （PORT 環境変数で変更可）
```

ブラウザで開き、Lab 01 を触る。`sandbox` iframe + `postMessage` で
「サーバーの UI は嘘をつける／ホストが信頼を握る」を体感する。

### Lab 02 — 実プロトコル（MCP サーバー）

```bash
bun run inspector # MCP Inspector でサーバーに接続
```

詳細は [`docs/02-real-mcp-server.md`](docs/02-real-mcp-server.md)。

## 背景

考え方は [`docs/01-mental-model.md`](docs/01-mental-model.md) を読む。
