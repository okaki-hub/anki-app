import { useState, useEffect, useRef } from "react";

// ========== THEME & CONSTANTS ==========
const COLORS = {
  bg: "#0a0e17",
  bgCard: "#111827",
  bgSidebar: "#0d1220",
  bgInput: "#1a2236",
  accent: "#22d3ee",
  accentDim: "#0e7490",
  accentGlow: "rgba(34,211,238,0.15)",
  green: "#34d399",
  greenDim: "#065f46",
  red: "#f87171",
  redDim: "#7f1d1d",
  yellow: "#fbbf24",
  yellowDim: "#78350f",
  text: "#e2e8f0",
  textDim: "#64748b",
  border: "#1e293b",
  borderLight: "#334155",
};

const FONTS = `'JetBrains Mono', 'Fira Code', 'Source Code Pro', monospace`;
const FONT_SANS = `'Noto Sans JP', 'Segoe UI', sans-serif`;

// ========== MOCK DATA ==========
const CATEGORIES = [
  { id: 1, name: "ファイル操作", icon: "📁", count: 25, color: COLORS.accent },
  { id: 2, name: "テキスト処理", icon: "📝", count: 20, color: COLORS.green },
  { id: 3, name: "権限管理", icon: "🔒", count: 15, color: COLORS.yellow },
  { id: 4, name: "プロセス管理", icon: "⚙️", count: 18, color: "#a78bfa" },
  { id: 5, name: "ネットワーク", icon: "🌐", count: 12, color: "#f472b6" },
  { id: 6, name: "シェルスクリプト", icon: "💻", count: 22, color: "#fb923c" },
];

const QUESTIONS = [
  {
    id: 1,
    category: "ファイル操作",
    question: "カレントディレクトリのファイルを詳細表示（隠しファイル含む）するコマンドは？",
    answer: "ls -la",
    hint: "ls コマンドにオプションを付けます",
    difficulty: "初級",
  },
  {
    id: 2,
    category: "ファイル操作",
    question: "/var/log ディレクトリ内の .log ファイルを再帰的に検索するコマンドは？",
    answer: "find /var/log -name '*.log'",
    hint: "find コマンドを使います",
    difficulty: "中級",
  },
  {
    id: 3,
    category: "テキスト処理",
    question: "ファイル sample.txt から 'error' を含む行を抽出するコマンドは？",
    answer: "grep error sample.txt",
    hint: "grep コマンドを使います",
    difficulty: "初級",
  },
];

const HISTORY_DATA = [
  { id: 1, date: "2026-02-15", category: "ファイル操作", correct: 8, total: 10, score: 80 },
  { id: 2, date: "2026-02-14", category: "テキスト処理", correct: 6, total: 10, score: 60 },
  { id: 3, date: "2026-02-13", category: "権限管理", correct: 9, total: 10, score: 90 },
  { id: 4, date: "2026-02-12", category: "プロセス管理", correct: 7, total: 10, score: 70 },
  { id: 5, date: "2026-02-11", category: "ファイル操作", correct: 10, total: 10, score: 100 },
];

const TASKS_DATA = [
  { id: 1, title: "ファイル操作の基礎を完了", status: "done", due: "2026-02-10", priority: "high" },
  { id: 2, title: "grep / sed / awk を練習", status: "in_progress", due: "2026-02-20", priority: "high" },
  { id: 3, title: "パーミッション問題を全問正解", status: "todo", due: "2026-02-25", priority: "medium" },
  { id: 4, title: "シェルスクリプト演習10問", status: "todo", due: "2026-03-01", priority: "low" },
];

