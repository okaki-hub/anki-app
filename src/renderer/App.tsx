import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { HomePage } from "./pages/HomePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/*
         * AppLayout がサイドバー・ヘッダーを描画し、
         * 子Routeのコンポーネントを <Outlet /> に差し込む
         */}
        <Route element={<AppLayout />}>
          <Route path="/"          element={<HomePage />} />
          <Route path="/practice"  element={<div className="text-text-dim">Practice（未実装）</div>} />
          <Route path="/history"   element={<div className="text-text-dim">History（未実装）</div>} />
          <Route path="/tasks"     element={<div className="text-text-dim">Tasks（未実装）</div>} />
          <Route path="/profile"   element={<div className="text-text-dim">Profile（未実装）</div>} />
          <Route path="/settings"  element={<div className="text-text-dim">Settings（未実装）</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
