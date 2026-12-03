import { useRef, type ReactNode } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Check,
  Circle,
  Clock3,
  Lightbulb,
  Lock,
  Maximize,
  Play,
  Settings,
  Sprout,
} from "lucide-react";
import { financialLiteracyChapterLessons } from "@/lib/learning-data";
import type { LessonBlock, LessonCheck, LessonMedia } from "@/lib/financial-literacy-content";

/** Lesson 10 needs 1-9 complete; lesson 11 needs 10 complete. */
export function isFlLessonLocked(n: number, isDone: (n: number) => boolean) {
  if (n === 10) return [1, 2, 3, 4, 5, 6, 7, 8, 9].some((k) => !isDone(k));
  if (n === 11) return !isDone(10);
  return false;
}

export function lockReason(n: number) {
  if (n === 10) return "Complete lessons 1–9 to unlock Key takeaways.";
  if (n === 11) return "Complete lesson 10, Key takeaways, to unlock the Quick quiz.";
  return "";
}

export function VideoPlayer({ unavailableText, src }: { unavailableText: string; src?: string }) {
  if (src) {
    return (
      <div className="w-full overflow-hidden rounded-[12px] bg-black" data-testid="player-lesson-video">
        <video
          className="block aspect-video w-full bg-black object-contain"
          autoPlay
          controls
          muted
          playsInline
          preload="auto"
          aria-label="Lesson video"
          data-testid="video-lesson"
        >
          <source src={src} type="video/mp4" />
          Your browser does not support video playback.
        </video>
      </div>
    );
  }

  const ref = useRef<HTMLDivElement>(null);
  const toggleFullscreen = () => {
    const el = ref.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => undefined);
  };
  return (
    <div
      ref={ref}
      className="relative aspect-[2.44/1] min-h-[180px] w-full overflow-hidden rounded-[12px] bg-[#707070]"
      role="region"
      aria-label="Lesson video"
      data-testid="player-lesson-video"
    >
      <span className="absolute left-3 top-3 rounded-md bg-black/25 px-2 py-1 text-[14px] font-medium text-white" role="status" data-testid="status-video-unavailable">
        {unavailableText}
      </span>
      <button
        type="button"
        disabled
        title={unavailableText}
        aria-label={`Play video (${unavailableText})`}
        className="absolute left-1/2 top-[45%] flex h-[56px] w-[56px] -translate-x-1/2 -translate-y-1/2 cursor-not-allowed items-center justify-center rounded-full bg-[#3c5ea8] text-white sm:h-[80px] sm:w-[80px]"
        data-testid="button-video-play"
      >
        <Play className="ml-1 h-7 w-7 fill-white sm:h-9 sm:w-9" strokeWidth={0} />
      </button>
      <div className="absolute inset-x-4 bottom-4 flex items-center gap-4 text-white">
        <span className="text-[16px] font-semibold tabular-nums sm:text-[18px]" data-testid="text-video-time">0:00</span>
        <div className="h-[6px] min-w-0 flex-1 rounded-full bg-[#f5f5f5]" role="progressbar" aria-label="Video progress (no video available)" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} data-testid="progress-video" />
        <button type="button" disabled title={unavailableText} aria-label={`Video settings (${unavailableText})`} className="cursor-not-allowed opacity-90" data-testid="button-video-settings">
          <Settings className="h-5 w-5" />
        </button>
        <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen" title="Fullscreen" className="hover:opacity-80" data-testid="button-video-fullscreen">
          <Maximize className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export function LessonMediaPanel({ media, videoSrc }: { media: LessonMedia; videoSrc?: string }) {
  if (media.kind === "video") return <VideoPlayer unavailableText="Lesson video not uploaded yet" src={videoSrc} />;
  if (media.kind === "profile") {
    return (
      <div className="flex aspect-[2.44/1] min-h-[190px] w-full flex-col items-center justify-center rounded-[14px] bg-[#e6e6e6] px-4 text-center" data-testid="panel-lesson-profile">
        <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#2a2e4f] text-[28px] font-semibold text-white">{media.initial}</div>
        <p className="mt-4 text-[14px] text-[#2a2e4f]" data-testid="text-profile-caption">{media.caption}</p>
      </div>
    );
  }
  return (
    <div className="flex min-h-[156px] w-full items-center justify-center rounded-[14px] bg-[#e6e6e6]" data-testid="panel-lesson-label">
      <p className="text-[14px] text-[#2a2e4f]">{media.text}</p>
    </div>
  );
}

