# 01 — メンタルモデル

このリポジトリの背景にある考え方。Lab を触る前後に読む。

## なぜ UI か（text の限界）

チャット（text のみ）は柔軟だが、地図・座席選択・承認のような「見て・操作して・判断する」タスクに弱い。
Don Norman の枠で言うと、UI には2つの責務がある:

- **Gulf of Execution（実行の淵）** — どう操作するか。入力をガイドする。
- **Gulf of Evaluation（評価の淵）** — 何が起きたか・今どういう状態か。理解させる。

AI Agent 時代には、**操作（Execution）は AI が引き取る**。残って肥大化するのは **評価（Evaluation）** ＝ 人間が「AI のやったこと／提案」を判断する部分。
これが HITL（human-in-the-loop）review の本体。

## review で人間がやっている4つ

「AI の出力を review する」を分解すると、少なくとも4つに割れる:

| | 中身 | 自動化バイアスの効き方 |
|---|---|---|
| ① 検証 | 事実として正しいか | AI が連続で正しいと省略される |
| ② 価値判断 | 正しくても望むものか。trade-off の選択 | **最初に飛ぶ。本丸** |
| ③ 責任 | 承認＝責任が人間に移る署名行為 | 「AI がやった」で曖昧化 |
| ④ 文脈注入 | AI が知らない外部文脈を足す | — |

現行の「AI UI」は①（diff・出典を見せる）に偏り、②③が手薄。review UI の本当の仕事は「情報を綺麗に見せる」より「**②価値判断を実際に起こさせる**」こと。

## 2つの軸：trust-criticality × 決定論性

- **trust-criticality（問題側）** — そこに②③（重要な判断）が依存しているか。task の stakes が決める。**所与**。
- **決定論性（解側）** — UI が再現・監査・injection 耐性を持つか。server/host が固定 ↔ LLM がその場生成。**あなたが選ぶレバー**。

設計＝前者に後者を合わせること。ズレた2セルが故障:

|  | 決定論 | 確率（LLM 生成） |
|---|---|---|
| **trust-critical** | ✅ 整合（承認の殻） | ⚠️ 過少防御（injection で判断が乗っ取られる） |
| **non-critical** | 🟡 過剰硬直（柔軟性を無駄に殺す） | ✅ 整合（雑な補足） |

## UI を「誰が作るか」は3段階

| | 誰が作る | 性質 |
|---|---|---|
| ① 全部サーバー | 完成 HTML を送り iframe で隔離 | 自由だが危険コードを持ち込む。第三者なら UI を偽装できる |
| ② 中間（Remote DOM） | サーバーは「組み立て図」、見た目は client の部品 | サーバー＝何を出すか / client＝どう見せるか |
| ③ 全部 client / AI | サーバーはデータだけ。画面は AI が組む | 毎回変わる。injection で歪む |

**ホストが部品を握る** = ボタンやカードの実物コードが client 側にある。サーバーは名前で指差すだけで、ボタンが何をするかは変えられない（＝嘘をつかせられない）。ブラウザと Web サーバーの関係と同じ。

## MCP Apps（SEP-1865）の現在地

- **標準は ①（HTML + iframe 隔離）**。UI は `ui://` リソースとして事前申告し、ホストが prefetch / 審査 / sandbox する。`text/html;profile=mcp-app`。postMessage 上の JSON-RPC でホストと会話。
- **Remote DOM（②）は将来拡張として先送り**。これは Shopify のライブラリ（旧 remote-ui）であって、プロトコル標準ではない。mcp-ui が取り込んでいる。
- だから「独自部品で差別化する client」を作る＝**標準の外（Remote DOM 等）で自分の vertical を持つ**こと。標準を待つ必要はない、ライブラリは今ある。

## 各 Lab が体感させること

- **Lab 01** — ①の生の挙動。「サーバー UI は嘘をつける／trust-critical な write はホストが握る」を最小実演。
- **Lab 02** — MCP SDK で実サーバーを書き、MCP Inspector（実ホスト）から `ui://` を描画する。標準パスを通す。

## 参照（議論の元ネタ）

- Shneiderman & Maes, Direct Manipulation vs. Interface Agents (1997)
- Horvitz, Principles of Mixed-Initiative User Interfaces (1999)
- Amershi et al., Guidelines for Human-AI Interaction (CHI 2019)
- Bainbridge, Ironies of Automation (1983) / 自動化バイアス・承認疲労
- MCP Apps / SEP-1865, Shopify remote-dom
