import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { useState, useEffect } from "react";
import { Exam } from "../data/questions"

const PAGE_TITLES: Record<string, string> = {
  "/":          "ホーム",
  "/practice":  "コマンド学習",
  "/history":   "学習履歴",
  "/tasks":     "タスク管理",
  "/profile":          "プロフィール",
  "/settings":         "設定",
  "/questions":        "問題管理",
  "/questions/create": "問題作成",
};

// プロフィールの頭文字（将来的にIPCで取得）
const USER_INITIAL = "T";

export function AppLayout() {
  const { pathname } = useLocation();
  const [selectedExam, setSelectedExam] = useState<number>(1);
  const [exams, setExams] = useState<Exam[]>([]);
  
  useEffect(() => {
    window.electronAPI
    .getExams()
    .then(({exams}) => {
    setExams(exams);
    })
  }, [])

  const title = 
    PAGE_TITLES[pathname] ??
    (/^\/questions\/\d+\/edit$/.test(pathname) ? "問題編集" : "LinuC Lab");

  return (
    <div className="flex min-h-screen bg-app-bg text-text font-sans">
      <Sidebar exams={exams} selectedExam={selectedExam} setSelectedExam = {setSelectedExam} />

      {/* サイドバー分のオフセット */}
      <div className="ml-60 flex-1 min-h-screen flex flex-col">

        {/* ヘッダー */}
        <header className="h-16 border-b border-app-border flex items-center justify-between px-8 bg-app-bg/80 backdrop-blur-md sticky top-0 z-40">
          <h1 className="text-lg font-bold font-mono">{title}</h1>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-text-dim">Taro Yamada</span>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-success flex items-center justify-center font-bold text-sm text-app-bg">
              {USER_INITIAL}
            </div>
          </div>
        </header>

        {/* ページコンテンツ（各Routeのelementが描画される） */}
        <main className="p-8 max-w-[1100px] w-full">
          <Outlet context={{ selectedExam }} />
        </main>
      </div>
    </div>
  );
}
