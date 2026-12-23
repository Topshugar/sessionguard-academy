import { useState } from 'react';
import { Check, CheckSquare, Copy, Printer, Square } from 'lucide-react';
import { CHECKLIST_SECTIONS, formatChecklistAsMarkdown } from '../data/cheatsheets';

interface CheatsheetsViewProps {
  checkedItems: Record<string, boolean>;
  onToggleCheck: (itemId: string) => void;
}

export function CheatsheetsView({ checkedItems, onToggleCheck }: CheatsheetsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopyMarkdown(sectionId: string) {
    const section = CHECKLIST_SECTIONS.find((s) => s.id === sectionId);
    if (!section) return;
    const markdown = formatChecklistAsMarkdown(section);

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

    setCopiedId(sectionId);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === sectionId ? null : prev));
    }, 2000);
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-[#1e293b]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-cyan-400">
            Reference Guides · Printable · One-click Markdown export
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Defender Checklists &amp; Runbooks
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-400 leading-relaxed">
            Use these operational checklists during hardening sprints or incident triage. Checkboxes save locally and copy cleanly into tickets, wikis, or runbook repos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#1e293b] bg-[#0f1522] text-sm font-medium text-slate-200 hover:bg-slate-800/60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Printer className="w-4 h-4 text-cyan-400" />
          <span>Print Runbooks</span>
        </button>
      </section>

      <div className="space-y-6">
        {CHECKLIST_SECTIONS.map((section) => {
          const completedCount = section.items.filter((i) => checkedItems[i.id]).length;
          const isCopied = copiedId === section.id;

          return (
            <section
              key={section.id}
              className="print-card rounded-2xl border border-[#1e293b] bg-[#0f1522] p-5 sm:p-7 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-[#1e293b]">
                <div className="space-y-1 max-w-2xl">
                  <p className="print-muted text-xs text-slate-400 tabular-nums">
                    {section.audience} · {completedCount}/{section.items.length} checked
                  </p>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-50">
                    {section.title}
                  </h2>
                  <p className="print-muted text-sm text-slate-400 leading-relaxed">
                    {section.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyMarkdown(section.id)}
                  className={`no-print inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isCopied
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                      : 'border-[#1e293b] bg-[#0b0f17] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied Markdown</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy as Markdown</span>
                    </>
                  )}
                </button>
              </div>

              <ul className="divide-y divide-[#1e293b]">
                {section.items.map((item) => {
                  const checked = Boolean(checkedItems[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onToggleCheck(item.id)}
                        aria-pressed={checked}
                        className="w-full py-3.5 px-2 -mx-2 rounded-lg text-left flex items-start gap-3 hover:bg-slate-800/30 transition-colors min-h-[44px]"
                      >
                        {checked ? (
                          <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5 min-w-0">
                          <p
                            className={`text-sm font-medium leading-snug ${
                              checked ? 'text-slate-400 line-through' : 'text-slate-100'
                            }`}
                          >
                            {item.text}
                          </p>
                          <p className="print-muted text-xs text-slate-400 leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
