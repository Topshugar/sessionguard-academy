import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import { ROLE_LENS_OPTIONS, STORY_STEPS } from '../../data/redesign';
import { ControlMode, RoleLens } from '../../lib/redesignStorage';
import { BeforeAfterToggle } from './BeforeAfterToggle';

interface StoryWalkthroughProps {
  roleLens: RoleLens;
  controlMode: ControlMode;
  onChangeControlMode: (mode: ControlMode) => void;
  onResetDemo: () => void;
  fixes: Record<string, boolean>;
  onToggleFix: (stepId: string) => void;
}

export function StoryWalkthrough({
  roleLens,
  controlMode,
  onChangeControlMode,
  onResetDemo,
  fixes,
  onToggleFix,
}: StoryWalkthroughProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const activeCardRef = useRef<HTMLElement>(null);
  const [speechSupported] = useState(() => {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance !== 'undefined'
    );
  });

  const selectStep = useCallback((nextIdx: number) => {
    setActiveIdx(nextIdx);
    window.requestAnimationFrame(() => {
      activeCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const current = STORY_STEPS[activeIdx];
  const isFixed = Boolean(fixes[current.id]);
  const stoppedCount = STORY_STEPS.filter((s) => fixes[s.id]).length;
  const lensContent = current.lenses[roleLens];
  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === roleLens) ?? ROLE_LENS_OPTIONS[0];

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [speechSupported]);

  // Automatically cancel speech when switching steps, Role Lens, or unmounting
  useEffect(() => {
    stopSpeech();
  }, [activeIdx, roleLens, isFixed, stopSpeech]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handleToggleListen() {
    if (!speechSupported) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    const takeawayText = isFixed
      ? `${current.fixTitle}. ${current.fixResult}`
      : `${lensContent.firstLabel} ${lensContent.firstText} ${lensContent.thirdLabel}: ${lensContent.thirdText}`;

    const script = `${current.title}. ${current.storyLine} ${takeawayText}`;
    const utterance = new window.SpeechSynthesisUtterance(script);
    utterance.rate = 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <section
      id="story"
      className="py-10 md:py-16 bg-slate-100/70 dark:bg-[#0b1220] scroll-mt-28"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>
                Connected walkthrough · {activeLensMeta.label} lens · {stoppedCount} of 4 defenses turned on
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] font-medium tracking-tight text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800/80 px-2 py-0.5 rounded whitespace-nowrap">
                NIST SP 800-63B
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              The 60-Second Account Takeover
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Follow how an ordinary click turns into an open inbox—and flip the fix on any step to break the chain.
            </p>
          </div>

          {speechSupported && (
            <button
              type="button"
              onClick={handleToggleListen}
              aria-pressed={isSpeaking}
              aria-label={isSpeaking ? 'Stop reading active story step' : 'Listen to active story step'}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 self-start md:self-auto ${
                isSpeaking
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141e33] dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Listen</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Before vs. After Session-Control Toggle */}
        <BeforeAfterToggle
          mode={controlMode}
          onChangeMode={onChangeControlMode}
          onResetDemo={onResetDemo}
        />

        {/* Connected 4-Step Chain */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 relative" role="tablist" aria-label="Takeover story steps">
          {STORY_STEPS.map((step, idx) => {
            const selected = idx === activeIdx;
            const fixed = Boolean(fixes[step.id]);

            return (
              <div key={step.id} className="relative flex flex-col">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectStep(idx)}
                  className={`flex-1 text-left rounded-xl border p-4 min-h-[96px] flex flex-col justify-between gap-3 transition-colors duration-150 ${
                    selected
                      ? fixed
                        ? 'border-emerald-600 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/35'
                        : 'border-slate-900 bg-white dark:border-slate-200 dark:bg-[#141e33]'
                      : fixed
                        ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/70 dark:bg-emerald-950/15 hover:border-emerald-400'
                        : 'border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-[#141e33]/60 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {step.number}
                    </span>
                    {fixed ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Protected</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                    {step.shortTitle}
                  </p>
                </button>

                {idx < STORY_STEPS.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden lg:block w-3.5 h-3.5 text-slate-400 dark:text-slate-600 absolute -right-[13px] top-1/2 -translate-y-1/2 z-10 pointer-events-none"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Active Story Card */}
        <article
          ref={activeCardRef}
          className={`rounded-2xl border p-6 sm:p-8 space-y-6 shadow-xs transition-colors duration-150 scroll-mt-28 ${
            isFixed
              ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800/80 dark:bg-emerald-950/20'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141e33]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5 pb-6 border-b border-slate-200/80 dark:border-slate-800">
            <div className="space-y-2 max-w-2xl">
              <p
                className={`text-xs font-medium ${
                  isFixed
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                Step {current.number} · {isFixed ? 'Fix active — chain stopped' : 'Unprotected — attack moves forward'}
              </p>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {current.storyLine}
              </p>
            </div>

            {/* Toggle Fix Switch */}
            <button
              type="button"
              onClick={() => onToggleFix(current.id)}
              aria-pressed={isFixed}
              className={`inline-flex items-center justify-center gap-2.5 px-4 py-2.5 min-h-[46px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 self-start ${
                isFixed
                  ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                  : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{isFixed ? 'Fix turned on' : 'Toggle Fix'}</span>
            </button>
          </div>

          {isFixed ? (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-[#0f172a] p-5 space-y-2">
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                What stopped it: {current.fixTitle}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {current.fixSummary}
              </p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 pt-1">
                {current.fixResult}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {lensContent.firstLabel}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lensContent.firstText}
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {lensContent.secondLabel}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lensContent.secondText}
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {lensContent.thirdLabel}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lensContent.thirdText}
                </p>
              </div>
            </div>
          )}

          {/* Previous / Next Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => selectStep(Math.max(0, activeIdx - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {activeIdx + 1} / {STORY_STEPS.length}
            </span>

            <button
              type="button"
              disabled={activeIdx === STORY_STEPS.length - 1}
              onClick={() => selectStep(Math.min(STORY_STEPS.length - 1, activeIdx + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>Next step</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
