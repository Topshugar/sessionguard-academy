import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  ETHICAL_LAB_LENSES,
  ROLE_LENS_OPTIONS,
  SIMPLE_MOCK_ORDERS,
} from '../../data/redesign';
import { ChimeKind } from '../../lib/audioFeedback';
import { ControlMode, RoleLens } from '../../lib/redesignStorage';

interface EthicalLabsSectionProps {
  roleLens: RoleLens;
  controlMode: ControlMode;
  onCompleteLab?: (lab: 'bola' | 'sqli') => void;
  spotTheLeakCompleted?: boolean;
  onCompleteSpotTheLeak?: () => void;
  onPlayChime?: (kind: ChimeKind) => void;
}

const LOG_LINES: { id: number; lineNum: string; text: string; isCorrect?: boolean }[] = [
  {
    id: 1,
    lineNum: '01',
    text: '09:12:04 | USER: maya.lin | EVENT: MFA_CHALLENGE_PASS | ASN: 7922 | SID: sid_9f2a',
  },
  {
    id: 2,
    lineNum: '02',
    text: '09:12:09 | USER: maya.lin | EVENT: GET /api/inbox | ASN: 7922 | SID: sid_9f2a | 200 OK',
  },
  {
    id: 3,
    lineNum: '03',
    text: '09:14:21 | USER: maya.lin | EVENT: EXTENSION_INSTALL | APP: free-pdf-reader | OK',
  },
  {
    id: 4,
    lineNum: '04',
    text: '09:16:02 | USER: maya.lin | EVENT: GET /api/inbox | ASN: 14061 | SID: sid_9f2a | 200 OK',
    isCorrect: true,
  },
  {
    id: 5,
    lineNum: '05',
    text: '09:16:15 | USER: maya.lin | EVENT: GET /api/contacts | ASN: 14061 | SID: sid_9f2a | 200 OK',
  },
];

const SPOT_LEAK_LENSES: Record<RoleLens, { howDone: string; howProtect: string }> = {
  beginner: {
    howDone:
      'Same login pass (sid_9f2a) suddenly showed up on a totally different internet network (ASN 14061) two minutes after the extension install—with no new MFA check.',
    howProtect:
      'Block unreviewed extensions and kill all open sessions immediately whenever a login jumps networks unexpectedly.',
  },
  blue: {
    howDone:
      'Session sid_9f2a transitioned from residential ASN 7922 to cloud/hosting ASN 14061 with zero preceding MFA_CHALLENGE_PASS—the exact signature of cookie replay.',
    howProtect:
      'Alert on mid-session ASN changes per SID, revoke the session family globally via the IdP, and isolate the host where free-pdf-reader installed.',
  },
  pentester: {
    howDone:
      'The backend accepted an unbound bearer SID across mismatched ASNs without triggering continuous access evaluation or step-up authentication.',
    howProtect:
      'Enforce device-bound tokens (DPoP/DBSC) and verify that replaying a test SID from a different network ASN yields 401 or step-up MFA.',
  },
};

const BOLA_REPORT_MARKDOWN = `## Finding: Missing Object-Level Authorization (BOLA / IDOR)
- **Title:** Cross-account order read via predictable order ID
- **Severity:** High (simulated lab finding)
- **How It Was Done:** The mock endpoint (\`GET /api/orders/{id}\`) reads the client-supplied \`order_id\` directly without checking whether the record belongs to the authenticated session user.
- **Minimal Proof (Non-PII):** Authenticated as demo user \`alex\` (owns Order \`#101\`), requesting demo Order \`#102\` returned \`200 OK\` with another synthetic user's record instead of \`403 Forbidden\`.
- **How to Protect / Remediation:** Enforce server-side ownership checks on every read/write query (e.g., match both \`order_id\` and authenticated \`owner_user_id\`) and prefer non-sequential UUIDs.
- **Verification Check:** Repeat the request between two owned QA test accounts and confirm unauthorized access consistently returns \`403 Forbidden\`.`;

