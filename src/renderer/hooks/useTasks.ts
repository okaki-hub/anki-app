import { useState, useEffect } from "react";
import type { Task } from "../data/tasks";

type UseTasksResult = {
  tasks: Task[];
  loading: boolean;
  saveTasks: (tasks: Task[]) => Promise<void>;
};

export function useTasks(): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.electronAPI
      .getTasks()
      .then(setTasks)
      .finally(() => setLoading(false));
  }, []);

  async function saveTasks(updated: Task[]): Promise<void> {
    await window.electronAPI.saveTasks(updated);
    setTasks(updated);
  }

  return { tasks, loading, saveTasks };
}
