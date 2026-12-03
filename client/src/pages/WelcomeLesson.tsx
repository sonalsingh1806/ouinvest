import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { financialLiteracyChapterLessons, lessons as chapters } from "@/lib/learning-data";
import { useLearningProgress } from "@/hooks/use-learning";
import { videoUrl } from "@/lib/media";
import {
  FL_CHAPTER_ID,
  FL_COMPLETE_PATH,
  flLessonContent,
  flQuizQuestions,
} from "@/lib/financial-literacy-content";
import {
  LessonBlocks,
  LessonMediaPanel,
  LessonMeta,
  LessonSidebar,
  QuickCheck,
  isFlLessonLocked,
  lockReason,
} from "@/components/lesson/LessonParts";

const financialLiteracyVideoUrl = videoUrl("lesson-1-2-why-financial-literacy-matters.mp4");
const activePassiveIncomeVideoUrl = videoUrl("lesson-1-4-active-vs-passive-income.mp4");
const expensesVideoUrl = videoUrl("lesson-1-5-what-are-expenses.mp4");
const fixedVariableExpensesVideoUrl = videoUrl("lesson-1-6-fixed-vs-variable-expenses.mp4");
const cashFlowVideoUrl = videoUrl("lesson-1-7-cash-flow.mp4");
const lifestyleInflationVideoUrl = videoUrl("lifestyle-inflation.mp4");
const mayaWakeUpCallVideoUrl = videoUrl("maya-wake-up-call.mp4");
const welcomeStacksVideoUrl = videoUrl("lesson-1-1-welcome-back-stacks.mp4");

const objectives = [
  "Define income and explain how people earn money",
  "Distinguish between active and passive income",
  "Explain the difference between fixed and variable expenses",
  "Understand the concept of cash flow",
  "Recognize the effects of lifestyle inflation",
];

const paragraphs = [
  "Hey, I'm STACKS. Before we talk about stocks, ETFs, or building a portfolio, I want to ask a simple question: where does your money go every month? If that made you pause, you're not alone. Millions of people earn a paycheck and still wonder why there's never quite enough left over. They aren't lazy, they simply haven't learned how money moves through their lives.",
  "Money is like being handed the keys to a race car: fast, powerful, capable of incredible things, but if no one teaches you how to drive it, you won't make it far. This course isn't just about learning to invest. It's about learning to think differently about money, and that journey begins with learning its language.",
];

const navBtn =
  "oui-button inline-flex h-9 items-center gap-1.5 rounded-md border border-[#d9dde5] bg-white px-4 text-[14px] font-medium text-[#4b5060] hover:bg-[#f6f7f9]";
const primaryBtn =
  "oui-button inline-flex h-9 items-center gap-1.5 rounded-md bg-[#2a2e4f] px-4 text-[14px] font-medium text-white hover:bg-[#20233f] disabled:cursor-default disabled:opacity-80";