const SQLI_REPORT_MARKDOWN = `## Finding: Unsafe String Concatenation in Login Query (Mock SQLi)
- **Title:** Unparameterized query construction allows input to alter SQL syntax
- **Severity:** Critical (simulated lab finding)
- **How It Was Done:** Raw user input is glued directly into the SQL command string instead of being bound as a separate data parameter, so special characters like quotes can change query structure.
- **Minimal Proof (Non-PII):** Entering a single quote (\`'\`) in the simulated username field broke out of the string literal in the preview query. No real database was queried.
- **How to Protect / Remediation:** Replace all string-concatenated queries with parameterized prepared statements / ORM bound parameters, and enforce SAST checks in CI.
- **Verification Check:** Confirm special characters are treated strictly as literal data values and that prepared statement placeholders (\`?\` / \`$1\`) are used across all query paths.`;

export function EthicalLabsSection({
  roleLens,
  controlMode,
  onCompleteLab,
  spotTheLeakCompleted = false,
  onCompleteSpotTheLeak,
  onPlayChime,
}: EthicalLabsSectionProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<number>(102);
  const [apiFixed, setApiFixed] = useState(controlMode === 'after');

  const [loginName, setLoginName] = useState('maya.lin');
  const [codeFixed, setCodeFixed] = useState(controlMode === 'after');
  const [copiedId, setCopiedId] = useState<'bola' | 'sqli' | null>(null);
  const [selectedLogLine, setSelectedLogLine] = useState<number | null>(null);

  useEffect(() => {
    setApiFixed(controlMode === 'after');
    setCodeFixed(controlMode === 'after');
  }, [controlMode]);

  async function handleCopyReport(id: 'bola' | 'sqli', markdown: string) {
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = markdown;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    onCompleteLab?.(id);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  }

  const apiLens = ETHICAL_LAB_LENSES.api[roleLens];
  const codeLens = ETHICAL_LAB_LENSES.code[roleLens];
  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === roleLens) ?? ROLE_LENS_OPTIONS[0];

  const activeOrder =
    SIMPLE_MOCK_ORDERS.find((o) => o.id === selectedOrderId) ?? SIMPLE_MOCK_ORDERS[0];
  const apiBlocked = apiFixed && !activeOrder.isYours;
  const apiLeaked = !apiFixed && !activeOrder.isYours;

  const hasQuoteChar = /['";]/.test(loginName);
  const badQuery = `SELECT name FROM users WHERE user = '${loginName}';`;
  const goodQuery = `SELECT name FROM users WHERE user = ?;\n-- Safe input value: ${JSON.stringify(loginName || '')}`;

  const spotLeakLens = SPOT_LEAK_LENSES[roleLens];

  function handleSelectLogLine(lineId: number) {
    setSelectedLogLine(lineId);
    if (lineId === 4) {
      onPlayChime?.('correct');
      onCompleteSpotTheLeak?.();
    } else {
      onPlayChime?.('incorrect');
    }
  }

  return (
    <section
      id="labs"
      className="py-10 md:py-16 bg-slate-100/70 dark:bg-[#0b1220] scroll-mt-28"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Ethical Hacking Track · {activeLensMeta.label} lens · Simulated sandboxes for legal learning only
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              See the bug. Flip the fix.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Everything here runs on dummy data inside your browser with zero external requests. Learn the logic so you can catch the same mistakes in code review.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Lab 1: Clean API Viewer */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="inline-block font-mono text-[10px] sm:text-[11px] font-medium tracking-tight text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-[#0f172a] px-2 py-0.5 rounded whitespace-nowrap">
                    OWASP API1 • CWE-639
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    Why changing an ID shouldn’t show someone else’s data
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    You’re signed in as Alex. Try loading Order #102 to see what happens with and without an ownership check.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {SIMPLE_MOCK_ORDERS.map((order) => (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      aria-pressed={selectedOrderId === order.id}
                      className={`px-3.5 py-2 min-h-[44px] rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap tabular-nums ${
                        selectedOrderId === order.id
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-300'
                      }`}
                    >
                      Order #{order.id} {order.isYours ? '(yours)' : '(Maya’s)'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setApiFixed((prev) => {
                      const next = !prev;
                      if (next) onCompleteLab?.('bola');
                      return next;
                    })
                  }
                  aria-pressed={apiFixed}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                    apiFixed
                      ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-600'
                      : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-100'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{apiFixed ? 'Fix active' : 'See the Fix'}</span>
                </button>
              </div>

              {/* Clean Request/Response Preview */}
              <div
                className={`rounded-xl border p-4 space-y-3 transition-colors ${
                  apiBlocked
                    ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800/80 dark:bg-emerald-950/25'
                    : apiLeaked
                      ? 'border-rose-300 bg-rose-50/50 dark:border-rose-800/80 dark:bg-rose-950/25'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0f172a]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-600 dark:text-slate-400">
                    GET /api/orders/{activeOrder.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                      apiBlocked
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : apiLeaked
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {apiLeaked ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    )}
                    <span>{apiBlocked ? '403 Forbidden' : '200 OK'}</span>
                  </span>
                </div>

                {apiBlocked ? (
                  <p className="font-mono text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                    Access denied: Order #{activeOrder.id} does not belong to Alex.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-xs pt-1">
                    <span className="text-slate-500 dark:text-slate-400">Owner</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{activeOrder.owner}</span>
                    <span className="text-slate-500 dark:text-slate-400">Item</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{activeOrder.item}</span>
                    <span className="text-slate-500 dark:text-slate-400">Total</span>
                    <span className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">{activeOrder.total}</span>
                  </div>
                )}
              </div>

              {/* How It Was Done + Copy as Pentest Report */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f172a]/70 p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1 text-xs leading-relaxed">
                  <p className="font-semibold text-rose-600 dark:text-rose-400">
                    How It Was Done
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    The server trusts the client-supplied <code className="font-mono">order_id</code> directly without verifying whether it belongs to the active session user.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyReport('bola', BOLA_REPORT_MARKDOWN)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 self-start ${
                    copiedId === 'bola'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141e33] dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {copiedId === 'bola' ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>Copy as Pentest Report</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800 text-xs leading-relaxed">
              <div className="space-y-1">
                <p className="font-semibold text-rose-600 dark:text-rose-400">
                  {apiLens.firstLabel}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{apiLens.firstText}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {apiLens.secondLabel}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{apiLens.secondText}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {apiLens.thirdLabel}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{apiLens.thirdText}</p>
              </div>
            </div>
          </div>

          {/* Lab 2: Mock Login Preview */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="inline-block font-mono text-[10px] sm:text-[11px] font-medium tracking-tight text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-[#0f172a] px-2 py-0.5 rounded whitespace-nowrap">
                    OWASP A03 • CWE-89
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    Why bad code leaks data
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Type a username below (try adding a quote <code className="font-mono text-xs">&apos;</code>) to see how gluing text into a query breaks things.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <label htmlFor="editorial-login-input" className="sr-only">
                  Mock login username
                </label>
                <input
                  id="editorial-login-input"
                  type="text"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  placeholder="Enter a name"
                  className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0f172a] font-mono text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCodeFixed((prev) => {
                      const next = !prev;
                      if (next) onCompleteLab?.('sqli');
                      return next;
                    })
                  }
                  aria-pressed={codeFixed}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    codeFixed
                      ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-600'
                      : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-100'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{codeFixed ? 'Fix active' : 'See the Fix'}</span>
                </button>
              </div>

              <div
                className={`rounded-xl border p-4 space-y-2.5 transition-colors ${
                  codeFixed
                    ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800/80 dark:bg-emerald-950/25'
                    : hasQuoteChar
                      ? 'border-rose-300 bg-rose-50/50 dark:border-rose-800/80 dark:bg-rose-950/25'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0f172a]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">
                    {codeFixed ? 'Parameterized query (safe)' : 'Concatenated query (unsafe)'}
                  </span>
                  <span
                    className={`font-semibold ${
                      codeFixed
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : hasQuoteChar
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {codeFixed
                      ? 'Treated as text'
                      : hasQuoteChar
                        ? 'Query broken'
                        : 'Normal text'}
                  </span>
                </div>

                <pre className="font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap break-all">
                  {codeFixed ? goodQuery : badQuery}
                </pre>
              </div>

              {/* How It Was Done + Copy as Pentest Report */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f172a]/70 p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1 text-xs leading-relaxed">
                  <p className="font-semibold text-rose-600 dark:text-rose-400">
                    How It Was Done
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    Raw string concatenation merges user input directly into the SQL command, allowing quotes or keywords to alter query structure.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyReport('sqli', SQLI_REPORT_MARKDOWN)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 self-start ${
                    copiedId === 'sqli'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141e33] dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {copiedId === 'sqli' ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>Copy as Pentest Report</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800 text-xs leading-relaxed">
              <div className="space-y-1">
                <p className="font-semibold text-rose-600 dark:text-rose-400">
                  {codeLens.firstLabel}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{codeLens.firstText}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {codeLens.secondLabel}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{codeLens.secondText}</p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {codeLens.thirdLabel}
                </p>
                <p className="text-slate-600 dark:text-slate-400">{codeLens.thirdText}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mini-Lab 3: Spot the Leak Log Inspector */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Log Inspector · Dummy telemetry, zero PII</span>
                {spotTheLeakCompleted && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </span>
                  </>
                )}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Spot the Leak
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Tap the exact sign-in / HTTP log line that proves Maya’s active session was hijacked and replayed.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start shrink-0 rounded-md bg-slate-100 dark:bg-[#0f172a] px-2.5 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-slate-500 motion-safe:animate-pulse"
              />
              <span>Captured Sample (5 events)</span>
            </div>
          </div>

          <div className="space-y-2" role="group" aria-label="Simulated sign-in and HTTP log lines">
            {LOG_LINES.map((line) => {
              const selected = selectedLogLine === line.id;
              const isRight = selected && Boolean(line.isCorrect);
              const isWrong = selected && !line.isCorrect;

              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => handleSelectLogLine(line.id)}
                  aria-pressed={selected}
                  className={`w-full text-left rounded-xl border border-l-4 px-3.5 py-3 min-h-[46px] flex items-center gap-3 transition-colors duration-150 motion-reduce:transition-none overflow-x-auto ${
                    isRight
                      ? 'border-emerald-200 border-l-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-800/80 dark:border-l-emerald-500 dark:bg-emerald-950/35 dark:text-emerald-100'
                      : isWrong
                        ? 'border-rose-200 border-l-rose-500 bg-rose-50 text-rose-950 dark:border-rose-800/80 dark:border-l-rose-500 dark:bg-rose-950/30 dark:text-rose-100'
                        : 'border-slate-200 border-l-slate-300 bg-slate-50/70 text-slate-800 hover:bg-slate-100/90 hover:border-slate-300 hover:border-l-slate-500 dark:border-slate-800 dark:border-l-slate-700 dark:bg-[#0f172a] dark:text-slate-200 dark:hover:bg-slate-800/60 dark:hover:border-slate-700 dark:hover:border-l-slate-500'
                  }`}
                >
                  <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                    L{line.lineNum}
                  </span>
                  <span className="font-mono text-xs whitespace-nowrap flex-1 tabular-nums">
                    {line.text}
                  </span>
                  <span className="w-4 h-4 shrink-0 flex items-center justify-center" aria-hidden="true">
                    {isRight && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {isWrong && (
                      <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div aria-live="polite">
            {selectedLogLine !== null && (
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  selectedLogLine === 4
                    ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800/80 dark:bg-emerald-950/25'
                    : 'border-rose-300 bg-rose-50/60 dark:border-rose-800/80 dark:bg-rose-950/25'
                }`}
              >
                <p
                  className={`text-xs sm:text-sm font-semibold ${
                    selectedLogLine === 4
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {selectedLogLine === 4
                    ? 'Exact match — Line 04 proves session replay.'
                    : selectedLogLine === 3
                      ? 'Close! Line 03 shows how the cookie was likely stolen, not the hijack proof itself. Look for the first replay.'
                      : selectedLogLine === 5
                        ? 'Almost! Line 05 is a follow-on read from the attacker. Check which line shows the very first jump to ASN 14061.'
                        : 'That line is normal activity from Maya’s original network (ASN 7922). Look where the same SID jumps networks.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs leading-relaxed">
                  <div className="space-y-1">
                    <p className="font-semibold text-rose-600 dark:text-rose-400">
                      How It Was Done
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">{spotLeakLens.howDone}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                      How to Protect
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">{spotLeakLens.howProtect}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
