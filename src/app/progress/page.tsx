"use client";

import { useMemo, useState } from "react";
import { useProgressStore } from "../../store/useProgressStore";
import { services } from "../../data/services";
import ProgressBar from "../../components/ProgressBar";
import { exportProgress, importProgress } from "../../lib/storage";

export default function ProgressPage() {
  const progress = useProgressStore();
  const [importText, setImportText] = useState("");
  const completedCount = useMemo(() => Object.keys(progress.completedServices).length, [progress.completedServices]);
  const completionPercent = useMemo(() => (completedCount / services.length) * 100, [completedCount]);

  const handleImport = () => {
    const parsed = importProgress(importText);
    progress.importState(parsed);
  };

  return (
    <div className="min-h-screen bg-[#0b1220] px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl ring-1 ring-slate-800/70 backdrop-blur">
          <div className="text-xs font-bold uppercase tracking-wide text-sky-300">Progress</div>
          <h1 className="text-3xl font-bold text-slate-50">Learning progress</h1>
          <p className="text-sm text-slate-300">Export or import progress and monitor completion across services.</p>
          <div className="mt-3">
            <ProgressBar value={completionPercent} label={`${completedCount} / ${services.length} services`} />
          </div>
        </header>
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-md">
            <h2 className="text-lg font-semibold text-slate-50">Export progress</h2>
            <textarea
              readOnly
              value={exportProgress()}
              className="h-48 w-full rounded-lg border border-slate-800 bg-slate-950 p-2 text-xs font-mono text-slate-200"
            />
            <p className="text-xs text-slate-400">Copy this JSON to back up your local progress.</p>
          </div>
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-md">
            <h2 className="text-lg font-semibold text-slate-50">Import progress</h2>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste exported JSON here"
              className="h-48 w-full rounded-lg border border-slate-800 bg-slate-950 p-2 text-xs font-mono text-slate-200 shadow-sm"
            />
            <div className="flex gap-2 text-sm">
              <button
                onClick={handleImport}
                className="rounded-md bg-sky-600 px-3 py-2 text-white shadow-sm transition hover:bg-sky-700"
              >
                Import
              </button>
              <button
                onClick={progress.resetAll}
                className="rounded-md border border-slate-800 px-3 py-2 text-slate-100 shadow-sm transition hover:border-slate-600"
              >
                Reset all
              </button>
            </div>
            <p className="text-xs text-slate-400">Import replaces local progress stored in your browser.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
