import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { HomePage } from "./pages/HomePage";
import { PracticeSelectPage } from "./pages/PracticeSelectPage";
import { PracticeModeSelectPage } from "./pages/PracticeModeSelectPage";
import { PracticePage } from "./pages/PracticePage";
import { ResultPage } from "./pages/ResultPage";
import { HistoryPage } from "./pages/HistoryPage";
import { TasksPage } from "./pages/TasksPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";
import { QuestionCreatePage } from "./pages/QuestionCreatePage";
import { QuestionListPage } from "./pages/QuestionListPage";
import { QuestionEditPage } from "./pages/QuestionEditPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/"                 element={<HomePage />} />
          <Route path="/practice"         element={<PracticePage />} />
          <Route path="/practice/select"  element={<PracticeSelectPage />} />
          <Route path="/practice/mode"    element={<PracticeModeSelectPage />} />
          <Route path="/practice/result"  element={<ResultPage />} />
          <Route path="/history"          element={<HistoryPage />} />
          <Route path="/tasks"            element={<TasksPage />} />
          <Route path="/profile"          element={<ProfilePage />} />
          <Route path="/settings"          element={<SettingsPage />} />
          <Route path="/questions"             element={<QuestionListPage />} />
          <Route path="/questions/create"      element={<QuestionCreatePage />} />
          <Route path="/questions/:id/edit"    element={<QuestionEditPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
