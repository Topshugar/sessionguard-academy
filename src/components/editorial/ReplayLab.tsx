import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  Laptop,
  Mail,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { ROLE_LENS_OPTIONS } from '../../data/redesign';
import { ChimeKind } from '../../lib/audioFeedback';
import { ReplayLabProgress, RoleLens } from '../../lib/redesignStorage';

interface ReplayLabProps {
  roleLens: RoleLens;
  progress: ReplayLabProgress;
  onMarkPasswordOnly: () => void;
  onMarkRevoke: () => void;
  onPlayChime?: (kind: ChimeKind) => void;
}

interface LogEntry {
  id: number;
  time: string;
  message: string;
  tone: 'neutral' | 'warning' | 'danger' | 'safe';
}

const LENS_NOTES: Record<RoleLens, { heading: string; text: string }> = {
  beginner: {
    heading: 'The house-key analogy',
    text: 'Changing the front-door lock stops future visitors, not someone already inside holding a spare key. You have to kick out the open session first—then change the password.',
  },
  blue: {
    heading: 'Session-first containment',
    text: 'Always run global IdP session revocation before password resets, and monitor for concurrent token reuse across mismatched ASNs or IP ranges.',
  },
  pentester: {
    heading: 'Session-invalidation check',
    text: 'In authorized QA testing, verify whether changing an account password immediately terminates existing access and refresh tokens across active sessions.',
  },
};

