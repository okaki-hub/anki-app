import { BrowserRouter, Routes, Route } from "react-router-dom";

// ============================================================
// App コンポーネント
// ============================================================

/**
 * アプリケーションのルートコンポーネント
 *
 * 役割:
 * - React Router のセットアップ（BrowserRouter）
 * - 画面（Route）の定義
 * - 将来的にグローバルな状態管理プロバイダーをここに追加する
 *
 * sitemap.md のルート定義に対応:
 *   /           → ホーム（ダッシュボード）
 *   /practice   → コマンド学習
 *   /history    → 学習履歴
 *   /tasks      → タスク管理
 *   /profile    → プロフィール
 *   /settings   → 設定
 */
function App() {
  return (
    /**
     * BrowserRouter
     * - React Router の基盤となるコンポーネント
     * - URL の変化を検知して対応するコンポーネントを描画する
     * - Electronアプリでは hashRouter でも動作するが
     *   BrowserRouter + Viteの設定で統一する
     */
    <BrowserRouter>
      {/*
       * Routes
       * - 現在のURLに一致する最初の Route だけを描画する
       * - React Router v6 では Switch の代わりに Routes を使う
       */}
      <Routes>
        {/*
         * 各 Route は path と element を持つ
         * - path:    URLのパス
         * - element: 描画するコンポーネント
         *
         * 現時点ではプレースホルダーとして最小限のJSXを返す
         * 実装フェーズで各画面コンポーネントに置き換える
         */}
        <Route path="/" element={<div className="bg-app-bg min-h-screen text-text p-8 font-sans">Home</div>} />
        <Route path="/practice" element={<div className="bg-app-bg min-h-screen text-text p-8 font-sans">Practice</div>} />
        <Route path="/history" element={<div className="bg-app-bg min-h-screen text-text p-8 font-sans">History</div>} />
        <Route path="/tasks" element={<div className="bg-app-bg min-h-screen text-text p-8 font-sans">Tasks</div>} />
        <Route path="/profile" element={<div className="bg-app-bg min-h-screen text-text p-8 font-sans">Profile</div>} />
        <Route path="/settings" element={<div className="bg-app-bg min-h-screen text-text p-8 font-sans">Settings</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