export function WelcomeLesson() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const chapterId = params.lessonId ?? "";
  const requestedNumber = Number(params.lessonNumber);
  const validChapter = chapterId === FL_CHAPTER_ID;
  const currentLesson = validChapter
    ? financialLiteracyChapterLessons.find((l) => l.number === requestedNumber)
    : undefined;
  const {
    isLoaded,
    isChapterLessonComplete,
    markChapterLessonComplete,
    completedLessonIds,
    markLessonComplete,
    chapterLessonProgressError,
    clearChapterLessonProgressError,
  } = useLearningProgress();

  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    setHint(null);
  }, [requestedNumber]);

  const isDone = (n: number) => isLoaded && validChapter && isChapterLessonComplete(FL_CHAPTER_ID, n);
  const lessonHref = (n: number) => `/learn/${chapterId}/lesson/${n}`;

  if (!currentLesson) {
    return (
      <main aria-label="Lesson" className="flex min-h-[480px] flex-col items-center justify-center bg-white px-6 text-center" data-testid="state-lesson-not-found">
        <h1 className="oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#202230]">Lesson not found</h1>
        <Link href={`/learn/${chapterId}`} className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3c5ea8] hover:underline" data-testid="link-lesson-not-found-back">
          <ArrowLeft className="h-4 w-4" /> Back to chapter
        </Link>
      </main>
    );
  }

  const n = currentLesson.number;
  const completed = isDone(n);
  const locked = isLoaded && isFlLessonLocked(n, isDone);
  const content = flLessonContent[n];
  const check = content?.check;
  const selected = answers[`l${n}`] ?? null;
  const checkPassed = !check
    ? true
    : check.kind === "reflect"
      ? selected !== null
      : selected === check.correct;
  const previous = n > 1 ? n - 1 : null;
  const nextNumber = n < 11 ? n + 1 : null;
  const nextLocked = nextNumber !== null && (!isLoaded || isFlLessonLocked(nextNumber, isDone));
  const moduleDone = isLoaded && completedLessonIds.includes(FL_CHAPTER_ID);
  const chapterFinished = completed && n === 11 && moduleDone;

  const select = (key: string, i: number) => {
    setHint(null);
    setAnswers((a) => ({ ...a, [key]: i }));
  };

  const handleMarkComplete = () => {
    clearChapterLessonProgressError();
    if (!isLoaded || completed) return;
    if (!checkPassed) {
      setHint(
        check?.kind === "reflect"
          ? "Pick the option that best fits you to complete this lesson."
          : "Answer the quick check correctly to complete this lesson.",
      );
      return;
    }
    setHint(null);
    markChapterLessonComplete(FL_CHAPTER_ID, n);
  };

  const quizCorrect = flQuizQuestions.every((q, i) => answers[`q${i}`] === q.correct);
  const handleFinish = async () => {
    clearChapterLessonProgressError();
    if (!isLoaded) return;
    if (chapterFinished) {
      setLocation(FL_COMPLETE_PATH);
      return;
    }
    const missing = Array.from({ length: 10 }, (_, i) => i + 1).filter((k) => !isDone(k));
    if (missing.length) {
      setHint(`Complete lesson${missing.length > 1 ? "s" : ""} ${missing.join(", ")} before finishing the chapter.`);
      return;
    }
    if (!quizCorrect) {
      setHint("Answer both questions correctly to finish the chapter.");
      return;
    }
    setHint(null);
    if (!(await markChapterLessonComplete(FL_CHAPTER_ID, 11))) {
      setHint("Your chapter completion could not be saved. Please try again.");
      return;
    }
    if (!(await markLessonComplete(FL_CHAPTER_ID))) {
      setHint("Your chapter completion could not be saved. Please try again.");
      return;
    }
    setLocation(FL_COMPLETE_PATH);
  };

  const footer = (center: ReactNode) => (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
      {previous ? (
        <Link href={lessonHref(previous)} className={navBtn} data-testid="button-previous-lesson">
          <ArrowLeft className="h-4 w-4" /> Previous
        </Link>
      ) : (
        <button type="button" disabled className={`${navBtn} cursor-not-allowed text-[#92959d]`} data-testid="button-previous-lesson">
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>
      )}
      {center}
      {nextNumber && !nextLocked ? (
        <Link href={lessonHref(nextNumber)} className={navBtn} data-testid="button-next-lesson">
          Next <ArrowRight className="h-4 w-4" />
        </Link>
      ) : n === 11 && chapterFinished ? (
        <Link href={FL_COMPLETE_PATH} className={navBtn} data-testid="button-next-lesson">
          Next <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          title={nextNumber ? lockReason(nextNumber) : "Finish the chapter to continue"}
          className={`${navBtn} cursor-not-allowed text-[#a0a4ae] hover:bg-white`}
          data-testid="status-next-lesson-locked"
        >
          <Lock className="h-3.5 w-3.5" /> Next
        </span>
      )}
    </div>
  );

  const completeButton = (
    <button type="button" onClick={handleMarkComplete} disabled={!isLoaded || completed} className={primaryBtn} data-testid="button-mark-lesson-complete">
      {completed ? "Completed" : "Mark complete"} <Check className="h-4 w-4" />
    </button>
  );

  const messages = (
    <>
      {hint && (
        <p className="mt-5 text-[14px] text-[#8a5a12]" role="status" data-testid="status-completion-requirement">{hint}</p>
      )}
      {chapterLessonProgressError && (
        <p className="mt-5 text-[14px] text-[#a1402f]" role="alert" data-testid="status-progress-error">
          {chapterLessonProgressError}{" "}
          <button type="button" onClick={n === 11 ? handleFinish : handleMarkComplete} className="font-semibold underline" data-testid="button-retry-completion">Try again</button>
        </p>
      )}
    </>
  );

  let body: ReactNode;
  if (locked) {
    body = (
      <div className="pt-2" data-testid="state-lesson-locked">
        <p className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#7a7e88]"><Lock className="h-4 w-4" /> Locked</p>
        <h1 className="mt-4 oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#1b1d26]" data-testid="text-lesson-title">
          {n}. {currentLesson.title}
        </h1>
        <p className="mt-4 text-[16px] leading-[1.65] text-[#2b2e38]" data-testid="text-lock-reason">{lockReason(n)}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/learn/${chapterId}`} className={navBtn} data-testid="link-back-to-chapter">
            <ArrowLeft className="h-4 w-4" /> Back to chapter
          </Link>
        </div>
      </div>
    );
  } else if (n === 1) {
    body = (
      <>
        <LessonMediaPanel media={{ kind: "video" }} videoSrc={welcomeStacksVideoUrl} />
        <LessonMeta time="5 min" />
        <h1 className="mt-5 oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#1b1d26]" data-testid="text-lesson-title">Welcome from STACKS</h1>
        <div className="mt-5 space-y-5 text-[16px] leading-[1.65] text-[#2b2e38]">
          {paragraphs.map((p, i) => (
            <p key={i} data-testid={`text-lesson-paragraph-${i + 1}`}>{p}</p>
          ))}
        </div>
        <ul className="mt-5 space-y-2" data-testid="list-learning-objectives">
          {objectives.map((o, i) => (
            <li key={o} className="flex items-start gap-2.5 text-[16px] leading-[1.65] text-[#2b2e38]" data-testid={`item-objective-${i + 1}`}>
              <Check className="mt-[5px] h-3.5 w-3.5 shrink-0 text-[#3f9a62]" strokeWidth={2.5} />
              <span>{o}</span>
            </li>
          ))}
        </ul>
        {messages}
        {footer(completeButton)}
      </>
    );
  } else if (n === 11) {
    body = (
      <>
        <LessonMediaPanel media={{ kind: "video" }} />
        <LessonMeta time={currentLesson.time} />
        <h1 className="mt-5 oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#1b1d26]" data-testid="text-lesson-title">Quick quiz</h1>
        <p className="mt-5 text-[16px] leading-[1.65] text-[#2b2e38]">Let's see what stuck. Answer the questions below to wrap up Chapter 1.</p>
        <div className="mt-5 space-y-5">
          {flQuizQuestions.map((q, i) => (
            <QuickCheck key={q.question} id={`quiz-${i + 1}`} check={q} selected={answers[`q${i}`] ?? null} onSelect={(k) => select(`q${i}`, k)} />
          ))}
        </div>
        {messages}
        {footer(
          <button type="button" onClick={handleFinish} disabled={!isLoaded} className={navBtn} data-testid="button-finish-chapter">
            {chapterFinished ? "View completion" : "Finish Chapter"}
          </button>,
        )}
      </>
    );
  } else if (content) {
    body = (
      <>
        <LessonMediaPanel
          media={{ kind: "video" }}
          videoSrc={n === 2 ? financialLiteracyVideoUrl : n === 4 ? activePassiveIncomeVideoUrl : n === 5 ? expensesVideoUrl : n === 6 ? fixedVariableExpensesVideoUrl : n === 7 ? cashFlowVideoUrl : n === 8 ? lifestyleInflationVideoUrl : n === 9 ? mayaWakeUpCallVideoUrl : undefined}
        />
        <LessonMeta time={currentLesson.time} />
        <h1 className="mt-5 oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#1b1d26]" data-testid="text-lesson-title">{content.heading}</h1>
        <LessonBlocks blocks={content.blocks} />
        {check && (
          <div className="mt-5">
            <QuickCheck id={`lesson-${n}`} check={check} selected={selected} onSelect={(k) => select(`l${n}`, k)} />
          </div>
        )}
        {messages}
        {footer(completeButton)}
      </>
    );
  }

  const chapterIndex = chapters.findIndex((c) => c.id === FL_CHAPTER_ID);
  const arrowCls = "flex h-8 w-8 items-center justify-center rounded-md border border-[#e3e5ea] bg-white text-[#a0a4ae] cursor-not-allowed";

  return (
    <main aria-label="Lesson" className="min-h-full w-full overflow-x-hidden bg-[#fafafa]" data-testid="page-welcome-lesson">
      <div className="mx-auto w-full max-w-[1100px] px-3 py-5 sm:px-6 sm:py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link href={`/learn/${chapterId}`} className="inline-flex min-w-0 items-center gap-2 text-[14px] font-medium leading-[1.4] text-[#202230] hover:underline" data-testid="link-chapter-breadcrumb">
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="truncate">Chapter {chapterIndex + 1} · The Language of Money</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-medium text-[#202230]" data-testid="text-chapter-position">Chapter {chapterIndex + 1} of {chapters.length}</span>
            <span aria-disabled="true" title="Chapter navigation is not available here" className={arrowCls} data-testid="status-previous-chapter"><ChevronLeft className="h-4 w-4" /></span>
            <span aria-disabled="true" title="Chapter navigation is not available here" className={arrowCls} data-testid="status-next-chapter"><ChevronRight className="h-4 w-4" /></span>
          </div>
        </div>
        <div className="grid items-start gap-8 rounded-[20px] border border-[#dfe1e6] bg-white px-4 py-6 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,1fr)_216px] lg:gap-12">
          <article className="min-w-0">{body}</article>
          <LessonSidebar chapterId={chapterId} current={n} isDone={isDone} />
        </div>
      </div>
    </main>
  );
}
