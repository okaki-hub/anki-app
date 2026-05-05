import { useEffect, useRef } from "react";
import { useNavigate, useLocation, useOutletContext } from "react-router-dom";
import { useQuestions } from "../hooks/useQuestions";
import { useHistory } from "../hooks/useHistory";
import { ProgressBar } from "../components/ProgressBar";
import type { HistoryEntry } from "../data/history";

type OutletContext = {
  selectedExam: number;
}

type AnswerResult = {
  questionId: number;
  correct: boolean;
  userInput: string | string[]; // 記述式はstring、複数選択式はstring[]でユーザーの回答を保持
};

type LocationState = {
  results?: AnswerResult[];
};

export function ResultPage() {
  const {selectedExam} = useOutletContext<OutletContext>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const { categories, questions, loading: questionsLoading } = useQuestions(selectedExam);
  const { history, loading: historyLoading, saveHistory } = useHistory(selectedExam);
  const savedRef = useRef(false);

  // セッション結果を history.json に保存（1回だけ）
  useEffect(() => {
    if (savedRef.current || questionsLoading || historyLoading || !state.results) return;
    savedRef.current = true;

    const today = new Date().toISOString().split("T")[0];

    // カテゴリ別に集計
    const byCat: Record<string, { correct: number; total: number }> = {};
    for (const r of state.results) {
      const q = questions.find((q) => q.id === r.questionId);
      if (!q) continue;
      const catId = categories.find((cat) => cat.id === q.category)?.id ?? q.category;
      if (!byCat[catId]) byCat[catId] = { correct: 0, total: 0 };
      byCat[catId].total++;
      if (r.correct) byCat[catId].correct++;
    }

    const maxId = history.length > 0 ? Math.max(...history.map((h) => h.id)) : 0;
    const newEntries: HistoryEntry[] = Object.entries(byCat).map(([cat, data], i) => ({
      id: maxId + i + 1,
      date: today,
      category: cat,
      correct: data.correct,
      total: data.total,
      score: Math.round((data.correct / data.total) * 100),
    }));

    saveHistory([...newEntries, ...history]);
  }, [questionsLoading, historyLoading]);

  if (questionsLoading || historyLoading) return (
    <div className="flex items-center justify-center h-40 text-text-dim text-sm">
      読み込み中...
    </div>
  );

  // PracticePageから渡された回答データ。直接アクセス時はダミーデータを使用
  const results: AnswerResult[] = state.results ?? questions.map((q) => ({
    questionId: q.id,
    correct: false,
    userInput: "",
  }));

  const correctCount = results.filter((r) => r.correct).length;
  const totalCount = results.length;
  const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  function scoreColor(s: number) {
    if (s >= 80) return "#34d399";
    if (s >= 60) return "#fbbf24";
    return "#f87171";
  }

  return (
    <div>
      {/* タイトル */}
      <div className="text-center mb-10">
        <div className="text-6xl mb-4">🎯</div>
        <h2 className="text-3xl font-extrabold mb-2">学習完了！</h2>
        <p className="text-text-dim text-sm">
          {totalCount} 問に回答しました
        </p>
      </div>

      {/* スコアカード */}
      <div className="bg-app-card border border-app-border rounded-xl p-8 max-w-lg mx-auto mb-6 text-center">
        <div
          className="font-mono text-7xl font-black mb-2"
          style={{ color: scoreColor(score) }}
        >
          {score}%
        </div>
        <div className="text-sm text-text-dim mb-5">正答率</div>
        <ProgressBar pct={score} color={scoreColor(score)} />

        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center p-4">
            <div className="font-mono text-2xl font-extrabold text-success">{correctCount}</div>
            <div className="text-xs text-text-dim mt-1">正解</div>
          </div>
          <div className="text-center p-4">
            <div className="font-mono text-2xl font-extrabold text-danger">{totalCount - correctCount}</div>
            <div className="text-xs text-text-dim mt-1">不正解</div>
          </div>
          <div className="text-center p-4">
            <div className="font-mono text-2xl font-extrabold text-warning">{totalCount}</div>
            <div className="text-xs text-text-dim mt-1">合計問題</div>
          </div>
        </div>
      </div>

      {/* 回答詳細 */}
      <div className="bg-app-card border border-app-border rounded-xl p-6 max-w-lg mx-auto mb-6">
        <div className="text-sm font-semibold mb-4">回答詳細</div>
        {results.map((r, i) => {
          const q = questions.find((q) => q.id === r.questionId);
          if (!q) return null;
          return (
            <div
              key={r.questionId}
              className={`flex items-start gap-3 py-3 ${i < results.length - 1 ? "border-b border-app-border" : ""}`}
            >
              {/* 正誤アイコン */}
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                style={{
                  background: r.correct ? "#065f4644" : "#7f1d1d44",
                  color: r.correct ? "#34d399" : "#f87171",
                }}
              >
                {r.correct ? "✓" : "✗"}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs text-text-dim mb-1 leading-relaxed truncate">
                  {q.question}
                </p>
                <code className="text-xs text-accent font-mono">{q.answer}</code>
                {!r.correct && r.userInput && (
                  <p className="text-xs text-danger mt-0.5">
                    あなたの回答: <code className="font-mono">{r.userInput}</code>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* アクションボタン */}
      <div className="flex gap-3 justify-center">
        <button
          onClick={() => navigate("/practice")}
          className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors font-mono"
        >
          もう一度挑戦
        </button>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-2.5 rounded-lg border border-app-border text-text text-sm hover:border-accent/50 hover:text-accent transition-colors"
        >
          ホームに戻る
        </button>
      </div>
    </div>
  );
}
