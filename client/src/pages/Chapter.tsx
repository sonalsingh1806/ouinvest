import { Link, useParams } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
} from "lucide-react";
import {
  financialLiteracyChapterLessons,
  lessons,
  type ChapterLesson,
} from "@/lib/learning-data";
import { useLearningProgress } from "@/hooks/use-learning";
import { isFlLessonLocked } from "@/components/lesson/LessonParts";
import { FL_LESSON_COUNT } from "@/lib/financial-literacy-content";
import { WelcomeVideo } from "@/components/lesson/WelcomeVideo";

type ChapterDetails = {
  chapterNumber: number;
  title: string;
  description: string;
  lessonCount: string;
  duration: string;
  progress: number;
  lessons: ChapterLesson[];
};

const chapterDetails: Record<string, ChapterDetails> = {
  "financial-literacy": {
    chapterNumber: 1,
    title: "The Language of Money",
    description:
      "Learn the essential building blocks of personal finance and how money flows in, where it goes, and how to manage it wisely.",
    lessonCount: "11 lessons",
    duration: "76 min",
    progress: 0,
    lessons: financialLiteracyChapterLessons,
  },
};

function fallbackChapter(index: number): ChapterDetails {
  const lesson = lessons[index];
  return {
    chapterNumber: index + 1,
    title: lesson.title,
    description: lesson.description,
    lessonCount: `${lesson.lessonCount} lessons`,
    duration: lesson.time,
    progress: 0,
    lessons: Array.from({ length: Math.min(lesson.lessonCount, 12) }, (_, rowIndex) => ({
      number: rowIndex + 1,
      title: rowIndex === 0 ? `Welcome to ${lesson.title}` : `${lesson.title} · Lesson ${rowIndex + 1}`,
      time: lesson.time,
      status: rowIndex === 0 ? "completed" : "in-progress",
    })),
  };
}

