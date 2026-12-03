import { AlertTriangle } from "lucide-react";

export function LearningProgressReport({
  chapterCompleted,
  chapterTotal,
  progressError,
}: {
  chapterCompleted: number;
  chapterTotal: number;
  progressError: string | null;
}) {
  const percent = chapterTotal ? Math.round((chapterCompleted / chapterTotal) * 100) : 0;

  return (
    <section
      className="mb-6 rounded-[13px] border border-[#e6e9f2] bg-white px-5 py-4"
      aria-labelledby="heading-progress-report"
      data-testid="section-progress-report"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="heading-progress-report" className="oui-display text-[20px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#202230]">
          Progress report
        </h2>
        <span className="text-[14px] text-[#5f6575]" data-testid="text-report-chapter1">
          {chapterCompleted} of {chapterTotal} lessons · {percent}%
        </span>
      </div>
      <p className="mt-1 text-[14px] text-[#5f6575]">Chapter 1 · The Language of Money</p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e3e8f4]"
        role="progressbar"
        aria-valuenow={chapterCompleted}
        aria-valuemin={0}
        aria-valuemax={chapterTotal}
        aria-label={`Chapter 1: ${chapterCompleted} of ${chapterTotal} lessons`}
      >
        <div className="h-full rounded-full bg-[#4164ae]" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-[14px] text-[#707581]" data-testid="text-progress-storage-note">
        Saved in this browser only.
      </p>
      {progressError && (
        <div role="alert" className="mt-3 flex items-start gap-2 text-[14px] text-[#934f23]" data-testid="alert-progress-error">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{progressError} Progress shown here may be incomplete.</span>
        </div>
      )}
    </section>
  );
}
