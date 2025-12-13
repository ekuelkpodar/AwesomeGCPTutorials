"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ProgressSnapshot } from "../lib/storage";

const defaultProgress: ProgressSnapshot = {
  completedServices: {},
  completedSections: {},
  quizScores: {},
  labState: {},
};

interface ProgressActions extends ProgressSnapshot {
  markSection: (serviceId: string, section: string) => void;
  setQuizScore: (serviceId: string, score: number) => void;
  toggleLabItem: (serviceId: string, item: string) => void;
  markServiceComplete: (serviceId: string) => void;
  resetAll: () => void;
  importState: (payload: ProgressSnapshot) => void;
}

export const useProgressStore = create<ProgressActions>()(
  persist(
    (set, get) => ({
      ...defaultProgress,
      markSection: (serviceId, section) => {
        const nextSections = { ...get().completedSections };
        const serviceSections = nextSections[serviceId] || {};
        nextSections[serviceId] = { ...serviceSections, [section]: true };
        set({ completedSections: nextSections });
      },
      setQuizScore: (serviceId, score) => {
        set({ quizScores: { ...get().quizScores, [serviceId]: score } });
      },
      toggleLabItem: (serviceId, item) => {
        const current = get().labState[serviceId] || {};
        const next = { ...current, [item]: !current[item] };
        set({ labState: { ...get().labState, [serviceId]: next } });
      },
      markServiceComplete: (serviceId) => {
        set({ completedServices: { ...get().completedServices, [serviceId]: true } });
      },
      resetAll: () => set({ ...defaultProgress }),
      importState: (payload) => set({ ...defaultProgress, ...payload }),
    }),
    {
      name: "gcp-services-progress",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : undefined)),
      partialize: (state) => ({
        completedServices: state.completedServices,
        completedSections: state.completedSections,
        quizScores: state.quizScores,
        labState: state.labState,
      }),
    },
  ),
);
