export type HistoryEntry = {
  id: number;
  date: string;
  category: string;
  correct: number;
  total: number;
  score: number;
};

// ダミーデータ（将来的にIPC経由でJSONファイルから取得）
export const HISTORY_DATA: HistoryEntry[] = [
  { id: 1, date: "2026-02-15", category: "ファイル操作", correct: 8,  total: 10, score: 80  },
  { id: 2, date: "2026-02-14", category: "テキスト処理", correct: 6,  total: 10, score: 60  },
  { id: 3, date: "2026-02-13", category: "権限管理",     correct: 9,  total: 10, score: 90  },
  { id: 4, date: "2026-02-12", category: "プロセス管理", correct: 7,  total: 10, score: 70  },
  { id: 5, date: "2026-02-11", category: "ファイル操作", correct: 10, total: 10, score: 100 },
];
