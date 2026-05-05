import { useState } from "react";
import { useNavigate, useLocation, useOutletContext } from "react-router-dom";
import { useQuestions } from "../hooks/useQuestions";

type Mode = "order" | "mistakes";

type OutletContext = {
  selectedExam: number;
}

const MODES: { id: Mode; title: string; desc: string; icon: string; color: string }[] = [
  {
    id: "order",
    title: "追加順（ID順）",
    desc: "問題を登録した順番で出題します",
    icon: "📋",
    color: "#22d3ee",
  },
  {
    id: "mistakes",
    title: "間違えた回数が多い順",
    desc: "苦手な問題を優先して出題します",
    icon: "🎯",
    color: "#f472b6",
  },
];

export function PracticeModeSelectPage() {
  const {selectedExam} = useOutletContext<OutletContext>();
  const navigate = useNavigate();
  const location = useLocation();
  const categories= useQuestions(selectedExam).categories;
  const locationState = location.state as { categoryId?: number; startFromId?: number } | null;
  const categoryId = locationState?.categoryId ?? null;
  const startFromId  = locationState?.startFromId ?? null;
  const categoryIcon = categories.find((cat) => cat.id === categoryId)?.icon ?? "📋";
  const categoryName = categories.find((cat) => cat.id === categoryId)?.name ?? "全てのカテゴリ";
  const title = `${categoryIcon} ${categoryName}`;
  const [hoveredId, setHoveredId] = useState<Mode | null>(null);

  function handleSelect(mode: Mode) {
    navigate("/practice", { state: { mode, categoryId, startFromId } });
  }

  return (
    <div>
      <h2 className="text-2xl font-extrabold">出題形式選択</h2>
      <br />
      <p className="text-xl font-extrabold mb-4">
        {categoryId && (
          <span className="rounded-full font-semibold text-accent">
            {title}
          </span>
        )}
      </p>
       学習したい出題形式を選択してください
      <div className="grid grid-cols-2 gap-4 max-w-xl">
        {MODES.map((mode) => {
          const isHovered = hoveredId === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => handleSelect(mode.id)}
              onMouseEnter={() => setHoveredId(mode.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="bg-app-card rounded-xl p-6 text-left border transition-all duration-200"
              style={{
                borderColor: isHovered ? mode.color : "#1e293b",
                boxShadow: isHovered ? `0 0 20px ${mode.color}22` : "none",
              }}
            >
              <div className="text-4xl mb-3">{mode.icon}</div>
              <div className="text-base font-bold mb-2">{mode.title}</div>
              <div className="text-xs text-text-dim leading-relaxed">{mode.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
