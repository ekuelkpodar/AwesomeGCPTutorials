"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ServiceDetailTabs from "./ServiceDetailTabs";
import { FilterState, filterServices } from "../lib/filtering";
import { services as allServices, ServiceDoc } from "../data/services";
import { useProgressStore } from "../store/useProgressStore";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

interface Props {
  initialServiceId?: string;
}

export const ServiceExplorer: React.FC<Props> = ({ initialServiceId }) => {
  const router = useRouter();
  const [filters, setFilters] = useState<FilterState>({ category: "All", difficulty: "All" });
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string>(initialServiceId || allServices[0]?.id);
  const progress = useProgressStore((s) => s.completedServices);

  const filtered = useMemo(() => filterServices(allServices, filters, search), [filters, search]);
  const resolvedActiveId = useMemo(() => {
    if (filtered.find((svc) => svc.id === activeId)) return activeId;
    if (filtered[0]) return filtered[0].id;
    return allServices[0]?.id;
  }, [activeId, filtered]);
  const activeService: ServiceDoc | undefined = useMemo(() => {
    return allServices.find((svc) => svc.id === resolvedActiveId) || allServices[0];
  }, [resolvedActiveId]);

  useEffect(() => {
    if (activeService) {
      router.replace(`/services/${activeService.id}`);
    }
  }, [activeService, router]);

  const handlePrevious = () => {
    const currentIndex = filtered.findIndex((svc) => svc.id === activeId);
    if (currentIndex > 0) {
      setActiveId(filtered[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    const currentIndex = filtered.findIndex((svc) => svc.id === activeId);
    if (currentIndex < filtered.length - 1) {
      setActiveId(filtered[currentIndex + 1].id);
    }
  };

  if (!activeService) return null;

  const currentIndex = filtered.findIndex((svc) => svc.id === activeId);
  const visibleServices = filtered.slice(Math.max(0, currentIndex - 2), Math.min(filtered.length, currentIndex + 3));

  return (
    <div className="flex h-[calc(100vh-140px)] gap-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 shadow-2xl">
      {/* Left Sidebar - Services List */}
      <div className="w-64 flex flex-col gap-4">
        {/* Search and Filter */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-lg">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-500 transition focus:border-sky-500 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value as any })}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 transition focus:border-sky-500 focus:outline-none"
          >
            <option value="All">All categories</option>
            <option value="Compute">Compute</option>
            <option value="Storage">Storage</option>
            <option value="Databases">Databases</option>
            <option value="Data & Analytics">Data & Analytics</option>
            <option value="AI & ML">AI & ML</option>
            <option value="Networking">Networking</option>
            <option value="Security & Identity">Security & Identity</option>
            <option value="Observability">Observability</option>
            <option value="DevOps & Integration">DevOps & Integration</option>
          </select>

          <div className="text-xs font-semibold text-slate-400">
            {filtered.length} services
          </div>
        </div>

        {/* Services List */}
        <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/50 shadow-lg">
          <div className="space-y-2 p-3">
            {visibleServices.map((service) => {
              const isActive = service.id === activeId;
              const isCompleted = progress[service.id];
              return (
                <button
                  key={service.id}
                  onClick={() => setActiveId(service.id)}
                  className={`w-full text-left rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "border-sky-500 bg-sky-500/20 text-sky-100 shadow-lg"
                      : "border-slate-700 bg-slate-800/50 text-slate-200 hover:border-slate-600 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{service.name}</span>
                    {isCompleted && <span className="text-xs text-emerald-400">✓</span>}
                  </div>
                  <div className="text-xs text-slate-400">{service.category}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 shadow-lg">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 py-2 text-slate-100 transition hover:border-sky-500 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <div className="flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-300">
            {currentIndex + 1} / {filtered.length}
          </div>
          <button
            onClick={handleNext}
            disabled={currentIndex === filtered.length - 1}
            className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 py-2 text-slate-100 transition hover:border-sky-500 disabled:opacity-50"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col gap-4 overflow-hidden">
        {/* Header */}
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-800 to-slate-900 p-6 shadow-lg">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-700 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-200 mb-3">
                SERVICE DETAIL
              </div>
              <h1 className="text-3xl font-bold text-slate-50">{activeService.name}</h1>
              <p className="mt-2 text-slate-300">{activeService.shortSummary}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-slate-700 px-3 py-1 text-xs font-semibold text-slate-200">
                  {activeService.category}
                </span>
                <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
                  {activeService.difficulty}
                </span>
                {activeService.freeTierFriendly && (
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                    Free tier
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Details Tabs */}
        <div className="flex-1 overflow-hidden">
          <ServiceDetailTabs service={activeService} />
        </div>
      </main>
    </div>
  );
};

export default ServiceExplorer;
