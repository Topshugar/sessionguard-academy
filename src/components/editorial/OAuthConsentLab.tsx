import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ROLE_LENS_OPTIONS } from '../../data/redesign';
import { OAuthConsentProgress, RoleLens } from '../../lib/redesignStorage';

interface OAuthConsentLabProps {
  roleLens: RoleLens;
  progress: OAuthConsentProgress;
  onDecide: (choice: 'approve' | 'block') => void;
}

const REQUESTED_SCOPES = [
  {
    id: 'mail',
    icon: Mail,
    title: 'Read your email messages',
    scope: 'Mail.Read',
    whyRisky: 'Lets the app search inbox threads for reset links, invoices, and sensitive docs.',
  },
  {
    id: 'files',
    icon: FolderOpen,
    title: 'Read & write all files',
    scope: 'Files.ReadWrite.All',
    whyRisky: 'Grants full edit and download rights across every cloud folder you can access.',
  },
  {
    id: 'offline',
    icon: RefreshCw,
    title: 'Maintain access when offline',
    scope: 'offline_access',
    whyRisky: 'Issues a long-lived refresh token that survives password resets and sign-outs.',
  },
];

const LENS_NOTES: Record<RoleLens, { heading: string; text: string }> = {
  beginner: {
    heading: 'Plain-English rule',
    text: 'A note-taking app should never need to read your email, edit every file, and stay connected forever. When in doubt, block it and ask IT.',
  },
  blue: {
    heading: 'Admin policy & audit',
    text: 'Restrict user consent to verified publishers, monitor Consent to application events for Mail.Read / offline_access, and revoke unused grants quarterly.',
  },
  pentester: {
    heading: 'Illicit consent check',
    text: 'In authorized assessments, review whether standard users can grant unverified multi-tenant OAuth apps high-privilege delegated scopes without admin approval.',
  },
};

export function OAuthConsentLab({
  roleLens,
  progress,
  onDecide,
}: OAuthConsentLabProps) {
  const [choice, setChoice] = useState<'approve' | 'block' | null>(progress.lastChoice);

  const activeLensMeta =
    ROLE_LENS_OPTIONS.find((opt) => opt.id === roleLens) ?? ROLE_LENS_OPTIONS[0];
  const lensNote = LENS_NOTES[roleLens];

  function handleSelect(next: 'approve' | 'block') {
    setChoice(next);
    onDecide(next);
  }

  return (
    <section
      id="oauth"
      className="py-10 md:py-16 bg-[#f8fafc] dark:bg-[#0f172a] scroll-mt-28"
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>OAuth Consent Lab · {activeLensMeta.label} lens</span>
            <span className="font-mono text-[10px] sm:text-[11px] font-medium tracking-tight text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800/80 px-2 py-0.5 rounded whitespace-nowrap">
              CISA • App Consent Governance
            </span>
            {progress.completed && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Completed</span>
                </span>
              </>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            Read This Permission Screen
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            No malware needed. Attackers abuse real “Sign in with Work” pop-ups to grab permanent API access—without ever stealing your password or cookie.
          </p>
        </div>

        {/* Simulated OAuth Consent Prompt Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141e33] overflow-hidden shadow-xs">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0f172a]/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Simulated OAuth Permission Prompt
              </p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                MeetingNotes Pro wants access to your account
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Unverified publisher</span>
            </span>
          </div>

          <div className="p-6 space-y-6">
            <ul className="space-y-3">
              {REQUESTED_SCOPES.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#0f172a] p-4 flex items-start gap-3.5"
                  >
                    <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400 mt-0.5 shrink-0" />
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </p>
                        <code className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                          ({item.scope})
                        </code>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.whyRisky}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Decision Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => handleSelect('approve')}
                aria-pressed={choice === 'approve'}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                  choice === 'approve'
                    ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-600'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Approve App</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelect('block')}
                aria-pressed={choice === 'block'}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                  choice === 'block'
                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800 dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Block &amp; Revoke Grant</span>
              </button>
            </div>

            {/* Instant Outcome Banner */}
            <div aria-live="polite">
              {choice === 'approve' && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-300 bg-rose-50/70 dark:border-rose-800/80 dark:bg-rose-950/30 p-4 space-y-1.5 text-xs sm:text-sm"
                >
                  <p className="font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>Over-scoped grant approved — persistent backdoor open</span>
                  </p>
                  <p className="text-rose-900 dark:text-rose-100 leading-relaxed">
                    Because <code className="font-mono text-xs">offline_access</code> was approved alongside full mail and file scopes, this app’s OAuth refresh grant survives <strong>both</strong> password resets <strong>and</strong> browser cookie revocation. Click <strong>Block &amp; Revoke Grant</strong> to stop it properly.
                  </p>
                </div>
              )}

              {choice === 'block' && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-300 bg-emerald-50/60 dark:border-emerald-800/80 dark:bg-emerald-950/25 p-4 space-y-1.5 text-xs sm:text-sm"
                >
                  <p className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Grant blocked — API backdoor closed</span>
                  </p>
                  <p className="text-emerald-950 dark:text-emerald-100 leading-relaxed">
                    Revoking the enterprise app registration cuts off its refresh tokens immediately. <strong>Admin fix:</strong> enable an enterprise app consent policy requiring IT review for unverified apps, and run periodic OAuth grant audits to remove stale permissions.
                  </p>
                </div>
              )}
            </div>

            {/* Lens Takeaway */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                {lensNote.heading}:{' '}
              </strong>
              {lensNote.text}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
