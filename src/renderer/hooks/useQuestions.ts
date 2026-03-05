import { useState, useEffect } from "react";
import type { Question, Category } from "../data/questions";

type UseQuestionsResult = {
  categories: Category[];
  questions: Question[];
  loading: boolean;
  addQuestion: (q: Omit<Question, "id">) => Promise<void>;
};

export function useQuestions(): UseQuestionsResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.electronAPI
      .getQuestions()
      .then(({ categories, questions }) => {
        setCategories(categories);
        setQuestions(questions);
      })
      .finally(() => setLoading(false));
  }, []);

  async function addQuestion(q: Omit<Question, "id">): Promise<void> {
    const nextId = questions.length > 0 ? Math.max(...questions.map((x) => x.id)) + 1 : 1;
    const newQuestion: Question = { id: nextId, ...q };
    const updatedQuestions = [...questions, newQuestion];

    // category の count を更新
    const updatedCategories = categories.map((cat) =>
      cat.name === q.category ? { ...cat, count: cat.count + 1 } : cat
    );

    await window.electronAPI.saveQuestions({
      categories: updatedCategories,
      questions: updatedQuestions,
    });
    setQuestions(updatedQuestions);
    setCategories(updatedCategories);
  }

  return { categories, questions, loading, addQuestion };
}
