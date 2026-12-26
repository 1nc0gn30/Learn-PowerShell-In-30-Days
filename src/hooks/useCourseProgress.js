import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'ps30-completed-days';
const QUIZ_KEY = 'ps30-quiz-answers-v1';
const STREAK_KEY = 'ps30-streak-v1';
const RUNS_KEY = 'ps30-sandbox-runs-v1';
const DRILL_XP_KEY = 'ps30-drill-xp-v1';
const DRILL_STATE_KEY = 'ps30-commute-drill-v1';
const SYNC_EVENT = 'ps30:progress-updated';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function sanitizeDays(values) {
  if (!Array.isArray(values)) return [];
  const unique = new Set(values.filter((item) => Number.isInteger(item) && item >= 1 && item <= 30));
  return [...unique].sort((a, b) => a - b);
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function advanceStreak(prev) {
  const today = todayIso();
  if (prev.lastActiveDate === today) return prev;
  if (!prev.lastActiveDate) {
    return { current: 1, best: Math.max(1, prev.best || 1), lastActiveDate: today };
  }
  const prevMs = new Date(`${prev.lastActiveDate}T00:00:00Z`).getTime();
  const todayMs = new Date(`${today}T00:00:00Z`).getTime();
  const diff = Math.round((todayMs - prevMs) / 86400000);
  const current = diff === 1 ? (prev.current || 1) + 1 : 1;
  return { current, best: Math.max(prev.best || 1, current), lastActiveDate: today };
}

function readSnapshot() {
  return {
    completedDays: sanitizeDays(readJson(STORAGE_KEY, [])),
    quizAnswers: readJson(QUIZ_KEY, {}),
    streak: readJson(STREAK_KEY, { current: 1, best: 1, lastActiveDate: todayIso() }),
    sandboxRuns: Number(readJson(RUNS_KEY, 0)) || 0,
    drillXp: Number(readJson(DRILL_XP_KEY, 0)) || 0,
  };
}

function notifySync() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  }
}

export default function useCourseProgress() {
  const [snap, setSnap] = useState(readSnapshot);

  useEffect(() => {
    const onSync = () => setSnap(readSnapshot());
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const bumpStreakStorage = () => {
    const nextStreak = advanceStreak(readJson(STREAK_KEY, { current: 1, best: 1, lastActiveDate: todayIso() }));
    localStorage.setItem(STREAK_KEY, JSON.stringify(nextStreak));
  };

  const toggleDay = (day) => {
    const current = sanitizeDays(readJson(STORAGE_KEY, []));
    const next = current.includes(day)
      ? current.filter((entry) => entry !== day)
      : [...current, day].sort((a, b) => a - b);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    bumpStreakStorage();
    notifySync();
  };

  const recordQuizAnswer = (questionId, optionIndex, isCorrect) => {
    const current = readJson(QUIZ_KEY, {});
    const next = { ...current, [questionId]: { optionIndex, isCorrect } };
    localStorage.setItem(QUIZ_KEY, JSON.stringify(next));
    bumpStreakStorage();
    notifySync();
  };

  const recordSandboxRun = () => {
    const current = Number(readJson(RUNS_KEY, 0)) || 0;
    localStorage.setItem(RUNS_KEY, JSON.stringify(current + 1));
    bumpStreakStorage();
    notifySync();
  };

  const recordDrillXp = (delta = 15) => {
    const current = Number(readJson(DRILL_XP_KEY, 0)) || 0;
    localStorage.setItem(DRILL_XP_KEY, JSON.stringify(current + delta));
    bumpStreakStorage();
    notifySync();
  };

  const exportProgress = () => {
    const current = readSnapshot();
    const payload = {
      app: 'Learn-PowerShell-In-30-Days',
      exportedAt: new Date().toISOString(),
      ...current,
      totalXp,
    };
    const json = JSON.stringify(payload, null, 2);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `powershell-30-days-progress-${todayIso()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      navigator.clipboard?.writeText(json).catch(() => {});
    }
  };

  const resetProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(QUIZ_KEY);
    localStorage.removeItem(RUNS_KEY);
    localStorage.removeItem(DRILL_XP_KEY);
    localStorage.removeItem(DRILL_STATE_KEY);
    localStorage.setItem(STREAK_KEY, JSON.stringify({ current: 1, best: 1, lastActiveDate: todayIso() }));
    notifySync();
  };

  const percent = useMemo(
    () => Math.round((snap.completedDays.length / 30) * 100),
    [snap.completedDays.length]
  );

  const quizCorrectCount = useMemo(
    () => Object.values(snap.quizAnswers || {}).filter((entry) => entry?.isCorrect).length,
    [snap.quizAnswers]
  );

  const totalXp = useMemo(
    () =>
      snap.completedDays.length * 100 +
      quizCorrectCount * 15 +
      Math.min(snap.sandboxRuns, 50) * 5 +
      snap.drillXp,
    [snap.completedDays.length, quizCorrectCount, snap.sandboxRuns, snap.drillXp]
  );

  return {
    completedDays: snap.completedDays,
    quizAnswers: snap.quizAnswers,
    streak: snap.streak,
    sandboxRuns: snap.sandboxRuns,
    drillXp: snap.drillXp,
    quizCorrectCount,
    totalXp,
    percent,
    toggleDay,
    recordQuizAnswer,
    recordSandboxRun,
    recordDrillXp,
    exportProgress,
    resetProgress,
  };
}
