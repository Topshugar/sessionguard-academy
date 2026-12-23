/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, Moon, RotateCcw, Sun } from 'lucide-react';
import { EthicalLabsSection } from './components/editorial/EthicalLabsSection';
import { HeroSurfaceMap } from './components/editorial/HeroSurfaceMap';
import { PlaygroundSection } from './components/editorial/PlaygroundSection';
import { StoryWalkthrough } from './components/editorial/StoryWalkthrough';
import { ROLE_LENS_OPTIONS, STORY_STEPS } from './data/redesign';
import {
  ControlMode,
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

  const handleToggleShield = useCallback(
    (key: 'hideFromScripts' | 'httpsOnly' | 'blockCrossSite') => {
      setState((prev) => {
        const nextShield = {
          ...prev.cookieShield,
          [key]: !prev.cookieShield[key],
        };
        const allOn =
          nextShield.hideFromScripts && nextShield.httpsOnly && nextShield.blockCrossSite;
        return {
          ...prev,
          cookieShield: nextShield,
          controlMode: allOn ? 'after' : prev.controlMode === 'after' ? 'before' : prev.controlMode,
        };
      });
    },
    [],
  );

  const handleAnswerMove = useCallback((scenarioId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      moveAnswers: {
        ...prev.moveAnswers,
        [scenarioId]: optionId,
      },
    }));
  }, []);

  const handleResetMoves = useCallback(() => {
    setState((prev) => ({
      ...prev,
      moveAnswers: {},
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

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#0f172a] dark:text-slate-50 transition-colors duration-150">
      {/* Clean Editorial Top Header with Global Role Lens Switcher */}
      <header className="sticky top-0 z-40 bg-[#f8fafc]/92 dark:bg-[#0f172a]/92 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-16 px-5 sm:px-8 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Wordmark */}
          <a
            href="#surfaces"
            className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
          >
            SessionGuard Academy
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
              href="#playground"
              className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Playground
            </a>
            <a
              href="#labs"
              className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Labs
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
              className="md:hidden inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141e33] text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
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
              onClick={handleToggleTheme}
              aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141e33] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {state.theme === 'dark' ? (
                <Sun className="w-4 h-4 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Role Lens Bar */}
        {mobileLensOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] px-5 py-3 space-y-2">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Adapt explanations to your role:
            </p>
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
                    className={`py-2.5 px-2 min-h-[42px] rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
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

      {/* Main Scrollable Story */}
      <main>
        <HeroSurfaceMap roleLens={state.roleLens} />
        <StoryWalkthrough
          roleLens={state.roleLens}
          controlMode={state.controlMode}
          onChangeControlMode={handleChangeControlMode}
          onResetDemo={handleResetDemo}
          fixes={state.storyFixes}
          onToggleFix={handleToggleStoryFix}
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
        <EthicalLabsSection roleLens={state.roleLens} controlMode={state.controlMode} />
      </main>

      {/* Compact Your Progress Summary Card */}
      <section aria-label="Your progress" className="py-12 sm:py-16 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  Your Progress
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Saved automatically in your browser.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 sm:gap-6 max-w-xl">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Walkthrough</p>
                  <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                    {STORY_STEPS.filter((s) => state.storyFixes[s.id]).length}/4
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Cookie Shield</p>
                  <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                    {(state.cookieShield.hideFromScripts ? 1 : 0) +
                      (state.cookieShield.httpsOnly ? 1 : 0) +
                      (state.cookieShield.blockCrossSite ? 1 : 0)}
                    /3
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">First 3 Moves</p>
                  <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                    {Object.keys(state.moveAnswers).length}/3
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {confirmReset ? (
                <>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-4 py-2.5 min-h-[42px] rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors whitespace-nowrap"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2.5 min-h-[42px] rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0f172a] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Reset progress</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            SessionGuard Academy
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simulated sandboxes for legal learning only. All progress stays in your browser.
          </p>
        </div>
      </footer>
    </div>
  );
}
