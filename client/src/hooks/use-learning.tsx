import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { lessons } from "@/lib/learning-data";
import {
  localDay,
  readLearningProgress,
  saveLearningCompletion,
  summarizeLearning,
  type LearningProgress,
} from "@/lib/learning-progress";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";

const emptyProgress: LearningProgress = { version: 1, modules: [], chapterLessons: [], activities: [] };
const LEGACY_KEYS = ["oui-learning-history-v1", "oui-learning-progress", "oui-chapter-lesson-progress"];

const progressKey = (userId: string | undefined) => ["/api/progress", userId ?? "anonymous"];

async function sendJson(url: string, body: unknown): Promise<LearningProgress> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    // The session ended (for example after the server restarted with a new database):
    // send the learner back to log in instead of failing silently.
    queryClient.setQueryData(["/api/auth/me"], null);
    throw new Error("Your session has ended. Please log in again");
  }
  if (!res.ok) throw new Error(data.message || `Server error ${res.status}`);
  return data.progress as LearningProgress;
}

// Progress made in this browser before the learner had an account is moved into the
// account the first time they sign in, but only if that account has no progress yet.
async function importBrowserProgress(server: LearningProgress): Promise<LearningProgress> {
  const serverEmpty = !server.modules.length && !server.chapterLessons.length && !server.activities.length;
  if (!serverEmpty) return server;
  let local: LearningProgress;
  try {
    local = readLearningProgress(localStorage);
  } catch {
    return server;
  }
  if (!local.modules.length && !local.chapterLessons.length) return server;
  try {
    const imported = await sendJson("/api/progress/import", { progress: local });
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
    return imported;
  } catch {
    return server;
  }
}

async function fetchProgress(): Promise<LearningProgress> {
  const res = await fetch("/api/progress", { credentials: "include" });
  if (!res.ok) throw new Error("Could not load progress");
  const { progress } = (await res.json()) as { progress: LearningProgress };
  return importBrowserProgress(progress);
}

// Apply a completion locally with the same rules the server uses (an in-memory storage
// adapter lets us reuse saveLearningCompletion unchanged).
function applyLocally(progress: LearningProgress, kind: "module" | "lesson", id: string): LearningProgress {
  let raw = JSON.stringify(progress);
  return saveLearningCompletion(
    { getItem: () => raw, setItem: (_key, value) => { raw = value; } },
    kind,
    id,
  );
}

export function useLearningProgress() {
  const { user } = useAuth();
  const key = progressKey(user?.id);
  const { data, isSuccess, isError } = useQuery({
    queryKey: key,
    queryFn: fetchProgress,
    enabled: !!user,
  });
  const progress = data ?? emptyProgress;
  const [saveError, setSaveError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // Refresh calendar-based statistics across midnight, including after a sleeping tab resumes.
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const complete = useCallback(
    async (kind: "module" | "lesson", id: string): Promise<boolean> => {
      const previous = queryClient.getQueryData<LearningProgress>(key) ?? emptyProgress;
      const list = kind === "module" ? previous.modules : previous.chapterLessons;
      if (list.includes(id)) return true;
      // Show the completion immediately, then confirm it with the server.
      queryClient.setQueryData(key, applyLocally(previous, kind, id));
      try {
        const saved = await sendJson("/api/progress/complete", { kind, id, day: localDay(new Date()) });
        queryClient.setQueryData(key, saved);
        setSaveError(null);
        setNow(new Date());
        return true;
      } catch (err) {
        queryClient.setQueryData(key, previous);
        const reason = err instanceof Error && err.message && err.message !== "Request failed" ? ` (${err.message})` : "";
        setSaveError(`Your progress could not be saved${reason}. Check your connection and try again.`);
        return false;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.id],
  );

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

  const progressError = isError ? "Your saved progress could not be loaded. Please refresh the page." : saveError;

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
    clearChapterLessonProgressError: () => setSaveError(null),
    isLoaded: isSuccess,
  };
}
