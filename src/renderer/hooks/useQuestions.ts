import { useState, useEffect } from "react";
import type { Question, Category } from "../data/questions";

type UseQuestionsResult = {
  categories: Category[];
  questions: Question[];
  loading: boolean;
  addQuestion: (q: Omit<Question, "id">) => Promise<void>;
  recordAnswer: (id: number, correct: boolean) => Promise<void>;
  updateQuestion: (q: Question) => Promise<void>;
  deleteQuestion: (id: number) => Promise<void>;
};

export function useQuestions(examId: number): UseQuestionsResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.electronAPI
      .getQuestions(examId)
      .then(({ categories, questions }) => {
        setCategories(categories);
        setQuestions(questions);
      })
      .finally(() => setLoading(false));
  }, [examId]);

  async function addQuestion(q: Omit<Question, "id">): Promise<void> {
    const nextId = questions.length > 0 ? Math.max(...questions.map((x) => x.id)) + 1 : 1;
    const newQuestion: Question = { id: nextId, ...q };
    const updatedQuestions = [...questions, newQuestion];
    // category の count を更新
    const childCat = categories.find((cat) => cat.id === q.category);
    const updatedCategories = categories.map((cat) => {
      if (cat.id === q.category) return { ...cat, count: cat.count + 1 };
      if (childCat && cat.id === childCat.parentId) return { ...cat, count: cat.count + 1 };
      return cat;
    });

    await window.electronAPI.saveQuestions(
      examId,
      {
      categories: updatedCategories,
      questions: updatedQuestions,
      }
  );
    setQuestions(updatedQuestions);
    setCategories(updatedCategories);
  }

  async function recordAnswer(id: number, correct: boolean): Promise<void> {
    const updatedQuestions = questions.map((q) =>
      q.id === id
        ? {
            ...q,
            answer_count: (q.answer_count ?? 0) + 1,
            fail_count: correct ? q.fail_count : q.fail_count + 1,
          }
        : q,
    );
    await window.electronAPI.saveQuestions(examId, { categories, questions: updatedQuestions });
    setQuestions(updatedQuestions);
  }

  async function updateQuestion(q: Question): Promise<void> {
    const updatedQuestions = questions.map((x) => (x.id === q.id ? q : x));
    const updatedCat = categories.find((cat) => q.category === cat.id);
    // カテゴリが変わった場合は count を付け替える
    const original = questions.find((x) => x.id === q.id);
    const originalCat = categories.find((cat) => original?.category === cat.id);
    const updatedCategories =
      original && original.category !== q.category
        ? categories.map((cat) => {
            if (cat.id === original.category) return { ...cat, count: Math.max(0, cat.count - 1) };
            if (cat.id === originalCat?.parentId)
              return { ...cat, count: Math.max(0, cat.count - 1) };
            if (cat.id === q.category) return { ...cat, count: cat.count + 1 };
            if (cat.id === updatedCat?.parentId) return { ...cat, count: cat.count + 1 };
            return cat;
          })
        : categories;

    await window.electronAPI.saveQuestions(
      examId,
      {
      categories: updatedCategories,
      questions: updatedQuestions,
      }
    );
    setQuestions(updatedQuestions);
    setCategories(updatedCategories);
  }

  async function deleteQuestion(id: number): Promise<void> {
    const target = questions.find((x) => x.id === id);
    const updatedQuestions = questions.filter((x) => x.id !== id);
    const childCat = target ? categories.find((cat) => cat.id === target.category) : null;
    const updatedCategories = target
      ? categories.map((cat) => {
          if (cat.id === target.category) return { ...cat, count: Math.max(0, cat.count - 1) };
          if (childCat && cat.id === childCat.parentId)
            return { ...cat, count: Math.max(0, cat.count - 1) };
          return cat;
        })
      : categories;

    await window.electronAPI.saveQuestions(
      examId,
      {
      categories: updatedCategories,
      questions: updatedQuestions,
      }
  );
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
    recordAnswer,
  };
}
