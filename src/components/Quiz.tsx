"use client";

import React, { useState } from "react";
import { useProgressStore } from "../store/useProgressStore";

interface QuizQuestion {
  q: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
}

interface Props {
  serviceId: string;
  questions: QuizQuestion[];
}

export const Quiz: React.FC<Props> = ({ serviceId, questions }) => {
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const setQuizScore = useProgressStore((s) => s.setQuizScore);

  const score = Object.entries(answers).reduce((acc, [idx, val]) => {
    const i = Number(idx);
    if (val === questions[i]?.answerIndex) return acc + 1;
    return acc;
  }, 0);

  const onSubmit = () => {
    const finalScore = (score / questions.length) * 100;
    setSubmitted(true);
    setQuizScore(serviceId, Math.round(finalScore));
  };

  return (
    <div className="space-y-4">
      {questions.map((question, index) => {
        const selected = answers[index];
        const isCorrect = submitted && selected === question.answerIndex;
        return (
          <div key={index} className="rounded-lg border border-slate-200 bg-white/70 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{question.q}</p>
              {submitted && (
                <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${isCorrect ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"}`}>
                  {isCorrect ? "Correct" : "Review"}
                </span>
              )}
            </div>
            <div className="mt-2 space-y-2">
              {question.choices.map((choice, choiceIndex) => {
                const checked = selected === choiceIndex;
                return (
                  <label
                    key={choiceIndex}
                    className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm transition ${checked ? "border-sky-400 bg-sky-50 text-sky-900" : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"}`}
                  >
                    <input
                      type="radio"
                      name={`q-${serviceId}-${index}`}
                      checked={checked}
                      onChange={() => setAnswers((prev) => ({ ...prev, [index]: choiceIndex }))}
                    />
                    <span className="flex-1">{choice}</span>
                  </label>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{question.explanation}</p>
            )}
          </div>
        );
      })}
      <div className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
        <span>Score: {submitted ? `${Math.round((score / questions.length) * 100)}%` : "Not submitted"}</span>
        <button
          onClick={onSubmit}
          className="rounded-md bg-sky-600 px-3 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-sky-700"
        >
          {submitted ? "Update Score" : "Submit"}
        </button>
      </div>
    </div>
  );
};

export default Quiz;
