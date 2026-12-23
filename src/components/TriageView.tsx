import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { TRIAGE_SAMPLES } from '../data/triage';
import { TriageClassification, TriageState } from '../types/academy';

interface TriageViewProps {
  state: TriageState;
  onClassify: (sampleId: string, classification: TriageClassification) => void;
  onReset: () => void;
}

const CLASSIFICATION_OPTIONS: {
  value: TriageClassification;
  label: string;
  icon: typeof ShieldCheck;
  activeClass: string;
}[] = [
  {
    value: 'benign',
    label: 'Benign',
    icon: ShieldCheck,
    activeClass: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300',
  },
  {
    value: 'suspicious',
    label: 'Suspicious',
    icon: AlertTriangle,
    activeClass: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
  },
  {
    value: 'critical',
    label: 'Critical Compromise',
    icon: ShieldAlert,
    activeClass: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
  },
];

export function TriageView({ state, onClassify, onReset }: TriageViewProps) {
  const revealedCount = Object.keys(state.revealed).length;

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-[#1e293b]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-cyan-400">
            Log Triage Drill · {revealedCount}/3 classified
            {revealedCount > 0 && ` · ${state.score}% accuracy`}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Spot Session-Theft Indicators in Logs
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-400 leading-relaxed">
            Review each sanitized JSON event and classify its severity. Instant feedback highlights the exact fields that reveal normal sign-ins, session replay anomalies, or active cookie theft.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#1e293b] text-sm font-medium text-slate-300 hover:bg-slate-800/50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset drill</span>
        </button>
      </section>

      <div className="space-y-6">
        {TRIAGE_SAMPLES.map((sample) => {
          const selected = state.answers[sample.id];
          const isRevealed = Boolean(state.revealed[sample.id]);
          const isCorrect = isRevealed && selected === sample.expected;
          const highlightMap = new Map(sample.highlights.map((h) => [h.lineNumber, h]));

          return (
            <article
              key={sample.id}
              className={`rounded-2xl border p-5 sm:p-6 space-y-5 transition-colors ${
                isRevealed
                  ? isCorrect
                    ? 'border-emerald-500/35 bg-[#0f1522]'
                    : 'border-rose-500/40 bg-[#0f1522]'
                  : 'border-[#1e293b] bg-[#0f1522]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono text-cyan-400">{sample.filename}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sample.source}</span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-100">{sample.title}</h2>
                  <p className="text-sm text-slate-400">{sample.context}</p>
                </div>

                {isRevealed && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 pt-0.5 ${
                      isCorrect ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Review indicators</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* Sanitized JSON Log Viewer */}
              <div className="rounded-xl border border-[#1e293b] bg-[#080c12] overflow-x-auto">
                <pre className="py-3 text-xs sm:text-[13px] leading-6 font-mono min-w-[540px]">
                  {sample.jsonLines.map((line, i) => {
                    const lineNum = i + 1;
                    const highlight = isRevealed ? highlightMap.get(lineNum) : undefined;
                    const lineBg = highlight
                      ? highlight.severity === 'safe'
                        ? 'bg-emerald-500/12 text-emerald-200'
                        : highlight.severity === 'warning'
                          ? 'bg-amber-500/12 text-amber-200'
                          : 'bg-rose-500/15 text-rose-200'
                      : 'text-slate-300';

                    const numColor = highlight
                      ? highlight.severity === 'safe'
                        ? 'text-emerald-400'
                        : highlight.severity === 'warning'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      : 'text-slate-600';

                    return (
                      <div key={lineNum} className={`flex px-4 ${lineBg}`}>
                        <span
                          aria-hidden="true"
                          className={`select-none w-8 shrink-0 text-right pr-4 tabular-nums ${numColor}`}
                        >
                          {lineNum}
                        </span>
                        <code className="flex-1 whitespace-pre">{line}</code>
                      </div>
                    );
                  })}
                </pre>
              </div>

              {/* Classification Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CLASSIFICATION_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = selected === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onClassify(sample.id, opt.value)}
                      aria-pressed={active}
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? opt.activeClass
                          : 'border-[#1e293b] bg-[#0b0f17] text-slate-300 hover:border-slate-600 hover:text-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Instant Field-Level Feedback */}
              {isRevealed && (
                <div className="rounded-xl border border-[#1e293b] bg-[#0b0f17] p-4 space-y-4">
                  <div className="space-y-1">
                    <p
                      className={`text-sm font-semibold ${
                        sample.expected === 'benign'
                          ? 'text-emerald-400'
                          : sample.expected === 'suspicious'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                      }`}
                    >
                      {sample.summaryVerdict}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      <span className="font-medium text-slate-100">Recommended action: </span>
                      {sample.recommendedAction}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-400">Highlighted log indicators</p>
                    <ul className="space-y-1.5">
                      {sample.highlights.map((h) => (
                        <li key={h.lineNumber} className="flex items-start gap-2.5 text-xs leading-relaxed">
                          <span
                            className={`font-mono shrink-0 tabular-nums pt-0.5 ${
                              h.severity === 'safe'
                                ? 'text-emerald-400'
                                : h.severity === 'warning'
                                  ? 'text-amber-400'
                                  : 'text-rose-400'
                            }`}
                          >
                            L{h.lineNumber}
                          </span>
                          <span className="text-slate-300">{h.note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
