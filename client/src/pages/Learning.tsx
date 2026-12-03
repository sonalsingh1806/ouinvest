import { Link } from "wouter";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useLearningProgress } from "@/hooks/use-learning";
import { financialLiteracyChapterLessons, lessons } from "@/lib/learning-data";
import { ModuleIllustration } from "@/components/learning/ModuleIllustration";
import { LearningProgressReport } from "@/components/learning/LearningProgressReport";

const CHAPTER1_ID = "financial-literacy";

type LessonStatus = "locked" | "available" | "completed";

function LearningStat({
  value,
  label,
  icon: Icon,
  accentClass,
}: {
  value: string;
  label: string;
  icon?: typeof Flame;
  accentClass?: string;
}) {
  return (
    <div className="rounded-[10px] bg-white/[0.18] px-4 py-3.5 backdrop-blur-sm">
      <div className="mb-1 flex items-center gap-1.5">
        {Icon && (
          <Icon
            className={`h-4 w-4 ${accentClass ?? "text-white"}`}
            strokeWidth={2.2}
          />
        )}
        <span className="text-[22px] font-bold leading-none tracking-[-0.02em] text-white">
          {value}
        </span>
      </div>
      <p className="text-[14px] font-medium leading-[1.4] text-[#d7d9ea]">
        {label}
      </p>
    </div>
  );
}

