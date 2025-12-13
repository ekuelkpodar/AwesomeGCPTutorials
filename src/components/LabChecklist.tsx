"use client";

import React from "react";
import { useProgressStore } from "../store/useProgressStore";

interface Props {
  serviceId: string;
  items: string[];
}

export const LabChecklist: React.FC<Props> = ({ serviceId, items }) => {
  const labState = useProgressStore((s) => s.labState[serviceId] || {});
  const toggle = useProgressStore((s) => s.toggleLabItem);

  const completedCount = Object.values(labState).filter(Boolean).length;

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-white/70 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-600">
        <span>Lab Checklist</span>
        <span className="text-[11px]">{completedCount} / {items.length} done</span>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <label key={item} className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1 text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
            <input
              type="checkbox"
              checked={Boolean(labState[item])}
              onChange={() => toggle(serviceId, item)}
              className="mt-1"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default LabChecklist;