function formatClock(minuteOffset: number): string {
  const totalMinutes = 9 * 60 + 14 + minuteOffset;
  const hh = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function ReplayLab({
  roleLens,
  progress,
  onMarkPasswordOnly,
  onMarkRevoke,
  onPlayChime,
}: ReplayLabProps) {
  const [cookieStolen, setCookieStolen] = useState(false);
  const [passwordVersion, setPasswordVersion] = useState<'v1' | 'v2'>('v1');
  const [tokensValid, setTokensValid] = useState(true);
  const [stepClock, setStepClock] = useState(0);
  const [showPwOnlyWarning, setShowPwOnlyWarning] = useState(false);
  const [edgeCaseOpen, setEdgeCaseOpen] = useState(roleLens === 'pentester');
  const [eventLog, setEventLog] = useState<LogEntry[]>([
    {
      id: 1,
      time: '09:14',
      message: "Maya signed in with password v1; issued sid_9f2a and rt_8841.",
      tone: 'neutral',
    },
  ]);

  useEffect(() => {
    if (roleLens === 'pentester') {
      setEdgeCaseOpen(true);
    }
  }, [roleLens]);

  const isComplete = progress.testedPasswordOnly && progress.testedRevoke;
  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === roleLens) ?? ROLE_LENS_OPTIONS[0];
  const lensNote = LENS_NOTES[roleLens];

  const attackerActive = cookieStolen && tokensValid;
  const attackerBlocked = cookieStolen && !tokensValid;

  function appendLog(message: string, tone: LogEntry['tone']) {
    const nextOffset = stepClock + 1;
    setStepClock(nextOffset);
    setEventLog((prev) => [
      { id: Date.now() + nextOffset, time: formatClock(nextOffset), message, tone },
      ...prev,
    ].slice(0, 3));
  }

  function handleSimulateTheft() {
    if (!tokensValid) {
      setTokensValid(true);
      setPasswordVersion('v1');
      setShowPwOnlyWarning(false);
    }
    setCookieStolen(true);
    setShowPwOnlyWarning(false);
    appendLog(
      "Attacker copied sid_9f2a and rt_8841; second browser now logged in.",
      'danger',
    );
  }

  function handleResetPasswordOnly() {
    setPasswordVersion('v2');
    if (tokensValid) {
      setShowPwOnlyWarning(true);
      onPlayChime?.('incorrect');
      appendLog(
        'Password changed to v2; existing refresh token rt_8841 still active.',
        'warning',
      );
    } else {
      setShowPwOnlyWarning(false);
      onPlayChime?.('correct');
      appendLog(
        'Password changed to v2 after revocation; account stays locked down.',
        'safe',
      );
    }
    onMarkPasswordOnly();
  }

  function handleRevokeSessions() {
    setTokensValid(false);
    setShowPwOnlyWarning(false);
    onPlayChime?.('correct');
    appendLog(
      'sid_9f2a & rt_8841 revoked globally; attacker hit 401, Maya needs MFA.',
      'safe',
    );
    onMarkRevoke();
  }

  function handleResetLab() {
    setCookieStolen(false);
    setPasswordVersion('v1');
    setTokensValid(true);
    setShowPwOnlyWarning(false);
    setStepClock(0);
    setEventLog([
      {
        id: Date.now(),
        time: '09:14',
        message: 'Maya signed in with password v1; issued sid_9f2a and rt_8841.',
        tone: 'neutral',
      },
    ]);
  }

  return (
    <section
      id="replay-lab"
      className="py-16 sm:py-20 border-b border-slate-200 dark:border-slate-800 scroll-mt-28"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Replay Lab · {activeLensMeta.label} lens</span>
              {isComplete && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </span>
                </>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              Replay Lab: Why Password Resets Fail
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Watch what happens to a copied login in two side-by-side browsers when you only reset the password versus revoking active sessions first.
            </p>
          </div>
        </div>

        {/* Dual-Browser Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {/* Card 1: Maya's Laptop */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5 min-w-0">
                <Laptop className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" strokeWidth={1.8} />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    Maya’s Laptop
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Original user</p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  tokensValid
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {tokensValid ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Logged in</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Re-auth required</span>
                  </>
                )}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:text-sm">
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Password version</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                  {passwordVersion}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Sign-in state</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                  {tokensValid ? 'Active session' : 'Fresh MFA prompt'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Session cookie</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-slate-900 dark:text-slate-100">sid_9f2a</span>
                  <span
                    className={
                      tokensValid
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    ({tokensValid ? 'valid' : 'revoked'})
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Refresh token</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-slate-900 dark:text-slate-100">rt_8841</span>
                  <span
                    className={
                      tokensValid
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    ({tokensValid ? 'valid' : 'revoked'})
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Card 2: Attacker's Browser */}
          <div
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors duration-200 ${
              attackerActive
                ? 'border-emerald-400 bg-emerald-50/50 dark:border-emerald-700 dark:bg-emerald-950/20'
                : attackerBlocked
                  ? 'border-rose-300 bg-rose-50/55 dark:border-rose-800/80 dark:bg-rose-950/25'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141e33]'
            }`}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldAlert
                  className={`w-5 h-5 shrink-0 ${
                    attackerBlocked
                      ? 'text-rose-600 dark:text-rose-400'
                      : attackerActive
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                  strokeWidth={1.8}
                />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    Attacker’s Browser
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Replayed copy</p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  attackerActive
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : attackerBlocked
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {attackerActive ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Still Logged In</span>
                  </>
                ) : attackerBlocked ? (
                  <>
                    <ShieldOff className="w-4 h-4 shrink-0" />
                    <span>Blocked 401</span>
                  </>
                ) : (
                  <span>No session copied</span>
                )}
              </span>
            </div>

            <div className="space-y-4">
              {/* Simulated Inbox Preview */}
              <div
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs ${
                  attackerActive
                    ? 'border-emerald-300 bg-white dark:border-emerald-800 dark:bg-[#0f172a] text-slate-900 dark:text-slate-100'
                    : attackerBlocked
                      ? 'border-rose-300 bg-white dark:border-rose-900 dark:bg-[#0f172a] text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0f172a] text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {attackerActive
                      ? 'Inbox accessible'
                      : attackerBlocked
                        ? '401 Unauthorized — Session Killed'
                        : 'Inbox locked — no cookie yet'}
                  </span>
                </span>
                <span className="font-mono text-[11px] shrink-0">
                  {attackerActive
                    ? '200 OK'
                    : attackerBlocked
                      ? 'Session expired'
                      : '—'}
                </span>
              </div>

              {/* Copied Token IDs */}
              <dl className="grid grid-cols-2 gap-x-4 text-xs">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Copied cookie</dt>
                  <dd className="font-mono mt-0.5 text-slate-900 dark:text-slate-100">
                    {cookieStolen ? (
                      <>
                        sid_9f2a{' '}
                        <span
                          className={
                            tokensValid
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          ({tokensValid ? 'accepted' : '401'})
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">none</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Copied refresh token</dt>
                  <dd className="font-mono mt-0.5 text-slate-900 dark:text-slate-100">
                    {cookieStolen ? (
                      <>
                        rt_8841{' '}
                        <span
                          className={
                            tokensValid
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          ({tokensValid ? 'accepted' : '401'})
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">none</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Warning Banner when Password Reset Only leaves attacker logged in */}
        {showPwOnlyWarning && attackerActive && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50/70 dark:border-rose-800/80 dark:bg-rose-950/30 p-4 flex items-start gap-3 text-xs sm:text-sm text-rose-900 dark:text-rose-100"
          >
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-semibold">Still exposed:</strong> Maya’s password is now <code className="font-mono">v2</code>, but the stolen <code className="font-mono">sid_9f2a</code> cookie and <code className="font-mono">rt_8841</code> refresh token were never revoked—so the attacker’s browser stays logged in. Click <strong>Revoke Sessions &amp; Refresh Tokens</strong> to end the session.
            </p>
          </div>
        )}

        {/* Action Buttons + Subtle Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSimulateTheft}
              className="px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141e33] text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Simulate Cookie Theft
            </button>
            <button
              type="button"
              onClick={handleResetPasswordOnly}
              className="px-4 py-2.5 min-h-[44px] rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100/70 dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap"
            >
              Reset Password Only
            </button>
            <button
              type="button"
              onClick={handleRevokeSessions}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-medium hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Revoke Sessions &amp; Refresh Tokens</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetLab}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset Lab</span>
          </button>
        </div>

        {/* Compact 3-Line Event Log & Role Lens Note */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1220] p-4 space-y-2">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Event log (latest 3 changes)
            </p>
            <ul className="space-y-1.5 font-mono text-xs leading-relaxed">
              {eventLog.map((entry) => {
                const toneClass =
                  entry.tone === 'danger'
                    ? 'text-rose-600 dark:text-rose-400'
                    : entry.tone === 'warning'
                      ? 'text-rose-700 dark:text-rose-300'
                      : entry.tone === 'safe'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-600 dark:text-slate-300';
                return (
                  <li key={entry.id} className={toneClass}>
                    <span className="tabular-nums text-slate-500 dark:text-slate-500">
                      {entry.time} —{' '}
                    </span>
                    <span>{entry.message}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-4 space-y-1.5 flex flex-col justify-center">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {lensNote.heading}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lensNote.text}
            </p>
          </div>
        </div>

        {/* Real-World Edge Case Micro-Toggle */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#141e33]/80 overflow-hidden">
          <button
            type="button"
            onClick={() => setEdgeCaseOpen((prev) => !prev)}
            aria-expanded={edgeCaseOpen}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Real-World Edge Case
              </span>
              {roleLens === 'pentester' && (
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  · Pentester depth
                </span>
              )}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform duration-150 shrink-0 ${
                edgeCaseOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
          {edgeCaseOpen && (
            <div className="px-4 pb-4 pt-1 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                Stateless 24-hour JWTs with no revocation list:{' '}
              </strong>
              If an app validates self-contained JWTs locally without checking a server-side denylist or token-version claim, even clicking <em>Revoke Sessions</em> will not stop replay until that 24-hour JWT expires. Pair short access-token TTLs (5–15 min) with server-side revocation checks on sensitive actions.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