export function Chapter() {
  const params = useParams();
  const { isLoaded, isChapterLessonComplete } = useLearningProgress();
  const chapterId = params.lessonId ?? "";
  const lessonIndex = lessons.findIndex((lesson) => lesson.id === chapterId);

  if (lessonIndex < 0) {
    return (
      <div className="flex min-h-[560px] flex-col items-center justify-center px-6 text-center">
        <h1 className="oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] mb-2 text-[#202230]">
          Chapter not found
        </h1>
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#4164ae] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning
        </Link>
      </div>
    );
  }

  const baseChapter = chapterDetails[chapterId] ?? fallbackChapter(lessonIndex);
  const isFL = chapterId === "financial-literacy";
  const flDone = (n: number) => isLoaded && isChapterLessonComplete(chapterId, n);
  const chapter: ChapterDetails = isFL
    ? {
        ...baseChapter,
        progress: Math.round(
          (Array.from({ length: FL_LESSON_COUNT }, (_, i) => i + 1).filter(flDone).length / FL_LESSON_COUNT) * 100,
        ),
        lessons: baseChapter.lessons.map((l) => ({
          ...l,
          locked: !isLoaded ? l.number >= 10 : isFlLessonLocked(l.number, flDone),
        })),
      }
    : baseChapter;
  const previousChapter = lessons[lessonIndex - 1];
  const nextChapter = lessons[lessonIndex + 1];

  return (
    <div className="mx-auto w-full max-w-[1200px] p-5 sm:p-7 lg:p-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <Link
          href="/learn"
          className="inline-flex min-w-0 items-center gap-1.5 text-[14px] font-medium text-[#202230] transition-colors hover:text-[#4164ae]"
          data-testid="link-chapter-back"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            Chapter {chapter.chapterNumber} · {chapter.title}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[14px] font-medium text-[#202230] sm:inline">
            Chapter {chapter.chapterNumber} of {lessons.length}
          </span>
          {previousChapter ? (
            <Link
              href={`/learn/${previousChapter.id}`}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e1e3e9] bg-white text-[#9aa0ae] transition-colors hover:border-[#bdc9e4] hover:text-[#4164ae]"
              aria-label="Previous chapter"
              data-testid="button-previous-chapter"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <span
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#eef0f4] bg-[#fafafa] text-[#d0d3da]"
              aria-hidden="true"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
          )}
          {nextChapter ? (
            <Link
              href={`/learn/${nextChapter.id}`}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e1e3e9] bg-white text-[#9aa0ae] transition-colors hover:border-[#bdc9e4] hover:text-[#4164ae]"
              aria-label="Next chapter"
              data-testid="button-next-chapter"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <span
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#eef0f4] bg-[#fafafa] text-[#d0d3da]"
              aria-hidden="true"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>

      <section
        className="rounded-[18px] border border-[#dfe2e9] bg-white p-4 shadow-[0_1px_3px_rgba(31,35,53,0.04)] sm:p-6 lg:p-7"
        data-testid="section-chapter-overview"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(320px,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-7">
          {isFL ? <WelcomeVideo /> : <div
            className="flex min-h-[180px] items-center justify-center rounded-[14px] bg-[#d7d7d7]"
            role="img"
            aria-label={`${chapter.title} chapter cover`}
            data-testid="img-chapter-cover"
          />}

          <div className="min-w-0">
            <p className="mb-2 text-[14px] font-medium leading-[1.4] text-[#858791]">
              Chapter {chapter.chapterNumber}
            </p>
            <h1
              className="oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#111111]"
              data-testid="text-chapter-title"
            >
              {chapter.title}
            </h1>
            <p className="mt-3 max-w-[520px] text-[14px] leading-[1.5] text-[#747782]">
              {chapter.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-[14px] font-medium text-[#70737e]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#777a83]" />
                {chapter.lessonCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#777a83]" />
                {chapter.duration}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-[auto_minmax(100px,1fr)_auto] items-center gap-3 text-[14px] font-medium text-[#70737e]">
              <span>Chapter progress</span>
              <div
                className="h-1.5 overflow-hidden rounded-full bg-[#e5e5e9]"
                role="progressbar"
                aria-label={`Chapter progress: ${chapter.progress}%`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={chapter.progress}
              >
                <div
                  className="h-full rounded-full bg-[#4164ae]"
                  style={{ width: `${chapter.progress}%` }}
                />
              </div>
              <span className="font-semibold text-[#4164ae]">{chapter.progress}%</span>
            </div>
          </div>
        </div>

        <div className="mt-7">
          <h2 className="mb-3 oui-display text-[20px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#151515]">
            Lessons in this Chapter
          </h2>
          <div className="overflow-hidden rounded-[9px] border border-[#e9e9ed]">
            {chapter.lessons.map((chapterLesson) => {
              const completed =
                isLoaded && isChapterLessonComplete(chapterId, chapterLesson.number);
              const rowClassName =
                "grid min-h-[54px] grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-2 border-b border-[#ededf0] px-3 py-3 text-[16px] last:border-b-0 sm:grid-cols-[28px_minmax(0,1fr)_auto_86px_16px] sm:gap-3 sm:px-4";
              const rowContents = (
                <>
                  <span className="text-center font-medium">{chapterLesson.number}</span>
                  <span className="min-w-0 line-clamp-2 whitespace-normal font-medium leading-[1.25]">
                    {chapterLesson.title}
                  </span>
                  <span
                    className={`justify-self-end rounded-full border px-2 py-1 text-[14px] font-semibold ${
                      chapterLesson.locked
                        ? "border-[#e5e5e8] text-[#92959d]"
                        : completed
                          ? "border-[#9ed3bb] text-[#43966a]"
                          : "border-[#e5e5e8] text-[#51535a]"
                    }`}
                  >
                    {chapterLesson.locked ? (
                      "Locked"
                    ) : completed ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="h-2.5 w-2.5" /> Completed
                      </span>
                    ) : (
                      isFL ? "Available" : "In Progress"
                    )}
                  </span>
                  <span className="hidden items-center justify-self-end gap-1 text-[14px] text-[#777a82] sm:inline-flex">
                    <Clock className="h-4 w-4" />
                    {chapterLesson.time}
                  </span>
                  <ChevronRight className="hidden h-3.5 w-3.5 justify-self-end text-[#9da0a8] sm:block" />
                </>
              );

              return chapterLesson.locked ? (
                <div
                  key={`${chapterId}-${chapterLesson.number}`}
                  aria-disabled="true"
                  className={`${rowClassName} text-[#9da0a8]`}
                  data-testid={`row-chapter-lesson-${chapterLesson.number}`}
                >
                  {rowContents}
                </div>
              ) : (
                <Link
                  key={`${chapterId}-${chapterLesson.number}`}
                  href={
                    chapterId === "financial-literacy"
                      ? `/learn/${chapterId}/lesson/${chapterLesson.number}`
                      : `/learn/${chapterId}/quiz`
                  }
                  className={`${rowClassName} group text-[#34363d] transition-colors hover:bg-[#fafbfe]`}
                  data-testid={`link-chapter-lesson-${chapterLesson.number}`}
                >
                  {rowContents}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}