// ========== STYLES ==========
const styles = {
  app: {
    fontFamily: FONT_SANS,
    background: COLORS.bg,
    color: COLORS.text,
    minHeight: "100vh",
    display: "flex",
  },
  sidebar: {
    width: 240,
    background: COLORS.bgSidebar,
    borderRight: `1px solid ${COLORS.border}`,
    display: "flex",
    flexDirection: "column",
    position: "fixed",
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 100,
    transition: "transform 0.3s ease",
  },
  sidebarLogo: {
    padding: "24px 20px 20px",
    borderBottom: `1px solid ${COLORS.border}`,
  },
  logoText: {
    fontFamily: FONTS,
    fontSize: 20,
    fontWeight: 700,
    color: COLORS.accent,
    letterSpacing: 2,
  },
  logoSub: {
    fontSize: 11,
    color: COLORS.textDim,
    marginTop: 2,
  },
  navItem: (active) => ({
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 20px",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: active ? 600 : 400,
    color: active ? COLORS.accent : COLORS.textDim,
    background: active ? COLORS.accentGlow : "transparent",
    borderLeft: active ? `3px solid ${COLORS.accent}` : "3px solid transparent",
    transition: "all 0.2s",
  }),
  main: {
    marginLeft: 240,
    flex: 1,
    minHeight: "100vh",
  },
  header: {
    height: 64,
    borderBottom: `1px solid ${COLORS.border}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 32px",
    background: "rgba(10,14,23,0.8)",
    backdropFilter: "blur(12px)",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 700,
    fontFamily: FONTS,
  },
  headerUser: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    fontSize: 14,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.green})`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 14,
  },
  content: {
    padding: 32,
    maxWidth: 1100,
  },
  card: {
    background: COLORS.bgCard,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 16,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  btn: (color = COLORS.accent) => ({
    padding: "10px 24px",
    background: color,
    color: color === COLORS.yellow ? "#000" : "#000",
    border: "none",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 14,
    cursor: "pointer",
    fontFamily: FONT_SANS,
    transition: "all 0.2s",
  }),
  btnOutline: {
    padding: "10px 24px",
    background: "transparent",
    color: COLORS.accent,
    border: `1px solid ${COLORS.accent}`,
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
    fontFamily: FONT_SANS,
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    background: COLORS.bgInput,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    color: COLORS.text,
    fontSize: 14,
    fontFamily: FONTS,
    outline: "none",
    boxSizing: "border-box",
  },
  terminal: {
    background: "#000",
    borderRadius: 8,
    padding: 20,
    fontFamily: FONTS,
    fontSize: 14,
    border: `1px solid ${COLORS.border}`,
  },
  terminalPrompt: {
    color: COLORS.green,
  },
  badge: (color) => ({
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 600,
    background: color + "22",
    color: color,
  }),
  stat: {
    textAlign: "center",
    padding: 16,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 800,
    fontFamily: FONTS,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textDim,
    marginTop: 4,
  },
  progressBar: (pct, color) => ({
    height: 6,
    borderRadius: 3,
    background: COLORS.bgInput,
    position: "relative",
    overflow: "hidden",
  }),
  progressFill: (pct, color) => ({
    height: "100%",
    width: `${pct}%`,
    borderRadius: 3,
    background: color || COLORS.accent,
    transition: "width 0.6s ease",
  }),
  grid: (cols) => ({
    display: "grid",
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap: 16,
  }),
  tag: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    padding: "4px 10px",
    borderRadius: 6,
    fontSize: 12,
    background: COLORS.bgInput,
    color: COLORS.textDim,
  },
};

// ========== COMPONENTS ==========

function Scanline() {
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
      pointerEvents: "none", zIndex: 9999,
      background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
    }} />
  );
}

function ProgressBar({ pct, color }) {
  return (
    <div style={styles.progressBar(pct, color)}>
      <div style={styles.progressFill(pct, color)} />
    </div>
  );
}

// ========== LOGIN PAGE ==========
function LoginPage({ onLogin }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: COLORS.bg,
      backgroundImage: "radial-gradient(ellipse at 50% 0%, rgba(34,211,238,0.08) 0%, transparent 60%)",
    }}>
      <div style={{ width: 400, padding: 40 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            fontFamily: FONTS, fontSize: 36, fontWeight: 800,
            color: COLORS.accent, letterSpacing: 4, marginBottom: 8,
          }}>
            LinuC<span style={{ color: COLORS.green }}>Lab</span>
          </div>
          <div style={{ color: COLORS.textDim, fontSize: 14 }}>
            ターミナルコマンド学習プラットフォーム
          </div>
        </div>

        <div style={{
          ...styles.card,
          background: "rgba(17,24,39,0.8)",
          backdropFilter: "blur(20px)",
          border: `1px solid ${COLORS.border}`,
        }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, color: COLORS.textDim, marginBottom: 6, display: "block" }}>
              ユーザー名
            </label>
            <input
              style={styles.input}
              placeholder="user@example.com"
              value={user}
              onChange={(e) => setUser(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: 28 }}>
            <label style={{ fontSize: 12, color: COLORS.textDim, marginBottom: 6, display: "block" }}>
              パスワード
            </label>
            <input
              style={styles.input}
              type="password"
              placeholder="••••••••"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </div>
          <button
            style={{ ...styles.btn(), width: "100%", padding: "14px 24px", fontSize: 15 }}
            onClick={onLogin}
          >
            ログイン
          </button>
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: COLORS.textDim }}>
            アカウントをお持ちでない方は<span style={{ color: COLORS.accent, cursor: "pointer" }}>新規登録</span>
          </div>
        </div>

        <div style={{
          ...styles.terminal, marginTop: 24, fontSize: 13, lineHeight: 1.8,
        }}>
          <span style={styles.terminalPrompt}>guest@linuc-lab:~$</span>{" "}
          <span style={{ color: COLORS.textDim }}>ready to learn...</span>
          <br />
          <span style={{ color: COLORS.accent }}>▊</span>
        </div>
      </div>
    </div>
  );
}

