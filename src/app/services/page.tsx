import ServiceExplorer from "../../components/ServiceExplorer";
import { services } from "../../data/services";

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#0b1220] px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-3 rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl ring-1 ring-slate-800/70 backdrop-blur">
          <div className="text-xs font-bold uppercase tracking-wide text-sky-300">Explorer</div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-slate-50">GCP Services Academy</h1>
              <p className="text-sm text-slate-300">
                Browse the top 100 Google Cloud services, compare pricing and patterns, and track your progress.
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              <a
                href="/paths"
                className="rounded-md bg-sky-600 px-3 py-2 text-white shadow-sm transition hover:bg-sky-700"
              >
                Start learning path
              </a>
              <a
                href={`/services/${services[0].id}`}
                className="rounded-md border border-slate-800 px-3 py-2 text-slate-100 shadow-sm transition hover:border-slate-600"
              >
                Deep link
              </a>
            </div>
          </div>
        </header>
        <ServiceExplorer initialServiceId={services[0]?.id} />
      </div>
    </div>
  );
}
