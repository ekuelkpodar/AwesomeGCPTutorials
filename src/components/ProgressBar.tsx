"use client";

import React from "react";

interface Props {
  value: number;
  label?: string;
}

export const ProgressBar: React.FC<Props> = ({ value, label }) => {
  return (
    <div className="space-y-1">
      {label && <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">{label}</div>}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 transition-all"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      <div className="text-right text-[11px] font-semibold text-slate-500">{Math.round(value)}%</div>
    </div>
  );
};

export default ProgressBar;