export function LessonMeta({ time, xpText = "+10 XP" }: { time?: string; xpText?: string }) {
  return (
    <div className="mt-5 flex items-center gap-3">
      <span className="rounded-full bg-[#e6f6df] px-2 py-0.5 text-[14px] font-medium text-[#3f7a35]" data-testid="text-xp-reward">{xpText}</span>
      {time && (
        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-[#7a7e88]" data-testid="text-lesson-duration">
          <Clock3 className="h-4 w-4" />
          {time}
        </span>
      )}
    </div>
  );
}

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="mt-5 space-y-5">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "paragraphs":
            return (
              <div key={i} className="space-y-5 text-[16px] leading-[1.65] text-[#2b2e38]">
                {b.items.map((p, j) => (
                  <p key={j} data-testid={`text-lesson-paragraph-${j + 1}`}>{p}</p>
                ))}
              </div>
            );
          case "concept":
            return (
              <div key={i} className="rounded-[10px] bg-[#e6f0fa] px-4 py-4 text-[#1f4f8f]" data-testid="box-key-concept">
                <p className={`flex items-center gap-1.5 ${b.title ? "oui-display text-[20px] font-semibold leading-[1.35]" : "text-[14px] leading-[1.5]"}`}>
                  <Lightbulb className={b.title ? "h-4 w-4" : "h-3.5 w-3.5"} /> {b.title ?? b.label}
                </p>
                <p className="mt-1 pl-5 text-[16px] leading-[1.65]">{b.text}</p>
              </div>
            );
          case "cards":
            return (
              <div key={i} className="grid gap-3 sm:grid-cols-2">
                {b.items.map((c, j) => (
                  <div key={c.title} className="rounded-[8px] border border-[#e4e6e0] bg-white px-3 py-3" data-testid={`card-info-${j + 1}`}>
                    <c.icon className="h-4 w-4 text-[#4b5060]" />
                    <p className="mt-1.5 text-[16px] font-semibold leading-[1.4] text-[#1b1d26]">{c.title}</p>
                    <p className="text-[14px] leading-[1.5] text-[#7a7e88]">{c.text}</p>
                  </div>
                ))}
              </div>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l-[3px] border-[#2a2e4f] bg-[#eef3fa] px-4 py-4 text-[16px] leading-[1.65] text-[#2b2e38]" data-testid="box-lesson-quote">
                {b.text}
              </blockquote>
            );
          case "checklist":
            return (
              <div key={i} className="text-[16px] leading-[1.65] text-[#2b2e38]" data-testid="list-takeaways">
                <p>{b.intro}</p>
                <ul className="mt-1 space-y-1">
                  {b.items.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <Check className="mt-[5px] h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "practice":
            return (
              <div key={i} className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#e6f4ea] px-4 py-4" data-testid="panel-practice">
                <div className="min-w-0">
                  <p className="flex items-center gap-1 text-[14px] text-[#23864f]"><Sprout className="h-3.5 w-3.5" /> Hands-on practice</p>
                  <p className="text-[16px] font-semibold text-[#1b1d26]">Put it into practice</p>
                  <p className="text-[14px] text-[#6b6f7a]">Practice buying and selling investments with virtual money in the simulation.</p>
                </div>
                <Link href="/simulation" className="oui-button inline-flex h-9 items-center gap-1.5 rounded-md bg-[#23864f] px-4 text-[14px] font-medium text-white hover:bg-[#1d7343]" data-testid="link-start-simulation">
                  Start simulation <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
        }
      })}
    </div>
  );
}

