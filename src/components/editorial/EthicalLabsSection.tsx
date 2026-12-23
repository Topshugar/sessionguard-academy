import { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  ETHICAL_LAB_LENSES,
  ROLE_LENS_OPTIONS,
  SIMPLE_MOCK_ORDERS,
} from '../../data/redesign';
import { ControlMode, RoleLens } from '../../lib/redesignStorage';

interface EthicalLabsSectionProps {
  roleLens: RoleLens;
  controlMode: ControlMode;
}

export function EthicalLabsSection({ roleLens, controlMode }: EthicalLabsSectionProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<number>(102);
  const [apiFixed, setApiFixed] = useState(controlMode === 'after');

  const [loginName, setLoginName] = useState('maya.lin');
  const [codeFixed, setCodeFixed] = useState(controlMode === 'after');

  useEffect(() => {
    setApiFixed(controlMode === 'after');
    setCodeFixed(controlMode === 'after');
  }, [controlMode]);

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

  return (
    <section id="labs" className="py-16 sm:py-24 scroll-mt-20">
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
                <div className="space-y-1">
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
                      className={`px-3.5 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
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
                  onClick={() => setApiFixed((prev) => !prev)}
                  aria-pressed={apiFixed}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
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
                <div className="space-y-1">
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
                  onClick={() => setCodeFixed((prev) => !prev)}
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
      </div>
    </section>
  );
}
