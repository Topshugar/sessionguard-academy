import { AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { BEFORE_AFTER_ITEMS } from '../../data/redesign';
import { ControlMode } from '../../lib/redesignStorage';

interface BeforeAfterToggleProps {
  mode: ControlMode;
  onChangeMode: (next: ControlMode) => void;
  onResetDemo: () => void;
}

export function BeforeAfterToggle({
  mode,
  onChangeMode,
  onResetDemo,
}: BeforeAfterToggleProps) {
  const isAfter = mode === 'after';

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Session control comparison"
          className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isAfter}
            onClick={() => onChangeMode('before')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap ${
              !isAfter
                ? 'bg-white text-rose-600 shadow-sm dark:bg-[#141e33] dark:text-rose-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Before (Unprotected)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAfter}
            onClick={() => onChangeMode('after')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap ${
              isAfter
                ? 'bg-white text-emerald-700 shadow-sm dark:bg-[#141e33] dark:text-emerald-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            After (Session-Aware)
          </button>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>Reset Demo</span>
        </button>
      </div>

      {/* Single 4-Card Comparison Grid */}
      <div
        key={mode}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 transition-all duration-200"
      >
        {BEFORE_AFTER_ITEMS.map((item) => (
          <div
            key={item.id}
            className={`rounded-xl border p-4 space-y-1.5 transition-all duration-200 ${
              isAfter
                ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-700/80 dark:bg-emerald-950/30'
                : 'border-rose-200 bg-rose-50/55 dark:border-rose-900/70 dark:bg-rose-950/20'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
              <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
                  isAfter
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isAfter ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Protected</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Unprotected</span>
                  </>
                )}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              {isAfter ? item.afterTitle : item.beforeTitle}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isAfter ? item.afterDetail : item.beforeDetail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
