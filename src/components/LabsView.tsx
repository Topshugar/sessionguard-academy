import { CheckCircle2, Cookie, ListOrdered, Puzzle } from 'lucide-react';
import { AcademyProgress, ExtensionDecision, LabAState } from '../types/academy';
import { CookieInspectorLab } from './labs/CookieInspectorLab';
import { ExtensionTriageLab } from './labs/ExtensionTriageLab';
import { IrOrderSorterLab } from './labs/IrOrderSorterLab';

export type LabTabId = 'cookie' | 'extensions' | 'ir';

interface LabsViewProps {
  activeTab: LabTabId;
  onSelectTab: (tab: LabTabId) => void;
  progress: AcademyProgress;
  onUpdateLabA: (next: Partial<Pick<LabAState, 'httpOnly' | 'secure' | 'sameSite' | 'maxAge'>>) => void;
  onDecideExtension: (id: string, decision: ExtensionDecision) => void;
  onSubmitExtensions: () => void;
  onResetExtensions: () => void;
  onReorderIr: (newOrder: string[]) => void;
  onSubmitIr: () => void;
  onScrambleIr: () => void;
  onShowOptimalIr: () => void;
}

export function LabsView({
  activeTab,
  onSelectTab,
  progress,
  onUpdateLabA,
  onDecideExtension,
  onSubmitExtensions,
  onResetExtensions,
  onReorderIr,
  onSubmitIr,
  onScrambleIr,
  onShowOptimalIr,
}: LabsViewProps) {
  const tabs: {
    id: LabTabId;
    label: string;
    shortLabel: string;
    icon: typeof Cookie;
    status: string;
    done: boolean;
  }[] = [
    {
      id: 'cookie',
      label: 'Cookie Inspector',
      shortLabel: 'Cookies',
      icon: Cookie,
      status: `${progress.labA.bestScore}% best`,
      done: progress.labA.completed,
    },
    {
      id: 'extensions',
      label: 'Extension Triage',
      shortLabel: 'Extensions',
      icon: Puzzle,
      status: progress.labB.submitted ? `${progress.labB.score}%` : '4 cards',
      done: progress.labB.submitted && progress.labB.score >= 75,
    },
    {
      id: 'ir',
      label: 'IR Order Sorter',
      shortLabel: 'IR Order',
      icon: ListOrdered,
      status: progress.labC.submitted ? `${progress.labC.score}%` : '5 steps',
      done: progress.labC.submitted && progress.labC.score === 100,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-2 pb-6 border-b border-[#1e293b]">
        <p className="text-xs font-medium text-cyan-400">
          Hands-On Simulations · 100% client-side · No external network targets
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
          Interactive Defense Labs
        </h1>
        <p className="text-sm sm:text-[15px] text-slate-400 max-w-2xl leading-relaxed">
          Test hardening controls, evaluate browser extension permissions, and practice session-first containment order with instant scoring saved locally.
        </p>
      </section>

      {/* Lab Tab Bar */}
      <div
        role="tablist"
        aria-label="Interactive labs"
        className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#0d121c] border border-[#1e293b]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 px-3 py-2.5 min-h-[48px] rounded-lg text-left transition-colors ${
                active
                  ? 'bg-cyan-500/12 text-cyan-200 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono tabular-nums text-slate-400 whitespace-nowrap">
                {tab.done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{tab.status}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Lab */}
      <section className="rounded-2xl border border-[#1e293b] bg-[#0d121c]/60 p-5 sm:p-7">
        {activeTab === 'cookie' && (
          <CookieInspectorLab state={progress.labA} onChange={onUpdateLabA} />
        )}
        {activeTab === 'extensions' && (
          <ExtensionTriageLab
            state={progress.labB}
            onDecide={onDecideExtension}
            onSubmit={onSubmitExtensions}
            onReset={onResetExtensions}
          />
        )}
        {activeTab === 'ir' && (
          <IrOrderSorterLab
            state={progress.labC}
            onReorder={onReorderIr}
            onSubmit={onSubmitIr}
            onScramble={onScrambleIr}
            onShowOptimal={onShowOptimalIr}
          />
        )}
      </section>
    </div>
  );
}
