import { useState, useEffect, useCallback } from "react";
import { lessons } from "@/lib/learning-data";
import {
  LEARNING_PROGRESS_KEY,
  readLearningProgress,
  saveLearningCompletion,
  summarizeLearning,
  type LearningProgress,
} from "@/lib/learning-progress";

const PROGRESS_CHANGED = "oui-learning-progress-changed";
const emptyProgress: LearningProgress = { version: 1, modules: [], chapterLessons: [], activities: [] };

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress>(emptyProgress);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => {
      try {
        setProgress(readLearningProgress(localStorage));
        setProgressError(null);
      } catch {
        setProgressError("Saved learning progress could not be read in this browser. Your existing data has not been replaced.");
      }
      setNow(new Date());
      setIsLoaded(true);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || [LEARNING_PROGRESS_KEY, "oui-learning-progress", "oui-chapter-lesson-progress"].includes(event.key)) refresh();
    };
    refresh();
    window.addEventListener(PROGRESS_CHANGED, refresh);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    // Refresh calendar-based statistics across midnight, including after a sleeping tab resumes.
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.removeEventListener(PROGRESS_CHANGED, refresh);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, []);

  const complete = useCallback((kind: "module" | "lesson", id: string): boolean => {
    try {
      const saved = saveLearningCompletion(localStorage, kind, id);
      setProgress(saved);
      setNow(new Date());
      setProgressError(null);
      window.dispatchEvent(new Event(PROGRESS_CHANGED));
      return true;
    } catch {
      setProgressError("Your learning progress could not be saved in this browser. Please check browser storage and try again.");
      return false;
    }
  }, []);

  const markLessonComplete = useCallback((id: string) => complete("module", id), [complete]);
  const markChapterLessonComplete = useCallback(
    (chapterId: string, lessonNumber: number) => complete("lesson", `${chapterId}:${lessonNumber}`),
    [complete],
  );
  const isChapterLessonComplete = useCallback(
    (chapterId: string, lessonNumber: number) => progress.chapterLessons.includes(`${chapterId}:${lessonNumber}`),
    [progress.chapterLessons],
  );
  const getLessonStatus = useCallback((index: number, lessonId: string) => {
    if (progress.modules.includes(lessonId)) return "completed";
    if (index === 0) return "available";
    const previous = lessons[index - 1];
    return previous && progress.modules.includes(previous.id) ? "available" : "locked";
  }, [progress.modules]);

  return {
    completedLessonIds: progress.modules,
    completedChapterLessonIds: progress.chapterLessons,
    markLessonComplete,
    markChapterLessonComplete,
    isChapterLessonComplete,
    getLessonStatus,
    summary: summarizeLearning(progress, now),
    progressError,
    chapterLessonProgressError: progressError,
    clearChapterLessonProgressError: () => setProgressError(null),
    isLoaded,
  };
}
