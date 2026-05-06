import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useOutletContext } from "react-router-dom";
import { ProgressBar } from "../components/ProgressBar";
import { useQuestions } from "../hooks/useQuestions";

type OutletContext = {
  selectedExam: number;
}

type AnswerResult = {
  questionId: number;
  correct: boolean;
  userInput: string | string[]; // 単一選択式は文字列、複数選択式は文字列の配列で保持
};

export function PracticePage() {
  const {selectedExam} = useOutletContext<OutletContext>();
  const navigate = useNavigate();
  const location = useLocation();
  type PracticeState = {
    categoryId?: number;
    mode?: string;
    startFromId?: number;
    returnQuestionId?: number;
    returnResults?: AnswerResult[];
    returnJudged?: boolean;
    returnIsCorrect?: boolean;
    returnInput?: string;
    returnShowHint?: boolean;
  };
  const locationState = location.state as PracticeState | null;
  const categoryId = locationState?.categoryId ?? null;
  const mode = locationState?.mode ?? "order";
  const startFromId = locationState?.startFromId ?? null;
  const returnQuestionId = locationState?.returnQuestionId ?? null;

  const { categories, questions: allQuestions, loading, recordAnswer } = useQuestions(selectedExam);
  // セッション開始時に問題リストを固定する（recordAnswer による再ソートを防ぐ）
  const [sessionQuestions, setSessionQuestions] = useState<typeof allQuestions>([]);
  const sessionInitialized = useRef(false);
  const [qIndex, setQIndex] = useState(0);
  const [input, setInput] = useState(locationState?.returnInput ?? ""); //記述式・選択式
  const [selectedChoices, setSelectedChoices] = useState<string[]>([]); //複数選択式
  const [judged, setJudged] = useState(locationState?.returnJudged ?? false);
  const [isCorrect, setIsCorrect] = useState(locationState?.returnIsCorrect ?? false);
  const [showHint, setShowHint] = useState(locationState?.returnShowHint ?? false);
  const [results, setResults] = useState<AnswerResult[]>(locationState?.returnResults ?? []);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  // ロード完了時に一度だけ問題リストを確定し、編集復帰時はIDから index を復元
  useEffect(() => {
    if (loading || sessionInitialized.current) return;
    sessionInitialized.current = true;

    let q = categoryId ? allQuestions.filter((x) => x.category === categoryId) : [...allQuestions];
    if (mode === "mistakes") q = [...q].sort((a, b) => b.fail_count - a.fail_count);
    if (startFromId) {
      const idx = q.findIndex((x) => x.id === startFromId);
      if (idx > 0) q = q.slice(idx);
    }

    if (returnQuestionId) {
      const idx = q.findIndex((x) => x.id === returnQuestionId);
      if (idx >= 0) setQIndex(idx);
    }

    setSessionQuestions(q);
  }, [loading]);
  // 問題切替時にinputにフォーカス
  useEffect(() => {
    inputRef.current?.focus();
  }, [qIndex]);
  // 問題回答後に次の問題ににフォーカス
  useEffect(() => {
    if(judged) nextButtonRef.current?.focus();
  }, [judged]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-40 text-text-dim text-sm">
        読み込み中...
      </div>
    );

  if (sessionQuestions.length === 0)
    return (
      <div className="flex items-center justify-center h-40 text-text-dim text-sm">
        このカテゴリに問題がありません。
      </div>
    );

  const q = sessionQuestions[qIndex];
  const isLast = qIndex === sessionQuestions.length - 1;
  const cateogryName = categories.find((cat) => cat.id === q.category)?.name ?? "全てのカテゴリ";
  const categoryIcon = categories.find((cat) => cat.id === q.category)?.icon ?? "📋";
  const title = `${categoryIcon} ${cateogryName}`;

  const handleSubmit = () => {
    if (q.type === "複数選択式"){
      if(selectedChoices.length === 0 || judged) return;
    }else{
      if (!input.trim() || judged) return;
    }
    const correct = q.type === "複数選択式" 
      ? selectedChoices.sort().join(",") === q.answer
      : input.trim() === q.answer || (!!q.regAnswer 
        &&(() => { try { return new RegExp(q.regAnswer!).test(input.trim()) } catch { return false }})());
    setIsCorrect(correct);
    setJudged(true);
    setResults((prev) => [...prev, { questionId: q.id, correct, userInput: q.type === "複数選択式" ? selectedChoices : input.trim() }]);
    recordAnswer(q.id, correct);
  };

  const handleNext = () => {
    if (isLast) {
      navigate("/practice/result", { state: { results: [...results] } });
    } else {
      setQIndex((i) => i + 1);
      setInput("");
      setSelectedChoices([]);
      setJudged(false);
      setIsCorrect(false);
      setShowHint(false);
    }
  };

  const handlePrev = () => {
    const prevQ = sessionQuestions[qIndex - 1];
    setResults((prev) => prev.filter((r) => r.questionId !== prevQ.id));
    setQIndex((i) => i - 1);
    setInput("");
    setSelectedChoices([]);
    setJudged(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  const handleSkip = () => {
    if (isLast) {
      navigate("/practice/result", { state: { results: [...results] } });
    } else {
      setQIndex((i) => i + 1);
      setInput("");
      setSelectedChoices([]);
      setJudged(false);
      setIsCorrect(false);
      setShowHint(false);
    }
  };

  return (
    <div>
      {/* ヘッダー：カテゴリ・難易度・問題番号 */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-accent/10 text-accent">
            {title}
          </span>
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-warning/10 text-warning">
            {q.difficulty}
          </span>
        </div>
        <span className="text-sm text-text-dim">
          問題 <strong className="text-text">{qIndex + 1}</strong> / {sessionQuestions.length}
        </span>
      </div>

      {/* 進捗バー */}
      <div className="mb-6">
        <ProgressBar pct={((qIndex + 1) / sessionQuestions.length) * 100} />
      </div>

      {/* 問題文 */}
      <div className="bg-app-card border-l-4 border-accent border-y border-r border-app-border rounded-xl p-6 mb-6">
        <div className="text-text-dim mb-3">問題</div>
        <p className="text-base font-semibold leading-relaxed whitespace-pre-wrap">{q.question}</p>
      </div>

      {q.type === "選択式" && (
        <div className="bg-black rounded-xl p-5 border border-app-border font-mono text-sm mb-5">
          {/* 選択エリア */}
          {/* 回答済みの行 */}
          {judged &&(
            <div className="mb-3">
              <span className={isCorrect ? "text-success" : "text-danger"}>
                {q.choice[Number(input) - 1] || "（選択肢外の回答）"}
                </span>
            </div>
          )}

          {/* 入力行 */}
          {!judged ? (
            <div>
              {q.choice.map((c, i) => (
                <div key={i}>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="choice"
                      ref={inputRef}
                      value={i + 1}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                      className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                    />
                    <label>{c}</label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* 判定結果 */
            <div className="pt-2">
              {isCorrect ? (
                <p className="text-success text-sm">✓ 正解！素晴らしいです！</p>
              ) : (
                <div>
                  <p className="text-danger text-sm mb-2">✗ 不正解</p>
                  <p className="text-text-dim text-xs">
                    正解: <code className="text-accent">{q.choice[Number(q.answer) - 1]}</code>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {q.type === "複数選択式" && (
        <div className="bg-black rounded-xl p-5 border border-app-border font-mono text-sm mb-5">
          {/* 選択エリア */}
          {/* 回答済みの行 */}
          {judged &&(
            <div className="mb-3">
              <span className={isCorrect ? "text-success" : "text-danger"}>
                {q.choice.filter((_, i) => selectedChoices.includes(String(i + 1))).map((c) => <li key={c}>{c}</li>) || "（選択肢外の回答）"}
                </span>
            </div>
          )}

          {/* 入力行 */}
          {!judged ? (
            <div>
              {q.choice.map((c, i) => (
                <div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="choice"
                      ref={inputRef}
                      value={i + 1}
                      onChange={(e) => setSelectedChoices(e.target.checked ? [...selectedChoices, e.target.value] : selectedChoices.filter((v) => v !== e.target.value))}
                      onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                      className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                    />
                    <label>{c}</label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* 判定結果 */
            <div className="pt-2">
              {isCorrect ? (
                <p className="text-success text-sm">✓ 正解！素晴らしいです！</p>
              ) : (
                <div>
                  <p className="text-danger text-sm mb-2">✗ 不正解</p>
                  <p className="text-text-dim text-sm">
                    正解: <code className="text-accent">{q.answer.split(",").map((a) => <li key={a}>{q.choice[Number(a) - 1]}</li>)}</code>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {q.type === "記述式" && (
        <div className="bg-black rounded-xl p-5 border border-app-border font-mono text-sm mb-5">
          {/* ターミナル入力エリア */}
          {/* 回答済みの行 */}
          {judged && (
            <div className="mb-3">
              <span className="text-success">user@linuc-lab:~$</span>{" "}
              <span className={isCorrect ? "text-success" : "text-danger"}>{input}</span>
            </div>
          )}

          {/* 入力行 */}
          {!judged ? (
            <div>
              <div className="flex items-center pt-3 pb-5 border-b gap-2 mb-5">
                <span className="text-success">user@linuc-lab:~$</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  placeholder="コマンドを入力..."
                  className="flex-1 bg-transparent border-none outline-none text-text placeholder:text-text-dim/50 font-mono"
                />
              </div>
              {/* 回答ルール */}
              <div className = "">
              <div className="text-xs text-text-dim mb-3">回答ルール</div>
                <li className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">文字列は半角クウォートで囲う</li>
              </div>
            </div>
          ) : (
            /* 判定結果 */
            <div className="pt-2">
              {isCorrect ? (
                <p className="text-success text-sm">✓ 正解！素晴らしいです！</p>
              ) : (
                <div>
                  <p className="text-danger text-sm mb-2">✗ 不正解</p>
                  <p className="text-text-dim text-xs">
                    正解: <code className="text-accent">{q.answer}</code>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {/* アクションボタン */}
      <div className="flex gap-3 items-center">
        {!judged ? (
          <>
            {qIndex > 0 && (
              <button
                onClick={handlePrev}
                className="px-4 py-2.5 rounded-lg border border-app-border text-text-dim text-sm hover:border-accent/50 hover:text-accent transition-colors"
              >
                ← 前の問題
              </button>
            )}
            <button
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors font-mono"
            >
              実行 (Enter)
            </button>
            <button
              onClick={() => setShowHint(true)}
              disabled={showHint}
              className="px-6 py-2.5 rounded-lg border border-app-border text-text-dim text-sm hover:border-warning/50 hover:text-warning transition-colors disabled:opacity-40"
            >
              ヒント
            </button>
            <button
              onClick={handleSkip}
              className="px-4 py-2.5 rounded-lg border border-app-border text-text-dim text-sm hover:border-accent/50 hover:text-accent transition-colors"
            >
              スキップ →
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleNext}
              ref={nextButtonRef}
              className="px-6 py-2.5 rounded-lg bg-accent text-app-bg font-bold text-sm hover:bg-accent/90 transition-colors font-mono"
            >
              {isLast ? "結果を見る →" : "次の問題 →"}
            </button>
            <button
              onClick={() =>
                navigate(`/questions/${q.id}/edit`, {
                  state: {
                    returnTo: "/practice",
                    returnState: {
                      categoryId,
                      mode,
                      startFromId,
                      returnQuestionId: q.id,
                      returnResults: results,
                      returnJudged: judged,
                      returnIsCorrect: isCorrect,
                      returnInput: input,
                      returnShowHint: showHint,
                    },
                  },
                })
              }
              className="px-4 py-2.5 rounded-lg border border-app-border text-text-dim text-sm hover:border-warning/50 hover:text-warning transition-colors"
            >
              この問題を編集
            </button>
          </>
        )}
      </div>

      {/* ヒント */}
      {showHint && (
        <div className="mt-4 p-4 rounded-lg border-l-4 border-warning bg-warning/5 text-warning text-sm">
          {q.hint}
        </div>
      )}

      {/* 解説（回答後のみ表示） */}
      {judged && q.explanation && (
        <div className="mt-4 p-4 rounded-lg border-l-4 border-accent bg-accent/5 text-sm">
          <div className="text-xs font-semibold text-accent mb-1.5">解説</div>
          <p className="text-text leading-relaxed">{q.explanation}</p>
        </div>
      )}
    </div>
  );
}
