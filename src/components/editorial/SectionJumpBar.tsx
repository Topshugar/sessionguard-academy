import { useEffect, useState } from 'react';

export interface JumpSectionItem {
  id: string;
  label: string;
}

export const JUMP_SECTIONS: JumpSectionItem[] = [
  { id: 'story', label: 'Story' },
  { id: 'replay', label: 'Replay' },
  { id: 'shield', label: 'Shield' },
  { id: 'oauth', label: 'OAuth' },
  { id: 'labs', label: 'Labs' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'progress', label: 'Progress' },
  { id: 'community', label: 'Community' },
];

const HASH_ALIASES: Record<string, string> = {
  'replay-lab': 'replay',
  playground: 'shield',
  drill: 'quiz',
};

function resolveHashId(rawHash: string): string {
  const cleaned = rawHash.replace(/^#/, '').trim();
  return HASH_ALIASES[cleaned] ?? cleaned;
}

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

  // Support deep-link scrolling on initial page load and hashchange events
  useEffect(() => {
    function scrollToCurrentHash(smooth: boolean) {
      if (!window.location.hash) return;
      const targetId = resolveHashId(window.location.hash);
      const el = document.getElementById(targetId);
      if (el) {
        setActiveId(targetId);
        if (window.location.hash !== `#${targetId}`) {
          window.history.replaceState(null, '', `#${targetId}`);
        }
        el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
      }
    }

    const timerId = window.setTimeout(() => {
      scrollToCurrentHash(true);
    }, 60);

    const onHashChange = () => scrollToCurrentHash(true);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  function handleJump(id: string) {
    setActiveId(id);
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`);
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div
      data-jump-bar
      className="sticky top-14 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#f8fafc]/95 dark:bg-[#0f172a]/95 backdrop-blur-md print:hidden"
      aria-label="Quick section navigation"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-12 flex items-center">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar w-full">
          {JUMP_SECTIONS.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                aria-current={active ? 'location' : undefined}
                className={`px-3 min-h-[44px] rounded-full text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 inline-flex items-center ${
                  active
                    ? 'text-slate-900 dark:text-slate-50 font-semibold underline decoration-2 underline-offset-[10px]'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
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