export function QuickCheck({
  check,
  selected,
  onSelect,
  label,
  id,
}: {
  check: LessonCheck;
  selected: number | null;
  onSelect: (i: number) => void;
  label?: string;
  id: string;
}) {
  const reflect = check.kind === "reflect";
  const answered = selected !== null;
  const correct = reflect ? answered : selected === check.correct;
  return (
    <fieldset className={`rounded-[10px] border border-[#e7e8ec] px-3.5 py-3.5 ${reflect ? "bg-[#f6f6f7]" : "bg-white"}`} data-testid={`check-${id}`}>
      <legend className="sr-only">{check.question}</legend>
      <p className="text-[14px] text-[#6b6f7a]">{label ?? (reflect ? "Reflect" : "Quick check")}</p>
      <p className="mt-1 text-[16px] leading-[1.65] text-[#1b1d26]" aria-hidden="true">{check.question}</p>
      <div className="mt-2 space-y-2">
        {check.options.map((o, i) => {
          const isSel = selected === i;
          let cls = "border-[#e4e6eb] bg-white text-[#2b2e38] hover:bg-[#f9fafb]";
          if (isSel && reflect) cls = "border-[#3c5ea8] bg-white text-[#2b2e38]";
          else if (isSel && i === check.correct) cls = "border-[#8cc97a] bg-[#f3fbef] text-[#3f7a35]";
          else if (isSel) cls = "border-[#e3a59a] bg-[#fdf3f1] text-[#a1402f]";
          return (
            <button
              key={o}
              type="button"
              aria-pressed={isSel}
              onClick={() => onSelect(i)}
              className={`block w-full rounded-[6px] border px-2.5 py-1.5 text-left text-[16px] leading-[1.5] transition-colors ${cls}`}
              data-testid={`option-${id}-${i}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className={`mt-2 text-[14px] ${correct ? "text-[#3f7a35]" : "text-[#a1402f]"}`} role="status" data-testid={`feedback-${id}`}>
          {reflect
            ? "There's no wrong answer here. Noticing is the first step."
            : correct
              ? "Correct."
              : "Not quite. Give it another try."}
        </p>
      )}
    </fieldset>
  );
}

export function LessonSidebar({
  chapterId,
  current,
  isDone,
}: {
  chapterId: string;
  current: number | null;
  isDone: (n: number) => boolean;
}) {
  return (
    <aside className="w-full rounded-[10px] bg-[#f6f6f7] p-3 lg:sticky lg:top-6" aria-labelledby="lesson-list-title" data-testid="sidebar-lesson-list">
      <h2 id="lesson-list-title" className="px-1 pb-2 pt-1 text-[14px] font-normal text-[#6b6f7a]">Lessons in this chapter</h2>
      <ol className="space-y-0.5">
        {financialLiteracyChapterLessons.map((lesson) => {
          const locked = isFlLessonLocked(lesson.number, isDone);
          const isCurrent = lesson.number === current;
          const done = isDone(lesson.number);
          const icon = locked ? (
            <Lock className="h-3.5 w-3.5 text-[#a5a8b1]" />
          ) : isCurrent ? (
            <Play className="h-3 w-3 fill-[#3c5ea8] text-[#3c5ea8]" />
          ) : done ? (
            <Check className="h-3.5 w-3.5 text-[#3f9a62]" strokeWidth={2.5} />
          ) : (
            <Circle className="h-2.5 w-2.5 text-[#8a8e98]" />
          );
          const content: ReactNode = (
            <>
              <span className="flex w-4 shrink-0 justify-center">{icon}</span>
              <span className="min-w-0 flex-1">{lesson.number}. {lesson.title}</span>
            </>
          );
          const rowCls = "flex items-center gap-2 rounded-md px-2 py-[7px] text-[14px] leading-[1.4]";
          return (
            <li key={lesson.number}>
              {locked && !isCurrent ? (
                <div aria-disabled="true" title={lockReason(lesson.number)} className={`${rowCls} text-[#a5a8b1]`} data-testid={`status-lesson-${lesson.number}-locked`}>
                  {content}
                  <span className="sr-only">(locked)</span>
                </div>
              ) : (
                <Link
                  href={`/learn/${chapterId}/lesson/${lesson.number}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`${rowCls} ${isCurrent ? "bg-[#e9eef8] text-[#3c5ea8]" : "text-[#2f323c] hover:bg-[#eceef2]"}`}
                  data-testid={`link-chapter-lesson-${lesson.number}`}
                >
                  {content}
                  {done && <span className="sr-only">(completed)</span>}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
