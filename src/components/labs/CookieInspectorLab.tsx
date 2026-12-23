import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { evaluateCookieConfig } from '../../data/labs';
import { LabAState, MaxAgeOption, SameSiteOption } from '../../types/academy';

interface CookieInspectorLabProps {
  state: LabAState;
  onChange: (next: Partial<Pick<LabAState, 'httpOnly' | 'secure' | 'sameSite' | 'maxAge'>>) => void;
}

const SAME_SITE_OPTIONS: SameSiteOption[] = ['Strict', 'Lax', 'None'];
const MAX_AGE_OPTIONS: { value: MaxAgeOption; label: string }[] = [
  { value: '1h', label: '1 hour' },
  { value: '24h', label: '24 hours' },
  { value: '30d', label: '30 days' },
  { value: '365d', label: '365 days' },
];

export function CookieInspectorLab({ state, onChange }: CookieInspectorLabProps) {
  const result = evaluateCookieConfig(state);

  const scoreColor =
    result.gradeTone === 'emerald'
      ? 'text-emerald-400'
      : result.gradeTone === 'amber'
        ? 'text-amber-400'
        : 'text-rose-400';

  const barColor =
    result.gradeTone === 'emerald'
      ? 'bg-emerald-400'
      : result.gradeTone === 'amber'
        ? 'bg-amber-400'
        : 'bg-rose-400';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-50">
            Lab A: Cookie &amp; Header Hardening Inspector
          </h2>
          <p className="text-sm text-slate-400">
            Toggle attributes on a simulated <code className="font-mono text-xs text-cyan-300">Set-Cookie</code> response header to see which attacks are blocked or exposed.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onChange({
                httpOnly: true,
                secure: true,
                sameSite: 'Strict',
                maxAge: '1h',
              })
            }
            className="px-3 py-2 min-h-[40px] rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
          >
            Apply hardened preset
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({
                httpOnly: false,
                secure: false,
                sameSite: 'None',
                maxAge: '365d',
              })
            }
            aria-label="Reset cookie to insecure default"
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#1e293b] text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Simulated Header Display + Score */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 rounded-xl border border-[#1e293b] bg-[#090d14] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Simulated HTTP Response Header</span>
            <span className="font-mono text-slate-500">POST /api/auth/login · 200 OK</span>
          </div>

          <div className="overflow-x-auto pb-1">
            <pre className="font-mono text-xs sm:text-sm leading-relaxed text-slate-200 whitespace-pre-wrap break-all">
              <span className="text-cyan-400">Set-Cookie:</span>{' '}
              <span className="text-slate-300">session_id=sga_7f92c4e8a1b3d05e; Path=/; </span>
              <span
                className={
                  state.maxAge === '1h'
                    ? 'text-emerald-300'
                    : state.maxAge === '24h'
                      ? 'text-amber-300'
                      : 'text-rose-300'
                }
              >
                Max-Age={state.maxAge === '1h' ? 3600 : state.maxAge === '24h' ? 86400 : state.maxAge === '30d' ? 2592000 : 31536000}
              </span>
              {state.secure && <span className="text-emerald-300">; Secure</span>}
              {state.httpOnly && <span className="text-emerald-300">; HttpOnly</span>}
              <span
                className={
                  state.sameSite === 'Strict'
                    ? 'text-emerald-300'
                    : state.sameSite === 'Lax'
                      ? 'text-amber-300'
                      : 'text-rose-300'
                }
              >
                ; SameSite={state.sameSite}
              </span>
            </pre>
          </div>

          {result.browserWarning ? (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{result.browserWarning}</span>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              All header syntax checks valid in modern Chromium, Firefox, and Safari engines.
            </p>
          )}
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[#1e293b] bg-[#0f1522] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-400">Live Security Score</p>
            <div className="flex items-baseline justify-between gap-2">
              <span className={`text-4xl font-semibold font-mono tabular-nums ${scoreColor}`}>
                {result.score}%
              </span>
              <span className={`text-xs font-medium ${scoreColor}`}>{result.gradeLabel}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div
              className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={result.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Cookie security score"
            >
              <div
                className={`h-full transition-[width] duration-200 ${barColor}`}
                style={{ width: `${result.score}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 tabular-nums">
              Best recorded score: <span className="font-mono text-slate-200">{state.bestScore}%</span>
              {state.completed && (
                <span className="text-emerald-400"> · Passed</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onChange({ httpOnly: !state.httpOnly })}
          aria-pressed={state.httpOnly}
          className={`text-left rounded-xl border p-4 transition-colors min-h-[84px] flex items-center justify-between gap-4 ${
            state.httpOnly
              ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
              : 'border-[#1e293b] bg-[#0f1522] hover:border-slate-700'
          }`}
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold font-mono text-slate-100">HttpOnly</p>
            <p className="text-xs text-slate-400">
              Blocks JavaScript (<code className="font-mono">document.cookie</code>) from reading the cookie.
            </p>
          </div>
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-md border shrink-0 ${
              state.httpOnly
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-slate-800/60 text-slate-400'
            }`}
          >
            {state.httpOnly ? 'On' : 'Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChange({ secure: !state.secure })}
          aria-pressed={state.secure}
          className={`text-left rounded-xl border p-4 transition-colors min-h-[84px] flex items-center justify-between gap-4 ${
            state.secure
              ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
              : 'border-[#1e293b] bg-[#0f1522] hover:border-slate-700'
          }`}
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold font-mono text-slate-100">Secure</p>
            <p className="text-xs text-slate-400">
              Restricts transmission strictly to encrypted HTTPS connections.
            </p>
          </div>
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-md border shrink-0 ${
              state.secure
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-slate-800/60 text-slate-400'
            }`}
          >
            {state.secure ? 'On' : 'Off'}
          </span>
        </button>

        <div className="rounded-xl border border-[#1e293b] bg-[#0f1522] p-4 space-y-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold font-mono text-slate-100">SameSite</p>
            <p className="text-xs text-slate-400">Controls cross-site cookie attachment for CSRF defense.</p>
          </div>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="SameSite attribute">
            {SAME_SITE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onChange({ sameSite: option })}
                aria-pressed={state.sameSite === option}
                className={`py-2 px-3 min-h-[40px] rounded-lg border text-xs font-mono font-medium transition-colors ${
                  state.sameSite === option
                    ? option === 'Strict'
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : option === 'Lax'
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : 'border-[#1e293b] bg-[#0b0f17] text-slate-400 hover:text-slate-200'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#1e293b] bg-[#0f1522] p-4 space-y-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold font-mono text-slate-100">Max-Age</p>
            <p className="text-xs text-slate-400">Limits how long a stolen cookie can be replayed.</p>
          </div>
          <div className="grid grid-cols-4 gap-2" role="group" aria-label="Max-Age lifetime">
            {MAX_AGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ maxAge: opt.value })}
                aria-pressed={state.maxAge === opt.value}
                className={`py-2 px-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  state.maxAge === opt.value
                    ? opt.value === '1h'
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : opt.value === '24h'
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : 'border-[#1e293b] bg-[#0b0f17] text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Attack Vector Matrix */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-100">Live Exposure Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {result.vectors.map((vector) => {
            const Icon =
              vector.status === 'blocked'
                ? ShieldCheck
                : vector.status === 'partial'
                  ? AlertTriangle
                  : ShieldAlert;

            const toneClass =
              vector.status === 'blocked'
                ? 'border-emerald-500/30 bg-emerald-500/[0.05]'
                : vector.status === 'partial'
                  ? 'border-amber-500/30 bg-amber-500/[0.05]'
                  : 'border-rose-500/35 bg-rose-500/[0.06]';

            const labelClass =
              vector.status === 'blocked'
                ? 'text-emerald-400'
                : vector.status === 'partial'
                  ? 'text-amber-400'
                  : 'text-rose-400';

            return (
              <div key={vector.id} className={`rounded-xl border p-4 space-y-2 ${toneClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-100">{vector.name}</span>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium ${labelClass}`}>
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{vector.statusLabel}</span>
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{vector.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>

      {result.score >= 95 && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>
            Target reached ({result.score}%). This cookie configuration blocks XSS reads, protocol downgrades, cross-site forgery, and extended replay windows.
          </span>
        </div>
      )}
    </div>
  );
}
