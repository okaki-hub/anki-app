import type { Question, Category, Exam } from "./data/questions";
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
      getExams(): Promise<{ exams: Exam[]}>;
      getQuestions(examId: number): Promise<{ categories: Category[]; questions: Question[] }>;
      getHistory(examId: number): Promise<HistoryEntry[]>;
      saveHistory(examId: number, entries: HistoryEntry[]): Promise<void>;
      getTasks(examId: number): Promise<Task[]>;
      saveTasks(examId: number, tasks: Task[]): Promise<void>;
      saveQuestions(examId: number, data: { categories: Category[]; questions: Question[] }): Promise<void>;
    };
  }
}

export {};
