"use client";

import React from "react";
import { ServiceDoc } from "../data/services";
import MarkdownViewer from "./MarkdownViewer";

interface Props {
  services: ServiceDoc[];
}

export const CompareTable: React.FC<Props> = ({ services }) => {
  if (!services.length) return <p className="text-sm text-slate-600">Pick services to compare.</p>;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white/70 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-200">
          <tr>
            <th className="px-4 py-3">Service</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Difficulty</th>
            <th className="px-4 py-3">Tags</th>
            <th className="px-4 py-3">Free Tier</th>
            <th className="px-4 py-3">Summary</th>
            <th className="px-4 py-3">Pricing highlights</th>
          </tr>
        </thead>
        <tbody>
          {services.map((svc) => (
            <tr key={svc.id} className="border-t border-slate-100 align-top dark:border-slate-800">
              <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{svc.name}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{svc.category}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{svc.difficulty}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{svc.tags.join(", ")}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{svc.freeTierFriendly ? "Yes" : "No"}</td>
              <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{svc.shortSummary}</td>
              <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <MarkdownViewer content={svc.sections.pricing} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CompareTable;
