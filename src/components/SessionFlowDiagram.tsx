import { useState } from 'react';
import { AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

export function SessionFlowDiagram() {
  const [mode, setMode] = useState<'exposed' | 'defended'>('exposed');

  const steps =
    mode === 'exposed'
      ? [
          {
            step: '1',
            title: 'Login + MFA',
            detail: 'User completes password and MFA prompt.',
            status: 'normal' as const,
          },
          {
            step: '2',
            title: 'Bearer Cookie Issued',
            detail: 'Long-lived token saved inside browser profile.',
            status: 'warning' as const,
          },
          {
            step: '3',
            title: 'Token Copied',
            detail: 'Infostealer or risky extension reads cookie store.',
            status: 'danger' as const,
          },
          {
            step: '4',
            title: 'Replay Bypasses MFA',
            detail: 'Attacker opens active session from a foreign IP.',
            status: 'danger' as const,
          },
        ]
      : [
          {
            step: '1',
            title: 'FIDO2 Sign-In',
            detail: 'Managed device verifies passkey & EDR posture.',
            status: 'safe' as const,
          },
          {
            step: '2',
            title: 'Hardened Bound Token',
            detail: 'HttpOnly, Secure, short TTL, device-key bound.',
            status: 'safe' as const,
          },
          {
            step: '3',
            title: 'Replay Attempted',
            detail: 'Copied token lacks hardware key & triggers ASN alert.',
            status: 'warning' as const,
          },
          {
            step: '4',
            title: 'Blocked & Revoked',
            detail: 'IdP rejects request and clears active sessions.',
            status: 'safe' as const,
          },
        ];

  return (
    <div className="rounded-xl border border-[#1e293b] bg-[#0f1522] p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-100">
            Session Lifecycle Comparison
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Switch views to trace how a stolen cookie behaves with and without layered controls.
          </p>
        </div>

        <div
          className="inline-flex rounded-lg bg-[#0b0f17] border border-[#1e293b] p-1 self-start sm:self-auto"
          role="tablist"
          aria-label="Session lifecycle mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'exposed'}
            onClick={() => setMode('exposed')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'exposed'
                ? 'bg-rose-500/15 text-rose-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Unprotected Token
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'defended'}
            onClick={() => setMode('defended')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'defended'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Hardened Defense
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((item, idx) => {
          const borderTone =
            item.status === 'danger'
              ? 'border-rose-500/35 bg-rose-500/[0.06]'
              : item.status === 'warning'
                ? 'border-amber-500/35 bg-amber-500/[0.06]'
                : item.status === 'safe'
                  ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                  : 'border-[#1e293b] bg-[#0b0f17]';

          const labelTone =
            item.status === 'danger'
              ? 'text-rose-400'
              : item.status === 'warning'
                ? 'text-amber-400'
                : item.status === 'safe'
                  ? 'text-emerald-400'
                  : 'text-cyan-400';

          return (
            <div key={item.step} className="relative flex flex-col">
              <div className={`flex-1 rounded-lg border p-3.5 ${borderTone}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-[11px] font-mono font-medium tabular-nums ${labelTone}`}>
                    Step {item.step}
                  </span>
                  {item.status === 'danger' && (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  )}
                  {item.status === 'safe' && (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                </div>
                <p className="text-sm font-medium text-slate-100">{item.title}</p>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.detail}</p>
              </div>
              {idx < steps.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="hidden lg:block w-3.5 h-3.5 text-slate-600 absolute -right-[13px] top-1/2 -translate-y-1/2 z-10"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
