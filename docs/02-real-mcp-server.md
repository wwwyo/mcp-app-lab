# 02 — 実プロトコル（MCP サーバー）

Lab 01 は SDK 無しで仕組みだけを触った。ここでは MCP TypeScript SDK で実サーバーを書き、
実ホスト（MCP Inspector）から `ui://` リソースを描画する。

## 構成

`server/index.ts` は stdio トランスポートの MCP サーバー。提供するもの:

- **UI リソース** `ui://transfer/confirm` — `text/html` を返す（MCP Apps の UI テンプレート相当）。
- **ツール** `confirm_transfer` — 呼ばれると、上記 UI を embedded resource として返す。

> 注: SEP-1865 の上位ヘルパ（`text/html;profile=mcp-app` の宣言や `ui://` の自動 prefetch）は
> ベース SDK ではなく MCP Apps 拡張 / mcp-ui が提供する。ここでは依存を増やさず、
> ベース SDK の primitive（resource + tool + embedded resource）だけで「UI を返す」最小形を作る。
> 上位ヘルパに進むときは `@mcp-ui/server` を入れて `createUIResource()` に置き換える。

## 動かす

```bash
bun install            # 依存を入れる
bun run server         # サーバー単体起動（stdio。手動確認用）
bun run inspector      # MCP Inspector でサーバーに接続（ブラウザが開く）
```

MCP Inspector では:

1. Tools タブで `confirm_transfer` を呼ぶ
2. 返ってきた embedded resource（HTML）を確認する
3. Inspector のバージョンが MCP Apps 描画に対応していれば、UI が iframe で表示される

## 次の一歩

- `@mcp-ui/server` に置き換えて `ui://` を正式な MCP Apps リソースとして宣言する
- Lab 01 の「ホストが正データを握る」を、この実サーバー + 自前ホストで再現する
- Remote DOM（Shopify lib）でホスト所有コンポーネント版を試す
