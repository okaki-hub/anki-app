import type { Question, Category } from "./data/questions";
import type { HistoryEntry } from "./data/history";
import type { Task } from "./data/tasks";

/**
 * window.electronAPI の型宣言
 *
 * - preload/index.ts の contextBridge.exposeInMainWorld("electronAPI", ...) と対応
 * - Renderer 側で window.electronAPI.* を呼び出す際に型補完が効く
 */
declare global {
  interface Window {
    electronAPI: {
      getAppVersion(): Promise<string>;
      getQuestions(): Promise<{ categories: Category[]; questions: Question[] }>;
      getHistory(): Promise<HistoryEntry[]>;
      saveHistory(entries: HistoryEntry[]): Promise<void>;
      getTasks(): Promise<Task[]>;
      saveTasks(tasks: Task[]): Promise<void>;
      saveQuestions(data: { categories: Category[]; questions: Question[] }): Promise<void>;
    };
  }
}

export {};
