import { useEffect, useState } from 'react';

export interface JumpSectionItem {
  id: string;
  label: string;
}

export const JUMP_SECTIONS: JumpSectionItem[] = [
  { id: 'story', label: 'Story' },
  { id: 'replay-lab', label: 'Replay' },
  { id: 'playground', label: 'Shield' },
  { id: 'oauth', label: 'OAuth' },
  { id: 'labs', label: 'Labs' },
  { id: 'drill', label: 'Quiz' },
  { id: 'progress', label: 'Progress' },
];

export function SectionJumpBar() {
  const [activeId, setActiveId] = useState<string>('story');

  useEffect(() => {
    const sections = JUMP_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0, 0.2, 0.5],
      },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  function handleJump(id: string) {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div
      className="sticky top-16 z-30 border-b border-slate-200 dark:border-slate-800 bg-[#f8fafc]/95 dark:bg-[#0f172a]/95 backdrop-blur-md"
      aria-label="Quick section navigation"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-12 flex items-center">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full py-1">
          {JUMP_SECTIONS.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                aria-current={active ? 'location' : undefined}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
