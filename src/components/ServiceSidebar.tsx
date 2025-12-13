"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FilterState } from "../lib/filtering";
import { ServiceDoc, ServiceCategory, Difficulty } from "../data/services";
import { BadgeCheck, ChevronDown, Filter, ListFilter, Menu, Search, Target, Trophy, X } from "lucide-react";
import ProgressBar from "./ProgressBar";

interface Props {
  activeId: string;
  filteredServices: ServiceDoc[];
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  search: string;
  onSearch: (value: string) => void;
  onSelect: (id: string) => void;
  totalCount: number;
  completedCount: number;
}

const categories: ServiceCategory[] = [
  "Compute",
  "Storage",
  "Databases",
  "Data & Analytics",
  "AI & ML",
  "Networking",
  "Security & Identity",
  "Observability",
  "DevOps & Integration",
];

const difficulties: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];

export const ServiceSidebar: React.FC<Props> = ({
  activeId,
  filteredServices,
  filters,
  onFiltersChange,
  search,
  onSearch,
  onSelect,
  totalCount,
  completedCount,
}) => {
  const [open, setOpen] = useState(true);
  const [highlightIndex, setHighlightIndex] = useState(0);

  const grouped = useMemo(() => {
    const groups: Record<ServiceCategory, ServiceDoc[]> = {
      "Compute": [],
      "Storage": [],
      "Databases": [],
      "Data & Analytics": [],
      "AI & ML": [],
      "Networking": [],
      "Security & Identity": [],
      "Observability": [],
      "DevOps & Integration": [],
    };
    filteredServices.forEach((svc) => {
      groups[svc.category].push(svc);
    });
    return groups;
  }, [filteredServices]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const visible = filteredServices;
      if (!visible.length) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightIndex((prev) => (prev + 1) % visible.length);
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightIndex((prev) => (prev - 1 + visible.length) % visible.length);
      }
      if (event.key === "Enter") {
        const svc = visible[highlightIndex];
        if (svc) onSelect(svc.id);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [filteredServices, highlightIndex, onSelect]);

  const renderService = (svc: ServiceDoc, index: number) => {
    const active = svc.id === activeId;
    const highlighted = index === highlightIndex;
    return (
      <button
        key={svc.id}
        onClick={() => onSelect(svc.id)}
        className={`w-full rounded-lg border border-transparent px-3 py-2 text-left transition focus:outline-none focus:ring-2 focus:ring-sky-500 ${
          active
            ? "bg-sky-50 text-sky-900 ring-1 ring-sky-200"
            : highlighted
              ? "bg-slate-100 text-slate-900"
              : "hover:bg-slate-100"
        }`}
      >
        <div className="flex items-center justify-between gap-2 text-sm font-semibold">
          <span>{svc.name}</span>
          <span className="text-[11px] font-medium uppercase text-slate-500">{svc.difficulty}</span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] text-slate-600">
          {svc.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600"
            >
              {tag}
            </span>
          ))}
          {svc.freeTierFriendly && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Free tier</span>}
          {svc.examRelevant && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">Exam</span>}
        </div>
      </button>
    );
  };

  return (
    <aside className={`flex flex-col ${open ? "w-80" : "w-12"} shrink-0 border border-slate-800 bg-slate-950/80 backdrop-blur-lg`}>
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-200">
          <Menu className="h-4 w-4" />
          {open && <span>Services</span>}
        </div>
        <button
          className="flex items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle sidebar"
        >
          {open ? <X className="h-4 w-4" /> : <ListFilter className="h-4 w-4" />}
        </button>
      </div>
      {open && (
        <div className="space-y-4 px-3 py-4">
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 shadow-inner">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-300">
              <span>GCP top 100</span>
              <span className="flex items-center gap-1 rounded-full bg-slate-800 px-2 py-1">
                <Target className="h-3 w-3" /> {filteredServices.length}/{totalCount}
              </span>
            </div>
            <ProgressBar value={(completedCount / totalCount) * 100} label="Marked as learned" />
            <div className="flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              <span className="flex items-center gap-1 rounded-full bg-slate-800 px-2 py-1">
                <BadgeCheck className="h-3 w-3 text-emerald-400" /> {completedCount} done
              </span>
              <span className="flex items-center gap-1 rounded-full bg-slate-800 px-2 py-1">
                <Trophy className="h-3 w-3 text-amber-300" /> Foundation-first
              </span>
            </div>
          </div>
          <label className="relative block">
            <Search className="absolute left-2 top-2 h-4 w-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search services"
              className="w-full rounded-md border border-slate-800 bg-slate-900 py-2 pl-8 pr-3 text-sm text-slate-100 shadow-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-800"
            />
          </label>
          <div className="grid grid-cols-2 gap-2 text-slate-100">
            <select
              value={filters.category || "All"}
              onChange={(e) => onFiltersChange({ ...filters, category: e.target.value as ServiceCategory | "All" })}
              className="rounded-md border border-slate-800 bg-slate-900 px-2 py-2 text-xs font-semibold uppercase tracking-wide shadow-sm"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={filters.difficulty || "All"}
              onChange={(e) => onFiltersChange({ ...filters, difficulty: e.target.value as Difficulty | "All" })}
              className="rounded-md border border-slate-800 bg-slate-900 px-2 py-2 text-xs font-semibold uppercase tracking-wide shadow-sm"
            >
              <option value="All">All Levels</option>
              {difficulties.map((diff) => (
                <option key={diff} value={diff}>
                  {diff}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-100">
            <label className="flex cursor-pointer items-center gap-2 rounded-md bg-slate-800 px-2 py-1 font-semibold uppercase tracking-wide">
              <input
                type="checkbox"
                checked={Boolean(filters.freeTierFriendly)}
                onChange={(e) => onFiltersChange({ ...filters, freeTierFriendly: e.target.checked })}
              />
              Free tier
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-md bg-slate-800 px-2 py-1 font-semibold uppercase tracking-wide">
              <input
                type="checkbox"
                checked={Boolean(filters.examRelevant)}
                onChange={(e) => onFiltersChange({ ...filters, examRelevant: e.target.checked })}
              />
              Exam
            </label>
          </div>
        </div>
      )}
      {open && (
        <div className="flex-1 space-y-4 overflow-y-auto px-3 pb-4">
          {categories.map((cat) => {
            const list = grouped[cat];
            if (!list || list.length === 0) return null;
            return (
              <div key={cat} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
                  <span className="flex items-center gap-2">
                    <Filter className="h-3 w-3" /> {cat}
                  </span>
                  <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] text-slate-300">
                    <ChevronDown className="mr-1 inline h-3 w-3" />
                    {list.length}
                  </span>
                </div>
                <div className="space-y-1">
                  {list.map((svc) => renderService(svc, filteredServices.indexOf(svc)))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
};

export default ServiceSidebar;
