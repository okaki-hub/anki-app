import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { ProgressBar } from "../components/ProgressBar";
import { useQuestions } from "../hooks/useQuestions";

// ダミーの進捗率（将来的にIPC経由で取得）
const CATEGORY_PROGRESS: Record<number, number> = {
  1: 88, 2: 55, 3: 40, 4: 22, 5: 10, 6: 65,
};

type OutletContext = {
  selectedExam: number;
}

export function PracticeSelectPage() {
  const {selectedExam} = useOutletContext<OutletContext>();
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const { categories, questions, loading } = useQuestions(selectedExam);
  const parentCategories = categories.filter((cat) => cat.parentId === null);
  const childCategories = selectedGroup === null
    ? categories.filter((cat) => cat.parentId !== null)
    : categories.filter((cat) => cat.parentId === selectedGroup);

  if (loading) return (
    <div className="flex items-center justify-center h-40 text-text-dim text-sm">
      読み込み中...
    </div>
  );

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-2xl font-extrabold">試験内容選択</h2>
        <select
          value={selectedGroup ?? ""}
          onChange={(e) => setSelectedGroup(e.target.value ? Number(e.target.value) : null)}
          className="bg-app-card border border-[#1e293b] text-sm rounded-lg px-3 py-2 text-white focus:outline-none focus:border-accent"
        >
          <option value="">すべて</option>
          {parentCategories.map((pcat) => (
            <option key={pcat.id} value={pcat.id}>{pcat.icon} {pcat.name}</option>
          ))}
        </select>
      </div>

      <h3 className="text-1xl font-extrabold">
        学習したいカテゴリを選択してください
      </h3>

      <div className="grid grid-cols-3 gap-4">
        {childCategories.map((cat) => {
          const isHovered = hoveredId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => navigate("/practice/mode", { state: { categoryId: cat.id } })}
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
              <div className="text-xs text-text-dim mb-4">{questions.filter((q) => q.category === cat.id).length} 問</div>
              <ProgressBar pct={CATEGORY_PROGRESS[cat.id] ?? 0} color={cat.color} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
