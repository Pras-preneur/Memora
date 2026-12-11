/**
 * LocalStorage persistence helpers for MEMORA simulator configurations and quiz progress.
 */

const STORAGE_KEYS = {
  CONFIG: 'memora.simulator.config.v1',
  SETTINGS: 'memora.simulator.settings.v1',
  QUIZ: 'memora.quiz.progress.v1'
};

export const DEFAULT_HOLES = [
  { id: 'H1', label: 'H1', size: 100 },
  { id: 'H2', label: 'H2', size: 500 },
  { id: 'H3', label: 'H3', size: 200 },
  { id: 'H4', label: 'H4', size: 300 }
];

export const DEFAULT_PROCESSES = [
  { id: 'P1', name: 'P1', size: 212 },
  { id: 'P2', name: 'P2', size: 100 },
  { id: 'P3', name: 'P3', size: 417 },
  { id: 'P4', name: 'P4', size: 112 }
];

export const DEFAULT_SETTINGS = {
  speed: 1
};

function safeGetStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function cloneDefaults() {
  return {
    holes: DEFAULT_HOLES.map((h) => ({ ...h })),
    processes: DEFAULT_PROCESSES.map((p) => ({ ...p }))
  };
}

export function loadConfig() {
  const storage = safeGetStorage();
  if (!storage) return cloneDefaults();
  try {
    const raw = storage.getItem(STORAGE_KEYS.CONFIG);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.holes) || !Array.isArray(parsed?.processes)) {
      return cloneDefaults();
    }
    const holes = parsed.holes
      .filter((h) => h && typeof h.label === 'string' && Number(h.size) > 0)
      .map((h, i) => ({
        id: h.id || `H${i + 1}`,
        label: h.label.slice(0, 10),
        size: Math.floor(Number(h.size))
      }));
    const processes = parsed.processes
      .filter((p) => p && typeof p.name === 'string' && Number(p.size) > 0)
      .map((p, i) => ({
        id: p.id || `P${i + 1}`,
        name: p.name.slice(0, 12),
        size: Math.floor(Number(p.size))
      }));
    return { holes, processes };
  } catch {
    return cloneDefaults();
  }
}

export function saveConfig(holes, processes) {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify({ holes, processes }));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadSettings() {
  const storage = safeGetStorage();
  if (!storage) return { ...DEFAULT_SETTINGS };
  try {
    const raw = storage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    const allowedSpeeds = [0.5, 1, 2, 3];
    const speed = allowedSpeeds.includes(Number(parsed?.speed)) ? Number(parsed.speed) : 1;
    return { speed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function loadQuizProgress() {
  const storage = safeGetStorage();
  if (!storage) return { bestScore: 0, totalQuestions: 0 };
  try {
    const raw = storage.getItem(STORAGE_KEYS.QUIZ);
    return raw ? JSON.parse(raw) : { bestScore: 0, totalQuestions: 0 };
  } catch {
    return { bestScore: 0, totalQuestions: 0 };
  }
}

export function saveQuizProgress(progress) {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.QUIZ, JSON.stringify(progress));
  } catch {
    // Ignore
  }
}
