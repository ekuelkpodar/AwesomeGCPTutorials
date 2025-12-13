"use client";

import React from "react";
import Link from "next/link";
import { ServiceDoc } from "../data/services";

export const ServiceCard: React.FC<{ service: ServiceDoc }> = ({ service }) => (
  <Link
    href={`/services/${service.id}`}
    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/70"
  >
    <div className="flex items-center justify-between">
      <div className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-200">
        {service.category}
      </div>
      <div className="rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
        {service.difficulty}
      </div>
    </div>
    <h3 className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-sky-600 dark:text-slate-50 dark:group-hover:text-sky-300">
      {service.name}
    </h3>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{service.shortSummary}</p>
    <div className="mt-3 flex flex-wrap gap-1 text-[11px] text-slate-600 dark:text-slate-300">
      {service.tags.slice(0, 3).map((tag) => (
        <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-200">
          {tag}
        </span>
      ))}
    </div>
  </Link>
);

export default ServiceCard;
