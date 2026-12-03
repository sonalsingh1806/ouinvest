import { Link } from "wouter";
import { ArrowLeft, ArrowRight, Gift, Lock, Rocket, Trophy } from "lucide-react";
import { useLearningProgress } from "@/hooks/use-learning";
import { lessons } from "@/lib/learning-data";
import {
  FL_CHAPTER_ID,
  FL_LESSON_COUNT,
  FL_LESSON_XP,
} from "@/lib/financial-literacy-content";
import { LessonSidebar } from "@/components/lesson/LessonParts";

const navBtn =
  "oui-button inline-flex h-9 items-center gap-1.5 rounded-md border border-[#d9dde5] bg-white px-4 text-[14px] font-medium text-[#4b5060] hover:bg-[#f6f7f9]";

const dots = [
  { l: "12%", t: "16%", c: "#3c6ee0" },
  { l: "44%", t: "12%", c: "#3c6ee0" },
  { l: "82%", t: "22%", c: "#23864f" },
  { l: "16%", t: "62%", c: "#e05050" },
  { l: "34%", t: "72%", c: "#23864f" },
  { l: "61%", t: "76%", c: "#e05050" },
  { l: "79%", t: "68%", c: "#c27a1a" },
];

export function ChapterComplete() {
  const { isLoaded, isChapterLessonComplete, completedLessonIds } = useLearningProgress();
  const isDone = (n: number) => isLoaded && isChapterLessonComplete(FL_CHAPTER_ID, n);
  const finished = isLoaded && isDone(11) && completedLessonIds.includes(FL_CHAPTER_ID);
  const next = lessons[lessons.findIndex((l) => l.id === FL_CHAPTER_ID) + 1];
  const earned = Array.from({ length: FL_LESSON_COUNT }, (_, i) => i + 1).filter(isDone).length * FL_LESSON_XP;

  let body;
  if (!isLoaded) {
    body = <div className="h-[220px] w-full animate-pulse rounded-[14px] bg-[#eef1f6]" data-testid="state-completion-loading" />;
  } else if (!finished) {
    body = (
      <div data-testid="state-chapter-not-finished">
        <p className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#7a7e88]"><Lock className="h-4 w-4" /> Not finished yet</p>
        <h1 className="mt-4 oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#1b1d26]">Chapter 1 isn't complete yet</h1>
        <p className="mt-4 text-[16px] leading-[1.65] text-[#2b2e38]">
          Complete every lesson and answer the Quick quiz correctly to finish The Language of Money.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/learn/${FL_CHAPTER_ID}`} className={navBtn} data-testid="link-back-to-chapter">
            <ArrowLeft className="h-4 w-4" /> Back to chapter
          </Link>
        </div>
      </div>
    );
  } else {
    body = (
      <>
        <div className="relative flex min-h-[190px] w-full flex-col items-center justify-center overflow-hidden rounded-[14px] bg-[#eaf0f8]" data-testid="panel-chapter-complete">
          {dots.map((d, i) => (
            <span key={i} aria-hidden="true" className="absolute h-[7px] w-[7px] rounded-full" style={{ left: d.l, top: d.t, background: d.c }} />
          ))}
          <Trophy className="h-10 w-10 text-[#b7861d]" strokeWidth={1.75} />
          <p className="mt-3 text-[14px] font-medium text-[#7a4f12]">Chapter complete</p>
        </div>
        <div className="mt-8">
          <span className="rounded-full bg-[#e6f6df] px-2 py-0.5 text-[14px] font-medium text-[#3f7a35]" data-testid="text-chapter-xp">
            +{earned} XP earned this chapter
          </span>
        </div>
        <h1 className="mt-5 oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[32px] text-[#1b1d26]" data-testid="text-completion-title">Nice work, investor!</h1>
        <div className="mt-5 space-y-3 text-[16px] leading-[1.65] text-[#2b2e38]">
          <p>Congratulations, you finished Chapter 1: The Language of Money. You've earned a well-deserved break.</p>
          <p>Curious what your XP can do? The Reward Shop isn't open yet, so keep the momentum going and move straight into {next ? next.title : "the next module"}.</p>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[10px] border border-[#e4e6e0] bg-white p-3.5" data-testid="card-reward-shop">
            <Gift className="h-5 w-5 text-[#4b5060]" />
            <p className="mt-2 text-[16px] font-medium text-[#1b1d26]">Reward Shop</p>
            <p className="text-[14px] text-[#7a7e88]">See what your XP can unlock.</p>
            <button type="button" disabled className="mt-3 inline-flex h-8 cursor-not-allowed items-center rounded-md border border-[#c9ccd4] px-3 text-[14px] font-medium text-[#92959d]" data-testid="button-reward-shop-unavailable">
              Coming soon
            </button>
          </div>
          {next && (
            <div className="rounded-[10px] bg-[#232742] p-3.5 text-white" data-testid="card-next-module">
              <Rocket className="h-5 w-5" />
              <p className="mt-2 text-[16px] font-medium">Next module</p>
              <p className="text-[14px] text-[#c9ccdb]">{next.title}</p>
              <Link href={`/learn/${next.id}`} className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-md bg-white px-3 text-[14px] font-medium text-[#232742] hover:bg-[#eef0f6]" data-testid="link-continue-next-module">
                Continue <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <Link href={`/learn/${FL_CHAPTER_ID}/lesson/11`} className={navBtn} data-testid="button-previous-lesson">
            <ArrowLeft className="h-4 w-4" /> Previous
          </Link>
          {next && (
            <Link href={`/learn/${next.id}`} className={navBtn} data-testid="button-next-lesson">
              Next <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </>
    );
  }

  return (
    <main aria-label="Chapter complete" className="min-h-full w-full bg-white" data-testid="page-chapter-complete">
      <div className="mx-auto grid w-full max-w-[1024px] items-start gap-8 px-4 py-6 sm:px-10 sm:py-9 lg:grid-cols-[minmax(0,1fr)_268px] lg:gap-16">
        <article className="min-w-0">{body}</article>
        <LessonSidebar chapterId={FL_CHAPTER_ID} current={null} isDone={isDone} />
      </div>
    </main>
  );
}
