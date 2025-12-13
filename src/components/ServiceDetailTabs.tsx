"use client";

import React, { useMemo, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import Link from "next/link";
import { CheckCircle, Clipboard, Link2, ShieldCheck, Sparkles } from "lucide-react";
import { shallow } from "zustand/shallow";
import { ServiceDoc } from "../data/services";
import MarkdownViewer from "./MarkdownViewer";
import Quiz from "./Quiz";
import Flashcards from "./Flashcards";
import LabChecklist from "./LabChecklist";
import { useProgressStore } from "../store/useProgressStore";

interface Props {
  service: ServiceDoc;
}

const sectionKeys: Array<{ key: keyof ServiceDoc["sections"]; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "setup", label: "Setup" },
  { key: "pricing", label: "Pricing" },
  { key: "security", label: "Security/IAM" },
  { key: "patterns", label: "Patterns" },
  { key: "examples", label: "Examples" },
  { key: "troubleshooting", label: "Troubleshooting" },
  { key: "quiz", label: "Quiz & Flashcards" },
  { key: "lab", label: "Lab" },
];

export const ServiceDetailTabs: React.FC<Props> = ({ service }) => {
  const [tab, setTab] = useState<keyof ServiceDoc["sections"]>("overview");
  const { markSection, markServiceComplete, completedSections, quizScores, completed } = useProgressStore(
    (s) => ({
      markSection: s.markSection,
      markServiceComplete: s.markServiceComplete,
      completedSections: s.completedSections[service.id] || {},
      quizScores: s.quizScores[service.id],
      completed: s.completedServices[service.id],
    }),
    shallow,
  );

  const costHighlights = useMemo(() => {
    return service.sections.pricing
      .split("\n")
      .filter((line) => line.trim().startsWith("-"))
      .map((line) => line.replace(/^-/, "").trim())
      .slice(0, 3);
  }, [service.sections.pricing]);

  const onCompleteSection = () => {
    markSection(service.id, tab as string);
    markServiceComplete(service.id);
  };

  const sectionContent = (key: keyof ServiceDoc["sections"]) => {
    if (key === "quiz") {
      return (
        <div className="space-y-6">
          <Quiz serviceId={service.id} questions={service.sections.quiz.questions} />
          <Flashcards cards={service.sections.quiz.flashcards} />
        </div>
      );
    }
    if (key === "lab") {
      const labItems = service.sections.lab
        .split("\n")
        .filter((line) => line.trim().startsWith("-"))
        .map((line) => line.replace(/^-/, "").trim());
      return <LabChecklist serviceId={service.id} items={labItems} />;
    }
    const markdown = service.sections[key] as string;
    return <MarkdownViewer content={markdown} />;
  };

  const completionCount = Object.keys(completedSections).length;
  const completionPercent = Math.min(100, (completionCount / sectionKeys.length) * 100);

  const copySummary = () => {
    const text = `${service.name}: ${service.shortSummary}`;
    navigator.clipboard.writeText(text).catch(() => {});
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-800 bg-slate-950/70 shadow-2xl ring-1 ring-slate-800/60">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 px-5 py-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
            <span className="rounded-full bg-slate-800 px-2 py-1">{service.category}</span>
            <span className="rounded-full bg-sky-500/20 px-2 py-1 text-sky-200">{service.difficulty}</span>
            {service.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="rounded-full bg-slate-800 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                {tag}
              </span>
            ))}
            {service.freeTierFriendly && <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-200">Free tier</span>}
            {service.examRelevant && <span className="rounded-full bg-indigo-500/20 px-2 py-1 text-[11px] font-semibold text-indigo-200">Exam</span>}
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-50">{service.name}</h1>
            {completed && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-1 text-[11px] font-bold uppercase text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Learned
              </span>
            )}
          </div>
          <p className="max-w-3xl text-sm text-slate-200">{service.shortSummary}</p>
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-300">
            {costHighlights.map((line) => (
              <span key={line} className="rounded-full bg-slate-800 px-2 py-1 text-slate-200">
                {line}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 text-xs font-semibold uppercase tracking-wide text-slate-300">
          <div className="flex flex-wrap justify-end gap-2">
            <button
              onClick={copySummary}
              className="inline-flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-100 shadow-sm transition hover:border-sky-500 hover:text-sky-200"
            >
              <Clipboard className="h-3.5 w-3.5" /> Copy summary
            </button>
            <Link
              href={`/compare?ids=${[service.id, ...(service.relatedServices || [])].slice(0, 3).join(",")}`}
              className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-indigo-500 to-sky-500 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm transition hover:brightness-110"
            >
              <Link2 className="h-3.5 w-3.5" /> Compare
            </Link>
            <button
              onClick={onCompleteSection}
              className="inline-flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-slate-100 shadow-sm transition hover:border-emerald-400 hover:text-emerald-200"
            >
              <CheckCircle className="h-4 w-4" /> Mark as learned
            </button>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span>Quiz: {quizScores ? `${quizScores}%` : "Not taken"}</span>
            <span className="flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Completion
            </span>
          </div>
          <div className="h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-500" style={{ width: `${completionPercent}%` }} />
          </div>
        </div>
      </div>
      <Tabs.Root value={tab} onValueChange={(val) => setTab(val as keyof ServiceDoc["sections"])} className="flex flex-1 flex-col">
        <Tabs.List className="flex flex-wrap gap-2 border-b border-slate-800 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-100">
          {sectionKeys.map((item) => (
            <Tabs.Trigger
              key={item.key}
              value={item.key}
              className={`rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                tab === item.key ? "bg-slate-800 text-white ring-1 ring-sky-500" : "border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              {item.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {sectionKeys.map((item) => (
            <Tabs.Content key={item.key} value={item.key} className="focus:outline-none">
              {sectionContent(item.key)}
            </Tabs.Content>
          ))}
        </div>
      </Tabs.Root>
    </div>
  );
};

export default ServiceDetailTabs;
