export interface TestedMaterialRow {
  id: string;
  name: string;
  predicted: 'glow' | 'dark';
  actual: 'glow' | 'dark';
  classification: 'Conductor' | 'Insulator';
}

export interface ProgressState {
  safetyPassed: boolean;
  completedMissions: number[];
  unlockedNotes: string[];
  testedMaterials: TestedMaterialRow[];
  wrapUpCompleted: string[];
  teacherUnlock: boolean;
  sandboxJson: string | null;
}

const STORAGE_KEY = 'medhavatika_ch3_progress_v1';

const DEFAULT_STATE: ProgressState = {
  safetyPassed: false,
  completedMissions: [],
  unlockedNotes: [],
  testedMaterials: [],
  wrapUpCompleted: [],
  teacherUnlock: false,
  sandboxJson: null,
};

export function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      unlockedNotes: Array.isArray(parsed.unlockedNotes) ? parsed.unlockedNotes : [],
      testedMaterials: Array.isArray(parsed.testedMaterials) ? parsed.testedMaterials : [],
      wrapUpCompleted: Array.isArray(parsed.wrapUpCompleted) ? parsed.wrapUpCompleted : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function resetProgress(): ProgressState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_STATE };
}
