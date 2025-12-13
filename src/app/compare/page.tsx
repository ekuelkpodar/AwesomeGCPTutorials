"use client";

import { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CompareTable from "../../components/CompareTable";
import { services } from "../../data/services";

export default function ComparePage() {
  const params = useSearchParams();
  const router = useRouter();
  const initialIds = params.get("ids")?.split(",").filter(Boolean) || [];
  const [selected, setSelected] = useState<string[]>(initialIds.slice(0, 3));

  const updateSelected = (ids: string[]) => {
    const unique = Array.from(new Set(ids)).slice(0, 3);
    setSelected(unique);
    router.replace(`/compare?ids=${unique.join(",")}`);
  };

  const selectedServices = useMemo(
    () => services.filter((svc) => selected.includes(svc.id)),
    [selected],
  );

  return (
    <div className="min-h-screen bg-[#0b1220] px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl ring-1 ring-slate-800/70 backdrop-blur">
          <div className="text-xs font-bold uppercase tracking-wide text-sky-300">Compare</div>
          <h1 className="text-3xl font-bold text-slate-50">Service comparison</h1>
          <p className="text-sm text-slate-300">Pick up to three services to compare pricing, tags, and summaries.</p>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <select
                key={idx}
                value={selected[idx] || ""}
                onChange={(e) => {
                  const next = [...selected];
                  next[idx] = e.target.value;
                  updateSelected(next.filter(Boolean));
                }}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-100 shadow-sm"
              >
                <option value="">Select service {idx + 1}</option>
                {services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.name}
                  </option>
                ))}
              </select>
            ))}
          </div>
        </header>
        <CompareTable services={selectedServices} />
      </div>
    </div>
  );
}
