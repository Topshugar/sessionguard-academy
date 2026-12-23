import { useState } from 'react';
import { Check, CheckSquare, Copy, GitPullRequest, Users } from 'lucide-react';
import { BrandMark } from './BrandMark';

const FACILITATOR_SCRIPT = `## SessionGuard Academy — 15-Min Meetup Drill
* Min 0–3: Open the 60-Second Account Takeover walkthrough together on phones.
* Min 3–7: Group votes on "Spot the Leak" (Line 4) and the OAuth Consent screen before tapping.
* Min 7–12: Run the 60-Second Timed Quiz head-to-head.
* Min 12–15: Share Completion Card screenshots in chat and discuss 1 real-world takeaway.`;

const SCENARIO_TEMPLATE = `## New Scenario Proposal — SessionGuard Academy
* Title & Category (Spot the Leak / Quiz Question / Edge Case):
* Framework Tag (e.g., NIST SP 800-63B / OWASP / CISA):
* Simulated Dummy Data Only (no real PII/domains):
* How It Was Done (1–2 lines):
* How to Protect (1–2 lines):
* Verification Check:`;

const STARTER_CHECKLIST = `## Small-Team Starter Kit — 3-Point Checklist
* [ ] Turn on phishing-resistant MFA (passkeys or hardware keys) on email and admin accounts.
* [ ] Restrict OAuth app consent so only admins can approve Mail/Files scopes.
* [ ] In any suspected hijack, revoke active sessions & refresh tokens FIRST—then reset the password.`;

type CommunityCardId = 'meetup' | 'contribute' | 'checklist';

const COMMUNITY_CARDS: {
  id: CommunityCardId;
  icon: typeof Users;
  title: string;
  description: string;
  buttonLabel: string;
  markdown: string;
}[] = [
  {
    id: 'meetup',
    icon: Users,
    title: '15-Min Meetup Drill',
    description:
      'A timed facilitator script to run SessionGuard Academy live at meetups or lunch-and-learns.',
    buttonLabel: 'Copy Facilitator Script',
    markdown: FACILITATOR_SCRIPT,
  },
  {
    id: 'contribute',
    icon: GitPullRequest,
    title: 'Contribute a Scenario',
    description:
      'Help junior defenders earn their first PR by submitting a new dummy-data log or quiz question.',
    buttonLabel: 'Copy Scenario Template',
    markdown: SCENARIO_TEMPLATE,
  },
  {
    id: 'checklist',
    icon: CheckSquare,
    title: 'Small-Team Starter Kit',
    description:
      'A plain-English 3-point checkup for nonprofits, startups, and non-technical founders.',
    buttonLabel: 'Copy 3-Point Checklist',
    markdown: STARTER_CHECKLIST,
  },
];

export function CommunitySection() {
  const [copiedId, setCopiedId] = useState<CommunityCardId | null>(null);

  async function handleCopy(id: CommunityCardId, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  }

  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="py-10 md:py-16 bg-[#f8fafc] dark:bg-[#0f172a] scroll-mt-28 print:hidden"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <BrandMark className="w-3.5 h-3.5 shrink-0 text-slate-900 dark:text-slate-50" />
            <span>Community kit</span>
          </div>
          <h2
            id="community-heading"
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]"
          >
            Use This With Your Community
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Free, zero-login, and mobile-ready. Built for OWASP chapters, BSides workshops, student cyber clubs, and small teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {COMMUNITY_CARDS.map((card) => {
            const Icon = card.icon;
            const copied = copiedId === card.id;

            return (
              <article
                key={card.id}
                className="rounded-2xl bg-slate-100/80 dark:bg-[#141e33] p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-200">
                    <Icon className="w-4 h-4" strokeWidth={1.8} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(card.id, card.markdown)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap self-start ${
                    copied
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>{card.buttonLabel}</span>
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
