// Server-side rules for learning progress. Mirrors client/src/lib/learning-progress.ts:
// a completion is recorded once, with the learner's local calendar day, and a chapter
// wrap-up never counts the chapter's final lesson a second time.

export const emptyProgress = () => ({ version: 1, modules: [], chapterLessons: [], activities: [] });

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}(:[0-9]{1,3})?$/;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidId(id) {
  return typeof id === "string" && ID_PATTERN.test(id);
}

export function isValidDay(day) {
  if (typeof day !== "string" || !DAY_PATTERN.test(day)) return false;
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

// Accepts a learner-supplied local day only if it is within a day of the server's UTC date,
// which covers every time zone. Anything else falls back to the server's UTC day.
export function resolveDay(day, now = new Date()) {
  const utc = now.toISOString().slice(0, 10);
  if (!isValidDay(day)) return utc;
  const diff = Math.abs(Date.parse(`${day}T00:00:00Z`) - Date.parse(`${utc}T00:00:00Z`));
  return diff <= 86_400_000 ? day : utc;
}

export function isValidProgress(value) {
  if (!value || typeof value !== "object" || value.version !== 1) return false;
  const lists = [value.modules, value.chapterLessons];
  if (!lists.every((list) => Array.isArray(list) && list.length <= 500 && list.every(isValidId))) return false;
  return (
    Array.isArray(value.activities) &&
    value.activities.length <= 2000 &&
    value.activities.every(
      (a) => a && typeof a.id === "string" && a.id.length <= 80 && isValidDay(a.date),
    )
  );
}

export function normalizeProgress(value) {
  return {
    version: 1,
    modules: Array.from(new Set(value.modules)),
    chapterLessons: Array.from(new Set(value.chapterLessons)),
    activities: value.activities.map((a) => ({ id: a.id, date: a.date })),
  };
}

export function applyCompletion(progress, kind, id, day) {
  const next = normalizeProgress(progress);
  const list = kind === "module" ? next.modules : next.chapterLessons;
  if (list.includes(id)) return { progress: next, changed: false };
  list.push(id);
  if (kind === "lesson" || !next.chapterLessons.some((key) => key.startsWith(`${id}:`))) {
    next.activities.push({ id: `${kind}:${id}`, date: day });
  }
  return { progress: next, changed: true };
}
