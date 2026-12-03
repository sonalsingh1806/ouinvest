export const LEARNING_PROGRESS_KEY = "oui-learning-history-v1";

export type LearningActivity = { id: string; date: string };
export type LearningProgress = {
  version: 1;
  modules: string[];
  chapterLessons: string[];
  activities: LearningActivity[];
};

type StorageAccess = Pick<Storage, "getItem" | "setItem">;

export function localDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function offsetDay(day: string, offset: number): string {
  const [year, month, date] = day.split("-").map(Number);
  return localDay(new Date(year, month - 1, date + offset, 12));
}

function validDay(day: unknown): day is string {
  return typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && offsetDay(day, 0) === day;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error("Saved learning progress could not be read.");
  }
  return Array.from(new Set(value));
}

export function readLearningProgress(storage: StorageAccess): LearningProgress {
  const raw = storage.getItem(LEARNING_PROGRESS_KEY);
  if (raw !== null) {
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || !Array.isArray(data.activities) ||
      !data.activities.every((a: unknown) => {
        if (!a || typeof a !== "object") return false;
        const activity = a as Record<string, unknown>;
        return typeof activity.id === "string" && validDay(activity.date);
      })) {
      throw new Error("Saved learning history could not be read.");
    }
    return {
      version: 1,
      modules: stringList(data.modules),
      chapterLessons: stringList(data.chapterLessons),
      activities: data.activities,
    };
  }
  // Preserve old completions, but never invent dates for them.
  return {
    version: 1,
    modules: stringList(JSON.parse(storage.getItem("oui-learning-progress") ?? "[]")),
    chapterLessons: stringList(JSON.parse(storage.getItem("oui-chapter-lesson-progress") ?? "[]")),
    activities: [],
  };
}

export function saveLearningCompletion(
  storage: StorageAccess,
  kind: "module" | "lesson",
  id: string,
  now = new Date(),
): LearningProgress {
  const progress = readLearningProgress(storage);
  const list = kind === "module" ? progress.modules : progress.chapterLessons;
  if (list.includes(id)) return progress;
  list.push(id);
  // A chapter wrap-up must not count the final lesson a second time.
  if (kind === "lesson" || !progress.chapterLessons.some((key) => key.startsWith(`${id}:`))) {
    progress.activities.push({ id: `${kind}:${id}`, date: localDay(now) });
  }
  // Completion and its date are committed together. Failed writes never show as saved.
  storage.setItem(LEARNING_PROGRESS_KEY, JSON.stringify(progress));
  return progress;
}

export function summarizeLearning(progress: LearningProgress, now = new Date()) {
  const today = localDay(now);
  const activities = progress.activities.filter((activity) => activity.date <= today);
  const days = Array.from(new Set(activities.map((activity) => activity.date))).sort();
  let bestStreak = 0;
  let run = 0;
  let previous: string | undefined;
  for (const day of days) {
    run = previous && offsetDay(previous, 1) === day ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    previous = day;
  }
  let currentStreak = 0;
  const activeDates = new Set(days);
  let cursor = activeDates.has(today) ? today : offsetDay(today, -1);
  while (activeDates.has(cursor)) {
    currentStreak += 1;
    cursor = offsetDay(cursor, -1);
  }
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = offsetDay(today, index - 6);
    const [year, month, day] = date.split("-").map(Number);
    return {
      date,
      label: new Date(year, month - 1, day, 12).toLocaleDateString(undefined, { weekday: "short" }),
      completedCount: activities.filter((activity) => activity.date === date).length,
      isToday: date === today,
    };
  });
  return {
    currentStreak,
    bestStreak,
    completedLessons: progress.chapterLessons.length + progress.modules.filter(
      (id) => !progress.chapterLessons.some((key) => key.startsWith(`${id}:`)),
    ).length,
    completedModules: progress.modules.length,
    weeklyLessons: lastSevenDays.reduce((sum, day) => sum + day.completedCount, 0),
    activeDays: lastSevenDays.filter((day) => day.completedCount > 0).length,
    lastSevenDays,
  };
}
