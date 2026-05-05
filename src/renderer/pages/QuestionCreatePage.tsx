import { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import type { Difficulty, QuestionType } from "../data/questions";
import { useQuestions } from "../hooks/useQuestions";

type OutletContext = {
  selectedExam: number;
}

type FormState = {
  parentCategory: number;
  category: number;
  difficulty: Difficulty;
  question: string;
  type: QuestionType;
  choice: string[];
  answer: string;
  regAnswer?: string;
  hint: string;
  explanation: string;
};

const DIFFICULTIES: Difficulty[] = ["初級", "中級", "上級"];
const QUESTIONTYPE: QuestionType[] = ["記述式", "選択式", "複数選択式"];

const INITIAL_FORM: FormState = {
  parentCategory: NaN,
  category: NaN,
  difficulty: "初級",
  question: "",
  type: "記述式",
  choice: [],
  answer: "",
  regAnswer: "",
  hint: "",
  explanation: "",
};

export function QuestionCreatePage() {
  const navigate = useNavigate();
  const {selectedExam} = useOutletContext<OutletContext>();
  const { categories, loading, addQuestion } = useQuestions(selectedExam);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (categories.length === 0 || !isNaN(form.parentCategory)) return;
    const firstParent = categories.find((cat) => cat.parentId === null);
    if (!firstParent) return;
    const firstChild = categories.find((cat) => cat.parentId === firstParent.id);
    setForm((prev) => ({
      ...prev,
      parentCategory: firstParent.id,
      category: firstChild?.id ?? NaN,
    }));
  }, [categories]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-40 text-text-dim text-sm">
        読み込み中...
      </div>
    );

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    setError("");
  }

  function validate(): string {
    if (isNaN(form.parentCategory)) return "親カテゴリを選択してください";
    if (isNaN(form.category)) return "カテゴリを選択してください";
    if (!form.question.trim()) return "問題文を入力してください";
    if (!form.answer.trim()) return "解答を入力してください";
    // if (!form.hint.trim())     return "ヒントを入力してください";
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
      await addQuestion({
        category: form.category,
        difficulty: form.difficulty,
        question: form.question.trim(),
        answer: form.answer.trim(),
        regAnswer: form.regAnswer?.trim(),
        type: form.type,
        choice: form.choice,
        hint: form.hint.trim(),
        explanation: form.explanation.trim(),
        fail_count: 0,
        answer_count: 0,
      });
      setSaved(true);
      setForm({
        ...INITIAL_FORM,
        parentCategory: form.parentCategory,
        category: form.category,
        difficulty: form.difficulty,
      });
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
      <h2 className="text-2xl font-extrabold mb-2">問題作成</h2>
      <p className="text-text-dim text-sm mb-7">新しい問題を追加します</p>

      <form
        onSubmit={handleSubmit}
        className="bg-app-card border border-app-border rounded-xl p-6 flex flex-col gap-5"
      >
        {/* 親カテゴリ・カテゴリ（2列） */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              親カテゴリ <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <select
                value={form.parentCategory}
                onChange={(e) => set("parentCategory", Number(e.target.value))}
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
        {/* 難易度・問題タイプ（2列） */}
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
                  setForm((prev) => ({
                    ...prev,
                    type: e.target.value as QuestionType,
                    choice: ["", "", ""],
                  }))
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
            placeholder="例: カレントディレクトリのファイルを詳細表示するコマンドは？"
            className={`${inputClass} resize-none leading-relaxed`}
          />
        </div>

        {/* 選択肢 */}
        {(form.type === "選択式" || form.type === "複数選択式") &&(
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
                    setForm((prev) => ({ ...prev, choice: newChoice }));
                  }}
                  placeholder={`選択肢${i + 1}`}
                  className={`${inputClass} font-mono`}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, choice: [...prev.choice, ""] }))}
              className="px-3 py-1.5 rounded-lg bg-success/50 text-app-bg font-bold text-sm hover:bg-success/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-mono"
            >
              追加
            </button>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({ ...prev, choice: [...prev.choice.slice(0, -1)] }))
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
            placeholder="回答ルール）文字列は半角クウォートで囲う"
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
            placeholder="例: ls コマンドにオプションを付けます"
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
            placeholder="例: ls -la の -l は詳細表示、-a は隠しファイルを含めるオプションです"
            className={`${inputClass} resize-none leading-relaxed`}
          />
        </div>

        {/* エラー */}
        {error && (
          <p className="text-danger text-xs bg-danger/10 border border-danger/20 rounded-lg px-4 py-2.5">
            {error}
          </p>
        )}

        {/* 保存成功 */}
        {saved && (
          <p className="text-success text-xs bg-success/10 border border-success/20 rounded-lg px-4 py-2.5">
            ✓ 問題を追加しました。続けて入力できます。
          </p>
        )}

        {/* アクションボタン */}
        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-mono"
          >
            {saving ? "保存中..." : "問題を追加"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/questions")}
            className="px-6 py-2.5 rounded-lg border border-app-border text-text-dim text-sm hover:text-text transition-colors"
          >
            問題一覧へ
          </button>
        </div>
      </form>
    </div>
  );
}
