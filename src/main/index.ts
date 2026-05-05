import { app, BrowserWindow, ipcMain } from "electron";
import path from "path";
import fs from "node:fs/promises";

// ============================================================
// 定数
// ============================================================

/**
 * 開発モードかどうかの判定
 * - vite-plugin-electron が開発サーバー起動時に VITE_DEV_SERVER_URL を自動で設定する
 * - この環境変数が存在すれば開発モード、なければ本番モード
 */
const DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const isDev = !!DEV_SERVER_URL;

// ============================================================
// ウィンドウ管理
// ============================================================

/**
 * メインウィンドウのインスタンス
 * - null: ウィンドウが存在しない状態（起動前・破棄後）
 */
let mainWindow: BrowserWindow | null = null;

/**
 * メインウィンドウを生成する
 *
 * BrowserWindow = Electronが管理するウィンドウ1枚に相当する
 * webPreferences でセキュリティ設定とpreloadスクリプトを指定する
 */
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    // ウィンドウの見た目
    backgroundColor: "#0a0e17", // アプリのベース背景色（モックに合わせた値）
    show: false, // 描画完了後に表示する（白い画面のちらつきを防ぐ）
    webPreferences: {
      /**
       * preloadスクリプトのパス
       * - ビルド後は dist/preload/index.js に出力される
       * - Renderer から安全に Node.js API を呼び出す橋渡し役
       */
      preload: path.join(__dirname, "../preload/index.js"),

      /**
       * contextIsolation: true（デフォルト・推奨）
       * - RendererプロセスとpreloadのJSコンテキストを分離する
       * - preloadで明示的に公開したAPIだけがRendererから使える
       */
      contextIsolation: true,

      /**
       * nodeIntegration: false（デフォルト・推奨）
       * - RendererプロセスでNode.js APIを直接使用させない
       * - XSS攻撃によるNode.js APIの悪用を防ぐ
       */
      nodeIntegration: false,
    },
  });

  // ============================================================
  // コンテンツの読み込み
  // ============================================================

  if (isDev) {
    // 開発時: Vite開発サーバーからHTMLを読み込む（HMR有効）
    mainWindow.loadURL(DEV_SERVER_URL);
    // 開発者ツールを自動で開く
    mainWindow.webContents.openDevTools();
  } else {
    // 本番時: ビルド済みのHTMLファイルを読み込む
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }

  // ============================================================
  // ウィンドウイベント
  // ============================================================

  /**
   * ready-to-show
   * - DOMの描画が完了してから表示する
   * - 真っ白な画面が一瞬表示される「白フラッシュ」を防ぐ
   */
  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  /**
   * closed
   * - ウィンドウが閉じられたらインスタンスを解放する
   * - メモリリーク防止のためnullを代入する
   */
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// ============================================================
// アプリライフサイクル
// ============================================================

/**
 * ready
 * - Electronの初期化が完了したら呼ばれる
 * - ウィンドウ生成やIPC登録はここで行う
 */
