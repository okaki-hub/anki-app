// ============================================================
// 型定義
// ============================================================

export type Difficulty = "初級" | "中級" | "上級";

export type Category = {
  id: number;
  name: string;
  icon: string;
  count: number;
  color: string;
};

export type Question = {
  id: number;
  category: string;
  question: string;
  answer: string;
  hint: string;
  difficulty: Difficulty;
};

// ============================================================
// ダミーデータ（将来的にIPC経由でJSONファイルから取得）
// ============================================================

export const CATEGORIES: Category[] = [
  { id: 1, name: "ファイル操作",     icon: "📁", count: 25, color: "#22d3ee" },
  { id: 2, name: "テキスト処理",     icon: "📝", count: 20, color: "#34d399" },
  { id: 3, name: "権限管理",         icon: "🔒", count: 15, color: "#fbbf24" },
  { id: 4, name: "プロセス管理",     icon: "⚙️", count: 18, color: "#a78bfa" },
  { id: 5, name: "ネットワーク",     icon: "🌐", count: 12, color: "#f472b6" },
  { id: 6, name: "シェルスクリプト", icon: "💻", count: 22, color: "#fb923c" },
];

export const QUESTIONS: Question[] = [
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
