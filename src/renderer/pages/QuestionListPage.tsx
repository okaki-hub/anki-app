import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useQuestions } from "../hooks/useQuestions";

type OutletContext = {
  selectedExam: number;
}

export function QuestionListPage() {
    const {selectedExam} = useOutletContext<OutletContext>();
  const navigate = useNavigate();
  const { categories, questions, loading, deleteQuestion } = useQuestions(selectedExam);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedParentCategory, setParentSelectedCategory] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const parentCategories = categories.filter((cat) => cat.parentId === null);

  if (loading)
    return (
      <div className="flex items-center justify-center h-40 text-text-dim text-sm">
        読み込み中...
      </div>
    );

  const filteredQuestions =
    selectedCategory === null
      ? questions
      : questions.filter((q) => q.category === selectedCategory);

  async function handleDelete(id: number) {
    setDeleting(true);
    try {
      await deleteQuestion(id);
    } finally {
      setDeleting(false);
      setConfirmDeleteId(null);
    }
  }

  return (
    <div>
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-extrabold">問題管理</h2>
          <p className="text-text-dim text-sm mt-1">
            {filteredQuestions.length} 問
            {selectedCategory !== null && <span> / 全 {questions.length} 問</span>}
          </p>
        </div>
        <button
          onClick={() => navigate("/questions/create")}
          className="px-5 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors font-mono"
        >
          + 問題を追加
        </button>
      </div>

      {/* カテゴリフィルター */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => {
            setParentSelectedCategory(null);
            setSelectedCategory(null);
          }}
          className={[
            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
            selectedParentCategory === null
              ? "bg-accent text-app-bg"
              : "bg-app-card border border-app-border text-text-dim hover:text-text",
          ].join(" ")}
        >
          すべて（{questions.length}）
        </button>
        {parentCategories.map((cat) => {
          return (
            <button
              key={cat.id}
              onClick={() => {
                setParentSelectedCategory(cat.id);
                setSelectedCategory(null);
              }}
              className={[
                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                selectedParentCategory === cat.id
                  ? "bg-accent text-app-bg"
                  : "bg-app-card border border-app-border text-text-dim hover:text-text",
              ].join(" ")}
            >
              {cat.icon} {cat.name}（{cat.count}）
            </button>
          );
        })}
      </div>
      <div className="flex gap-2 mb-6 flex-wrap">
        {categories
          .filter(
            (cat) => selectedParentCategory === null || selectedParentCategory === cat.parentId,
          )
          .filter((cat) => cat.parentId !== null)
          .map((cat) => {
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={[
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
                  selectedCategory === cat.id
                    ? "bg-accent text-app-bg"
                    : "bg-app-card border border-app-border text-text-dim hover:text-text",
                ].join(" ")}
              >
                {cat.icon} {cat.name}（{cat.count}）
              </button>
            );
          })}
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="bg-app-card border border-app-border rounded-xl p-12 text-center text-text-dim text-sm">
          {selectedCategory === null
            ? "問題がありません。「問題を追加」から作成してください。"
            : "このカテゴリに問題はありません。"}
        </div>
      ) : (
        <div className="bg-app-card border border-app-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-app-border text-text-dim text-xs">
                <th className="text-left px-4 py-3 w-12">ID</th>
                <th className="text-left px-4 py-3 w-28">カテゴリID</th>
                <th className="text-left px-4 py-3 w-16">難易度</th>
                <th className="text-left px-4 py-3">問題文</th>
                <th className="text-center px-4 py-3 w-20">回答数</th>
                <th className="text-center px-4 py-3 w-20">ミス数</th>
                <th className="text-right px-4 py-3 w-44">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuestions.map((q) => (
                <tr
                  key={q.id}
                  className="border-b border-app-border/50 last:border-b-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-4 py-3 text-text-dim font-mono">{q.id}</td>

                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-accent/10 text-accent">
                      {q.category}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={[
                        "inline-block px-2 py-0.5 rounded-full text-xs",
                        q.difficulty === "初級"
                          ? "bg-success/10 text-success"
                          : q.difficulty === "中級"
                            ? "bg-warning/10 text-warning"
                            : "bg-danger/10 text-danger",
                      ].join(" ")}
                    >
                      {q.difficulty}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-text max-w-0">
                    <p className="truncate">{q.question}</p>
                  </td>

                  <td className="px-4 py-3 text-center font-mono text-sm text-text-dim">
                    {q.answer_count ?? 0}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <span
                      className={[
                        "inline-block px-2 py-0.5 rounded-full text-xs font-mono font-semibold",
                        q.fail_count === 0
                          ? "text-text-dim"
                          : q.fail_count < 5
                            ? "bg-warning/10 text-warning"
                            : "bg-danger/10 text-danger",
                      ].join(" ")}
                    >
                      {q.fail_count}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    {confirmDeleteId === q.id ? (
                      /* 削除確認 */
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs text-danger">削除しますか？</span>
                        <button
                          onClick={() => handleDelete(q.id)}
                          disabled={deleting}
                          className="px-2.5 py-1 rounded text-xs bg-danger text-white hover:bg-danger/80 transition-colors disabled:opacity-50"
                        >
                          削除
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded text-xs border border-app-border text-text-dim hover:text-text transition-colors"
                        >
                          戻る
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() =>
                            navigate("/practice", {
                              state: {
                                mode: "order",
                                startFromId: q.id,
                                categoryId: selectedCategory !== null ? selectedCategory : null,
                              },
                            })
                          }
                          className="px-3 py-1 rounded text-xs border border-app-border text-text-dim hover:text-success hover:border-success/50 transition-colors"
                        >
                          解く
                        </button>
                        <button
                          onClick={() => navigate(`/questions/${q.id}/edit`)}
                          className="px-3 py-1 rounded text-xs border border-app-border text-text-dim hover:text-accent hover:border-accent/50 transition-colors"
                        >
                          編集
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(q.id)}
                          className="px-3 py-1 rounded text-xs border border-app-border text-text-dim hover:text-danger hover:border-danger/50 transition-colors"
                        >
                          削除
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
