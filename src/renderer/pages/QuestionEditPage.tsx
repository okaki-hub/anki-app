import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation, useOutletContext} from "react-router-dom";
import type { Difficulty, Question, QuestionType } from "../data/questions";
import { useQuestions } from "../hooks/useQuestions";

const DIFFICULTIES: Difficulty[] = ["初級", "中級", "上級"];
const QUESTIONTYPE: QuestionType[] = ["記述式", "選択式", "複数選択式"];

type OutletContext = {
  selectedExam: number;
}

type FormState = {
  parentCategory: number | null;
  category: number;
  difficulty: Difficulty;
  type: QuestionType;
  choice: string[];
  question: string;
  answer: string;
  regAnswer?: string;
  hint: string;
  explanation: string;
};

export function QuestionEditPage() {
    const {selectedExam} = useOutletContext<OutletContext>();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { returnTo?: string; returnState?: unknown } | null;
  const { categories, questions, loading, updateQuestion } = useQuestions(selectedExam);

  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // 問題が読み込まれたらフォームを初期化
  useEffect(() => {
    if (loading) return;
    const q = questions.find((x) => x.id === Number(id));
    const cat = categories.find((c) => q?.category === c.id);
    const pcat = categories.find((c) => cat?.parentId === c.id)?.id ?? null;

    if (!q) return;
    setForm({
      parentCategory: pcat,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      type: q.type ? q.type : "記述式",
      choice: q.choice,
      answer: q.answer,
      regAnswer: q.regAnswer,
      hint: q.hint ?? "",
      explanation: q.explanation ?? "",
    });
  }, [loading, questions, id]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-40 text-text-dim text-sm">
        読み込み中...
      </div>
    );

  const target = questions.find((x) => x.id === Number(id));
  if (!target || !form)
    return (
      <div className="flex items-center justify-center h-40 text-text-dim text-sm">
        問題が見つかりません。
      </div>
    );

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setError("");
  }

  function validate(): string {
    if (!form!.parentCategory) return "親カテゴリを選択してください";
    if (!form!.category) return "カテゴリを選択してください";
    if (!form!.question.trim()) return "問題文を入力してください";
    if (!form!.answer.trim()) return "解答を入力してください";
    return "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setSaving(true);
    try {
      const updated: Question = {
        ...target!,
        category: form!.category,
        difficulty: form!.difficulty,
        type: form!.type,
        choice: form!.choice,
        question: form!.question.trim(),
        answer: form!.answer.trim(),
        regAnswer: form!.regAnswer?.trim(),
        hint: form!.hint.trim(),
        explanation: form!.explanation.trim(),
      };
      await updateQuestion(updated);
      if (locationState?.returnTo) {
        navigate(locationState.returnTo, { state: locationState.returnState });
      } else {
        navigate("/questions");
      }
    } catch {
      setError("保存に失敗しました。もう一度お試しください。");
    } finally {
      setSaving(false);
    }
  }

  const labelClass = "block text-xs font-semibold text-text-dim mb-1.5";
  const inputClass =
    "w-full bg-app-input border border-app-border rounded-lg px-4 py-2.5 text-sm text-text placeholder:text-text-dim/50 focus:outline-none focus:border-accent transition-colors";
  const selectClass =
    "w-full bg-app-input border border-app-border rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:border-accent transition-colors appearance-none cursor-pointer";

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-extrabold mb-2">問題編集</h2>
      <p className="text-text-dim text-sm mb-7">ID: {target.id}</p>

      <form
        onSubmit={handleSubmit}
        className="bg-app-card border border-app-border rounded-xl p-6 flex flex-col gap-5"
      >
        {/* 親カテゴリ・カテゴリ */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              親カテゴリ <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <select
                value={form.parentCategory ? form.parentCategory : NaN}
                onChange={(e) => {
                  set("parentCategory", Number(e.target.value));
                  set("category", Number(categories.find((c) => c.parentId === Number(e.target.value))?.id));
                }}
                className={selectClass}
              >
                <option value="" disabled>
                  選択してください
                </option>
                {categories
                  .filter((cat) => cat.parentId === null)
                  .map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-dim text-xs">
                ▼
              </span>
            </div>
          </div>
          <div>
            <label className={labelClass}>
              カテゴリ <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <select
                value={form.category}
                onChange={(e) => set("category", Number(e.target.value))}
                className={selectClass}
              >
                <option value="" disabled>
                  選択してください
                </option>
                {categories
                  .filter((cat) => cat.parentId === form.parentCategory)
                  .map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-dim text-xs">
                ▼
              </span>
            </div>
          </div>
        </div>
        {/* 難易度・問題タイプ */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              難易度 <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <select
                value={form.difficulty}
                onChange={(e) => set("difficulty", e.target.value as Difficulty)}
                className={selectClass}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-dim text-xs">
                ▼
              </span>
            </div>
          </div>
          <div>
            <label className={labelClass}>
              問題タイプ <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((prev) =>
                    prev ? { ...prev, type: e.target.value as QuestionType } : prev,
                  )
                }
                className={selectClass}
              >
                {QUESTIONTYPE.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-dim text-xs">
                ▼
              </span>
            </div>
          </div>
        </div>
        {/* 問題文 */}
        <div>
          <label className={labelClass}>
            問題文 <span className="text-danger">*</span>
          </label>
          <textarea
            rows={3}
            value={form.question}
            onChange={(e) => set("question", e.target.value)}
            className={`${inputClass} resize-none leading-relaxed`}
          />
        </div>
        {(form.type === "選択式" || form.type === "複数選択式") && (
          <div>
            <label className={labelClass}>
              選択肢 <span className="text-danger">*</span>
            </label>
            {form.choice.map((c, i) => (
              <div className="flex items-center gap-2">
                <span className={labelClass}>{i + 1}</span>
                <input
                  type="text"
                  value={c}
                  onChange={(e) => {
                    const newChoice = [...form.choice];
                    newChoice[i] = e.target.value;
                    setForm((prev) => (prev ? { ...prev, choice: newChoice } : prev));
                  }}
                  placeholder={`選択肢${i + 1}`}
                  className={`${inputClass} font-mono`}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setForm((prev) => (prev ? { ...prev, choice: [...prev.choice, ""] } : prev))
              }
              className="px-3 py-1.5 rounded-lg bg-success/50 text-app-bg font-bold text-sm hover:bg-success/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-mono"
            >
              追加
            </button>
            <button
              type="button"
              onClick={() =>
                setForm((prev) =>
                  prev ? { ...prev, choice: [...prev.choice.slice(0, -1)] } : prev,
                )
              }
              className="px-3 py-1.5 rounded-lg border border-app-border text-text-dim text-sm hover:text-text transition-colors"
            >
              削除
            </button>
          </div>
        )}

        {/* 解答 */}
        <div>
          <label className={labelClass}>
            解答（全文一致） <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            value={form.answer}
            onChange={(e) => set("answer", e.target.value)}
            className={`${inputClass} font-mono`}
          />
        </div>
        <div>
          <label className={labelClass}>
            解答（正規表現）
          </label>
          <input
            type="text"
            value={form.regAnswer}
            onChange={(e) => set("regAnswer", e.target.value)}
            placeholder="回答ルール）文字列は半角クウォートで囲う"
            className={`${inputClass} font-mono`}
          />
        </div>
        {/* ヒント */}
        <div>
          <label className={labelClass}>ヒント</label>
          <input
            type="text"
            value={form.hint}
            onChange={(e) => set("hint", e.target.value)}
            className={inputClass}
          />
        </div>

        {/* 解説 */}
        <div>
          <label className={labelClass}>解説</label>
          <textarea
            rows={3}
            value={form.explanation}
            onChange={(e) => set("explanation", e.target.value)}
            className={`${inputClass} resize-none leading-relaxed`}
          />
        </div>

        {/* エラー */}
        {error && (
          <p className="text-danger text-xs bg-danger/10 border border-danger/20 rounded-lg px-4 py-2.5">
            {error}
          </p>
        )}

        {/* ボタン */}
        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-mono"
          >
            {saving ? "保存中..." : "更新する"}
          </button>
          <button
            type="button"
            onClick={() =>
              locationState?.returnTo
                ? navigate(locationState.returnTo, { state: locationState.returnState })
                : navigate("/questions")
            }
            className="px-6 py-2.5 rounded-lg border border-app-border text-text-dim text-sm hover:text-text transition-colors"
          >
            キャンセル
          </button>
        </div>
      </form>
    </div>
  );
}
