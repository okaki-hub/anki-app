import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { HomePage } from "./pages/HomePage";
import { PracticeSelectPage } from "./pages/PracticeSelectPage";
import { PracticePage } from "./pages/PracticePage";
import { ResultPage } from "./pages/ResultPage";
import { HistoryPage } from "./pages/HistoryPage";
import { TasksPage } from "./pages/TasksPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/"                 element={<HomePage />} />
          <Route path="/practice"         element={<PracticePage />} />
          <Route path="/practice/select"  element={<PracticeSelectPage />} />
          <Route path="/practice/result"  element={<ResultPage />} />
          <Route path="/history"          element={<HistoryPage />} />
          <Route path="/tasks"            element={<TasksPage />} />
          <Route path="/profile"          element={<div className="text-text-dim">Profile（未実装）</div>} />
          <Route path="/settings"         element={<div className="text-text-dim">Settings（未実装）</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
