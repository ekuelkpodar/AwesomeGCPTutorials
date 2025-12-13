import Link from "next/link";
import { services } from "../../data/services";
import { ServiceCard } from "../../components/ServiceCard";

const learningPaths = [
  {
    id: "beginner",
    title: "Beginner path",
    description: "IAM → VPC → Cloud Storage → Compute Engine → Cloud Run → Pub/Sub → BigQuery → Cloud Logging/Monitoring",
    serviceIds: [
      "iam",
      "vpc",
      "cloud-storage",
      "compute-engine",
      "cloud-run",
      "pubsub",
      "bigquery",
      "cloud-logging",
      "cloud-monitoring",
    ],
  },
  {
    id: "data",
    title: "Data path",
    description: "Storage → Pub/Sub → Dataflow → BigQuery → Looker",
    serviceIds: ["cloud-storage", "pubsub", "dataflow", "bigquery", "looker"],
  },
  {
    id: "ml",
    title: "ML path",
    description: "Vertex AI → Vector Search → Document AI",
    serviceIds: ["vertex-ai", "vector-search", "document-ai"],
  },
];

export default function PathsPage() {
  return (
    <div className="min-h-screen bg-[#0b1220] px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl ring-1 ring-slate-800/70 backdrop-blur">
          <div className="text-xs font-bold uppercase tracking-wide text-sky-300">Learning paths</div>
          <h1 className="text-3xl font-bold text-slate-50">Structured journeys</h1>
          <p className="text-sm text-slate-300">Follow curated sequences with progress-friendly milestones.</p>
        </header>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {learningPaths.map((path) => (
            <div key={path.id} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-50">{path.title}</h2>
                <Link
                  href={`/services/${path.serviceIds[0]}?path=${path.id}`}
                  className="rounded-md bg-sky-600 px-3 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-sky-700"
                >
                  Start
                </Link>
              </div>
              <p className="text-sm text-slate-300">{path.description}</p>
              <div className="grid grid-cols-1 gap-2">
                {path.serviceIds.map((id) => {
                  const svc = services.find((s) => s.id === id);
                  if (!svc) return null;
                  return <ServiceCard key={id} service={svc} />;
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
