# データ取得・保存の仕組み

## 概要

アプリのデータはすべて JSON ファイルで管理します。
Electron の IPC（Inter-Process Communication）を使い、Renderer（React）から直接ファイルシステムにアクセスするのではなく、Main プロセスを経由して安全に読み書きします。

```text
Renderer (React)
    ↓ window.electronAPI.*()        ← contextBridge 経由
Preload (src/preload/index.ts)
    ↓ ipcRenderer.invoke("data:*")  ← IPC チャンネル
Main (src/main/index.ts)
    ↓ ipcMain.handle("data:*")      ← ハンドラー
JSON ファイル (resources/data/ または userData/data/)
```

---

## データの種類と保存場所

| データ | ファイル | 場所 | 読み書き |
| --- | --- | --- | --- |
| 問題・カテゴリ | `questions.json` | `resources/data/` | 読み取り専用 |
| 学習履歴 | `history.json` | `userData/data/` | 読み書き |
| タスク | `tasks.json` | `userData/data/` | 読み書き |

**`resources/data/`**
アプリにバンドルされたデータ。開発時はプロジェクトルート直下の `resources/data/`、パッケージ化後は `app.asar` 外の `resources/data/` に配置される。

**`userData/data/`**
OS が提供するアプリデータ専用ディレクトリ（`app.getPath("userData")`）。
アプリをアンインストールしない限り消えず、ユーザーごとに独立している。

- Windows: `C:\Users\<name>\AppData\Roaming\<appName>\data\`
- Linux: `~/.config/<appName>/data/`

初回起動時に `resources/data/` のファイルを `userData/data/` へ自動コピーする（既にファイルがある場合はスキップ）。

---

## ファイル構成（変更後）

```text
resources/
└── data/
    ├── questions.json   ← { "categories": [...], "questions": [...] }
    ├── history.json     ← HistoryEntry[] の配列
    └── tasks.json       ← Task[] の配列

src/
├── main/index.ts        ← IPC ハンドラー（5つ）
├── preload/index.ts     ← contextBridge API（5メソッド追加）
└── renderer/
    ├── env.d.ts         ← window.electronAPI の型宣言
    ├── data/            ← 型定義のみ（ダミーデータ定数は削除）
    │   ├── questions.ts
    │   ├── history.ts
    │   └── tasks.ts
    ├── hooks/           ← カスタムフック（新規）
    │   ├── useQuestions.ts
    │   ├── useHistory.ts
    │   └── useTasks.ts
    └── pages/           ← 各ページをフック使用に更新
```

---

## 各ファイルの説明

### `src/main/index.ts` — IPC ハンドラー

Main プロセスでファイルの読み書きを担当する。以下の5つのハンドラーを追加。

```typescript
ipcMain.handle("data:getQuestions", ...)  // questions.json を読み込み
ipcMain.handle("data:getHistory",   ...)  // history.json を読み込み（初回コピー付き）
ipcMain.handle("data:saveHistory",  ...)  // history.json に書き込み
ipcMain.handle("data:getTasks",     ...)  // tasks.json を読み込み（初回コピー付き）
ipcMain.handle("data:saveTasks",    ...)  // tasks.json に書き込み
```

**パスヘルパー関数:**

```typescript
// バンドルリソースのパス（開発時と本番時で切り替え）
function getResourceDataPath(filename: string): string {
  const base = app.isPackaged
    ? path.join(process.resourcesPath, "data")   // 本番: asar 外
    : path.join(app.getAppPath(), "resources", "data"); // 開発: プロジェクトルート
  return path.join(base, filename);
}

