import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { lessons, quizzes } from "@/lib/learning-data";
import { useLearningProgress } from "@/hooks/use-learning";
import { ModuleIllustration } from "@/components/learning/ModuleIllustration";
import {
  Check,
  X,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  Lock,
  Sparkles,
} from "lucide-react";

export function Quiz() {
  const params = useParams();
  const { markLessonComplete, getLessonStatus, isLoaded } = useLearningProgress();

  const lessonId = params.lessonId || "";
  const lessonIndex = lessons.findIndex((l) => l.id === lessonId);
  const lesson = lessons[lessonIndex];
  const quiz = quizzes[lessonId];

  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const status = isLoaded ? getLessonStatus(lessonIndex, lessonId) : "locked";

  useEffect(() => {
    if (isFinished && lessonId) {
      markLessonComplete(lessonId);
    }
  }, [isFinished, lessonId, markLessonComplete]);

  useEffect(() => {
    setCurrentQuestionIdx(0);
    setSelectedOptionId(null);
    setIsAnswerRevealed(false);
    setIsFinished(false);
  }, [lessonId]);

  if (!isLoaded) return null;

  if (!lesson || !quiz) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <h2 className="oui-display text-[20px] font-semibold text-[#202230] mb-2">
          Lesson not found
        </h2>
        <Link
          href="/learn"
          className="text-[#4164ae] hover:underline text-[14px] flex items-center gap-1"
        >
          <ArrowLeft className="h-3 w-3" /> Back to Learning
        </Link>
      </div>
    );
  }

  if (status === "locked") {
    return (
      <div className="mx-auto flex min-h-[560px] max-w-[560px] flex-col items-center justify-center px-5 py-10 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eef1f8]">
          <Lock className="h-6 w-6 text-[#6d7690]" />
        </div>
        <h2
          className="oui-display text-[20px] font-semibold text-[#202230] mb-2"
          data-testid="text-quiz-locked"
        >
          This lesson is locked
        </h2>
        <p className="mb-6 max-w-[320px] text-[14px] leading-relaxed text-[#707581]">
          Complete the previous lessons to unlock "{lesson.title}".
        </p>
        <Link
          href="/learn"
          className="oui-button inline-flex items-center justify-center gap-2 rounded-[7px] bg-[#4164ae] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#506fba]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning
        </Link>
      </div>
    );
  }

  if (isFinished) {
    const nextLesson = lessons[lessonIndex + 1];
    return (
      <div className="mx-auto max-w-[760px] px-5 py-8 sm:px-8 lg:py-10">
        <Link
          href="/learn"
          className="mb-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#707581] transition-colors hover:text-[#4164ae]"
        >
          <ArrowLeft className="h-3 w-3" /> Back to Learning
        </Link>
        <div
          className="oui-card relative flex flex-col items-center overflow-hidden p-7 text-center shadow-sm sm:p-12"
          data-testid="section-quiz-finished"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-[#4164ae]" />
          <div className="mb-3 rounded-full bg-[#e8f6ed] p-3">
            <CheckCircle2 className="h-7 w-7 text-[#3e9c5c]" />
          </div>
          <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-2xl bg-[#f7f8fc]">
            <ModuleIllustration index={lessonIndex} />
          </div>
          <h2 className="oui-display text-[24px] font-semibold text-[#202230] mb-3">
            Lesson Completed!
          </h2>
          <p className="text-[14px] text-[#6b7182] mb-8 max-w-[400px]">
            Great job! You've mastered the concepts in "{lesson.title}". Your
            knowledge is growing.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              href="/learn"
              className="oui-button inline-flex items-center justify-center gap-2 rounded-[7px] border border-[#d9dce6] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#323452] hover:bg-[#f0f1f7]"
            >
              Return to Menu
            </Link>
            {nextLesson ? (
              <Link
                href={`/learn/${nextLesson.id}/quiz`}
                className="oui-button inline-flex items-center justify-center gap-2 rounded-[7px] bg-[#4164ae] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#506fba]"
              >
                Next Lesson <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/simulation"
                className="oui-button inline-flex items-center justify-center gap-2 rounded-[7px] bg-[#4164ae] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#506fba]"
              >
                Try the Simulation
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestionIdx];
  const isLastQuestion = currentQuestionIdx === quiz.questions.length - 1;

  const handleOptionSelect = (id: string) => {
    if (isAnswerRevealed) return;
    setSelectedOptionId(id);
  };

  const handleCheckAnswer = () => {
    if (!selectedOptionId) return;
    setIsAnswerRevealed(true);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setIsFinished(true);
    } else {
      setCurrentQuestionIdx((i) => i + 1);
      setSelectedOptionId(null);
      setIsAnswerRevealed(false);
    }
  };

  const progress = ((currentQuestionIdx + (isAnswerRevealed ? 1 : 0)) / quiz.questions.length) * 100;

  return (
    <div className="mx-auto w-full max-w-[980px] px-5 py-6 sm:px-7 lg:px-10 lg:py-8">
      <div className="mb-5 flex items-center justify-between">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#707581] transition-colors hover:text-[#4164ae]"
        >
          <ArrowLeft className="h-3 w-3" /> Back to Learning
        </Link>
        <span className="rounded-full bg-[#eef1f8] px-3 py-1.5 text-[13px] font-bold text-[#53658f]">
          Module {lessonIndex + 1}
        </span>
      </div>

      <section className="relative mb-6 overflow-hidden rounded-[16px] bg-[#303452] p-5 text-white shadow-[0_2px_0_rgba(22,25,52,0.1)] sm:p-7">
        <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full bg-white/[0.04]" />
        <div className="absolute -bottom-24 right-16 h-40 w-40 rounded-full bg-[#4164ae]/30 blur-2xl" />
        <div className="relative flex items-center gap-5 sm:gap-7">
          <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-white/[0.12] sm:flex">
            <ModuleIllustration index={lessonIndex} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-[#cfd5eb]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> Learning module
              </span>
              <span className="h-1 w-1 rounded-full bg-[#9ca6c8]" />
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> {lesson.time}
              </span>
            </div>
            <h1 className="oui-display text-[24px] font-semibold leading-tight tracking-[-0.03em] sm:text-[30px]">
              {lesson.title}
            </h1>
            <p className="mt-2 max-w-[650px] text-[14px] leading-relaxed text-[#d4d7e7]">
              {lesson.description}
            </p>
          </div>
        </div>

        <div className="relative mt-6 border-t border-white/[0.12] pt-4">
          <div className="mb-2 flex items-center justify-between text-[13px] font-semibold">
            <span className="text-[#d4d7e7]">Module quiz</span>
            <span className="text-[#b9c2dc]">
              Question {currentQuestionIdx + 1} of {quiz.questions.length}
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.16]"
            aria-label={`Quiz progress: ${Math.round(progress)}%`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-[#91aaf5] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </section>

      <div className="mb-3 flex items-center gap-2 px-1">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e8eefc] text-[#4164ae]">
          <Lightbulb className="h-3.5 w-3.5" />
        </div>
        <div>
          <p className="text-[16px] font-semibold text-[#202230]">Check your understanding</p>
          <p className="text-[14px] text-[#858b9a]">Choose the best answer to continue.</p>
        </div>
      </div>

      <div
        className="oui-card mx-auto max-w-[760px] p-5 shadow-sm sm:p-8"
        data-testid="section-quiz-question"
      >
        <div className="mb-5 flex items-center gap-2 text-[13px] font-bold text-[#8790a6]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f0f3f9] text-[#4164ae]">
            {currentQuestionIdx + 1}
          </span>
          Quick check
        </div>
        <h2 className="oui-display mb-7 text-[20px] font-semibold leading-[1.3] text-[#202230] sm:text-[24px]">
          {question.text}
        </h2>

        <div className="mb-7 space-y-3">
          {question.options.map((option, optionIndex) => {
            const isSelected = selectedOptionId === option.id;

            let optionStyles =
              "border-[#dce2f0] bg-white hover:border-[#aebdde] hover:bg-[#fafbfe]";
            if (isSelected && !isAnswerRevealed) {
              optionStyles =
                "border-[#4164ae] bg-[#f2f6fc] ring-1 ring-[#4164ae]";
            } else if (isAnswerRevealed) {
              if (option.isCorrect) {
                optionStyles =
                  "border-[#41c569] bg-[#ecf9f0] ring-1 ring-[#41c569]";
              } else if (isSelected && !option.isCorrect) {
                optionStyles = "border-[#e06666] bg-[#fcf2f2]";
              } else {
                optionStyles = "border-[#edf0f5] bg-white opacity-55";
              }
            }

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleOptionSelect(option.id)}
                disabled={isAnswerRevealed}
                aria-pressed={isSelected}
                className={`group flex w-full items-center justify-between rounded-[10px] border p-3.5 text-left transition-all sm:p-4 ${optionStyles}`}
                data-testid={`button-quiz-option-${option.id}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                      isSelected && !isAnswerRevealed
                        ? "bg-[#4164ae] text-white"
                        : isAnswerRevealed && option.isCorrect
                          ? "bg-[#41c569] text-white"
                          : "bg-[#f0f2f7] text-[#7d8495] group-hover:bg-[#e8edf8]"
                    }`}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span
                    className={`text-[14px] font-medium ${
                      isSelected && !isAnswerRevealed
                        ? "text-[#202230]"
                        : isAnswerRevealed && option.isCorrect
                          ? "text-[#184a27]"
                          : "text-[#30323e]"
                    }`}
                  >
                    {option.text}
                  </span>
                </span>

                {isAnswerRevealed && option.isCorrect && (
                  <Check className="h-5 w-5 text-[#3e9c5c]" />
                )}
                {isAnswerRevealed && isSelected && !option.isCorrect && (
                  <X className="h-5 w-5 text-[#c95252]" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswerRevealed && (
          <div className="mb-6 rounded-[10px] border border-[#e1e5f0] bg-[#f8f9fc] p-4 animate-fade-up">
            <h4
              className={`text-[14px] font-bold mb-1.5 ${
                question.options.find((o) => o.id === selectedOptionId)
                  ?.isCorrect
                  ? "text-[#3e9c5c]"
                  : "text-[#c95252]"
              }`}
            >
              {question.options.find((o) => o.id === selectedOptionId)?.isCorrect
                ? "Correct!"
                : "Not quite"}
            </h4>
            <p className="text-[16px] leading-[1.6] text-[#4a5061]">
              {question.explanation}
            </p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-[#edf0f5] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] font-medium text-[#9298a7]">
            {isAnswerRevealed
              ? "Review the explanation before moving on."
              : "There is one best answer."}
          </p>
          {!isAnswerRevealed ? (
            <button
              type="button"
              disabled={!selectedOptionId}
              onClick={handleCheckAnswer}
              className={`oui-button inline-flex items-center justify-center rounded-[7px] px-6 py-3 text-[14px] font-semibold transition-all ${
                selectedOptionId
                  ? "bg-[#4164ae] text-white hover:bg-[#506fba] shadow-sm"
                  : "bg-[#e2e5eb] text-[#a0a5b1] cursor-not-allowed"
              }`}
              data-testid="button-check-answer"
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="oui-button inline-flex items-center justify-center gap-2 rounded-[7px] bg-[#4164ae] px-6 py-3 text-[14px] font-semibold text-white shadow-sm hover:bg-[#506fba]"
              data-testid="button-next-question"
            >
              {isLastQuestion ? "Finish Lesson" : "Next Question"}{" "}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[14px] font-medium text-[#8b91a0]">
        <Sparkles className="h-3.5 w-3.5 text-[#4164ae]" />
        Complete the module to unlock your next learning milestone.
      </p>
    </div>
  );
}
