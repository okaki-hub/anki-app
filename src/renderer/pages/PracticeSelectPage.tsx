import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProgressBar } from "../components/ProgressBar";
import { useQuestions } from "../hooks/useQuestions";

// ダミーの進捗率（将来的にIPC経由で取得）
const CATEGORY_PROGRESS: Record<number, number> = {
  1: 88, 2: 55, 3: 40, 4: 22, 5: 10, 6: 65,
};

export function PracticeSelectPage() {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const { categories, questions, loading } = useQuestions();

  if (loading) return (
    <div className="flex items-center justify-center h-40 text-text-dim text-sm">
      読み込み中...
    </div>
  );

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-2">問題カテゴリ選択</h2>
      <p className="text-text-dim text-sm mb-7">
        学習したいカテゴリを選択してください
      </p>

      <div className="grid grid-cols-3 gap-4">
        {categories.map((cat) => {
          const isHovered = hoveredId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => navigate("/practice", { state: { categoryId: cat.id, categoryName: cat.name } })}
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="bg-app-card rounded-xl p-6 text-left border transition-all duration-200"
              style={{
                borderColor: isHovered ? cat.color : "#1e293b",
                boxShadow: isHovered ? `0 0 20px ${cat.color}22` : "none",
              }}
            >
              <div className="text-4xl mb-3">{cat.icon}</div>
              <div className="text-base font-bold mb-1">{cat.name}</div>
              <div className="text-xs text-text-dim mb-4">{questions.filter((q) => q.category === cat.name).length} 問</div>
              <ProgressBar pct={CATEGORY_PROGRESS[cat.id] ?? 0} color={cat.color} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
