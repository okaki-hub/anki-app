import { useState, useEffect } from "react";
import type { Question, Category } from "../data/questions";

type UseQuestionsResult = {
  categories: Category[];
  questions: Question[];
  loading: boolean;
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

  return { categories, questions, loading };
}
