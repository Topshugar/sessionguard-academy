import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { IR_STEPS, evaluateIrOrder } from '../../data/labs';
import { LabCState } from '../../types/academy';

interface IrOrderSorterLabProps {
  state: LabCState;
  onReorder: (newOrder: string[]) => void;
  onSubmit: () => void;
  onScramble: () => void;
  onShowOptimal: () => void;
}

export function IrOrderSorterLab({
  state,
  onReorder,
  onSubmit,
  onScramble,
  onShowOptimal,
}: IrOrderSorterLabProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const evaluation = evaluateIrOrder(state.order);

  function moveStep(from: number, to: number) {
    if (to < 0 || to >= state.order.length || from === to) return;
    const next = [...state.order];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onReorder(next);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-50">
            Lab C: Incident Response Order Sorter
          </h2>
          <p className="text-sm text-slate-400">
            An alert confirms an active infostealer stole a user’s session cookies. Drag or tap the arrows to put these five containment steps in the optimal order.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs text-slate-400 tabular-nums">
          <span>Attempts: {state.attempts}</span>
          {state.submitted && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={
                  evaluation.score === 100
                    ? 'text-emerald-400 font-medium'
                    : 'text-amber-400 font-medium'
                }
              >
                {evaluation.correctPositions}/5 exact
              </span>
            </>
          )}
        </div>
      </div>

      {/* Warning banner when password reset precedes session revocation */}
      {state.submitted && evaluation.passwordBeforeRevoke && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-rose-300">
              Critical sequence risk: Password reset placed before session revocation
            </p>
            <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
              Resetting a password only blocks future logins. Active session cookies and OAuth refresh tokens stay valid in cloud apps, allowing the attacker to remain logged in, create mailbox forwarding rules, or register rogue MFA methods while you assume the account is safe.
            </p>
          </div>
        </div>
      )}

      {/* Draggable / Tappable Steps */}
      <ol className="space-y-2.5" aria-label="Incident response containment sequence">
        {state.order.map((stepId, idx) => {
          const step = IR_STEPS.find((s) => s.id === stepId);
          if (!step) return null;
          const isExact = state.submitted && step.correctRank === idx + 1;
          const isMisplaced = state.submitted && step.correctRank !== idx + 1;
          const isDragging = dragIndex === idx;
          const isOver = overIndex === idx && dragIndex !== null && dragIndex !== idx;

          return (
            <li
              key={step.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                setOverIndex(idx);
              }}
              onDragLeave={() => setOverIndex(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null) {
                  moveStep(dragIndex, idx);
                }
                setDragIndex(null);
                setOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
              className={`rounded-xl border p-4 transition-colors ${
                isDragging
                  ? 'opacity-50 border-cyan-400/60 bg-[#131c2e]'
                  : isOver
                    ? 'border-cyan-400 bg-cyan-500/10'
                    : isExact
                      ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                      : isMisplaced
                        ? 'border-rose-500/40 bg-rose-500/[0.06]'
                        : 'border-[#1e293b] bg-[#0f1522] hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex items-center gap-2 shrink-0 pt-0.5">
                  <GripVertical
                    aria-hidden="true"
                    className="hidden sm:block w-4 h-4 text-slate-500 cursor-grab"
                  />
                  <span className="w-7 h-7 rounded-lg bg-[#0b0f17] border border-[#1e293b] flex items-center justify-center font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                    {idx + 1}
                  </span>
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-100">{step.title}</p>
                    {state.submitted && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          isExact ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isExact ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Correct ({step.windowLabel})</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Target step #{step.correctRank}</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.shortDetail}</p>
                  {state.submitted && (
                    <p className="text-xs text-slate-300 leading-relaxed pt-1.5">
                      {step.rationale}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStep(idx, idx - 1)}
                    aria-label={`Move ${step.title} up`}
                    className="w-9 h-9 rounded-md border border-[#1e293b] bg-[#0b0f17] flex items-center justify-center text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === state.order.length - 1}
                    onClick={() => moveStep(idx, idx + 1)}
                    aria-label={`Move ${step.title} down`}
                    className="w-9 h-9 rounded-md border border-[#1e293b] bg-[#0b0f17] flex items-center justify-center text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {state.submitted && evaluation.score === 100 && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-emerald-300">
              Optimal session-first containment order verified (100%)
            </p>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Isolating the host stops ongoing exfiltration, revoking active sessions immediately kills stolen cookies and refresh tokens before password resets, and auditing persistence ensures the attacker cannot sneak back in via inbox rules or OAuth grants.
            </p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={onSubmit}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-cyan-400 text-[#0b0f17] text-sm font-semibold hover:bg-cyan-300 transition-colors whitespace-nowrap"
        >
          <span>Check Order</span>
        </button>

        <button
          type="button"
          onClick={onShowOptimal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
        >
          <span>Show Optimal Order</span>
        </button>

        <button
          type="button"
          onClick={onScramble}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#1e293b] text-sm font-medium text-slate-300 hover:bg-slate-800/50 transition-colors whitespace-nowrap"
        >
          <Shuffle className="w-4 h-4" />
          <span>Scramble Again</span>
        </button>
      </div>
    </div>
  );
}
