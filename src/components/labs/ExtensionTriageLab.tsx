import { CheckCircle2, RotateCcw, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { EXTENSION_CARDS } from '../../data/labs';
import { ExtensionDecision, LabBState } from '../../types/academy';

interface ExtensionTriageLabProps {
  state: LabBState;
  onDecide: (id: string, decision: ExtensionDecision) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function ExtensionTriageLab({
  state,
  onDecide,
  onSubmit,
  onReset,
}: ExtensionTriageLabProps) {
  const answeredCount = Object.keys(state.decisions).length;
  const allAnswered = answeredCount === EXTENSION_CARDS.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-50">
            Lab B: Browser Extension Risk Triage
          </h2>
          <p className="text-sm text-slate-400">
            Inspect each extension’s requested manifest permissions and decide whether to Allow or Block it on corporate managed browsers.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs text-slate-400 tabular-nums">
          <span>{answeredCount}/4 decided</span>
          {state.submitted && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={
                  state.score === 100
                    ? 'text-emerald-400 font-medium'
                    : state.score >= 75
                      ? 'text-amber-400 font-medium'
                      : 'text-rose-400 font-medium'
                }
              >
                Score: {state.score}%
              </span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXTENSION_CARDS.map((card) => {
          const decision = state.decisions[card.id];
          const isCorrect = state.submitted && decision === card.correctDecision;
          const isWrong = state.submitted && decision !== card.correctDecision;

          return (
            <div
              key={card.id}
              className={`rounded-xl border p-5 flex flex-col justify-between gap-5 transition-colors ${
                isCorrect
                  ? 'border-emerald-500/40 bg-emerald-500/[0.04]'
                  : isWrong
                    ? 'border-rose-500/45 bg-rose-500/[0.05]'
                    : 'border-[#1e293b] bg-[#0f1522]'
              }`}
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>{card.category}</span>
                    <span className="font-mono">v{card.version}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-100">{card.name}</h3>
                  <p className="text-xs text-slate-400">
                    {card.publisher} · {card.userCount}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed pt-1">
                    {card.description}
                  </p>
                </div>

                {/* Permission Manifest */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-400">Requested permissions</p>
                  <div className="divide-y divide-[#1e293b] rounded-lg border border-[#1e293b] bg-[#0b0f17]">
                    {card.permissions.map((perm) => (
                      <div key={perm.name} className="p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <code className="font-mono text-xs text-slate-200 break-all">
                            {perm.name}
                          </code>
                          <span
                            className={`text-[11px] font-medium shrink-0 ${
                              perm.risk === 'high'
                                ? 'text-rose-400'
                                : perm.risk === 'medium'
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                            }`}
                          >
                            {perm.risk === 'high'
                              ? 'High risk'
                              : perm.risk === 'medium'
                                ? 'Moderate'
                                : 'Scoped'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{perm.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons & Verdict */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={state.submitted}
                    onClick={() => onDecide(card.id, 'allow')}
                    aria-pressed={decision === 'allow'}
                    className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] rounded-lg border text-sm font-medium transition-colors disabled:cursor-default ${
                      decision === 'allow'
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                        : 'border-[#1e293b] bg-[#0b0f17] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Allow</span>
                  </button>
                  <button
                    type="button"
                    disabled={state.submitted}
                    onClick={() => onDecide(card.id, 'block')}
                    aria-pressed={decision === 'block'}
                    className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[44px] rounded-lg border text-sm font-medium transition-colors disabled:cursor-default ${
                      decision === 'block'
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                        : 'border-[#1e293b] bg-[#0b0f17] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>Block</span>
                  </button>
                </div>

                {state.submitted && (
                  <div
                    className={`rounded-lg border p-3 text-xs leading-relaxed space-y-1 ${
                      isCorrect
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                        : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                    }`}
                  >
                    <p className="inline-flex items-center gap-1.5 font-semibold">
                      {isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      )}
                      <span>{card.verdictTitle}</span>
                    </p>
                    <p className="text-slate-300">{card.verdictExplanation}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={!allAnswered || state.submitted}
            onClick={onSubmit}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-cyan-400 text-[#0b0f17] text-sm font-semibold hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <span>Check Triage Decisions</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#1e293b] text-sm font-medium text-slate-300 hover:bg-slate-800/50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset drill</span>
          </button>
        </div>

        {state.submitted && (
          <p className="text-sm text-slate-300 tabular-nums">
            Final score:{' '}
            <span className={state.score === 100 ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
              {state.score}%
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
