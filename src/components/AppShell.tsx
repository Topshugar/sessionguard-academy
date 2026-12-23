import { ReactNode, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  FileSearch,
  FlaskConical,
  RotateCcw,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { AcademyProgress, NavRoute } from '../types/academy';
import { computeOverallCompletion } from '../lib/storage';

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  progress: AcademyProgress;
  onResetProgress: () => void;
  children: ReactNode;
}

const NAV_ITEMS: {
  route: NavRoute;
  label: string;
  shortLabel: string;
  path: string;
  icon: typeof BookOpen;
}[] = [
  {
    route: 'modules',
    label: 'Curriculum',
    shortLabel: 'Learn',
    path: '/modules',
    icon: BookOpen,
  },
  {
    route: 'labs',
    label: 'Interactive Labs',
    shortLabel: 'Labs',
    path: '/labs',
    icon: FlaskConical,
  },
  {
    route: 'triage',
    label: 'Log Triage',
    shortLabel: 'Triage',
    path: '/triage',
    icon: FileSearch,
  },
  {
    route: 'cheatsheets',
    label: 'Checklists',
    shortLabel: 'Runbooks',
    path: '/cheatsheets',
    icon: ClipboardCheck,
  },
  {
    route: 'ethical-hacking',
    label: 'Ethical Hacking',
    shortLabel: 'CTF',
    path: '/ethical-hacking',
    icon: TerminalSquare,
  },
];

export function AppShell({
  activeRoute,
  onNavigate,
  progress,
  onResetProgress,
  children,
}: AppShellProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const { completedUnits, totalUnits, percent } = computeOverallCompletion(progress);

  const labsDoneCount =
    (progress.labA.completed ? 1 : 0) +
    (progress.labB.submitted && progress.labB.score >= 75 ? 1 : 0) +
    (progress.labC.submitted && progress.labC.score === 100 ? 1 : 0);
  const triageDoneCount = Object.keys(progress.triage.revealed).length;

  function handleResetClick() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetProgress();
    setConfirmReset(false);
  }

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 bg-[#0d121c] border-r border-[#1e293b]">
        <div className="h-16 px-5 flex items-center border-b border-[#1e293b]">
          <button
            type="button"
            onClick={() => onNavigate('modules')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" strokeWidth={2} />
            <span className="text-[15px] font-semibold tracking-tight text-slate-100">
              SessionGuard Academy
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`}
                    strokeWidth={1.9}
                  />
                  <span>{item.label}</span>
                </span>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  {item.route === 'modules'
                    ? `${progress.completedModules.length}/4`
                    : item.route === 'labs'
                      ? `${labsDoneCount}/3`
                      : item.route === 'triage'
                        ? `${triageDoneCount}/3`
                        : item.route === 'ethical-hacking'
                          ? `${progress.ethicalHacking.foundFlags.length}/3`
                          : ''}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#1e293b] space-y-4">
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-slate-400">Overall progress</span>
              <span className="font-mono font-medium text-cyan-300 tabular-nums">
                {percent}%
              </span>
            </div>
            <div
              className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Overall learning progress"
            >
              <div
                className="h-full bg-emerald-400 transition-[width] duration-200"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 tabular-nums">
              {completedUnits} of {totalUnits} milestones saved locally
            </p>
          </div>

          <div className="space-y-2">
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetClick}
                  className="flex-1 py-2 px-3 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 transition-colors whitespace-nowrap"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="py-2 px-3 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleResetClick}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-slate-400 border border-[#1e293b] hover:text-slate-200 hover:bg-slate-800/50 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Reset progress</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar (52px) */}
      <header className="no-print lg:hidden sticky top-0 z-30 h-[52px] px-4 flex items-center justify-between gap-4 bg-[#0d121c]/95 backdrop-blur-md border-b border-[#1e293b]">
        <button
          type="button"
          onClick={() => onNavigate('modules')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" strokeWidth={2} />
          <span className="text-sm font-semibold tracking-tight text-slate-100">
            SessionGuard Academy
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {confirmReset ? (
            <>
              <button
                type="button"
                onClick={handleResetClick}
                className="px-2.5 min-h-[36px] rounded-md text-xs font-medium bg-rose-500/20 text-rose-300 border border-rose-500/30 whitespace-nowrap"
              >
                Reset?
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 min-h-[36px] rounded-md text-xs text-slate-400 hover:text-slate-200 whitespace-nowrap"
              >
                No
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleResetClick}
              aria-label="Reset progress"
              className="flex items-center gap-1.5 px-2.5 min-h-[40px] rounded-md text-xs text-slate-400 hover:text-slate-100 whitespace-nowrap"
            >
              <span className="font-mono text-cyan-300 tabular-nums">{percent}%</span>
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-10">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (60px) — combined sticky mobile chrome = 112px (~13%) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#0d121c]/95 backdrop-blur-md border-t border-[#1e293b] grid grid-cols-5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                isActive ? 'text-cyan-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.75} />
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
