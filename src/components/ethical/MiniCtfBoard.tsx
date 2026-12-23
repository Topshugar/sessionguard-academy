import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Flag,
  HelpCircle,
  KeyRound,
  XCircle,
} from 'lucide-react';
import { CTF_CHALLENGES, simpleHash } from '../../data/ethicalHacking';

interface MiniCtfBoardProps {
  foundFlags: string[];
  onFlagFound: (challengeId: string) => void;
}

export function MiniCtfBoard({ foundFlags, onFlagFound }: MiniCtfBoardProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [decodedPreview, setDecodedPreview] = useState<Record<string, string>>({});

  function handleSubmit(e: FormEvent, challengeId: string, expectedHash: string) {
    e.preventDefault();
    const submitted = (inputs[challengeId] ?? '').trim();
    if (!submitted) {
      setErrors((prev) => ({ ...prev, [challengeId]: 'Enter a flag value first.' }));
      return;
    }

    if (simpleHash(submitted) === expectedHash) {
      setErrors((prev) => ({ ...prev, [challengeId]: '' }));
      onFlagFound(challengeId);
    } else {
      setErrors((prev) => ({
        ...prev,
        [challengeId]: 'Not quite—check the artifact carefully and match the SGA{...} format.',
      }));
    }
  }

  function handleDecodeBase64(challengeId: string, encoded: string) {
    try {
      const decoded = atob(encoded);
      setDecodedPreview((prev) => ({ ...prev, [challengeId]: decoded }));
    } catch {
      setDecodedPreview((prev) => ({
        ...prev,
        [challengeId]: 'Unable to decode sample string.',
      }));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-50">
            Mini CTF Challenge Board
          </h2>
          <p className="text-sm text-slate-400">
            Three beginner inspection puzzles covering encoding mistakes, client-side secrets, and exposed HTTP headers. Progress saves locally.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-300 tabular-nums shrink-0">
          <Flag className="w-4 h-4 text-cyan-400" />
          <span>{foundFlags.length}/{CTF_CHALLENGES.length} flags captured</span>
        </div>
      </div>

      <div className="space-y-5">
        {CTF_CHALLENGES.map((challenge) => {
          const solved = foundFlags.includes(challenge.id);
          const error = errors[challenge.id];
          const hintVisible = Boolean(hintsOpen[challenge.id]);
          const decoded = decodedPreview[challenge.id];

          return (
            <article
              key={challenge.id}
              className={`rounded-xl border p-5 space-y-4 transition-colors ${
                solved
                  ? 'border-emerald-500/40 bg-emerald-500/[0.04]'
                  : 'border-[#1e293b] bg-[#0f1522]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono text-cyan-400">Challenge {challenge.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{challenge.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{challenge.difficulty}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-100">{challenge.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{challenge.prompt}</p>
                </div>

                {solved && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 shrink-0 pt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Captured</span>
                  </span>
                )}
              </div>

              {/* Artifact Viewer */}
              <div className="rounded-lg border border-[#1e293b] bg-[#080c12] overflow-hidden">
                <div className="px-3.5 py-2 border-b border-[#1e293b] flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="font-mono">{challenge.artifactLabel}</span>
                  <span className="text-slate-500">Dummy artifact</span>
                </div>
                <pre className="p-3.5 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-200 overflow-x-auto whitespace-pre-wrap break-all">
                  {challenge.artifactContent}
                </pre>
              </div>

              {/* Optional Safe Helper + Hint */}
              <div className="flex flex-wrap items-center gap-2.5">
                {challenge.helperActionLabel && (
                  <button
                    type="button"
                    onClick={() => handleDecodeBase64(challenge.id, challenge.artifactContent)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{challenge.helperActionLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setHintsOpen((prev) => ({ ...prev, [challenge.id]: !prev[challenge.id] }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#1e293b] bg-[#0b0f17] text-xs font-medium text-slate-300 hover:bg-slate-800/50 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  <span>{hintVisible ? 'Hide hint' : 'Show hint'}</span>
                </button>
              </div>

              {decoded && (
                <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/[0.06] px-3.5 py-2.5 font-mono text-xs text-cyan-200">
                  Decoded output: {decoded}
                </div>
              )}

              {hintVisible && (
                <p className="text-xs text-amber-200/90 leading-relaxed">
                  Hint: {challenge.hint}
                </p>
              )}

              {/* Flag Submission Form */}
              {!solved ? (
                <form
                  onSubmit={(e) => handleSubmit(e, challenge.id, challenge.flagHash)}
                  className="flex flex-col sm:flex-row gap-2.5 pt-1"
                >
                  <label htmlFor={`flag-${challenge.id}`} className="sr-only">
                    Flag for {challenge.title}
                  </label>
                  <input
                    id={`flag-${challenge.id}`}
                    type="text"
                    value={inputs[challenge.id] ?? ''}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [challenge.id]: e.target.value }))
                    }
                    placeholder="SGA{...}"
                    className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#1e293b] bg-[#0b0f17] font-mono text-sm text-slate-100 placeholder:text-slate-500"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[44px] rounded-lg bg-cyan-400 text-[#0b0f17] text-sm font-semibold hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    Submit Flag
                  </button>
                </form>
              ) : (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-100 leading-relaxed space-y-1">
                  <p className="font-semibold text-emerald-300">Why this matters for defenders</p>
                  <p>{challenge.lesson}</p>
                </div>
              )}

              {error && !solved && (
                <p className="inline-flex items-center gap-1.5 text-xs text-rose-400">
                  <XCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{error}</span>
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
