export type TaskStatus = "todo" | "in_progress" | "done";

export type Task = {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: "入門" | "初級" | "中級";
  status: TaskStatus;
};

// ダミーデータ（将来的にIPC経由でJSONファイルから取得）
export const TASKS_DATA: Task[] = [
  {
    id: 1,
    title: "ls コマンドをマスターする",
    description: "ディレクトリ一覧の表示オプション（-l, -a, -h）を理解する",
    category: "ファイル操作",
    difficulty: "入門",
    status: "done",
  },
  {
    id: 2,
    title: "ファイル権限を理解する",
    description: "chmod・chownを使いこなしてアクセス権を管理できるようになる",
    category: "権限管理",
    difficulty: "初級",
    status: "in_progress",
  },
  {
    id: 3,
    title: "grep でテキスト検索",
    description: "正規表現を使ったパターン検索・ファイル横断検索をマスターする",
    category: "テキスト処理",
    difficulty: "初級",
    status: "todo",
  },
  {
    id: 4,
    title: "プロセス管理の基礎",
    description: "ps・kill・top を使ってプロセスの確認と制御ができるようになる",
    category: "プロセス管理",
    difficulty: "初級",
    status: "todo",
  },
  {
    id: 5,
    title: "シェルスクリプト入門",
    description: "変数・条件分岐・ループを使った自動化スクリプトを書く",
    category: "シェルスクリプト",
    difficulty: "中級",
    status: "todo",
  },
  {
    id: 6,
    title: "ネットワーク診断コマンド",
    description: "ping・curl・netstat・ss でネットワーク状態を確認する",
    category: "ネットワーク",
    difficulty: "中級",
    status: "todo",
  },
];
