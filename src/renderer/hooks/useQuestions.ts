import { useState, useEffect } from "react";
import type { Question, Category } from "../data/questions";

type UseQuestionsResult = {
  categories: Category[];
  questions: Question[];
  loading: boolean;
  addQuestion: (q: Omit<Question, "id">) => Promise<void>;
  incrementFailCount: (id: number) => Promise<void>;
  incrementAnswerCount: (id: number) => Promise<void>;
  updateQuestion: (q: Question) => Promise<void>;
  deleteQuestion: (id: number) => Promise<void>;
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
      cat.name === q.category ? { ...cat, count: cat.count + 1 } : cat,
    );

    await window.electronAPI.saveQuestions({
      categories: updatedCategories,
      questions: updatedQuestions,
    });
    setQuestions(updatedQuestions);
    setCategories(updatedCategories);
  }

  async function incrementFailCount(id: number): Promise<void> {
    const updatedQuestions = questions.map((q) =>
      q.id === id ? { ...q, fail_count: q.fail_count + 1 } : q,
    );
    await window.electronAPI.saveQuestions({ categories, questions: updatedQuestions });
    setQuestions(updatedQuestions);
  }

  async function incrementAnswerCount(id: number): Promise<void> {
    const updatedQuestions = questions.map((q) =>
      q.id === id ? { ...q, answer_count: (q.answer_count ?? 0) + 1 } : q,
    );
    await window.electronAPI.saveQuestions({ categories, questions: updatedQuestions });
    setQuestions(updatedQuestions);
  }

  async function updateQuestion(q: Question): Promise<void> {
    const updatedQuestions = questions.map((x) => (x.id === q.id ? q : x));

    // カテゴリが変わった場合は count を付け替える
    const original = questions.find((x) => x.id === q.id);
    const updatedCategories =
      original && original.category !== q.category
        ? categories.map((cat) => {
            if (cat.name === original.category)
              return { ...cat, count: Math.max(0, cat.count - 1) };
            if (cat.name === q.category) return { ...cat, count: cat.count + 1 };
            return cat;
          })
        : categories;

    await window.electronAPI.saveQuestions({
      categories: updatedCategories,
      questions: updatedQuestions,
    });
    setQuestions(updatedQuestions);
    setCategories(updatedCategories);
  }

  async function deleteQuestion(id: number): Promise<void> {
    const target = questions.find((x) => x.id === id);
    const updatedQuestions = questions.filter((x) => x.id !== id);
    const updatedCategories = target
      ? categories.map((cat) =>
          cat.name === target.category ? { ...cat, count: Math.max(0, cat.count - 1) } : cat,
        )
      : categories;

    await window.electronAPI.saveQuestions({
      categories: updatedCategories,
      questions: updatedQuestions,
    });
    setQuestions(updatedQuestions);
    setCategories(updatedCategories);
  }

  return {
    categories,
    questions,
    loading,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    incrementFailCount,
    incrementAnswerCount,
  };
}