app.whenReady().then(() => {
  createWindow();

  /**
   * activate（macOS向け）
   * - Dockのアイコンをクリックしたときにウィンドウを再生成する
   * - macOSではウィンドウを閉じてもアプリが終了しないため
   */
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

/**
 * window-all-closed
 * - すべてのウィンドウが閉じられたときの処理
 * - macOS以外（Windows・Linux）ではアプリを終了する
 */
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// ============================================================
// IPC ハンドラー
// ============================================================

/**
 * IPC（Inter-Process Communication）
 * - RendererプロセスからMainプロセスへのリクエストを受け取る
 * - preload/index.ts で定義した contextBridge 経由で呼ばれる
 *
 * 命名規則: "<ドメイン>:<アクション>"
 * 例）"history:getAll", "profile:save"
 */

/**
 * アプリバージョンを返す
 * - Rendererがバージョン情報を表示する際に使用
 */
ipcMain.handle("app:getVersion", () => {
  return app.getVersion();
});

// ============================================================
// データ IPC ハンドラー
// ============================================================

/**
 * バンドルされたリソースファイルのパスを返す
 * - 開発時: プロジェクトルート/resources/data/
 * - 本番時: app.asar外のresources/data/
 */
function getResourceDataPath(filename: string): string {
  const base = app.isPackaged
    ? path.join(process.resourcesPath, "data")
    : path.join(app.getAppPath(), "resources", "data");
  return path.join(base, filename);
}

/**
 * ユーザーデータのパスを返す（読み書き可能）
 * - OS標準のアプリデータディレクトリ配下に保存する
 */
function getUserDataPath(filename: string): string {
  return path.join(app.getPath("userData"), "data", filename);
}

/**
 * 初回起動時にリソースのJSONをユーザーデータ領域へコピーする
 * - ファイルが既に存在する場合はスキップ（ユーザーの変更を上書きしない）
 */
async function initUserDataFile(filename: string): Promise<void> {
  const dest = getUserDataPath(filename);
  try {
    await fs.access(dest);
  } catch {
    const src = getResourceDataPath(filename);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.copyFile(src, dest);
  }
}

/** 試験のパスを返す
 * input: examId
 * output: examPath
*/
async function getExamPath(examId: number): Promise<string> {
  await initUserDataFile("exams.json");
  const raw = await fs.readFile(getUserDataPath("exams.json"), "utf-8")
  const { exams } = JSON.parse(raw);
  const exam = exams.find((e: {id:number, path: string}) => e.id === examId);
  if(!exam) throw new Error(`exam not found: ${examId}`);
  const examPath = exam.path;
  return examPath
}

/** 試験を返す */
ipcMain.handle("data:getExams", async () => {
  await initUserDataFile("exams.json");
  const raw = await fs.readFile(getUserDataPath("exams.json"), "utf-8")
  return JSON.parse(raw);
});

/** 問題・カテゴリ一覧を返す（初回はリソースからuserDataにコピーして読み込む） */
ipcMain.handle("data:getQuestions", async (_event, examId: number) => {
  const examPath = await getExamPath(examId);
  await initUserDataFile(`${examPath}/questions.json`);
  const raw = await fs.readFile(getUserDataPath(`${examPath}/questions.json`), "utf-8")
  return JSON.parse(raw);
});

/** 問題・カテゴリ一覧を保存する */
ipcMain.handle("data:saveQuestions", async (_event, examId: number, data: unknown) => {
  const examPath = await getExamPath(examId);
  const dest = getUserDataPath(`${examPath}/questions.json`)
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, JSON.stringify(data, null, 2));
});

/** 学習履歴一覧を返す（ユーザーデータから読み込み） */
ipcMain.handle("data:getHistory", async (_event, examId: number) => {
  const examPath = await getExamPath(examId);
  await initUserDataFile(`${examPath}/history.json`);
  const raw = await fs.readFile(getUserDataPath(`${examPath}/history.json`), "utf-8");
  return JSON.parse(raw);
});

/** 学習履歴を保存する */
ipcMain.handle("data:saveHistory", async (_event, examId: number, entries: unknown) => {
  const examPath = await getExamPath(examId);
  const dest = getUserDataPath(`${examPath}/history.json`);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, JSON.stringify(entries, null, 2));
});

/** タスク一覧を返す（ユーザーデータから読み込み） */
ipcMain.handle("data:getTasks", async (_event, examId: number) => {
  const examPath = await getExamPath(examId);
  await initUserDataFile(`${examPath}/tasks.json`);
  const raw = await fs.readFile(getUserDataPath(`${examPath}/tasks.json`), "utf-8");
  return JSON.parse(raw);
});

/** タスク一覧を保存する */
ipcMain.handle("data:saveTasks", async (_event,examId: number, tasks: unknown) => {
  const examPath = await getExamPath(examId);
  const dest = getUserDataPath(`${examPath}/tasks.json`);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, JSON.stringify(tasks, null, 2));
});
