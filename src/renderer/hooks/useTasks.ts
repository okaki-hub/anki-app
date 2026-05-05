import { useState, useEffect } from "react";
import type { Task } from "../data/tasks";

type UseTasksResult = {
  tasks: Task[];
  loading: boolean;
  saveTasks: (tasks: Task[]) => Promise<void>;
};

export function useTasks(examId: number): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.electronAPI
      .getTasks(examId)
      .then(setTasks)
      .finally(() => setLoading(false));
  }, [examId]);

  async function saveTasks(updated: Task[]): Promise<void> {
    await window.electronAPI.saveTasks(examId, updated);
    setTasks(updated);
  }

  return { tasks, loading, saveTasks };
}
