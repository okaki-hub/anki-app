export type Difficulty = "初級" | "中級" | "上級";
export type QuestionType = "記述式" | "選択式" | "複数選択式";

export type Exam = {
  id: number;
  name: string;
  path: string;
  icon: string;
}

export type Category = {
  id: number;
  parentId: number | null;
  name: string;
  icon: string;
  count: number;
  color: string;
};

export type Question = {
  id: number;
  category: number;
  question: string;
  type: QuestionType;
  choice: string[];
  answer: string;
  regAnswer?: string;
  hint: string;
  difficulty: Difficulty;
  fail_count: number;
  answer_count: number;
  explanation: string;
};
