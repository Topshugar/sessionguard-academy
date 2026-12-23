/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Moon,
  Printer,
  RotateCcw,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BrandMark } from './components/editorial/BrandMark';
import { CommunitySection } from './components/editorial/CommunitySection';
import { CompletionCelebration } from './components/editorial/CompletionCelebration';
import { EthicalLabsSection } from './components/editorial/EthicalLabsSection';
import { GlossaryDrawer } from './components/editorial/GlossaryDrawer';
import { HeroSurfaceMap } from './components/editorial/HeroSurfaceMap';
import { OAuthConsentLab } from './components/editorial/OAuthConsentLab';
import { PlaygroundSection } from './components/editorial/PlaygroundSection';
import { ReplayLab } from './components/editorial/ReplayLab';
import { SectionJumpBar } from './components/editorial/SectionJumpBar';
import { SessionQuizDrill } from './components/editorial/SessionQuizDrill';
import { StoryWalkthrough } from './components/editorial/StoryWalkthrough';
import { FIRST_MOVES_SCENARIOS, ROLE_LENS_OPTIONS, STORY_STEPS } from './data/redesign';
import { ChimeKind, playChime } from './lib/audioFeedback';
import {
  ControlMode,
  CookieShieldState,
  RedesignProgress,
  RoleLens,
  clearRedesignProgress,
  createDefaultRedesignProgress,
  loadRedesignProgress,
  saveRedesignProgress,
} from './lib/redesignStorage';

