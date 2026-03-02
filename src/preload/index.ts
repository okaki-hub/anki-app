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
});

// ============================================================
// 型定義のエクスポート（Renderer側で使用）
// ============================================================

/**
 * window.electronAPI の型定義
 *
 * - src/renderer/ 側でこの型を import して使う
 * - TypeScriptの補完・型チェックが効くようになる
 *
 * 使用例（Renderer側）:
 *   import type { ElectronAPI } from "@preload/index";
 *   const api = window.electronAPI as ElectronAPI;
 */
export type ElectronAPI = {
  getAppVersion: () => Promise<string>;
};
