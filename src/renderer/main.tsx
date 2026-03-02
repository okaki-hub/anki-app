import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// ============================================================
// エントリーポイント
// ============================================================

/**
 * Reactアプリのマウント処理
 *
 * 流れ:
 *   index.html の <div id="root"> を取得
 *       ↓
 *   createRoot() でReactのルートを作成
 *       ↓
 *   <App /> コンポーネントをマウント
 */

/**
 * マウントポイントの取得
 * - index.html の <div id="root"> に対応する
 * - 存在しない場合は起動時エラーとして即時クラッシュさせる
 */
const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error(
    '[main.tsx] Mount target <div id="root"> not found in index.html',
  );
}

/**
 * createRoot()
 * - React 18 の新しいレンダリングAPI
 * - React 17 以前の ReactDOM.render() の後継
 * - Concurrent Mode（並行レンダリング）が有効になる
 */
const root = createRoot(rootElement);

/**
 * StrictMode
 * - 開発時のみ有効（本番ビルドでは無効化される）
 * - コンポーネントを意図的に2回レンダリングして副作用のバグを検出する
 * - 非推奨APIの使用を警告する
 */
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
