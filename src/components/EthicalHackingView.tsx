import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Flag,
  Lock,
} from 'lucide-react';
import { EthicalHackingState } from '../types/academy';
import { BolaIdorLab } from './ethical/BolaIdorLab';
import { MiniCtfBoard } from './ethical/MiniCtfBoard';
import { SqliXssSandbox } from './ethical/SqliXssSandbox';

type EthicalTabId = 'bola' | 'sandbox' | 'ctf';

interface EthicalHackingViewProps {
  state: EthicalHackingState;
  onMarkBolaTested: () => void;
  onMarkSandboxTested: () => void;
  onFlagFound: (challengeId: string) => void;
}

export function EthicalHackingView({
  state,
  onMarkBolaTested,
  onMarkSandboxTested,
  onFlagFound,
}: EthicalHackingViewProps) {
  const [activeTab, setActiveTab] = useState<EthicalTabId>('bola');

  const tabs: {
    id: EthicalTabId;
    label: string;
    shortLabel: string;
    icon: typeof Lock;
    status: string;
    done: boolean;
  }[] = [
    {
      id: 'bola',
      label: 'BOLA / IDOR Lab',
      shortLabel: 'BOLA',
      icon: Lock,
      status: state.bolaTestedDefense ? 'Verified' : 'Lab 1',
      done: state.bolaTestedDefense,
    },
    {
      id: 'sandbox',
      label: 'SQLi & XSS Sandbox',
      shortLabel: 'Sandbox',
      icon: Code2,
      status: state.sandboxTestedDefense ? 'Verified' : 'Lab 2',
      done: state.sandboxTestedDefense,
    },
    {
      id: 'ctf',
      label: 'Mini CTF Board',
      shortLabel: 'CTF',
      icon: Flag,
      status: `${state.foundFlags.length}/3 flags`,
      done: state.foundFlags.length >= 3,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-4 pb-6 border-b border-[#1e293b]">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-cyan-400">
            Ethical Hacking Track · 100% client-side simulations · Zero external calls
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Understand Flaws to Fix Them Faster
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-400 leading-relaxed">
            Explore how broken object authorization, unsafe string handling, and exposed client artifacts occur—and verify the server-side controls that eliminate them.
          </p>
        </div>

        {/* Prominent Legal Disclaimer Banner */}
        <div
          role="note"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-amber-200">
              Authorized Labs Only — Legal Disclaimer
            </p>
            <p className="text-xs sm:text-sm text-amber-100/85 leading-relaxed">
              Every exercise in this track is a self-contained browser simulation using dummy data and mock logic with zero external network calls. Apply security testing concepts strictly against systems you own or have explicit written authorization to assess.
            </p>
          </div>
        </div>
      </section>

      {/* Track Tab Selector */}
      <div
        role="tablist"
        aria-label="Ethical hacking track labs"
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
              onClick={() => setActiveTab(tab.id)}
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

      {/* Active Exercise */}
      <section className="rounded-2xl border border-[#1e293b] bg-[#0d121c]/60 p-5 sm:p-7">
        {activeTab === 'bola' && (
          <BolaIdorLab
            defenseTested={state.bolaTestedDefense}
            onMarkDefenseTested={onMarkBolaTested}
          />
        )}
        {activeTab === 'sandbox' && (
          <SqliXssSandbox
            defenseTested={state.sandboxTestedDefense}
            onMarkDefenseTested={onMarkSandboxTested}
          />
        )}
        {activeTab === 'ctf' && (
          <MiniCtfBoard foundFlags={state.foundFlags} onFlagFound={onFlagFound} />
        )}
      </section>
    </div>
  );
}
