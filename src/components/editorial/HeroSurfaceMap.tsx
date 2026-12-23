import { useState } from 'react';
import {
  ArrowDown,
  Globe,
  Laptop,
  MessageSquare,
  Puzzle,
  ShieldCheck,
} from 'lucide-react';
import { EVERYDAY_SURFACES, EverydaySurface, ROLE_LENS_OPTIONS } from '../../data/redesign';
import { RoleLens } from '../../lib/redesignStorage';

const SURFACE_ICONS: Record<EverydaySurface['id'], typeof Globe> = {
  browser: Globe,
  extensions: Puzzle,
  'ai-chat': MessageSquare,
  desktop: Laptop,
};

interface HeroSurfaceMapProps {
  roleLens: RoleLens;
}

export function HeroSurfaceMap({ roleLens }: HeroSurfaceMapProps) {
  const [selectedId, setSelectedId] = useState<EverydaySurface['id']>('extensions');
  const active =
    EVERYDAY_SURFACES.find((s) => s.id === selectedId) ?? EVERYDAY_SURFACES[0];
  const lensContent = active.lenses[roleLens];
  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === roleLens) ?? ROLE_LENS_OPTIONS[0];

  return (
    <section
      id="surfaces"
      className="pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-slate-200 dark:border-slate-800 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.08] font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              Stop memorizing checklists. Learn how sessions actually break.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-400 max-w-xl">
              Most account takeovers don’t guess your password. They grab the quiet login already sitting open on your laptop—and skip straight past MFA.
            </p>

            <div className="pt-1">
              <a
                href="#story"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200 transition-colors whitespace-nowrap"
              >
                <span>Read the 60-second story</span>
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive 4-Surface Hub */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-5 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Where attacks actually happen</span>
                <span>Tap any surface</span>
              </div>

              <div className="relative">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {EVERYDAY_SURFACES.map((surface) => {
                    const Icon = SURFACE_ICONS[surface.id];
                    const selected = surface.id === selectedId;
                    return (
                      <button
                        key={surface.id}
                        type="button"
                        onClick={() => setSelectedId(surface.id)}
                        aria-pressed={selected}
                        className={`text-left rounded-xl border p-4 sm:p-5 min-h-[108px] flex flex-col justify-between gap-3 transition-colors duration-150 ${
                          selected
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                            : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:border-slate-600'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 ${
                            selected
                              ? 'text-white dark:text-slate-900'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                          strokeWidth={1.8}
                        />
                        <span className="text-sm sm:text-[15px] font-semibold leading-snug">
                          {surface.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Quiet Center Hub Marker on wider screens */}
                <div
                  aria-hidden="true"
                  className="hidden sm:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white dark:bg-[#141e33] border border-slate-200 dark:border-slate-700 shadow-sm pointer-events-none"
                >
                  <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.9} />
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                All four surfaces touch the same thing: your active login session.
              </p>
            </div>
          </div>
        </div>

        {/* Selected Surface Lens-Aware Spotlight */}
        <div
          key={`${active.id}-${roleLens}`}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] p-6 sm:p-8 space-y-6 transition-opacity duration-200"
        >
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {active.label} · {activeLensMeta.label} lens
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              {active.headline}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {active.pathSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {lensContent.firstLabel}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {lensContent.firstText}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {lensContent.secondLabel}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {lensContent.secondText}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {lensContent.thirdLabel}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {lensContent.thirdText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
