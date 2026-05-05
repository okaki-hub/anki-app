import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { HistoryEntry } from "../data/history";
import { useHistory } from "../hooks/useHistory";

type OutletContext = {
  selectedExam: number;
}

function scoreBadgeClass(score: number) {
  if (score >= 80) return "bg-success/10 text-success";
  if (score >= 60) return "bg-warning/10 text-warning";
  return "bg-danger/10 text-danger";
}

export function HistoryPage() {
  const { selectedExam } = useOutletContext<OutletContext>();
  const { history, loading } = useHistory(selectedExam);
  const [selected, setSelected] = useState<HistoryEntry | null>(null);

  if (loading) return (
    <div className="flex items-center justify-center h-40 text-text-dim text-sm">
      読み込み中...
    </div>
  );

  const totalSessions = history.length;
  const avgAccuracy = totalSessions > 0
    ? Math.round(history.reduce((sum, h) => sum + h.score, 0) / totalSessions)
    : 0;

  return (
    <div>
      <h2 className="text-2xl font-extrabold mb-2">学習履歴</h2>
      <p className="text-text-dim text-sm mb-7">過去の学習記録を確認できます</p>

      {/* サマリーカード */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "総学習回数", value: `${totalSessions}回`,      icon: "📚", color: "text-accent"   },
          { label: "平均正答率", value: `${avgAccuracy}%`,         icon: "📈", color: "text-success"  },
          { label: "総問題数",   value: `${totalSessions * 10}問`, icon: "⏱", color: "text-warning" },
        ].map((s) => (
          <div key={s.label} className="bg-app-card border border-app-border rounded-xl p-5 flex items-center gap-4">
            <div className="text-3xl">{s.icon}</div>
            <div>
              <div className={`font-mono text-2xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-text-dim mt-0.5">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 履歴テーブル */}
      <div className="bg-app-card border border-app-border rounded-xl p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-app-border text-text-dim">
                {["日付", "カテゴリ", "正解数", "スコア", "詳細"].map((h) => (
                  <th
                    key={h}
                    className={`px-3 py-2.5 font-medium ${h === "詳細" ? "text-center" : "text-left"}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr
                  key={h.id}
                  className="border-b border-app-border last:border-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-3 py-3 text-text-dim">{h.date}</td>
                  <td className="px-3 py-3">{h.category}</td>
                  <td className="px-3 py-3 font-mono">{h.correct}/{h.total}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${scoreBadgeClass(h.score)}`}>
                      {h.score}%
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <button
                      onClick={() => setSelected(h)}
                      className="text-xs text-accent hover:underline"
                    >
                      詳細を見る
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 詳細モーダル */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-app-card border border-app-border rounded-2xl p-8 w-full max-w-sm mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="text-lg font-bold">{selected.category}</div>
                <div className="text-xs text-text-dim mt-0.5">{selected.date}</div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-text-dim hover:text-text text-xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6 text-center">
              <div className="bg-app-input rounded-lg p-4">
                <div className="font-mono text-2xl font-extrabold text-success">{selected.correct}</div>
                <div className="text-xs text-text-dim mt-1">正解</div>
              </div>
              <div className="bg-app-input rounded-lg p-4">
                <div className="font-mono text-2xl font-extrabold text-danger">{selected.total - selected.correct}</div>
                <div className="text-xs text-text-dim mt-1">不正解</div>
              </div>
              <div className="bg-app-input rounded-lg p-4">
                <div className={`font-mono text-2xl font-extrabold ${scoreBadgeClass(selected.score).split(" ")[1]}`}>
                  {selected.score}%
                </div>
                <div className="text-xs text-text-dim mt-1">スコア</div>
              </div>
            </div>

            <button
              onClick={() => setSelected(null)}
              className="w-full py-2.5 rounded-lg border border-app-border text-sm text-text-dim hover:text-text transition-colors"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
