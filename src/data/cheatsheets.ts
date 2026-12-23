import { ChecklistSection } from '../types/academy';

export const CHECKLIST_SECTIONS: ChecklistSection[] = [
  {
    id: 'browser-policy',
    title: 'Browser Policy Hardening Checklist',
    subtitle: 'Baseline MDM and enterprise browser policies to neutralize common infostealer and extension paths.',
    audience: 'Endpoint Engineering · IT Admin',
    items: [
      {
        id: 'bp-1',
        text: 'Enforce a default-deny browser extension allowlist',
        detail: 'Block unapproved installations globally; force-install only vetted enterprise extensions with reviewed permissions.',
      },
      {
        id: 'bp-2',
        text: 'Block high-risk permissions on unmanaged extensions',
        detail: 'Flag or block combinations of <all_urls>, cookies, webRequest, and clipboardRead unless explicitly justified.',
      },
      {
        id: 'bp-3',
        text: 'Disable built-in browser password saving',
        detail: 'Move credentials to a managed enterprise password vault with hardware-backed unlock and phishing-domain matching.',
      },
      {
        id: 'bp-4',
        text: 'Separate corporate SSO from personal browsing profiles',
        detail: 'Restrict work accounts to managed browser profiles where corporate policies and telemetry are active.',
      },
      {
        id: 'bp-5',
        text: 'Enable Enhanced Safe Browsing and download warnings',
        detail: 'Block high-risk executable installers, disk images, and suspicious archives from unknown domains.',
      },
      {
        id: 'bp-6',
        text: 'Enforce rapid automatic browser updates',
        detail: 'Set a maximum update SLA (e.g., restart prompt within 48 hours of critical security patches).',
      },
      {
        id: 'bp-7',
        text: 'Require managed device posture in Conditional Access',
        detail: 'Deny corporate SSO sign-ins from unenrolled laptops lacking active EDR and disk encryption.',
      },
      {
        id: 'bp-8',
        text: 'Remove standing local administrator privileges',
        detail: 'Prevent routine software downloads from silently disabling endpoint defenses or establishing persistence.',
      },
    ],
  },
  {
    id: 'cookie-token',
    title: 'Session Cookie & Token Checklist',
    subtitle: 'Defensive engineering standards for web applications, identity providers, and internal APIs.',
    audience: 'AppSec · Identity Engineering',
    items: [
      {
        id: 'ct-1',
        text: 'Set HttpOnly on every authentication session cookie',
        detail: 'Stops injected client-side scripts from reading session tokens via document.cookie.',
      },
      {
        id: 'ct-2',
        text: 'Enforce Secure and strict HTTPS (HSTS)',
        detail: 'Ensure session cookies are never transmitted over plaintext HTTP during redirects or downgrades.',
      },
      {
        id: 'ct-3',
        text: 'Apply SameSite=Strict (or SameSite=Lax where needed)',
        detail: 'Avoid SameSite=None on session cookies unless cross-site embedding is required and paired with anti-CSRF controls.',
      },
      {
        id: 'ct-4',
        text: 'Use short-lived access tokens and tight idle timeouts',
        detail: 'Aim for 15–60 minute access tokens and shorter sessions for admin consoles and privileged roles.',
      },
      {
        id: 'ct-5',
        text: 'Enable refresh-token rotation with reuse detection',
        detail: 'Invalidate the entire token family immediately if a previously spent refresh token is replayed.',
      },
      {
        id: 'ct-6',
        text: 'Adopt device binding / DPoP where supported',
        detail: 'Cryptographically constrain tokens to a hardware-backed client key so copied cookies fail elsewhere.',
      },
      {
        id: 'ct-7',
        text: 'Require phishing-resistant MFA (FIDO2/WebAuthn)',
        detail: 'Prioritize passkeys and hardware security keys for admins, finance, and engineering teams.',
      },
      {
        id: 'ct-8',
        text: 'Wire automated session revocation to risk events',
        detail: 'Immediately clear active tokens on impossible travel, EDR isolation, or stealer-log exposure alerts.',
      },
    ],
  },
  {
    id: 'first-30-ir',
    title: 'First 30 Minutes: Session-First IR Runbook',
    subtitle: 'Strict containment sequence for confirmed or high-confidence infostealer session-theft incidents.',
    audience: 'SOC · Incident Response',
    items: [
      {
        id: 'ir-1',
        text: 'Min 0–5 · Isolate the affected endpoint via EDR',
        detail: 'Sever outbound network traffic first so active malware cannot steal newly rotated tokens or pull follow-on payloads.',
      },
      {
        id: 'ir-2',
        text: 'Min 5–10 · Revoke ALL active IdP sessions & refresh tokens',
        detail: 'Execute global sign-out across SSO, email, cloud storage, and chat apps BEFORE changing the password.',
      },
      {
        id: 'ir-3',
        text: 'Min 10–15 · Reset passwords & rotate API/OAuth secrets',
        detail: 'Perform resets from a verified clean device; rotate PATs, cloud keys, SSH keys, and saved vault secrets.',
      },
      {
        id: 'ir-4',
        text: 'Min 15–20 · Audit mailbox forwarding rules & OAuth grants',
        detail: 'Inspect inbox rules, delegates, newly enrolled MFA factors, and third-party SSO app consents for persistence.',
      },
      {
        id: 'ir-5',
        text: 'Min 20–25 · Scope lateral impact & data exfiltration',
        detail: 'Review 7–14 days of cloud file downloads, admin changes, and VPN/ASN anomalies tied to the user’s sessions.',
      },
      {
        id: 'ir-6',
        text: 'Min 25–30 · Close the initial delivery gap',
        detail: 'Block offending URLs/hashes/extensions org-wide, check peer endpoints for matching indicators, and schedule rebuild.',
      },
    ],
  },
];

export function formatChecklistAsMarkdown(section: ChecklistSection): string {
  const lines = [
    `# ${section.title}`,
    '',
    `> ${section.subtitle}`,
    `> Audience: ${section.audience}`,
    '',
    ...section.items.map(
      (item) => `- [ ] **${item.text}** — ${item.detail}`,
    ),
    '',
    '_Exported from SessionGuard Academy_',
  ];
  return lines.join('\n');
}