// ========== HOME / DASHBOARD ==========
function HomePage({ navigate }) {
  const totalQuestions = 112;
  const answered = 67;
  const streak = 5;
  const accuracy = 78;

  return (
    <div style={styles.content}>
      {/* Welcome */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>
          おかえりなさい、<span style={{ color: COLORS.accent }}>Taro</span> さん
        </h1>
        <p style={{ color: COLORS.textDim, fontSize: 14 }}>
          今日も学習を続けましょう。現在の連続学習日数: <strong style={{ color: COLORS.yellow }}>{streak}日</strong>
        </p>
      </div>

      {/* Stats */}
      <div style={{ ...styles.grid(4), marginBottom: 24 }}>
        {[
          { label: "総回答数", value: answered, color: COLORS.accent, icon: "⌨️" },
          { label: "正答率", value: `${accuracy}%`, color: COLORS.green, icon: "✓" },
          { label: "連続日数", value: `${streak}日`, color: COLORS.yellow, icon: "🔥" },
          { label: "残り問題", value: totalQuestions - answered, color: "#a78bfa", icon: "📋" },
        ].map((s, i) => (
          <div key={i} style={{ ...styles.card, padding: 20 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ ...styles.statNumber, color: s.color, fontSize: 28 }}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress + Quick Start */}
      <div style={{ ...styles.grid(2), marginBottom: 24 }}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>📊 学習進捗</div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
              <span>全体進捗</span>
              <span style={{ color: COLORS.accent }}>{Math.round((answered / totalQuestions) * 100)}%</span>
            </div>
            <ProgressBar pct={(answered / totalQuestions) * 100} color={COLORS.accent} />
          </div>
          {[
            { name: "ファイル操作", pct: 90, color: COLORS.green },
            { name: "テキスト処理", pct: 60, color: COLORS.yellow },
            { name: "権限管理", pct: 40, color: "#a78bfa" },
            { name: "プロセス管理", pct: 25, color: COLORS.red },
          ].map((c, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4, color: COLORS.textDim }}>
                <span>{c.name}</span>
                <span>{c.pct}%</span>
              </div>
              <ProgressBar pct={c.pct} color={c.color} />
            </div>
          ))}
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>🚀 クイックスタート</div>
          <p style={{ color: COLORS.textDim, fontSize: 13, marginBottom: 20, lineHeight: 1.6 }}>
            前回の続きから学習を再開するか、新しいカテゴリを選んで学習を始めましょう。
          </p>
          <button
            style={{ ...styles.btn(), width: "100%", marginBottom: 12, padding: "14px" }}
            onClick={() => navigate("practice")}
          >
            ▶ コマンド学習を始める
          </button>
          <button
            style={{ ...styles.btnOutline, width: "100%", padding: "14px", boxSizing: "border-box" }}
            onClick={() => navigate("practice-select")}
          >
            📁 カテゴリを選んで学習
          </button>

          <div style={{
            marginTop: 20, padding: 16, background: COLORS.bgInput,
            borderRadius: 8, fontSize: 13,
          }}>
            <div style={{ color: COLORS.textDim, marginBottom: 4 }}>💡 今日のヒント</div>
            <div style={{ color: COLORS.text, lineHeight: 1.6 }}>
              <code style={{ color: COLORS.accent, fontFamily: FONTS }}>man</code> コマンドでいつでもマニュアルを確認できます。
            </div>
          </div>
        </div>
      </div>

      {/* Recent history */}
      <div style={styles.card}>
        <div style={{ ...styles.cardTitle, justifyContent: "space-between" }}>
          <span>📝 最近の学習履歴</span>
          <span
            style={{ fontSize: 13, color: COLORS.accent, fontWeight: 500, cursor: "pointer" }}
            onClick={() => navigate("history")}
          >
            すべて表示 →
          </span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}`, color: COLORS.textDim }}>
                <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 500 }}>日付</th>
                <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 500 }}>カテゴリ</th>
                <th style={{ textAlign: "center", padding: "8px 12px", fontWeight: 500 }}>正解</th>
                <th style={{ textAlign: "center", padding: "8px 12px", fontWeight: 500 }}>スコア</th>
              </tr>
            </thead>
            <tbody>
              {HISTORY_DATA.slice(0, 3).map((h) => (
                <tr key={h.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "10px 12px", color: COLORS.textDim }}>{h.date}</td>
                  <td style={{ padding: "10px 12px" }}>{h.category}</td>
                  <td style={{ padding: "10px 12px", textAlign: "center" }}>
                    {h.correct}/{h.total}
                  </td>
                  <td style={{ padding: "10px 12px", textAlign: "center" }}>
                    <span style={styles.badge(h.score >= 80 ? COLORS.green : h.score >= 60 ? COLORS.yellow : COLORS.red)}>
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

// ========== PRACTICE SELECT ==========
function PracticeSelectPage({ navigate }) {
  return (
    <div style={styles.content}>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>問題カテゴリ選択</h2>
      <p style={{ color: COLORS.textDim, fontSize: 14, marginBottom: 28 }}>
        学習したいカテゴリを選択してください
      </p>
      <div style={styles.grid(3)}>
        {CATEGORIES.map((cat) => (
          <div
            key={cat.id}
            style={{
              ...styles.card,
              cursor: "pointer",
              transition: "all 0.2s",
              borderColor: COLORS.border,
            }}
            onClick={() => navigate("practice")}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = cat.color;
              e.currentTarget.style.boxShadow = `0 0 20px ${cat.color}22`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = COLORS.border;
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 12 }}>{cat.icon}</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{cat.name}</div>
            <div style={{ fontSize: 12, color: COLORS.textDim, marginBottom: 16 }}>
              {cat.count} 問
            </div>
            <ProgressBar pct={Math.random() * 80 + 10} color={cat.color} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ========== PRACTICE PAGE ==========
function PracticePage({ navigate }) {
  const [qIndex, setQIndex] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const q = QUESTIONS[qIndex];

  const handleSubmit = () => {
    if (!input.trim()) return;
    const correct = input.trim() === q.answer;
    setResult(correct);
  };

  const handleNext = () => {
    if (qIndex < QUESTIONS.length - 1) {
      setQIndex(qIndex + 1);
      setInput("");
      setResult(null);
      setShowHint(false);
    } else {
      navigate("result");
    }
  };

  return (
    <div style={styles.content}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <span style={styles.badge(COLORS.accent)}>{q.category}</span>
          <span style={{ ...styles.badge(COLORS.yellow), marginLeft: 8 }}>{q.difficulty}</span>
        </div>
        <div style={{ fontSize: 14, color: COLORS.textDim }}>
          問題 <strong style={{ color: COLORS.text }}>{qIndex + 1}</strong> / {QUESTIONS.length}
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: 24 }}>
        <ProgressBar pct={((qIndex + 1) / QUESTIONS.length) * 100} color={COLORS.accent} />
      </div>

      {/* Question */}
      <div style={{
        ...styles.card,
        borderLeft: `4px solid ${COLORS.accent}`,
        background: "linear-gradient(135deg, rgba(17,24,39,1), rgba(17,24,39,0.8))",
      }}>
        <div style={{ fontSize: 13, color: COLORS.textDim, marginBottom: 12 }}>問題</div>
        <div style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.8 }}>
          {q.question}
        </div>
      </div>

      {/* Terminal Input */}
      <div style={styles.terminal}>
        <div style={{ marginBottom: 12 }}>
          <span style={styles.terminalPrompt}>user@linuc-lab:~$</span>{" "}
          {result !== null ? (
            <span style={{ color: result ? COLORS.green : COLORS.red }}>{input}</span>
          ) : null}
        </div>
        {result === null ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={styles.terminalPrompt}>user@linuc-lab:~$</span>
            <input
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                color: COLORS.text,
                fontFamily: FONTS,
                fontSize: 14,
                outline: "none",
              }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="コマンドを入力..."
              autoFocus
            />
          </div>
        ) : (
          <div style={{ padding: "12px 0" }}>
            {result ? (
              <div style={{ color: COLORS.green, fontSize: 14 }}>
                ✅ 正解！素晴らしいです！
              </div>
            ) : (
              <div>
                <div style={{ color: COLORS.red, fontSize: 14, marginBottom: 8 }}>
                  ❌ 不正解
                </div>
                <div style={{ color: COLORS.textDim, fontSize: 13 }}>
                  正解: <code style={{ color: COLORS.accent }}>{q.answer}</code>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 12, marginTop: 20, alignItems: "center" }}>
        {result === null ? (
          <>
            <button style={styles.btn()} onClick={handleSubmit}>実行 (Enter)</button>
            <button style={styles.btnOutline} onClick={() => setShowHint(true)}>
              💡 ヒント
            </button>
          </>
        ) : (
          <button style={styles.btn(COLORS.accent)} onClick={handleNext}>
            {qIndex < QUESTIONS.length - 1 ? "次の問題 →" : "結果を見る →"}
          </button>
        )}
      </div>

      {/* Hint */}
      {showHint && (
        <div style={{
          marginTop: 16, padding: 16, background: COLORS.yellowDim + "44",
          borderRadius: 8, borderLeft: `3px solid ${COLORS.yellow}`,
          fontSize: 13, color: COLORS.yellow,
        }}>
          💡 {q.hint}
        </div>
      )}
    </div>
  );
}

// ========== RESULT PAGE ==========
function ResultPage({ navigate }) {
  const score = 67;
  return (
    <div style={styles.content}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🎯</div>
        <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>学習完了！</h2>
        <p style={{ color: COLORS.textDim, fontSize: 14 }}>ファイル操作 - 3問</p>
      </div>

      <div style={{ ...styles.card, maxWidth: 500, margin: "0 auto 24px", textAlign: "center" }}>
        <div style={{ fontSize: 64, fontWeight: 900, fontFamily: FONTS, color: COLORS.accent, marginBottom: 8 }}>
          {score}%
        </div>
        <div style={{ fontSize: 14, color: COLORS.textDim, marginBottom: 20 }}>正答率</div>
        <ProgressBar pct={score} color={COLORS.accent} />

        <div style={{ ...styles.grid(3), marginTop: 24 }}>
          <div style={styles.stat}>
            <div style={{ ...styles.statNumber, color: COLORS.green, fontSize: 24 }}>2</div>
            <div style={styles.statLabel}>正解</div>
          </div>
          <div style={styles.stat}>
            <div style={{ ...styles.statNumber, color: COLORS.red, fontSize: 24 }}>1</div>
            <div style={styles.statLabel}>不正解</div>
          </div>
          <div style={styles.stat}>
            <div style={{ ...styles.statNumber, color: COLORS.yellow, fontSize: 24 }}>2:45</div>
            <div style={styles.statLabel}>所要時間</div>
          </div>
        </div>
      </div>

      {/* Detail */}
      <div style={{ ...styles.card, maxWidth: 500, margin: "0 auto 24px" }}>
        <div style={styles.cardTitle}>回答詳細</div>
        {QUESTIONS.map((q, i) => (
          <div key={q.id} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 0", borderBottom: i < QUESTIONS.length - 1 ? `1px solid ${COLORS.border}` : "none",
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: i !== 1 ? COLORS.greenDim : COLORS.redDim,
              color: i !== 1 ? COLORS.green : COLORS.red,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700,
            }}>
              {i !== 1 ? "✓" : "✗"}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, marginBottom: 2 }}>{q.question.slice(0, 40)}...</div>
              <code style={{ fontSize: 12, color: COLORS.accent, fontFamily: FONTS }}>{q.answer}</code>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button style={styles.btn()} onClick={() => navigate("practice")}>もう一度挑戦</button>
        <button style={styles.btnOutline} onClick={() => navigate("home")}>ホームに戻る</button>
      </div>
    </div>
  );
}

// ========== HISTORY PAGE ==========
function HistoryPage() {
  return (
    <div style={styles.content}>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>学習履歴</h2>
      <p style={{ color: COLORS.textDim, fontSize: 14, marginBottom: 28 }}>
        過去の学習記録を確認できます
      </p>

      {/* Summary */}
      <div style={{ ...styles.grid(3), marginBottom: 24 }}>
        {[
          { label: "総学習回数", value: "32回", icon: "📚", color: COLORS.accent },
          { label: "平均正答率", value: "76%", icon: "📈", color: COLORS.green },
          { label: "総学習時間", value: "14.5h", icon: "⏱", color: COLORS.yellow },
        ].map((s, i) => (
          <div key={i} style={{ ...styles.card, display: "flex", alignItems: "center", gap: 16, padding: 20 }}>
            <div style={{ fontSize: 28 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, fontFamily: FONTS, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: COLORS.textDim }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={styles.card}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${COLORS.border}`, color: COLORS.textDim }}>
              {["日付", "カテゴリ", "正解数", "スコア", "詳細"].map((h) => (
                <th key={h} style={{ textAlign: h === "詳細" ? "center" : "left", padding: "10px 12px", fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HISTORY_DATA.map((h) => (
              <tr key={h.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "12px", color: COLORS.textDim }}>{h.date}</td>
                <td style={{ padding: "12px" }}>{h.category}</td>
                <td style={{ padding: "12px" }}>{h.correct}/{h.total}</td>
                <td style={{ padding: "12px" }}>
                  <span style={styles.badge(h.score >= 80 ? COLORS.green : h.score >= 60 ? COLORS.yellow : COLORS.red)}>
                    {h.score}%
                  </span>
                </td>
                <td style={{ padding: "12px", textAlign: "center" }}>
                  <span style={{ color: COLORS.accent, cursor: "pointer", fontSize: 12 }}>詳細を見る</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ========== TASKS PAGE ==========
function TasksPage() {
  const [tasks, setTasks] = useState(TASKS_DATA);
  const [showModal, setShowModal] = useState(false);

  const statusMap = {
    done: { label: "完了", color: COLORS.green },
    in_progress: { label: "進行中", color: COLORS.accent },
    todo: { label: "未着手", color: COLORS.textDim },
  };
  const priorityMap = {
    high: { label: "高", color: COLORS.red },
    medium: { label: "中", color: COLORS.yellow },
    low: { label: "低", color: COLORS.textDim },
  };

  return (
    <div style={styles.content}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>タスク管理</h2>
          <p style={{ color: COLORS.textDim, fontSize: 14 }}>学習タスクの作成・進捗管理</p>
        </div>
        <button style={styles.btn()} onClick={() => setShowModal(true)}>+ 新規タスク</button>
      </div>

      {tasks.map((t) => (
        <div key={t.id} style={{
          ...styles.card,
          display: "flex", alignItems: "center", gap: 16,
          borderLeft: `4px solid ${statusMap[t.status].color}`,
          padding: 20,
        }}>
          <div style={{
            width: 24, height: 24, borderRadius: 6,
            border: `2px solid ${statusMap[t.status].color}`,
            background: t.status === "done" ? statusMap[t.status].color : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", fontSize: 12, color: "#000", fontWeight: 700,
          }}>
            {t.status === "done" && "✓"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: 14, fontWeight: 600, marginBottom: 4,
              textDecoration: t.status === "done" ? "line-through" : "none",
              opacity: t.status === "done" ? 0.6 : 1,
            }}>
              {t.title}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <span style={styles.badge(statusMap[t.status].color)}>{statusMap[t.status].label}</span>
              <span style={styles.badge(priorityMap[t.priority].color)}>優先度: {priorityMap[t.priority].label}</span>
              <span style={styles.tag}>📅 {t.due}</span>
            </div>
          </div>
          <div style={{ color: COLORS.textDim, cursor: "pointer", fontSize: 18 }}>⋮</div>
        </div>
      ))}

      {/* Modal */}
      {showModal && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 200, backdropFilter: "blur(4px)",
        }}>
          <div style={{ ...styles.card, width: 440, margin: 0 }}>
            <div style={{ ...styles.cardTitle, justifyContent: "space-between" }}>
              <span>新規タスク作成</span>
              <span style={{ cursor: "pointer", color: COLORS.textDim }} onClick={() => setShowModal(false)}>✕</span>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: COLORS.textDim, display: "block", marginBottom: 6 }}>タスク名</label>
              <input style={styles.input} placeholder="例: ファイル操作を全問正解する" />
            </div>
            <div style={{ ...styles.grid(2), marginBottom: 16 }}>
              <div>
                <label style={{ fontSize: 12, color: COLORS.textDim, display: "block", marginBottom: 6 }}>期限</label>
                <input style={styles.input} type="date" />
              </div>
              <div>
                <label style={{ fontSize: 12, color: COLORS.textDim, display: "block", marginBottom: 6 }}>優先度</label>
                <select style={{ ...styles.input, cursor: "pointer" }}>
                  <option>高</option>
                  <option>中</option>
                  <option>低</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button style={styles.btnOutline} onClick={() => setShowModal(false)}>キャンセル</button>
              <button style={styles.btn()} onClick={() => setShowModal(false)}>作成</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ========== PROFILE PAGE ==========
function ProfilePage() {
  const [name, setName] = useState("Taro Yamada");
  const [bio, setBio] = useState("Linux初学者です。LinuC Level 1 取得を目指しています。");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={styles.content}>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 28 }}>プロフィール</h2>

      <div style={{ ...styles.grid(3) }}>
        {/* Profile card */}
        <div style={{ ...styles.card, textAlign: "center", gridColumn: "span 1" }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%", margin: "0 auto 16px",
            background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.green})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 32, fontWeight: 800,
          }}>
            T
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{name}</div>
          <div style={{ fontSize: 12, color: COLORS.textDim, marginBottom: 16 }}>学習開始: 2026年1月</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
            <div style={styles.stat}>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.accent }}>32</div>
              <div style={{ fontSize: 11, color: COLORS.textDim }}>学習回数</div>
            </div>
            <div style={styles.stat}>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.green }}>76%</div>
              <div style={{ fontSize: 11, color: COLORS.textDim }}>正答率</div>
            </div>
          </div>
        </div>

        {/* Edit form */}
        <div style={{ ...styles.card, gridColumn: "span 2" }}>
          <div style={styles.cardTitle}>✏️ プロフィール編集</div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, color: COLORS.textDim, display: "block", marginBottom: 6 }}>
              ユーザー名
            </label>
            <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, color: COLORS.textDim, display: "block", marginBottom: 6 }}>
              自己紹介
            </label>
            <textarea
              style={{ ...styles.input, height: 100, resize: "vertical", fontFamily: FONT_SANS }}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button style={styles.btn()} onClick={handleSave}>保存する</button>
            {saved && (
              <span style={{ color: COLORS.green, fontSize: 13 }}>✅ 保存しました</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ========== SETTINGS PAGE ==========
function SettingsPage() {
  const [darkMode, setDarkMode] = useState(true);
  const [sound, setSound] = useState(false);
  const [notify, setNotify] = useState(true);

  const Toggle = ({ value, onChange }) => (
    <div
      onClick={() => onChange(!value)}
      style={{
        width: 44, height: 24, borderRadius: 12, cursor: "pointer",
        background: value ? COLORS.accent : COLORS.bgInput,
        border: `1px solid ${value ? COLORS.accent : COLORS.borderLight}`,
        position: "relative", transition: "all 0.2s",
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: "50%", background: "#fff",
        position: "absolute", top: 2, left: value ? 22 : 3,
        transition: "left 0.2s",
      }} />
    </div>
  );

  return (
    <div style={styles.content}>
      <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 28 }}>設定</h2>

      <div style={styles.card}>
        <div style={styles.cardTitle}>🎨 表示設定</div>
        {[
          { label: "ダークモード", desc: "暗いテーマを使用します", value: darkMode, onChange: setDarkMode },
          { label: "効果音", desc: "正解・不正解時に効果音を鳴らします", value: sound, onChange: setSound },
          { label: "通知", desc: "学習リマインダーを受け取ります", value: notify, onChange: setNotify },
        ].map((item, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "16px 0",
            borderBottom: i < 2 ? `1px solid ${COLORS.border}` : "none",
          }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{item.label}</div>
              <div style={{ fontSize: 12, color: COLORS.textDim }}>{item.desc}</div>
            </div>
            <Toggle value={item.value} onChange={item.onChange} />
          </div>
        ))}
      </div>

      <div style={styles.card}>
        <div style={styles.cardTitle}>🗄 データ管理</div>
        <p style={{ color: COLORS.textDim, fontSize: 13, marginBottom: 16, lineHeight: 1.6 }}>
          学習データのエクスポートやリセットができます。
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <button style={styles.btnOutline}>📤 データエクスポート</button>
          <button style={{ ...styles.btn(COLORS.red), color: "#fff" }}>🗑 データリセット</button>
        </div>
      </div>

      <div style={styles.card}>
        <div style={styles.cardTitle}>ℹ️ アプリ情報</div>
        <div style={{ fontSize: 13, color: COLORS.textDim, lineHeight: 2 }}>
          <div>アプリ名: <span style={{ color: COLORS.text }}>LinuC Lab</span></div>
          <div>バージョン: <span style={{ color: COLORS.text }}>1.0.0</span></div>
          <div>ランタイム: <span style={{ color: COLORS.text }}>Electron 26.x / React 18</span></div>
        </div>
      </div>
    </div>
  );
}

