export type TaskStatus = "todo" | "in_progress" | "done";

export type Task = {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: "入門" | "初級" | "中級";
  status: TaskStatus;
};
