import { CheckCircle2, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  COOKIE_SHIELD_LENSES,
  FIRST_MOVES_SCENARIOS,
  ROLE_LENS_OPTIONS,
} from '../../data/redesign';
import { ControlMode, RoleLens } from '../../lib/redesignStorage';

interface PlaygroundSectionProps {
  roleLens: RoleLens;
  controlMode: ControlMode;
  onChangeControlMode: (mode: ControlMode) => void;
  onResetDemo: () => void;
  cookieShield: {
    hideFromScripts: boolean;
    httpsOnly: boolean;
    blockCrossSite: boolean;
  };
  onToggleShield: (key: 'hideFromScripts' | 'httpsOnly' | 'blockCrossSite') => void;
  moveAnswers: Record<string, string>;
  onAnswerMove: (scenarioId: string, optionId: string) => void;
  onResetMoves: () => void;
}

export function PlaygroundSection({
  roleLens,
  controlMode,
  onChangeControlMode,
  onResetDemo,
  cookieShield,
  onToggleShield,
  moveAnswers,
  onAnswerMove,
  onResetMoves,
}: PlaygroundSectionProps) {
  const shieldLens = COOKIE_SHIELD_LENSES[roleLens];
  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === roleLens) ?? ROLE_LENS_OPTIONS[0];
  const switches: {
    key: 'hideFromScripts' | 'httpsOnly' | 'blockCrossSite';
    title: string;
    subtitle: string;
    techLabel: string;
  }[] = [
    {
      key: 'hideFromScripts',
      title: 'Hide from scripts',
      subtitle: 'Stops rogue page code from reading your cookie.',
      techLabel: 'HttpOnly',
    },
    {
      key: 'httpsOnly',
      title: 'HTTPS only',
      subtitle: 'Never send the cookie over plain, unencrypted Wi-Fi traffic.',
      techLabel: 'Secure',
    },
    {
      key: 'blockCrossSite',
      title: 'Block cross-site',
      subtitle: 'Keep other websites from silently submitting requests as you.',
      techLabel: 'SameSite',
    },
  ];

  const activeCount = switches.filter((s) => cookieShield[s.key]).length;
  const percent = Math.round((activeCount / 3) * 100);
  const allProtected = activeCount === 3;

  const meterLabel =
    activeCount === 3
      ? 'Protected'
      : activeCount === 2
        ? 'Almost there'
        : activeCount === 1
          ? 'Still exposed'
          : 'Wide open';

  const meterTone =
    activeCount === 3
      ? 'text-emerald-700 dark:text-emerald-400'
      : activeCount === 0
        ? 'text-rose-600 dark:text-rose-400'
        : 'text-rose-600 dark:text-rose-400';

  const barTone = allProtected ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-rose-600 dark:bg-rose-500';

  const correctMoves = FIRST_MOVES_SCENARIOS.filter((scenario) => {
    const picked = moveAnswers[scenario.id];
    const opt = scenario.options.find((o) => o.id === picked);
    return Boolean(opt?.isSmartest);
  }).length;

  return (
    <section
      id="playground"
      className="py-16 sm:py-24 border-b border-slate-200 dark:border-slate-800 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Interactive playground · {activeLensMeta.label} lens · Two quick exercises
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            Feel how defenses work—in plain English
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            No giant dashboards. Compare blunt defaults against session-aware controls, flip three switches on the left, then make three quick calls on the right.
          </p>
        </div>

        {/* Compact Single-Line Synced Status Bar */}
        <div
          className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors duration-150 ${
            controlMode === 'after'
              ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800/80 dark:bg-emerald-950/25'
              : 'border-rose-200 bg-rose-50/60 dark:border-rose-900/70 dark:bg-rose-950/20'
          }`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
            {controlMode === 'after' ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span className="text-slate-800 dark:text-slate-100 truncate">
              <strong className="font-semibold">
                {controlMode === 'after' ? 'After (Session-Aware)' : 'Before (Unprotected)'}
              </strong>
              <span className="text-slate-600 dark:text-slate-400">
                {controlMode === 'after'
                  ? ' · Cookies, tokens & ownership checks active'
                  : ' · Defaults exposed until protections are switched on'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onChangeControlMode(controlMode === 'after' ? 'before' : 'after')
              }
              className="px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141e33] text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {controlMode === 'after' ? 'Switch to Before' : 'Switch to After'}
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              aria-label="Reset demo"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Sandbox A: Cookie Shield */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Cookie Shield
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Flip these three protections to see if an attacker can steal your session.
                </p>
              </div>

              {/* Live Visual Meter */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    Can an attacker steal this session?
                  </span>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meterTone}`}>
                    {allProtected ? (
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                    )}
                    <span>{meterLabel}</span>
                  </span>
                </div>

                <div
                  className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Session protection strength"
                >
                  <div
                    className={`h-full transition-[width] duration-200 ${barTone}`}
                    style={{ width: `${Math.max(8, percent)}%` }}
                  />
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed tabular-nums">
                  {allProtected
                    ? '3 of 3 shields active. Scripts, plain HTTP, and cross-site tricks are all blocked.'
                    : `${activeCount} of 3 shields active. Turn on every switch to close the easy gaps.`}
                </p>
              </div>

              {/* 3 Plain-English Switches */}
              <div className="space-y-3">
                {switches.map((item) => {
                  const on = cookieShield[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onToggleShield(item.key)}
                      aria-pressed={on}
                      className={`w-full text-left rounded-xl border p-4 min-h-[72px] flex items-center justify-between gap-4 transition-colors duration-150 ${
                        on
                          ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0f172a] dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          aria-hidden="true"
                          className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                            on
                              ? 'bg-emerald-600 dark:bg-emerald-500 justify-end'
                              : 'bg-slate-300 dark:bg-slate-700 justify-start'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {item.techLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <p>
                <span className="font-semibold text-slate-900 dark:text-slate-200">
                  {shieldLens.heading}:{' '}
                </span>
                {shieldLens.note}
              </p>
            </div>
          </div>

          {/* Sandbox B: First 3 Moves Game */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    “First 3 Moves” Game
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Pick the smartest first action for each real-world situation.
                  </p>
                </div>

                {Object.keys(moveAnswers).length > 0 && (
                  <button
                    type="button"
                    onClick={onResetMoves}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap shrink-0 min-h-[36px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {FIRST_MOVES_SCENARIOS.map((scenario) => {
                  const chosenId = moveAnswers[scenario.id];
                  const chosenOpt = scenario.options.find((o) => o.id === chosenId);

                  return (
                    <div
                      key={scenario.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f172a]/70 p-4 space-y-3"
                    >
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {scenario.label} · Risk: {scenario.risk}
                        </p>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {scenario.situation}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {scenario.options.map((opt) => {
                          const active = chosenId === opt.id;
                          const stateClass = active
                            ? opt.isSmartest
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'border-rose-600 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-200'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 dark:border-slate-700 dark:bg-[#141e33] dark:text-slate-200 dark:hover:border-slate-600';

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onAnswerMove(scenario.id, opt.id)}
                              aria-pressed={active}
                              className={`text-left px-3.5 py-2.5 min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${stateClass}`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {chosenOpt && (
                        <div className="flex items-start gap-2 pt-1 text-xs leading-relaxed">
                          {chosenOpt.isSmartest ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          )}
                          <span className="text-slate-700 dark:text-slate-300">
                            {chosenOpt.feedback}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>
                {roleLens === 'beginner'
                  ? 'First move: stop live access before changing passwords.'
                  : roleLens === 'blue'
                    ? 'Containment order: isolate → revoke sessions → reset → audit.'
                    : 'Verification: confirm old test tokens fail immediately after revocation.'}
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 tabular-nums">
                {correctMoves} / {FIRST_MOVES_SCENARIOS.length} smartest picks
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
