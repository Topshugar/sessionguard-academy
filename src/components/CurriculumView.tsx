import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { NavRoute } from '../types/academy';
import { SessionFlowDiagram } from './SessionFlowDiagram';

interface CurriculumViewProps {
  completedModules: string[];
  onToggleModule: (moduleId: string) => void;
  onNavigate: (route: NavRoute, labTab?: 'cookie' | 'extensions' | 'ir') => void;
}

export function CurriculumView({
  completedModules,
  onToggleModule,
  onNavigate,
}: CurriculumViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = CURRICULUM_MODULES[activeIndex];
  const isCompleted = completedModules.includes(current.id);

  return (
    <div className="space-y-8">
      {/* Header & Overview */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 pb-6 border-b border-[#1e293b]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-cyan-400">
            Core Curriculum · 4 defensive modules · {completedModules.length}/4 completed
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Defending Against Infostealers &amp; Session Theft
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-400 leading-relaxed">
            Work through four concise briefings explaining how modern session hijacking operates on endpoints and browsers, and which layered controls neutralize it.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('labs', 'cookie')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-cyan-400 text-[#0b0f17] text-sm font-semibold hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>Open Interactive Labs</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Module Selector Grid */}
      <section aria-label="Course modules" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {CURRICULUM_MODULES.map((mod, idx) => {
          const done = completedModules.includes(mod.id);
          const selected = idx === activeIndex;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`text-left rounded-xl border p-4 transition-colors duration-150 flex flex-col justify-between gap-3 min-h-[104px] ${
                selected
                  ? 'border-cyan-400/70 bg-cyan-500/[0.07]'
                  : 'border-[#1e293b] bg-[#0f1522] hover:border-slate-700 hover:bg-[#131b2b]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  Module {mod.number}
                </span>
                {done ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Done
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">{mod.readTime}</span>
                )}
              </div>
              <p
                className={`text-sm font-medium leading-snug ${
                  selected ? 'text-slate-50' : 'text-slate-200'
                }`}
              >
                {mod.shortTitle}
              </p>
            </button>
          );
        })}
      </section>

      {/* Active Module Detail */}
      <article className="rounded-2xl border border-[#1e293b] bg-[#0f1522]/70 p-5 sm:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-[#1e293b]">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-mono text-cyan-400">Module {current.number}</span>
              <span aria-hidden="true">·</span>
              <span>{current.readTime}</span>
              <span aria-hidden="true">·</span>
              <span className={isCompleted ? 'text-emerald-400' : 'text-slate-400'}>
                {isCompleted ? 'Completed' : 'In progress'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
              {current.title}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              {current.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleModule(current.id)}
            aria-pressed={isCompleted}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
                : 'border-[#1e293b] bg-[#0b0f17] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Marked complete</span>
              </>
            ) : (
              <>
                <Circle className="w-4 h-4 text-slate-500" />
                <span>Mark complete</span>
              </>
            )}
          </button>
        </div>

        {/* Core Concepts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {current.coreConcepts.map((concept) => (
            <div key={concept.heading} className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-100">{concept.heading}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{concept.body}</p>
            </div>
          ))}
        </div>

        {/* Interactive Diagram for Module 1 */}
        {current.id === 'm1' && <SessionFlowDiagram />}

        {/* What Goes Wrong vs How Defenders Stop It */}
        <section className="space-y-4">
          <h3 className="text-base font-semibold text-slate-100">
            What Goes Wrong vs. How Defenders Stop It
          </h3>

          <div className="divide-y divide-[#1e293b] border border-[#1e293b] rounded-xl overflow-hidden bg-[#0b0f17]">
            {current.comparisons.map((row) => (
              <div
                key={row.topic}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 sm:p-5"
              >
                <div className="md:col-span-3">
                  <p className="text-sm font-medium text-slate-100">{row.topic}</p>
                </div>
                <div className="md:col-span-4 space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>What goes wrong</span>
                  </p>
                  <p className="text-sm text-slate-400 leading-relaxed">{row.goesWrong}</p>
                </div>
                <div className="md:col-span-5 space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>How defenders stop it</span>
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">{row.defenderStop}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Key Takeaways */}
        <section className="space-y-3 pt-2">
          <h3 className="text-base font-semibold text-slate-100">Key Takeaways</h3>
          <ul className="space-y-2.5">
            {current.takeaways.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Bottom Navigation & Related Lab */}
        <div className="pt-6 border-t border-[#1e293b] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#1e293b] text-sm font-medium text-slate-300 hover:bg-slate-800/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={activeIndex === CURRICULUM_MODULES.length - 1}
              onClick={() =>
                setActiveIndex((prev) => Math.min(CURRICULUM_MODULES.length - 1, prev + 1))
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#1e293b] text-sm font-medium text-slate-300 hover:bg-slate-800/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {current.relatedLab && (
            <button
              type="button"
              onClick={() =>
                onNavigate(current.relatedLab!.route, current.relatedLab!.labTab)
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-sm font-medium text-cyan-300 hover:bg-cyan-500/20 transition-colors whitespace-nowrap"
            >
              <span>{current.relatedLab.label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