// ユーザーデータのパス（読み書き可能）
function getUserDataPath(filename: string): string {
  return path.join(app.getPath("userData"), "data", filename);
}
```

**初回コピー処理:**

```typescript
async function initUserDataFile(filename: string): Promise<void> {
  const dest = getUserDataPath(filename);
  try {
    await fs.access(dest);  // ファイルが存在すればスキップ
  } catch {
    // 存在しない場合のみ resources からコピー
    const src = getResourceDataPath(filename);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.copyFile(src, dest);
  }
}
```

---

### `src/preload/index.ts` — contextBridge API

Renderer が `window.electronAPI.*` として呼び出せるメソッドを公開する。
セキュリティのため、Node.js API を直接渡さず、`ipcRenderer.invoke` のラッパーのみを公開する。

```typescript
contextBridge.exposeInMainWorld("electronAPI", {
  getAppVersion:  () => ipcRenderer.invoke("app:getVersion"),
  getQuestions:   () => ipcRenderer.invoke("data:getQuestions"),
  getHistory:     () => ipcRenderer.invoke("data:getHistory"),
  saveHistory:    (entries) => ipcRenderer.invoke("data:saveHistory", entries),
  getTasks:       () => ipcRenderer.invoke("data:getTasks"),
  saveTasks:      (tasks)   => ipcRenderer.invoke("data:saveTasks", tasks),
});
```

---

### `src/renderer/env.d.ts` — 型宣言

`window.electronAPI` の TypeScript 型をグローバルに宣言する。
Renderer 側で `window.electronAPI.*` を呼び出す際に型補完が効くようになる。

```typescript
declare global {
  interface Window {
    electronAPI: {
      getAppVersion(): Promise<string>;
      getQuestions(): Promise<{ categories: Category[]; questions: Question[] }>;
      getHistory(): Promise<HistoryEntry[]>;
      saveHistory(entries: HistoryEntry[]): Promise<void>;
      getTasks(): Promise<Task[]>;
      saveTasks(tasks: Task[]): Promise<void>;
    };
  }
}
```

---

### `src/renderer/hooks/` — カスタムフック

IPC 呼び出しのロジックをページから分離し、再利用可能なフックとして提供する。
各フックは `loading` フラグを持ち、データ取得中はページ側でローディング表示を行う。

#### `useQuestions.ts`

```typescript
export function useQuestions() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions]   = useState<Question[]>([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    window.electronAPI.getQuestions()
      .then(({ categories, questions }) => { /* setState */ })
      .finally(() => setLoading(false));
  }, []);

  return { categories, questions, loading };
}
```

**使用するページ:** `PracticeSelectPage`（categories）, `PracticePage`（questions）, `ResultPage`（questions）

#### `useHistory.ts`

```typescript
export function useHistory() {
  // ...
  async function saveHistory(entries: HistoryEntry[]): Promise<void> {
    await window.electronAPI.saveHistory(entries);
    setHistory(entries);  // ローカル state も同時に更新
  }
  return { history, loading, saveHistory };
}
```

**使用するページ:** `HistoryPage`（一覧表示）, `HomePage`（直近3件）

#### `useTasks.ts`

```typescript
export function useTasks() {
  // ...
  async function saveTasks(updated: Task[]): Promise<void> {
    await window.electronAPI.saveTasks(updated);
    setTasks(updated);  // ローカル state も同時に更新
  }
  return { tasks, loading, saveTasks };
}
```

**使用するページ:** `TasksPage`（一覧表示・ステータス変更）

---

### `src/renderer/data/*.ts` — 型定義のみに変更

ダミーデータ定数（`QUESTIONS`, `CATEGORIES`, `HISTORY_DATA`, `TASKS_DATA`）を削除し、型定義（`export type`）のみを残した。

**変更前:**

```typescript
// history.ts
export type HistoryEntry = { id: number; date: string; ... };

export const HISTORY_DATA: HistoryEntry[] = [
  { id: 1, date: "2026-02-15", ... },  // ← 削除
];
```

**変更後:**

```typescript
// history.ts
export type HistoryEntry = { id: number; date: string; ... };
// データ定数なし。実データは IPC 経由で取得する
```

---

### 各ページの変更点

| ページ | 変更内容 |
| --- | --- |
| `PracticeSelectPage` | `CATEGORIES` をハードコード → `useQuestions().categories` |
| `PracticePage` | `QUESTIONS` をハードコード → `useQuestions().questions` |
| `ResultPage` | `QUESTIONS` をハードコード → `useQuestions().questions` |
| `HistoryPage` | `HISTORY_DATA` をハードコード → `useHistory().history`。サマリー計算をコンポーネント内へ移動 |
| `TasksPage` | `TASKS_DATA` をハードコード → `useTasks()`。ステータス変更時に `saveTasks` で JSON 永続化 |
| `HomePage` | ローカル `RECENT_HISTORY` 定数 → `useHistory().history.slice(0, 3)` |

**ローディング表示（共通パターン）:**

```tsx
const { data, loading } = useXxx();
if (loading) return (
  <div className="flex items-center justify-center h-40 text-text-dim text-sm">
    読み込み中...
  </div>
);
```

---

## データフロー（更新後）

```txt
window.electronAPI.getQuestions()
  → ipcRenderer.invoke("data:getQuestions")
    → ipcMain.handle("data:getQuestions")
      → fs.readFile(resources/data/questions.json)
        → { categories: [...], questions: [...] }

window.electronAPI.saveTasks(updatedTasks)
  → ipcRenderer.invoke("data:saveTasks", updatedTasks)
    → ipcMain.handle("data:saveTasks")
      → fs.writeFile(userData/data/tasks.json, JSON.stringify(...))
```

---

## 将来の拡張

現在は JSON ファイルによるシンプルな永続化だが、将来的には以下への移行を想定している。

- **SQLite**: 検索・集計クエリが必要になった段階で移行
- **PostgreSQL**: マルチユーザー対応や同期機能が必要になった段階で移行

移行時は `src/main/index.ts` のハンドラー内部を変更するだけで対応可能。
フックやページ側のコードは変更不要。
