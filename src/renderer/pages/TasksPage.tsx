import { useState } from "react";
import { useOutletContext} from "react-router-dom"
import type { TaskStatus } from "../data/tasks";
import { useTasks } from "../hooks/useTasks";

type OutletContext = {
  selectedExam: number;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo:        "未着手",
  in_progress: "進行中",
  done:        "完了",
};

const STATUS_CLASSES: Record<TaskStatus, string> = {
  todo:        "bg-app-input text-text-dim",
  in_progress: "bg-warning/10 text-warning",
  done:        "bg-success/10 text-success",
};

const DIFFICULTY_CLASSES: Record<string, string> = {
  "入門": "bg-accent/10 text-accent",
  "初級": "bg-warning/10 text-warning",
  "中級": "bg-danger/10 text-danger",
};

export function TasksPage() {
  const {selectedExam} = useOutletContext<OutletContext>();
  const { tasks, loading, saveTasks } = useTasks(selectedExam);
  const [filter, setFilter] = useState<TaskStatus | "all">("all");

  if (loading) return (
    <div className="flex items-center justify-center h-40 text-text-dim text-sm">
      読み込み中...
    </div>
  );

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const inProgressCount = tasks.filter((t) => t.status === "in_progress").length;
  const totalCount = tasks.length;

  const filtered = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  function cycleStatus(id: number) {
    const order: TaskStatus[] = ["todo", "in_progress", "done"];
    const updated = tasks.map((t) => {
      if (t.id !== id) return t;
      const next = order[(order.indexOf(t.status) + 1) % order.length];
      return { ...t, status: next };
    });
    saveTasks(updated);
  }

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-2">タスク管理</h2>
      <p className="text-text-dim text-sm mb-7">学習課題の進捗を管理します</p>

      {/* サマリーカード */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "完了",   value: doneCount,       color: "text-success", bg: "bg-success/10" },
          { label: "進行中", value: inProgressCount,  color: "text-warning", bg: "bg-warning/10" },
          { label: "未着手", value: totalCount - doneCount - inProgressCount, color: "text-text-dim", bg: "bg-app-input" },
        ].map((s) => (
          <div key={s.label} className="bg-app-card border border-app-border rounded-xl p-5">
            <div className={`font-mono text-3xl font-extrabold ${s.color}`}>{s.value}</div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className={`inline-block w-2 h-2 rounded-full ${s.bg}`} />
              <span className="text-xs text-text-dim">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 進捗バー */}
      <div className="bg-app-card border border-app-border rounded-xl p-5 mb-6">
        <div className="flex justify-between text-xs text-text-dim mb-2">
          <span>全体進捗</span>
          <span className="font-mono font-semibold text-text">
            {doneCount} / {totalCount} 完了
          </span>
        </div>
        <div className="h-2 rounded-full bg-app-input overflow-hidden">
          <div
            className="h-full rounded-full bg-success transition-all duration-500"
            style={{ width: `${totalCount > 0 ? (doneCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* フィルタータブ */}
      <div className="flex gap-2 mb-4">
        {(["all", "todo", "in_progress", "done"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={[
              "px-4 py-1.5 rounded-full text-xs font-semibold transition-colors",
              filter === f
                ? "bg-accent text-app-bg"
                : "bg-app-card border border-app-border text-text-dim hover:text-text",
            ].join(" ")}
          >
            {f === "all" ? "すべて" : STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      {/* タスクリスト */}
      <div className="flex flex-col gap-3">
        {filtered.map((task) => (
          <div
            key={task.id}
            className="bg-app-card border border-app-border rounded-xl p-5 flex items-start gap-4"
          >
            {/* チェックボタン */}
            <button
              onClick={() => cycleStatus(task.id)}
              className={[
                "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                task.status === "done"
                  ? "border-success bg-success text-app-bg"
                  : task.status === "in_progress"
                  ? "border-warning bg-transparent"
                  : "border-app-border bg-transparent",
              ].join(" ")}
              title="クリックでステータスを変更"
            >
              {task.status === "done" && (
                <span className="text-xs font-bold leading-none">✓</span>
              )}
              {task.status === "in_progress" && (
                <span className="w-2 h-2 rounded-full bg-warning block" />
              )}
            </button>

            {/* タスク情報 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span
                  className={[
                    "text-sm font-semibold",
                    task.status === "done" ? "line-through text-text-dim" : "text-text",
                  ].join(" ")}
                >
                  {task.title}
                </span>
              </div>
              <p className="text-xs text-text-dim mb-3 leading-relaxed">{task.description}</p>
              <div className="flex items-center gap-2">
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${DIFFICULTY_CLASSES[task.difficulty] ?? ""}`}>
                  {task.difficulty}
                </span>
                <span className="text-xs text-text-dim">{task.category}</span>
              </div>
            </div>

            {/* ステータスバッジ */}
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${STATUS_CLASSES[task.status]}`}
            >
              {STATUS_LABELS[task.status]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