// ========== MAIN APP ==========
const NAV_ITEMS = [
  { id: "home", label: "ホーム", icon: "🏠" },
  { id: "practice", label: "コマンド学習", icon: "⌨️" },
  { id: "history", label: "学習履歴", icon: "📊" },
  { id: "tasks", label: "タスク管理", icon: "✅" },
  { id: "profile", label: "プロフィール", icon: "👤" },
  { id: "settings", label: "設定", icon: "⚙️" },
];

const PAGE_TITLES = {
  home: "ダッシュボード",
  "practice-select": "問題選択",
  practice: "コマンド学習",
  result: "結果詳細",
  history: "学習履歴",
  tasks: "タスク管理",
  profile: "プロフィール",
  settings: "設定",
};

export default function App() {
  const [page, setPage] = useState("login");
  const [loggedIn, setLoggedIn] = useState(false);

  const navigate = (p) => setPage(p);
  const handleLogin = () => {
    setLoggedIn(true);
    setPage("home");
  };
  const handleLogout = () => {
    setLoggedIn(false);
    setPage("login");
  };

  if (!loggedIn) {
    return (
      <>
        <Scanline />
        <LoginPage onLogin={handleLogin} />
      </>
    );
  }

  const activeNav = ["practice", "practice-select", "result"].includes(page) ? "practice" : page;

  const renderPage = () => {
    switch (page) {
      case "home": return <HomePage navigate={navigate} />;
      case "practice-select": return <PracticeSelectPage navigate={navigate} />;
      case "practice": return <PracticePage navigate={navigate} />;
      case "result": return <ResultPage navigate={navigate} />;
      case "history": return <HistoryPage />;
      case "tasks": return <TasksPage />;
      case "profile": return <ProfilePage />;
      case "settings": return <SettingsPage />;
      default: return <HomePage navigate={navigate} />;
    }
  };

  return (
    <>
      <Scanline />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700;800&family=Noto+Sans+JP:wght@400;500;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: ${COLORS.bg}; }
        ::selection { background: ${COLORS.accent}33; color: ${COLORS.accent}; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 3px; }
        input::placeholder, textarea::placeholder { color: ${COLORS.textDim}; opacity: 0.5; }
      `}</style>

      <div style={styles.app}>
        {/* Sidebar */}
        <nav style={styles.sidebar}>
          <div style={styles.sidebarLogo}>
            <div style={styles.logoText}>LinuC<span style={{ color: COLORS.green }}>Lab</span></div>
            <div style={styles.logoSub}>Terminal Learning Platform</div>
          </div>
          <div style={{ flex: 1, paddingTop: 12 }}>
            {NAV_ITEMS.map((item) => (
              <div
                key={item.id}
                style={styles.navItem(activeNav === item.id)}
                onClick={() => navigate(item.id === "practice" ? "practice-select" : item.id)}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div style={{
            padding: "16px 20px", borderTop: `1px solid ${COLORS.border}`,
            fontSize: 13, color: COLORS.textDim,
          }}>
            <div
              style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
              onClick={handleLogout}
            >
              🚪 <span>ログアウト</span>
            </div>
          </div>
        </nav>

        {/* Main content */}
        <div style={styles.main}>
          {/* Header */}
          <header style={styles.header}>
            <div style={styles.headerTitle}>{PAGE_TITLES[page] || "LinuC Lab"}</div>
            <div style={styles.headerUser}>
              <span style={{ color: COLORS.textDim, fontSize: 13 }}>Taro Yamada</span>
              <div style={styles.avatar}>T</div>
            </div>
          </header>

          {/* Page */}
          {renderPage()}
        </div>
      </div>
    </>
  );
}
