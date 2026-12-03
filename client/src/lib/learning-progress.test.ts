import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LEARNING_PROGRESS_KEY,
  localDay,
  readLearningProgress,
  saveLearningCompletion,
  summarizeLearning,
  type LearningProgress,
} from "./learning-progress.ts";

function storage(seed: Record<string, string> = {}) {
  const values = new Map(Object.entries(seed));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
}

function history(dates: string[]): LearningProgress {
  return {
    version: 1, modules: [], chapterLessons: dates.map((_, i) => `financial-literacy:${i + 1}`),
    activities: dates.map((date, i) => ({ id: `lesson:${i + 1}`, date })),
  };
}

test("empty and legacy progress never create historical streak dates", () => {
  assert.equal(summarizeLearning(readLearningProgress(storage())).currentStreak, 0);
  const legacy = storage({
    "oui-learning-progress": '["financial-literacy"]',
    "oui-chapter-lesson-progress": '["financial-literacy:1","financial-literacy:2"]',
  });
  const progress = readLearningProgress(legacy);
  const summary = summarizeLearning(progress);
  assert.equal(summary.completedLessons, 2);
  assert.equal(summary.completedModules, 1);
  assert.equal(summary.currentStreak, 0);
  assert.equal(summary.weeklyLessons, 0);
});

test("completion, date and migration persist together; repeats do not count twice", () => {
  const saved = storage({ "oui-chapter-lesson-progress": '["financial-literacy:1"]' });
  const now = new Date(2026, 9, 27, 10);
  saveLearningCompletion(saved, "lesson", "financial-literacy:2", now);
  saveLearningCompletion(saved, "lesson", "financial-literacy:2", new Date(2026, 9, 28));
  const loaded = readLearningProgress(saved);
  assert.deepEqual(loaded.chapterLessons, ["financial-literacy:1", "financial-literacy:2"]);
  assert.deepEqual(loaded.activities, [{ id: "lesson:financial-literacy:2", date: "2026-10-27" }]);
  assert.equal(summarizeLearning(loaded, now).currentStreak, 1);
  saveLearningCompletion(saved, "module", "financial-literacy", now);
  assert.equal(readLearningProgress(saved).activities.length, 1);
});

test("one calendar day counts once and yesterday's streak stays alive until today ends", () => {
  const data = history(["2026-10-25", "2026-10-26", "2026-10-26"]);
  const now = new Date(2026, 9, 27, 18);
  const report = summarizeLearning(data, now);
  assert.equal(report.currentStreak, 2);
  assert.equal(report.bestStreak, 2);
  assert.equal(report.activeDays, 2);
  assert.equal(report.weeklyLessons, 3);
  assert.equal(report.lastSevenDays.at(-1)?.date, localDay(now));
  assert.equal(report.lastSevenDays.at(-1)?.isToday, true);
  assert.equal(summarizeLearning(data, new Date(2026, 9, 28)).currentStreak, 0);
});

test("streaks handle gaps, year boundaries, leap day and DST", () => {
  for (const dates of [
    ["2025-12-31", "2026-01-01", "2026-01-02"],
    ["2024-02-28", "2024-02-29", "2024-03-01"],
    ["2026-03-07", "2026-03-08", "2026-03-09"],
    ["2026-10-31", "2026-11-01", "2026-11-02"],
  ]) {
    const [y, m, d] = dates[2].split("-").map(Number);
    assert.equal(summarizeLearning(history(dates), new Date(y, m - 1, d, 23)).currentStreak, 3);
  }
  const report = summarizeLearning(history(["2026-10-20", "2026-10-21", "2026-10-23", "2026-10-27"]), new Date(2026, 9, 27));
  assert.equal(report.currentStreak, 1);
  assert.equal(report.bestStreak, 2);
});

test("invalid history and denied writes fail without overwriting existing progress", () => {
  const invalid = storage({ [LEARNING_PROGRESS_KEY]: '{"version":2}' });
  assert.throws(() => saveLearningCompletion(invalid, "lesson", "financial-literacy:1"));
  assert.equal(invalid.getItem(LEARNING_PROGRESS_KEY), '{"version":2}');
  const denied = { getItem: () => null, setItem: () => { throw new Error("QuotaExceeded"); } };
  assert.throws(() => saveLearningCompletion(denied, "lesson", "financial-literacy:1"));
});

test("future activity never extends today's streak", () => {
  const report = summarizeLearning(history(["2026-10-27", "2026-10-28"]), new Date(2026, 9, 27));
  assert.equal(report.currentStreak, 1);
  assert.equal(report.bestStreak, 1);
  assert.equal(report.weeklyLessons, 1);
});
