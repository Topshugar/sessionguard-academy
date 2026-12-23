import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ROLE_LENS_OPTIONS, SESSION_DRILL_QUESTIONS } from '../../data/redesign';
import { ChimeKind } from '../../lib/audioFeedback';
import { QuizProgress, RoleLens } from '../../lib/redesignStorage';

interface SessionQuizDrillProps {
  roleLens: RoleLens;
  progress: QuizProgress;
  onFinishDrill: (score: number, timeUsedSeconds: number) => void;
  onPlayChime?: (kind: ChimeKind) => void;
}

const DRILL_DURATION_SECONDS = 60;
const TOTAL_QUESTIONS = SESSION_DRILL_QUESTIONS.length;

type DrillPhase = 'idle' | 'running' | 'finished';

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function SessionQuizDrill({
  roleLens,
  progress,
  onFinishDrill,
  onPlayChime,
}: SessionQuizDrillProps) {
  const [phase, setPhase] = useState<DrillPhase>('idle');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DRILL_DURATION_SECONDS);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeUsed, setTimeUsed] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  // Keep fresh refs so timer timeout calculates exact final score without stale closures.
  const answersRef = useRef<Record<string, string>>({});
  const finishedRef = useRef(false);
  const quizCardRef = useRef<HTMLDivElement>(null);

  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === roleLens) ?? ROLE_LENS_OPTIONS[0];

  const computeScore = useCallback((recorded: Record<string, string>) => {
    return SESSION_DRILL_QUESTIONS.reduce(
      (sum, q) => sum + (recorded[q.id] === q.correctOptionId ? 1 : 0),
      0,
    );
  }, []);

  const finishDrill = useCallback(
    (secondsRemaining: number, wasTimeout: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const elapsed = Math.max(
        1,
        Math.min(DRILL_DURATION_SECONDS, DRILL_DURATION_SECONDS - secondsRemaining),
      );
      const finalScore = computeScore(answersRef.current);
      setTimeUsed(wasTimeout ? DRILL_DURATION_SECONDS : elapsed);
      setTimedOut(wasTimeout);
      setPhase('finished');
      onFinishDrill(finalScore, wasTimeout ? DRILL_DURATION_SECONDS : elapsed);
    },
    [computeScore, onFinishDrill],
  );

  useEffect(() => {
    if (phase !== 'running') return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [phase]);

  useEffect(() => {
    if (phase === 'running' && timeLeft === 0) {
      finishDrill(0, true);
    }
  }, [phase, timeLeft, finishDrill]);

  const handleStart = useCallback(() => {
    finishedRef.current = false;
    answersRef.current = {};
    setAnswers({});
    setCurrentIndex(0);
    setTimeLeft(DRILL_DURATION_SECONDS);
    setTimeUsed(0);
    setTimedOut(false);
    setPhase('running');
  }, []);

  const handleSelectOption = useCallback(
    (questionId: string, optionId: string) => {
      if (phase !== 'running') return;
      if (answersRef.current[questionId]) return; // Locked immediately once chosen.

      const question = SESSION_DRILL_QUESTIONS.find((q) => q.id === questionId);
      const isCorrect = question?.correctOptionId === optionId;
      onPlayChime?.(isCorrect ? 'correct' : 'incorrect');

      const nextAnswers = { ...answersRef.current, [questionId]: optionId };
      answersRef.current = nextAnswers;
      setAnswers(nextAnswers);
    },
    [onPlayChime, phase],
  );

  const handleAdvance = useCallback(() => {
    if (currentIndex + 1 >= TOTAL_QUESTIONS) {
      finishDrill(timeLeft, false);
    } else {
      setCurrentIndex((prev) => prev + 1);
      window.requestAnimationFrame(() => {
        quizCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [currentIndex, finishDrill, timeLeft]);

  const currentQuestion = SESSION_DRILL_QUESTIONS[currentIndex];
  const chosenOptionId = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isAnswered = Boolean(chosenOptionId);
  const lensExplanation = currentQuestion?.lenses[roleLens];

  const finalScore = computeScore(answers);
  const missedQuestions = SESSION_DRILL_QUESTIONS.filter(
    (q) => answers[q.id] !== q.correctOptionId,
  );

  const rankMeta =
    finalScore === TOTAL_QUESTIONS
      ? {
          label: 'SOC Ready',
          tone: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
          summary: 'Clean sweep. You spotted every attack mechanism and matched it with the right control.',
        }
      : finalScore >= 4
        ? {
            label: 'Session Aware',
            tone: 'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100',
            summary: 'Solid instincts. Skim the missed fix below to lock in the final gaps.',
          }
        : {
            label: 'Needs One More Pass',
            tone: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-300',
            summary: 'Good warm-up. Review each key fix below and run another 60-second pass.',
          };

  const timerPercent = Math.round((timeLeft / DRILL_DURATION_SECONDS) * 100);
  const timerBarColor =
    timeLeft <= 10
      ? 'bg-rose-600 dark:bg-rose-500'
      : timeLeft <= 20
        ? 'bg-amber-500 dark:bg-amber-400'
        : 'bg-emerald-600 dark:bg-emerald-500';
  const timerTextColor =
    timeLeft <= 10
      ? 'text-rose-600 dark:text-rose-400'
      : timeLeft <= 20
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-slate-800 dark:text-slate-100';

  return (
    <section
      id="quiz"
      className="py-10 md:py-16 bg-[#f8fafc] dark:bg-[#0f172a] scroll-mt-28"
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Timed drill · {activeLensMeta.label} lens · 6 rapid-fire questions
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            60-Second Session Security Drill
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Test whether you can go from how a session breaks to the exact defense—before the clock runs out.
          </p>
        </div>

        {/* Phase 1: Idle Start State */}
        {phase === 'idle' && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>60-second timer</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Instant lens explanations</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  {progress.completed
                    ? `Best score: ${progress.bestScore}/${TOTAL_QUESTIONS}`
                    : 'Timer starts only when you click'}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl">
                Covers password-reset gaps, cookie flags, disk theft, DPoP/DBSC binding, live ASN replay response, and BOLA/IDOR fixes.
              </p>
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 shrink-0" />
              <span>{progress.completed ? 'Start New Drill' : 'Start Drill'}</span>
            </button>
          </div>
        )}

        {/* Phase 2: Active Running Quiz */}
        {phase === 'running' && currentQuestion && (
          <div
            ref={quizCardRef}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] overflow-hidden scroll-mt-28"
          >
            {/* Subtle Countdown Progress Bar */}
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-[width] duration-1000 linear ${timerBarColor}`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Top Meta Row */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Question {currentIndex + 1} of {TOTAL_QUESTIONS} · {currentQuestion.topic}
                  </p>
                </div>

                <div
                  aria-live="polite"
                  className={`inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums shrink-0 ${timerTextColor}`}
                >
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{formatClock(timeLeft)}</span>
                </div>
              </div>

              {/* Prompt */}
              <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                {currentQuestion.prompt}
              </h3>

              {/* Answer Options */}
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const isChosen = chosenOptionId === opt.id;
                  const isCorrectOpt = opt.id === currentQuestion.correctOptionId;

                  let buttonClass =
                    'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f172a]/70 dark:text-slate-200 dark:hover:border-slate-600';

                  if (isAnswered) {
                    if (isCorrectOpt) {
                      buttonClass =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100';
                    } else if (isChosen && !isCorrectOpt) {
                      buttonClass =
                        'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-100';
                    } else {
                      buttonClass =
                        'border-slate-200 bg-slate-50/40 text-slate-400 dark:border-slate-800 dark:bg-[#0f172a]/40 dark:text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      aria-pressed={isChosen}
                      onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                      className={`w-full text-left px-4 py-3 min-h-[48px] rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${buttonClass} ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="leading-snug">{opt.label}</span>
                      {isAnswered && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {isAnswered && isChosen && !isCorrectOpt && (
                        <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tight 2-Line Lens Explanation */}
              <div aria-live="polite">
                {isAnswered && lensExplanation && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                      <div className="space-y-1">
                        <p className="font-semibold text-rose-600 dark:text-rose-400">
                          How it breaks
                        </p>
                        <p className="text-slate-700 dark:text-slate-300">
                          {lensExplanation.howItBreaks}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                          How to protect
                        </p>
                        <p className="text-slate-700 dark:text-slate-300">
                          {lensExplanation.howToProtect}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-slate-200/80 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={handleAdvance}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs font-medium transition-colors duration-150 whitespace-nowrap"
                      >
                        <span>
                          {currentIndex + 1 >= TOTAL_QUESTIONS ? 'See Results' : 'Next Question'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Phase 3: Results & Missed Review */}
        {phase === 'finished' && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-8 space-y-6">
            <div
              aria-live="polite"
              className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                    {finalScore}/{TOTAL_QUESTIONS}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${rankMeta.tone}`}
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>{rankMeta.label}</span>
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {timedOut ? 'Time ran out. ' : ''}
                  {rankMeta.summary}
                </p>
              </div>

              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums sm:text-right shrink-0 space-y-1">
                <p>Time used: {timeUsed}s</p>
                <p>
                  Best: {Math.max(progress.bestScore, finalScore)}/{TOTAL_QUESTIONS}
                </p>
              </div>
            </div>

            {missedQuestions.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 flex items-center gap-3 text-sm text-emerald-900 dark:text-emerald-200">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Zero missed questions. Your score is synced to the Completion Card below.</span>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Missed questions ({missedQuestions.length}) — key fix to remember
                </p>
                <div className="space-y-2.5">
                  {missedQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f172a]/70 p-3.5 space-y-1"
                    >
                      <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                        Q{q.number} · {q.topic}
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {q.keyFix}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs font-medium transition-colors duration-150 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Retake Drill</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
