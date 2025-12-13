"use client";

import React, { useState } from "react";

interface Card {
  front: string;
  back: string;
}

interface Props {
  cards: Card[];
}

export const Flashcards: React.FC<Props> = ({ cards }) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[index];

  const next = () => {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % cards.length);
  };

  const prev = () => {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  if (!card) return null;

  return (
    <div className="space-y-3">
      <div
        className="cursor-pointer rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-4 text-sm shadow-sm transition hover:shadow-md dark:border-slate-700 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950"
        onClick={() => setFlipped((f) => !f)}
      >
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Flashcard {index + 1} / {cards.length}</div>
        <p className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">{flipped ? card.back : card.front}</p>
        <p className="mt-1 text-xs text-slate-500">Click to flip</p>
      </div>
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-600">
        <button
          onClick={prev}
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Previous
        </button>
        <button
          onClick={next}
          className="rounded-md bg-sky-600 px-3 py-2 text-white shadow-sm transition hover:bg-sky-700"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Flashcards;
