import { notFound } from "next/navigation";
import ServiceExplorer from "../../../components/ServiceExplorer";
import { services } from "../../../data/services";

export function generateStaticParams() {
  return services.map((svc) => ({ id: svc.id }));
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const exists = services.some((svc) => svc.id === resolvedParams.id);
  if (!exists) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0b1220] px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">
        <ServiceExplorer initialServiceId={resolvedParams.id} />
      </div>
    </div>
  );
}
