import { useEffect, useRef } from 'react';
import { BookOpen, X } from 'lucide-react';
import { GLOSSARY_TERMS } from '../../data/redesign';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function GlossaryDrawer({ open, onClose }: GlossaryDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close glossary"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/45 dark:bg-slate-950/65 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 w-full max-w-md h-full bg-[#f8fafc] dark:bg-[#0f172a] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        <div className="px-5 sm:px-6 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#141e33]/95 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
            <h2
              id="glossary-drawer-title"
              className="text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 truncate"
            >
              Session Security Glossary
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close glossary drawer"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pb-1">
            Seven core terms explained in plain English—with how attackers abuse each one and what stops it.
          </p>

          {GLOSSARY_TERMS.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-4 space-y-2.5"
            >
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  {item.term}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.definition}
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px] leading-relaxed">
                <div className="flex items-start gap-2">
                  <span className="inline-block shrink-0 px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-900/70 font-medium text-rose-700 dark:text-rose-300">
                    How it&apos;s abused
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 pt-0.5">
                    {item.abused}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="inline-block shrink-0 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-900/70 font-medium text-emerald-700 dark:text-emerald-300">
                    How to defend
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 pt-0.5">
                    {item.defend}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="px-5 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#141e33]/90 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          <span>Press Esc or tap outside to close</span>
          <span className="font-mono tabular-nums">{GLOSSARY_TERMS.length} terms</span>
        </div>
      </aside>
    </div>
  );
}