function LessonCard({
  lessonId,
  index,
  title,
  description,
  time,
  lessonCount,
  status,
  progressPercent,
}: {
  progressPercent?: number;
  lessonId: string;
  index: number;
  title: string;
  description: string;
  time: string;
  lessonCount: number;
  status: LessonStatus;
}) {
  const isLocked = status === "locked";
  const isFirstAvailableModule = status === "available" && index === 0;

  const content = (
    <div
      className={`relative flex h-full min-h-[360px] flex-col rounded-[14px] border bg-white p-4 transition-all duration-300 ${
        isLocked
          ? "border-[#EAEBF0] opacity-80"
          : status === "completed"
          ? "border-[#dce2f0] shadow-sm group-hover:shadow-md group-hover:border-[#bdc9e4]"
          : "border-[#4164ae] shadow-md ring-1 ring-[#4164ae]/10"
      }`}
      data-testid={`lesson-card-${lessonId}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div
          className={`flex items-center justify-center w-7 h-7 rounded-full text-[14px] font-bold ${
            isLocked
              ? "bg-[#f2f4f8] text-[#8a8f9c]"
              : status === "completed"
              ? "bg-[#202230] text-white"
              : "bg-[#4164ae] text-white"
          }`}
        >
          {index + 1}
        </div>
        {isFirstAvailableModule && (
          <span className="px-2.5 py-1 text-[14px] font-semibold text-[#3e9c5c] bg-[#e8f6ed] rounded-full">
            {(progressPercent ?? 0) > 0 ? "In Progress" : "Start here"}
          </span>
        )}
        {status === "available" && index > 0 && (
          <span className="px-2.5 py-1 text-[14px] font-semibold text-[#4164ae] bg-[#e9effb] rounded-full">
            Ready
          </span>
        )}
      </div>

      <div className="mb-3 flex h-44 items-center justify-center">
        <ModuleIllustration index={index} className="h-44 w-44 max-w-full" />
      </div>

      <div className="flex-1 flex flex-col">
        <h3 className="mb-2 text-[17px] font-semibold leading-snug text-[#202230]">{title}</h3>
        <p className="mb-auto line-clamp-3 text-[14px] leading-[1.5] text-[#6b7182]">
          {description}
        </p>
      </div>

      <div className="mt-5 mb-4 flex items-center gap-4 text-[14px] font-medium text-[#6b7182]">
        <div className="flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-[#a0a5b1]" />
          <span>{lessonCount} lessons</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#a0a5b1]" />
          <span>{time}</span>
        </div>
      </div>

      {isFirstAvailableModule && progressPercent !== undefined && (
        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between text-[14px] font-semibold text-[#4164ae]">
            <span className="sr-only">Module progress</span>
            <span>{progressPercent}% complete</span>
          </div>
          <div className="h-1.5 w-full bg-[#f2f6fc] rounded-full overflow-hidden">
            <div className="h-full bg-[#4164ae] rounded-full" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>
      )}

      <div className="mt-auto pt-2">
        {isLocked ? (
          <div className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#f0f2fa] py-2.5 text-[14px] font-bold text-[#6b7182]">
            <Lock className="w-3.5 h-3.5" strokeWidth={2.5} />
            {index === 1 ? "Unlock after Module 1" : "Locked"}
          </div>
        ) : (
          <div
            className={`flex w-full items-center justify-center gap-1.5 rounded-[8px] py-2.5 text-[14px] font-bold text-white transition-colors ${
              status === "completed"
                ? "bg-[#202230] group-hover:bg-[#30323e]"
                : "bg-[#4164ae] group-hover:bg-[#34518d]"
            }`}
          >
            {status === "completed"
              ? "Review Lesson"
              : isFirstAvailableModule
                ? "Continue"
                : "Start Lesson"}
          </div>
        )}
      </div>
    </div>
  );

  if (isLocked) {
    return <div aria-disabled="true" className="h-full">{content}</div>;
  }
  return <Link href={`/learn/${lessonId}`} className="block h-full group">{content}</Link>;
}

export function Learning() {
  const { getLessonStatus, isLoaded, completedChapterLessonIds, completedLessonIds, summary, progressError } =
    useLearningProgress();

  if (!isLoaded) return null;

  const chapterTotal = financialLiteracyChapterLessons.length;
  const chapterCompleted = financialLiteracyChapterLessons.filter((l) =>
    completedChapterLessonIds.includes(`${CHAPTER1_ID}:${l.number}`),
  ).length;
  const chapterPercent = chapterTotal ? Math.round((chapterCompleted / chapterTotal) * 100) : 0;
  const firstIncomplete = financialLiteracyChapterLessons.find(
    (l) => !completedChapterLessonIds.includes(`${CHAPTER1_ID}:${l.number}`),
  );
  const nextModule = lessons.find(
    (l, i) => getLessonStatus(i, l.id) === "available" && l.id !== CHAPTER1_ID,
  );
  const continueHref = firstIncomplete
    ? `/learn/${CHAPTER1_ID}/lesson/${firstIncomplete.number}`
    : `/learn/${(nextModule ?? lessons[0]).id}`;
  const chaptersCompleted = Math.max(
    summary.completedModules,
    completedLessonIds.length,
    chapterCompleted === chapterTotal ? 1 : 0,
  );
  const hasStarted = summary.completedLessons > 0 || chapterCompleted > 0;

  return (
    <div className="mx-auto w-full max-w-7xl p-5 sm:p-6 md:p-8">
      <section
        className="mb-5 grid gap-5 overflow-hidden rounded-[13px] bg-[#303452] p-5 text-white shadow-[0_2px_0_rgba(22,25,52,0.1)] md:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(330px,430px)]"
        data-testid="section-learning-path"
      >
        <div className="flex flex-col justify-between">
          <div>
            <p
              className="mb-3 text-[14px] font-semibold text-[#e1e3ef]"
              data-testid="text-learning-greeting"
            >
              Welcome to Learn
            </p>
            <h1
              className="oui-display mb-2 text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-white sm:text-[32px]"
              data-testid="text-learning-heading"
            >
              Your Learning Path
            </h1>
            <p className="text-[16px] leading-[1.65] text-[#d4d7e7]">
              {hasStarted
                ? "Pick up where you left off. One short lesson keeps your streak going."
                : "Start with Chapter 1. Build confidence, one lesson at a time."}
            </p>
          </div>
          <Link
            href={continueHref}
            className="mt-6 inline-flex w-fit items-center justify-center rounded-[5px] bg-[#4164ae] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#506fba] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#303452]"
            data-testid="link-continue-learning"
          >
            {hasStarted ? "Continue Learning" : "Start Learning"}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 self-center sm:gap-3">
          <LearningStat value={String(summary.currentStreak)} label="Day Streak" icon={Flame} accentClass="text-[#ffb34e]" />
          <LearningStat value={String(summary.bestStreak)} label="Best Streak" icon={Trophy} accentClass="text-[#dce5ff]" />
          <LearningStat value={String(summary.completedLessons)} label="Lessons Completed" icon={BookOpen} accentClass="text-[#8da8ff]" />
          <LearningStat value={String(chaptersCompleted)} label="Chapters Completed" icon={CheckCircle2} accentClass="text-[#9fe0b4]" />
        </div>
      </section>

      <LearningProgressReport
        chapterCompleted={chapterCompleted}
        chapterTotal={chapterTotal}
        progressError={progressError}
      />

      <div className="mb-4">
        <h2
          className="flex items-center gap-2 oui-display text-[20px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#202230]"
          data-testid="heading-todays-learning-journey"
        >
          <BookOpen className="h-[19px] w-[19px] text-[#4164ae]" strokeWidth={1.8} />
          Today&apos;s Learning Journey
        </h2>
        <p className="mt-0.5 pl-[27px] text-[14px] leading-[1.5] text-[#707581]">
          Complete modules in order to build your knowledge step by step.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {lessons.map((lesson, index) => (
          <LessonCard
            key={lesson.id}
            lessonId={lesson.id}
            index={index}
            title={lesson.title}
            description={lesson.description}
            time={lesson.id === CHAPTER1_ID ? "76 min" : lesson.time}
            lessonCount={lesson.id === CHAPTER1_ID ? chapterTotal : lesson.lessonCount}
            status={getLessonStatus(index, lesson.id)}
            progressPercent={lesson.id === CHAPTER1_ID ? chapterPercent : undefined}
          />
        ))}
      </div>

      <p
        className="mt-8 flex items-center justify-center gap-1.5 text-center text-[14px] font-semibold text-[#707581]"
        data-testid="text-learning-completion-reward"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#4164ae]" />
        Complete all modules to earn the Master Investor Badge!
      </p>
    </div>
  );
}
