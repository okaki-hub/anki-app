import { contextBridge, ipcRenderer } from "electron";

// ============================================================
// contextBridge
// ============================================================

/**
 * contextBridge.exposeInMainWorld(key, api)
 *
 * - Rendererプロセスの window オブジェクトに安全にAPIを公開する
 * - ここで定義したAPIだけがRendererから呼び出せる
 * - Node.js / Electron の API を直接渡してはいけない
 *
 * 例）Rendererでの使用:
 *   const version = await window.electronAPI.getAppVersion();
 */
contextBridge.exposeInMainWorld("electronAPI", {
  // ============================================================
  // App
  // ============================================================

  /**
   * アプリのバージョンを取得する
   * - main/index.ts の "app:getVersion" ハンドラーに対応
   * @returns {Promise<string>} バージョン文字列（例: "0.1.0"）
   */
  getAppVersion: (): Promise<string> => ipcRenderer.invoke("app:getVersion"),

  // ============================================================
  // Data
  // ============================================================

  /** 問題・カテゴリ一覧を取得する（読み取り専用） */
  getQuestions: () => ipcRenderer.invoke("data:getQuestions"),

  /** 学習履歴一覧を取得する */
  getHistory: () => ipcRenderer.invoke("data:getHistory"),

  /** 学習履歴を保存する */
  saveHistory: (entries: unknown) => ipcRenderer.invoke("data:saveHistory", entries),

  /** タスク一覧を取得する */
  getTasks: () => ipcRenderer.invoke("data:getTasks"),

  /** タスク一覧を保存する */
  saveTasks: (tasks: unknown) => ipcRenderer.invoke("data:saveTasks", tasks),

  /** 問題・カテゴリ一覧を保存する */
  saveQuestions: (data: unknown) => ipcRenderer.invoke("data:saveQuestions", data),
});
