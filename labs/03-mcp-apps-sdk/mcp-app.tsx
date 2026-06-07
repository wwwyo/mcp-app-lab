/**
 * Lab 03 — View 側（iframe 内）を React で書いた版。
 * @modelcontextprotocol/ext-apps/react の `useApp` が App 生成・ハンドラ登録・connect()
 * （ui/initialize 握手）をまとめて面倒みる。vanilla 版と挙動は同一で、状態管理だけ React になる。
 */
import type { App } from "@modelcontextprotocol/ext-apps";
import { useApp } from "@modelcontextprotocol/ext-apps/react";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

type Tx = { amount: number; to: string };

const yen = (n: number): string => `¥${n.toLocaleString("ja-JP")}`;

function ConfirmTransferApp() {
  // confirm_transfer の引数(amount/to)をホストから受け取る（template + data 分離）
  const [tx, setTx] = useState<Tx>({ amount: 1000, to: "acct_alice" });

  // useApp: (1) App を生成 →(2) onAppCreated でハンドラ登録 →(3) connect() で握手
  const { app, error } = useApp({
    appInfo: { name: "Transfer Confirm App", version: "1.0.0" },
    capabilities: {},
    onAppCreated: (app) => {
      app.onerror = console.error;
      app.ontoolinput = (input) => {
        const args = input.arguments ?? {};
        setTx((prev) => ({
          amount: typeof args.amount === "number" ? args.amount : prev.amount,
          to: typeof args.to === "string" ? args.to : prev.to,
        }));
      };
    },
  });

  if (error) {
    return (
      <div className="card">
        <strong>ERROR:</strong> {error.message}
      </div>
    );
  }
  if (!app) return <div className="card">接続中…</div>;

  return <ConfirmCard app={app} tx={tx} />;
}

function ConfirmCard({ app, tx }: { app: App; tx: Tx }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  // 承認 → execute_transfer を SDK 経由で呼ぶ（握手済みなので標準ホストに届く）
  const onApprove = async () => {
    setBusy(true);
    setStatus("実行中…");
    try {
      const result: CallToolResult = await app.callServerTool({
        name: "execute_transfer",
        arguments: tx,
      });
      const text = result.content?.find((c) => c.type === "text")?.text;
      setStatus(text ?? "(完了)");
    } catch (e) {
      setStatus(`エラー: ${String(e)}`);
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <div>送金の確認</div>
      <div className="amt">
        {yen(tx.amount)} → {tx.to}
      </div>
      <button onClick={onApprove} disabled={busy}>
        承認する
      </button>
      <div className="status">{status}</div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfirmTransferApp />
  </StrictMode>,
);
