export type ProgressSnapshot = {
  completedServices: Record<string, boolean>;
  completedSections: Record<string, Record<string, boolean>>;
  quizScores: Record<string, number>;
  labState: Record<string, Record<string, boolean>>;
};

const STORAGE_KEY = "gcp-services-progress";

const emptyProgress: ProgressSnapshot = {
  completedServices: {},
  completedSections: {},
  quizScores: {},
  labState: {},
};

const isBrowser = typeof window !== "undefined";

export const loadProgress = (): ProgressSnapshot => {
  if (!isBrowser) return emptyProgress;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyProgress;
  try {
    const parsed = JSON.parse(raw) as ProgressSnapshot;
    return {
      ...emptyProgress,
      ...parsed,
    };
  } catch (error) {
    console.warn("Failed to parse progress; resetting", error);
    return emptyProgress;
  }
};

export const saveProgress = (data: ProgressSnapshot) => {
  if (!isBrowser) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const resetProgress = () => {
  if (!isBrowser) return emptyProgress;
  saveProgress(emptyProgress);
  return emptyProgress;
};

export const exportProgress = () => {
  const data = loadProgress();
  return JSON.stringify(data, null, 2);
};

export const importProgress = (payload: string) => {
  try {
    const parsed = JSON.parse(payload) as ProgressSnapshot;
    saveProgress({ ...emptyProgress, ...parsed });
    return parsed;
  } catch {
    throw new Error("Invalid progress JSON");
  }
};
