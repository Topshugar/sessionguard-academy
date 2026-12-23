import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  evaluateCommentConcept,
  evaluateSqlInputConcept,
} from '../../data/ethicalHacking';

interface SqliXssSandboxProps {
  defenseTested: boolean;
  onMarkDefenseTested: () => void;
}

export function SqliXssSandbox({
  defenseTested,
  onMarkDefenseTested,
}: SqliXssSandboxProps) {
  const [username, setUsername] = useState("alex.parker");
  const [comment, setComment] = useState('Great walkthrough on cookie hardening!');
  const [defenseEnabled, setDefenseEnabled] = useState(false);

  const sqlResult = evaluateSqlInputConcept(username, defenseEnabled);
  const commentResult = evaluateCommentConcept(comment, defenseEnabled);

  function handleToggleDefense() {
    const next = !defenseEnabled;
    setDefenseEnabled(next);
    if (next) {
      onMarkDefenseTested();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-50">
              Mock SQLi &amp; XSS Sandbox
            </h2>
            {defenseTested && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified</span>
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 max-w-2xl">
            Both fields run on pure client-side string modeling—no real database and no raw HTML execution. Toggle defenses to compare unsafe concatenation against parameterized binding and output encoding.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleDefense}
          aria-pressed={defenseEnabled}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
            defenseEnabled
              ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
          }`}
        >
          {defenseEnabled ? (
            <>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Parameterized / Encoding: ON</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Enable Parameterized Query / Output Encoding</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Mock SQL Login Box */}
        <div className="rounded-xl border border-[#1e293b] bg-[#0f1522] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Mock Login Query Builder
                </h3>
                <p className="text-xs text-slate-400">
                  Type a username (try adding a quote character like <code className="font-mono text-slate-300">&apos;</code>) to see how query parsing reacts.
                </p>
              </div>
              <span
                className={`text-xs font-medium shrink-0 ${
                  sqlResult.outcome === 'blocked'
                    ? 'text-emerald-400'
                    : sqlResult.outcome === 'exposed'
                      ? 'text-rose-400'
                      : 'text-slate-400'
                }`}
              >
                {sqlResult.outcome === 'blocked'
                  ? 'Protected'
                  : sqlResult.outcome === 'exposed'
                    ? 'Syntax break'
                    : 'Normal'}
              </span>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mock-sql-input" className="text-xs font-medium text-slate-300">
                Simulated username input
              </label>
              <input
                id="mock-sql-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter a sample username"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#1e293b] bg-[#0b0f17] font-mono text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-slate-400">
                {defenseEnabled ? 'Parameterized query preview' : 'Unsafe concatenated query preview'}
              </p>
              <pre
                className={`rounded-lg border p-3.5 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap break-all ${
                  sqlResult.outcome === 'blocked'
                    ? 'border-emerald-500/35 bg-[#080c12] text-emerald-200'
                    : sqlResult.outcome === 'exposed'
                      ? 'border-rose-500/40 bg-rose-500/[0.06] text-rose-200'
                      : 'border-[#1e293b] bg-[#080c12] text-slate-300'
                }`}
              >
                {sqlResult.queryPreview}
              </pre>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs leading-relaxed text-slate-300 pt-2 border-t border-[#1e293b]">
            {sqlResult.outcome === 'blocked' ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : sqlResult.outcome === 'exposed' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            )}
            <span>{sqlResult.summary}</span>
          </div>
        </div>

        {/* Mock XSS Comment Preview */}
        <div className="rounded-xl border border-[#1e293b] bg-[#0f1522] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Mock Comment DOM Preview
                </h3>
                <p className="text-xs text-slate-400">
                  Type a comment (try adding angle brackets like <code className="font-mono text-slate-300">&lt;b&gt;</code>) to see raw sink vs. encoded text.
                </p>
              </div>
              <span
                className={`text-xs font-medium shrink-0 ${
                  commentResult.outcome === 'blocked'
                    ? 'text-emerald-400'
                    : commentResult.outcome === 'exposed'
                      ? 'text-rose-400'
                      : 'text-slate-400'
                }`}
              >
                {commentResult.outcome === 'blocked'
                  ? 'Encoded'
                  : commentResult.outcome === 'exposed'
                    ? 'Markup risk'
                    : 'Plain text'}
              </span>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mock-xss-input" className="text-xs font-medium text-slate-300">
                Simulated comment input
              </label>
              <input
                id="mock-xss-input"
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a sample comment"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#1e293b] bg-[#0b0f17] font-mono text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-slate-400">
                {defenseEnabled ? 'Context-encoded HTML output' : 'Unsafe raw DOM string preview'}
              </p>
              <pre
                className={`rounded-lg border p-3.5 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap break-all ${
                  commentResult.outcome === 'blocked'
                    ? 'border-emerald-500/35 bg-[#080c12] text-emerald-200'
                    : commentResult.outcome === 'exposed'
                      ? 'border-rose-500/40 bg-rose-500/[0.06] text-rose-200'
                      : 'border-[#1e293b] bg-[#080c12] text-slate-300'
                }`}
              >
                {commentResult.domPreview}
              </pre>
            </div>

            <div className="rounded-lg border border-[#1e293b] bg-[#0b0f17] p-3 space-y-1">
              <p className="text-[11px] text-slate-500">
                Safe rendered preview (always escaped in this sandbox)
              </p>
              <p className="text-sm text-slate-200 break-words">
                {commentResult.renderedText || '(empty comment)'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs leading-relaxed text-slate-300 pt-2 border-t border-[#1e293b]">
            {commentResult.outcome === 'blocked' ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : commentResult.outcome === 'exposed' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            )}
            <span>{commentResult.summary}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
