import { useNavigate } from "react-router-dom";
import { ProgressBar } from "../components/ProgressBar";

// ダミーデータ（将来的にIPC経由で取得）
const STATS = {
  answered: 67,
  total: 112,
  accuracy: 78,
  streak: 5,
};

const CATEGORY_PROGRESS = [
  { name: "ファイル操作",   pct: 90, color: "#34d399" },
  { name: "テキスト処理",   pct: 60, color: "#fbbf24" },
  { name: "権限管理",       pct: 40, color: "#a78bfa" },
  { name: "プロセス管理",   pct: 25, color: "#f87171" },
];

const RECENT_HISTORY = [
  { id: 1, date: "2026-02-15", category: "ファイル操作", correct: 8,  total: 10, score: 80  },
  { id: 2, date: "2026-02-14", category: "テキスト処理", correct: 6,  total: 10, score: 60  },
  { id: 3, date: "2026-02-13", category: "権限管理",     correct: 9,  total: 10, score: 90  },
];

function scoreBadgeClass(score: number) {
  if (score >= 80) return "bg-success/10 text-success";
  if (score >= 60) return "bg-warning/10 text-warning";
  return "bg-danger/10 text-danger";
}

export function HomePage() {
  const navigate = useNavigate();
  const overallPct = Math.round((STATS.answered / STATS.total) * 100);

  return (
    <div>
      {/* ウェルカムメッセージ */}
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold mb-1">
          おかえりなさい、<span className="text-accent">Taro</span> さん
        </h2>
        <p className="text-text-dim text-sm">
          今日も学習を続けましょう。現在の連続学習日数:{" "}
          <strong className="text-warning">{STATS.streak}日</strong>
        </p>
      </div>

      {/* 統計カード（4つ） */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "総回答数",   value: STATS.answered,               color: "text-accent",   icon: "⌨" },
          { label: "正答率",     value: `${STATS.accuracy}%`,         color: "text-success",  icon: "✓" },
          { label: "連続日数",   value: `${STATS.streak}日`,          color: "text-warning",  icon: "★" },
          { label: "残り問題",   value: STATS.total - STATS.answered, color: "text-[#a78bfa]", icon: "≡" },
        ].map((s) => (
          <div key={s.label} className="bg-app-card border border-app-border rounded-xl p-5">
            <div className="text-2xl mb-2 font-mono">{s.icon}</div>
            <div className={`font-mono text-3xl font-extrabold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-text-dim mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 学習進捗 + クイックスタート */}
      <div className="grid grid-cols-2 gap-4 mb-6">

        {/* 学習進捗 */}
        <div className="bg-app-card border border-app-border rounded-xl p-6">
          <div className="text-sm font-semibold mb-4">学習進捗</div>

          <div className="mb-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-text-dim">全体進捗</span>
              <span className="text-accent">{overallPct}%</span>
            </div>
            <ProgressBar pct={overallPct} color="#22d3ee" />
          </div>

          {CATEGORY_PROGRESS.map((c) => (
            <div key={c.name} className="mb-3">
              <div className="flex justify-between text-xs mb-1.5 text-text-dim">
                <span>{c.name}</span>
                <span>{c.pct}%</span>
              </div>
              <ProgressBar pct={c.pct} color={c.color} />
            </div>
          ))}
        </div>

        {/* クイックスタート */}
        <div className="bg-app-card border border-app-border rounded-xl p-6">
          <div className="text-sm font-semibold mb-4">クイックスタート</div>
          <p className="text-text-dim text-sm mb-5 leading-relaxed">
            前回の続きから学習を再開するか、新しいカテゴリを選んで学習を始めましょう。
          </p>

          <button
            onClick={() => navigate("/practice")}
            className="w-full py-3.5 mb-3 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors font-mono"
          >
            &gt;_ コマンド学習を始める
          </button>
          <button
            onClick={() => navigate("/practice/select")}
            className="w-full py-3.5 rounded-lg border border-app-border text-text text-sm hover:border-accent/50 hover:text-accent transition-colors"
          >
            カテゴリを選んで学習
          </button>

          {/* 今日のヒント */}
          <div className="mt-5 p-4 bg-app-input rounded-lg text-sm">
            <div className="text-text-dim text-xs mb-1">今日のヒント</div>
            <p className="text-text leading-relaxed">
              <code className="text-accent font-mono">man</code> コマンドでいつでもマニュアルを確認できます。
            </p>
          </div>
        </div>
      </div>

      {/* 最近の学習履歴 */}
      <div className="bg-app-card border border-app-border rounded-xl p-6">
        <div className="flex justify-between items-center text-sm font-semibold mb-4">
          <span>最近の学習履歴</span>
          <button
            onClick={() => navigate("/history")}
            className="text-accent font-medium hover:underline"
          >
            すべて表示 →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-app-border text-text-dim">
                <th className="text-left px-3 py-2 font-medium">日付</th>
                <th className="text-left px-3 py-2 font-medium">カテゴリ</th>
                <th className="text-center px-3 py-2 font-medium">正解</th>
                <th className="text-center px-3 py-2 font-medium">スコア</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_HISTORY.map((h) => (
                <tr key={h.id} className="border-b border-app-border last:border-0">
                  <td className="px-3 py-2.5 text-text-dim">{h.date}</td>
                  <td className="px-3 py-2.5">{h.category}</td>
                  <td className="px-3 py-2.5 text-center">{h.correct}/{h.total}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${scoreBadgeClass(h.score)}`}>
                      {h.score}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
