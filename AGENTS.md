# mcp-app-lab

MCP Apps（MCP サーバーが返すインタラクティブ UI / SEP-1865）を、手を動かして理解するための学習用リポジトリ。
最小の MCP サーバーとローカルで描画できる viewer を作り、段階的に仕組みを体感する。

## ディレクトリ構造

```
mcp-app-lab/
├── docs/
│   ├── 01-mental-model.md     背景の考え方（責務・trust-criticality・3段階・MCP Apps の現在地）
│   └── 02-real-mcp-server.md  Lab 02 の手順
├── labs/
│   ├── index.html             Lab 一覧（dev サーバーの入口）
│   └── 01-raw-mechanism/
│       └── host.html          Lab 01: 依存ゼロで iframe + postMessage を体感
├── server/
│   └── index.ts               Lab 02: MCP TypeScript SDK の stdio サーバー
├── dev.ts                     labs/ を配信する最小静的サーバー（Bun のみ）
├── mise.toml                  Bun を pin
└── bunfig.toml                exact install
```

## セットアップ

ツールは mise で管理している。

```bash
mise install          # mise.toml に従ってツールをインストール
bun install           # 依存（Lab 02 用）

bun run dev           # Lab 01 viewer → http://localhost:5319
bun run server        # MCP サーバー単体起動（stdio）
bun run inspector     # MCP Inspector で接続
bun run typecheck     # 型チェック
```

## 技術スタック

- ランタイム / パッケージマネージャ: **Bun**
- 言語: **TypeScript**
- MCP: **@modelcontextprotocol/sdk**（Lab 02）
- Lab 01 は依存ゼロ（vanilla HTML/JS + Bun の静的配信）

## 方針

- まず「仕組み」を生で触る（Lab 01）→ 実プロトコル（Lab 02）→ ホスト所有コンポーネント（Remote DOM）の順で深める
- 依存は最小に。フレームワークの抽象で仕組みを隠さない
- supply-chain: exact pin（`bunfig.toml`）、mise は `--before 7d` cooldown