export default function App() {
  const [state, setState] = useState<RedesignProgress>(() => loadRedesignProgress());
  const [confirmReset, setConfirmReset] = useState(false);
  const [mobileLensOpen, setMobileLensOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [celebrationCount, setCelebrationCount] = useState(0);
  const prevAllCompletedRef = useRef<boolean | null>(null);

  // Sync Tailwind v4 class-based dark mode with <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    saveRedesignProgress(state);
  }, [state]);

  const handleToggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handlePlayChime = useCallback(
    (kind: ChimeKind) => {
      if (state.soundEnabled) {
        playChime(kind);
      }
    },
    [state.soundEnabled],
  );

  const handleToggleSound = useCallback(() => {
    const next = !state.soundEnabled;
    if (next) {
      playChime('correct');
    }
    setState((prev) => ({ ...prev, soundEnabled: next }));
  }, [state.soundEnabled]);

  const handleChangeLens = useCallback((lens: RoleLens) => {
    setState((prev) => ({
      ...prev,
      roleLens: lens,
    }));
    setMobileLensOpen(false);
  }, []);

  const handleChangeControlMode = useCallback((mode: ControlMode) => {
    setState((prev) => {
      if (mode === 'after') {
        const allFixed: Record<string, boolean> = {};
        STORY_STEPS.forEach((step) => {
          allFixed[step.id] = true;
        });
        return {
          ...prev,
          controlMode: 'after',
          storyFixes: allFixed,
          cookieShield: {
            hideFromScripts: true,
            httpsOnly: true,
            blockCrossSite: true,
            deviceBound: true,
          },
        };
      }

      return {
        ...prev,
        controlMode: 'before',
        storyFixes: {},
        cookieShield: {
          hideFromScripts: false,
          httpsOnly: false,
          blockCrossSite: false,
          deviceBound: false,
        },
      };
    });
  }, []);

  const handleResetDemo = useCallback(() => {
    setState((prev) => ({
      ...prev,
      controlMode: 'before',
      storyFixes: {},
      cookieShield: {
        hideFromScripts: false,
        httpsOnly: false,
        blockCrossSite: false,
        deviceBound: false,
      },
      moveAnswers: {},
    }));
  }, []);

  const handleToggleStoryFix = useCallback((stepId: string) => {
    setState((prev) => {
      const nextFixes = {
        ...prev.storyFixes,
        [stepId]: !prev.storyFixes[stepId],
      };
      const allOn = STORY_STEPS.every((s) => nextFixes[s.id]);
      return {
        ...prev,
        storyFixes: nextFixes,
        controlMode: allOn ? 'after' : prev.controlMode === 'after' ? 'before' : prev.controlMode,
      };
    });
  }, []);

  const handleToggleShield = useCallback((key: keyof CookieShieldState) => {
    setState((prev) => {
      const nextShield = {
        ...prev.cookieShield,
        [key]: !prev.cookieShield[key],
      };
      const allOn =
        nextShield.hideFromScripts &&
        nextShield.httpsOnly &&
        nextShield.blockCrossSite &&
        nextShield.deviceBound;
      return {
        ...prev,
        cookieShield: nextShield,
        controlMode: allOn ? 'after' : prev.controlMode === 'after' ? 'before' : prev.controlMode,
      };
    });
  }, []);

  const handleAnswerMove = useCallback(
    (scenarioId: string, optionId: string) => {
      const scenario = FIRST_MOVES_SCENARIOS.find((s) => s.id === scenarioId);
      const option = scenario?.options.find((o) => o.id === optionId);
      if (option) {
        handlePlayChime(option.isSmartest ? 'correct' : 'incorrect');
      }
      setState((prev) => ({
        ...prev,
        moveAnswers: {
          ...prev.moveAnswers,
          [scenarioId]: optionId,
        },
      }));
    },
    [handlePlayChime],
  );

  const handleResetMoves = useCallback(() => {
    setState((prev) => ({
      ...prev,
      moveAnswers: {},
    }));
  }, []);

  const handleMarkReplayPasswordOnly = useCallback(() => {
    setState((prev) =>
      prev.replayLab.testedPasswordOnly
        ? prev
        : {
            ...prev,
            replayLab: { ...prev.replayLab, testedPasswordOnly: true },
          },
    );
  }, []);

  const handleMarkReplayRevoke = useCallback(() => {
    setState((prev) =>
      prev.replayLab.testedRevoke
        ? prev
        : {
            ...prev,
            replayLab: { ...prev.replayLab, testedRevoke: true },
          },
    );
  }, []);

  const handleCompleteEthicalLab = useCallback((lab: 'bola' | 'sqli') => {
    setState((prev) =>
      prev.ethicalLabs[lab]
        ? prev
        : {
            ...prev,
            ethicalLabs: {
              ...prev.ethicalLabs,
              [lab]: true,
            },
          },
    );
  }, []);

  const handleCompleteSpotTheLeak = useCallback(() => {
    setState((prev) => (prev.spotTheLeak ? prev : { ...prev, spotTheLeak: true }));
  }, []);

  const handleOAuthDecision = useCallback(
    (choice: 'approve' | 'block') => {
      handlePlayChime(choice === 'block' ? 'correct' : 'incorrect');
      setState((prev) => ({
        ...prev,
        oauthConsent: {
          completed: prev.oauthConsent.completed || choice === 'block',
          lastChoice: choice,
        },
      }));
    },
    [handlePlayChime],
  );

  const handleFinishDrill = useCallback((score: number, timeUsedSeconds: number) => {
    setState((prev) => ({
      ...prev,
      quiz: {
        completed: true,
        bestScore: Math.max(prev.quiz.bestScore, score),
        lastTimeSeconds: timeUsedSeconds,
      },
    }));
  }, []);

  const handleResetAll = useCallback(() => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const currentTheme = state.theme;
    clearRedesignProgress();
    setState({ ...createDefaultRedesignProgress(), theme: currentTheme });
    setConfirmReset(false);
  }, [confirmReset, state.theme]);

  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === state.roleLens) ?? ROLE_LENS_OPTIONS[0];

  const walkthroughDone = STORY_STEPS.filter((s) => state.storyFixes[s.id]).length;
  const replayDone =
    state.replayLab.testedPasswordOnly && state.replayLab.testedRevoke ? 1 : 0;
  const shieldDone =
    (state.cookieShield.hideFromScripts ? 1 : 0) +
    (state.cookieShield.httpsOnly ? 1 : 0) +
    (state.cookieShield.blockCrossSite ? 1 : 0) +
    (state.cookieShield.deviceBound ? 1 : 0);
  const oauthDone = state.oauthConsent.completed ? 1 : 0;
  const movesDone = Object.keys(state.moveAnswers).length;
  const ethicalDone =
    (state.ethicalLabs.bola ? 1 : 0) + (state.ethicalLabs.sqli ? 1 : 0);
  const spotLeakDone = state.spotTheLeak ? 1 : 0;
  const quizBest = state.quiz.bestScore;
  const totalDone =
    walkthroughDone +
    replayDone +
    shieldDone +
    oauthDone +
    movesDone +
    ethicalDone +
    spotLeakDone +
    quizBest;
  const totalMax = 22;
  const allCompleted = totalDone === totalMax;

  useEffect(() => {
    if (allCompleted && !state.completedAt) {
      setState((prev) =>
        prev.completedAt ? prev : { ...prev, completedAt: new Date().toISOString() },
      );
    }
  }, [allCompleted, state.completedAt]);

  useEffect(() => {
    if (prevAllCompletedRef.current === null) {
      prevAllCompletedRef.current = allCompleted;
      return;
    }
    if (allCompleted && !prevAllCompletedRef.current) {
      setCelebrationCount((count) => count + 1);
      if (state.soundEnabled) {
        playChime('complete');
      }
    }
    prevAllCompletedRef.current = allCompleted;
  }, [allCompleted, state.soundEnabled]);

  const displayDate = new Date(state.completedAt ?? Date.now()).toLocaleDateString(
    undefined,
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
  );

  const handleCopySummary = useCallback(async () => {
    const statusLine = allCompleted
      ? 'Completed all hands-on session security labs'
      : `Progress: ${totalDone}/${totalMax} checks completed`;
    const summaryMarkdown = `### SessionGuard Academy — Lab Completion
- **Role Lens:** ${activeLensMeta.label}
- **Status:** ${statusLine}
- **Walkthrough:** ${walkthroughDone}/4
- **Replay Lab:** ${replayDone}/1
- **Cookie Shield:** ${shieldDone}/4
- **OAuth Consent:** ${oauthDone}/1
- **First 3 Moves:** ${movesDone}/3
- **Ethical Labs:** ${ethicalDone}/2
- **Spot the Leak:** ${spotLeakDone}/1
- **Quiz:** ${quizBest}/6
- **Date:** ${displayDate}`;

    try {
      await navigator.clipboard.writeText(summaryMarkdown);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summaryMarkdown;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setSummaryCopied(true);
    window.setTimeout(() => setSummaryCopied(false), 2000);
  }, [
    activeLensMeta.label,
    allCompleted,
    displayDate,
    ethicalDone,
    movesDone,
    oauthDone,
    quizBest,
    replayDone,
    shieldDone,
    spotLeakDone,
    totalDone,
    walkthroughDone,
  ]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#0f172a] dark:text-slate-50 transition-colors duration-150">
      {/* Compact Sticky Header (h-14 max) */}
      <header className="sticky top-0 z-40 bg-[#f8fafc]/95 dark:bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 print:hidden">
        <div className="max-w-6xl mx-auto h-14 px-4 sm:px-8 flex items-center justify-between gap-3 lg:gap-6">
          {/* Zone 1: BrandMark + Wordmark */}
          <a
            href="#surfaces"
            className="text-sm sm:text-base tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center gap-2"
          >
            <BrandMark className="w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0 text-slate-900 dark:text-slate-50" />
            <span className="inline-flex items-baseline gap-1.5">
              <span className="font-semibold tracking-tight">SessionGuard</span>
              <span className="hidden sm:inline text-sm font-normal text-slate-500 dark:text-slate-400">
                Academy
              </span>
            </span>
          </a>

          {/* Zone 2: Concise Anchor Links (lg+) */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            <a
              href="#surfaces"
              className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Surfaces
            </a>
            <a
              href="#story"
              className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              The Story
            </a>
            <a
              href="#shield"
              className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Shield
            </a>
            <a
              href="#labs"
              className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Labs
            </a>
            <a
              href="#quiz"
              className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Quiz
            </a>
          </nav>

          {/* Zone 3: Global Role Lens Pill Switcher (Desktop/Tablet) + Theme Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Role lens"
              className="hidden md:inline-flex items-center gap-0.5 p-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#141e33]"
            >
              {ROLE_LENS_OPTIONS.map((opt) => {
                const active = state.roleLens === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChangeLens(opt.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-slate-50 dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Mobile Collapsible Lens Trigger */}
            <button
              type="button"
              onClick={() => setMobileLensOpen((prev) => !prev)}
              aria-expanded={mobileLensOpen}
              aria-label="Choose role lens"
              className="md:hidden inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141e33] text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              <span>{activeLensMeta.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-150 ${
                  mobileLensOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              aria-label="Open glossary"
              className="hidden md:inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-50 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Glossary</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={state.soundEnabled}
              aria-label={state.soundEnabled ? 'Mute sound feedback' : 'Enable sound feedback'}
              title={state.soundEnabled ? 'Sound feedback on' : 'Sound feedback off'}
              className={`hidden md:inline-flex items-center justify-center w-11 h-11 rounded-lg transition-colors duration-150 shrink-0 ${
                state.soundEnabled
                  ? 'text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {state.soundEnabled ? (
                <Volume2 className="w-4 h-4 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-50 transition-colors duration-150 shrink-0"
            >
              {state.theme === 'dark' ? (
                <Sun className="w-4 h-4 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Role Lens, Sound & Glossary Bar */}
        {mobileLensOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] px-4 py-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Role lens:
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-pressed={state.soundEnabled}
                  aria-label={state.soundEnabled ? 'Mute sound feedback' : 'Enable sound feedback'}
                  className={`inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    state.soundEnabled
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0f172a] text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {state.soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{state.soundEnabled ? 'Sound on' : 'Sound off'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileLensOpen(false);
                    setGlossaryOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0f172a] text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors duration-150"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Glossary</span>
                </button>
              </div>
            </div>
            <div
              role="group"
              aria-label="Mobile role lens"
              className="grid grid-cols-3 gap-1.5"
            >
              {ROLE_LENS_OPTIONS.map((opt) => {
                const active = state.roleLens === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChangeLens(opt.id)}
                    aria-pressed={active}
                    className={`py-2.5 px-2 min-h-[44px] rounded-full text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Compact Sticky Horizontal Section Jump-Bar */}
      <SectionJumpBar />

      {/* Main Scrollable Story */}
      <main className="print:hidden">
        <HeroSurfaceMap roleLens={state.roleLens} />
        <StoryWalkthrough
          roleLens={state.roleLens}
          controlMode={state.controlMode}
          onChangeControlMode={handleChangeControlMode}
          onResetDemo={handleResetDemo}
          fixes={state.storyFixes}
          onToggleFix={handleToggleStoryFix}
        />
        <ReplayLab
          roleLens={state.roleLens}
          progress={state.replayLab}
          onMarkPasswordOnly={handleMarkReplayPasswordOnly}
          onMarkRevoke={handleMarkReplayRevoke}
          onPlayChime={handlePlayChime}
        />
        <PlaygroundSection
          roleLens={state.roleLens}
          controlMode={state.controlMode}
          onChangeControlMode={handleChangeControlMode}
          onResetDemo={handleResetDemo}
          cookieShield={state.cookieShield}
          onToggleShield={handleToggleShield}
          moveAnswers={state.moveAnswers}
          onAnswerMove={handleAnswerMove}
          onResetMoves={handleResetMoves}
        />
        <OAuthConsentLab
          roleLens={state.roleLens}
          progress={state.oauthConsent}
          onDecide={handleOAuthDecision}
        />
        <EthicalLabsSection
          roleLens={state.roleLens}
          controlMode={state.controlMode}
          onCompleteLab={handleCompleteEthicalLab}
          spotTheLeakCompleted={state.spotTheLeak}
          onCompleteSpotTheLeak={handleCompleteSpotTheLeak}
          onPlayChime={handlePlayChime}
        />
        <SessionQuizDrill
          roleLens={state.roleLens}
          progress={state.quiz}
          onFinishDrill={handleFinishDrill}
          onPlayChime={handlePlayChime}
        />
      </main>

      {/* Your Progress & Shareable Completion Card */}
      <section
        id="progress"
        aria-label="Your progress"
        className="py-10 md:py-16 bg-slate-100/70 dark:bg-[#0b1220] scroll-mt-28"
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-4">
          <div className="flex items-center justify-between gap-4 print:hidden">
            <div className="space-y-0.5">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Your Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Screenshot-ready summary saved locally in your browser.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
              {totalDone}/{totalMax} done
            </span>
          </div>

          {/* Screenshot-ready Completion Card */}
          <div
            className={`completion-card-print rounded-2xl border p-6 sm:p-8 space-y-6 shadow-xs transition-colors duration-150 ${
              allCompleted
                ? 'border-emerald-300 bg-white dark:border-emerald-800/80 dark:bg-[#141e33] animate-completion-glow'
                : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#141e33]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <BrandMark className="w-6 h-6 shrink-0 text-slate-900 dark:text-slate-50" />
                  <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                    SessionGuard{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      Academy
                    </span>{' '}
                    — Lab Completion
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {allCompleted
                    ? 'All hands-on session security exercises completed.'
                    : 'Complete all tracks to lock in your session security snapshot.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {allCompleted && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-xs font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>100% Complete</span>
                  </span>
                )}
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 dark:bg-[#0f172a] text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {activeLensMeta.label} Lens
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Walkthrough
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {walkthroughDone}/4
                </p>
              </div>
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Replay Lab
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {replayDone}/1
                </p>
              </div>
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Cookie Shield
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {shieldDone}/4
                </p>
              </div>
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  OAuth Consent
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {oauthDone}/1
                </p>
              </div>
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  First 3 Moves
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {movesDone}/3
                </p>
              </div>
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Ethical Labs
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {ethicalDone}/2
                </p>
              </div>
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Spot the Leak
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {spotLeakDone}/1
                </p>
              </div>
              <div className="completion-stat-tile rounded-xl bg-slate-50 dark:bg-[#0f172a] p-3.5 space-y-1">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Quiz
                </p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {quizBest}/6
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {allCompleted ? 'Date completed:' : 'Snapshot date:'}{' '}
                <strong className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                  {displayDate}
                </strong>
              </span>
              <div className="flex flex-wrap items-center gap-4 print:hidden">
                {allCompleted && (
                  <button
                    type="button"
                    onClick={() => setCelebrationCount((count) => count + 1)}
                    className="inline-flex items-center gap-1 min-h-[44px] text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors duration-150 whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Celebrate</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors duration-150 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card Actions Underneath (Primary + Tertiary text link) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 print:hidden">
            <button
              type="button"
              onClick={handleCopySummary}
              className={`inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                summaryCopied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
              }`}
            >
              {summaryCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-3 shrink-0">
              {confirmReset ? (
                <>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-4 py-2.5 min-h-[44px] rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors duration-150 whitespace-nowrap"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-2.5 min-h-[44px] text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors duration-150 whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-1.5 px-1 min-h-[44px] text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors duration-150 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Reset progress</span>
                </button>
              )}
            </div>
          </div>
          <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 text-center sm:text-left print:hidden">
            100% client-side sandbox • Zero backend • No telemetry • Simulated dummy data only
          </p>
        </div>
      </section>

      <CommunitySection />

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 print:hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="inline-flex items-center gap-2 text-sm text-slate-900 dark:text-slate-50">
            <BrandMark className="w-4 h-4 shrink-0 text-slate-900 dark:text-slate-50" />
            <span>
              <span className="font-semibold tracking-tight">SessionGuard</span>{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">Academy</span>
            </span>
          </p>
          <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            100% client-side sandbox • Zero backend • No telemetry • Simulated dummy data only
          </p>
        </div>
      </footer>

      <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      <CompletionCelebration triggerCount={celebrationCount} />
    </div>
  );
}
