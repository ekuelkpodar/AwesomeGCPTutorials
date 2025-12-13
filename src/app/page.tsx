import Link from "next/link";
import { ServiceCard } from "../components/ServiceCard";
import { services } from "../data/services";

const heroServices = services.slice(0, 6);

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-sky-900 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12">
        <header className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl md:grid-cols-2">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-100 ring-1 ring-white/20">
              GCP Services Academy
            </div>
            <h1 className="text-4xl font-black leading-tight text-white">
              Master the top 100 Google Cloud services with an interactive explorer.
            </h1>
            <p className="text-lg text-slate-200">
              Learn what each service does, how to set it up, how it’s priced, and how to avoid pitfalls. Track your progress, quiz yourself, and compare services side-by-side.
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                href="/services"
                className="rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 px-4 py-3 font-semibold text-white shadow-lg transition hover:scale-[1.02]"
              >
                Start exploring
              </Link>
              <Link
                href="/paths"
                className="rounded-xl border border-white/20 px-4 py-3 font-semibold text-white/80 transition hover:border-white/40 hover:text-white"
              >
                Choose a learning path
              </Link>
              <Link
                href="/compare"
                className="rounded-xl border border-white/20 px-4 py-3 font-semibold text-white/80 transition hover:border-white/40 hover:text-white"
              >
                Compare services
              </Link>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-wide text-white/80">
              <span className="rounded-full bg-white/10 px-3 py-1">Sidebar explorer</span>
              <span className="rounded-full bg-white/10 px-3 py-1">Quizzes</span>
              <span className="rounded-full bg-white/10 px-3 py-1">Labs</span>
              <span className="rounded-full bg-white/10 px-3 py-1">Progress storage</span>
            </div>
          </div>
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-xl">
            <div className="text-xs font-semibold uppercase tracking-wide text-sky-200">Learning modes</div>
            <ul className="mt-3 space-y-3 text-sm text-slate-100">
              <li className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">Beginner path: IAM → VPC → Cloud Storage → Compute Engine → Cloud Run → Pub/Sub → BigQuery → Logging/Monitoring</li>
              <li className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">Data path: Storage → Pub/Sub → Dataflow → BigQuery → Looker</li>
              <li className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">ML path: Vertex AI → Vector Search → Document AI</li>
              <li className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">Daily practice: review three random services per day</li>
            </ul>
            <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-sky-500/30 blur-3xl" />
            <div className="absolute -bottom-10 -right-14 h-36 w-36 rounded-full bg-indigo-500/30 blur-3xl" />
          </div>
        </header>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Featured services</h2>
            <Link href="/services" className="text-sm font-semibold text-sky-200 hover:text-white">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {heroServices.map((svc) => (
              <ServiceCard key={svc.id} service={svc} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
