import { ExtensionCardData, IrStepData, MaxAgeOption, SameSiteOption } from '../types/academy';

export interface CookieEvalResult {
  score: number;
  gradeLabel: string;
  gradeTone: 'emerald' | 'amber' | 'rose';
  headerString: string;
  browserWarning: string | null;
  vectors: {
    id: string;
    name: string;
    status: 'blocked' | 'partial' | 'exposed';
    statusLabel: string;
    explanation: string;
  }[];
}

const MAX_AGE_SECONDS: Record<MaxAgeOption, number> = {
  '1h': 3600,
  '24h': 86400,
  '30d': 2592000,
  '365d': 31536000,
};

export function evaluateCookieConfig(config: {
  httpOnly: boolean;
  secure: boolean;
  sameSite: SameSiteOption;
  maxAge: MaxAgeOption;
}): CookieEvalResult {
  let score = 0;
  if (config.httpOnly) score += 30;
  if (config.secure) score += 25;

  if (config.sameSite === 'Strict') score += 25;
  else if (config.sameSite === 'Lax') score += 20;

  if (config.maxAge === '1h') score += 20;
  else if (config.maxAge === '24h') score += 15;
  else if (config.maxAge === '30d') score += 5;

  const parts = [
    'session_id=sga_7f92c4e8a1b3d05e',
    'Path=/',
    `Max-Age=${MAX_AGE_SECONDS[config.maxAge]}`,
  ];
  if (config.secure) parts.push('Secure');
  if (config.httpOnly) parts.push('HttpOnly');
  parts.push(`SameSite=${config.sameSite}`);

  const headerString = `Set-Cookie: ${parts.join('; ')}`;

  const browserWarning =
    config.sameSite === 'None' && !config.secure
      ? 'Modern browsers reject SameSite=None cookies unless the Secure attribute is also present.'
      : null;

  const xssStatus = config.httpOnly ? 'blocked' : 'exposed';
  const mitmStatus = config.secure ? 'blocked' : 'exposed';
  const csrfStatus =
    config.sameSite === 'Strict'
      ? 'blocked'
      : config.sameSite === 'Lax'
        ? 'partial'
        : 'exposed';
  const replayStatus =
    config.maxAge === '1h'
      ? 'blocked'
      : config.maxAge === '24h'
        ? 'partial'
        : 'exposed';

  const gradeLabel =
    score >= 90
      ? 'Hardened Posture'
      : score >= 60
        ? 'Moderate Gaps'
        : 'High Exposure';
  const gradeTone =
    score >= 90 ? 'emerald' : score >= 60 ? 'amber' : 'rose';

  return {
    score,
    gradeLabel,
    gradeTone,
    headerString,
    browserWarning,
    vectors: [
      {
        id: 'xss',
        name: 'XSS Cookie Theft',
        status: xssStatus,
        statusLabel: xssStatus === 'blocked' ? 'Blocked' : 'Exposed',
        explanation: config.httpOnly
          ? 'HttpOnly prevents client-side JavaScript (document.cookie) from reading the session cookie if a cross-site scripting flaw occurs.'
          : 'Without HttpOnly, any injected script can directly read and exfiltrate the session token from document.cookie.',
      },
      {
        id: 'mitm',
        name: 'MITM Protocol Downgrade',
        status: mitmStatus,
        statusLabel: mitmStatus === 'blocked' ? 'Blocked' : 'Exposed',
        explanation: config.secure
          ? 'Secure ensures browsers only transmit this cookie over encrypted HTTPS connections, never plain HTTP.'
          : 'Without Secure, an on-path attacker triggering a single plain HTTP request can capture the cookie in cleartext.',
      },
      {
        id: 'csrf',
        name: 'Cross-Site Request Forgery',
        status: csrfStatus,
        statusLabel:
          csrfStatus === 'blocked'
            ? 'Blocked'
            : csrfStatus === 'partial'
              ? 'Mostly Mitigated'
              : 'Exposed',
        explanation:
          config.sameSite === 'Strict'
            ? 'SameSite=Strict withholds the cookie on all cross-site requests, offering the strongest CSRF boundary.'
            : config.sameSite === 'Lax'
              ? 'SameSite=Lax blocks cookies on cross-site POST/fetch requests while preserving top-level GET links from email or chat.'
              : 'SameSite=None allows cookies to attach to third-party cross-site requests, requiring strict CSRF tokens to prevent forged actions.',
      },
      {
        id: 'replay',
        name: 'Stolen Token Replay Window',
        status: replayStatus,
        statusLabel:
          replayStatus === 'blocked'
            ? 'Tight Window'
            : replayStatus === 'partial'
              ? '24h Window'
              : config.maxAge === '30d'
                ? 'Wide Window'
                : 'Severe Window',
        explanation:
          config.maxAge === '1h'
            ? 'A 1-hour lifetime forces rapid re-validation and dramatically limits how long a copied cookie remains usable.'
            : config.maxAge === '24h'
              ? 'A 24-hour session balances convenience and risk, though a shorter TTL or refresh rotation is safer for privileged apps.'
              : config.maxAge === '30d'
                ? 'A 30-day persistent cookie gives an attacker weeks of quiet access if the token is copied from a browser profile.'
                : 'A 1-year cookie creates near-permanent exposure—even forgotten devices retain valid authenticated sessions for 365 days.',
      },
    ],
  };
}

export const EXTENSION_CARDS: ExtensionCardData[] = [
  {
    id: 'ext-pdf',
    name: 'QuickPDF Reader Pro',
    publisher: 'Unverified Utility Studio',
    version: '4.2.9',
    category: 'Productivity',
    userCount: '84,000+ users',
    description:
      'Claims to open, annotate, and convert PDF documents directly inside your browser toolbar.',
    permissions: [
      {
        name: '<all_urls>',
        risk: 'high',
        reason: 'Grants read and modify access on every site you visit, including SSO and banking.',
      },
      {
        name: 'cookies',
        risk: 'high',
        reason: 'Can directly extract active session cookies across domains.',
      },
      {
        name: 'webRequest',
        risk: 'high',
        reason: 'Allows inspecting or altering outgoing HTTP headers and bearer tokens.',
      },
      {
        name: 'clipboardRead',
        risk: 'medium',
        reason: 'Reads copied passwords, recovery codes, or sensitive text silently.',
      },
    ],
    correctDecision: 'block',
    verdictTitle: 'Block — Severe Session-Theft Exposure',
    verdictExplanation:
      'A PDF viewer has no legitimate reason to request <all_urls>, cookies, or webRequest access. Combining these three permissions lets an extension read active SSO sessions on every site and intercept authorization headers in transit.',
  },
  {
    id: 'ext-coupon',
    name: 'SavvyCart Coupon Finder',
    publisher: 'RewardClicks Media LLC',
    version: '7.1.0',
    category: 'Shopping',
    userCount: '620,000+ users',
    description:
      'Automatically searches for promo codes at checkout and compares prices across retail sites.',
    permissions: [
      {
        name: '<all_urls>',
        risk: 'high',
        reason: 'Runs scripts across corporate webmail, internal dashboards, and admin portals.',
      },
      {
        name: 'cookies',
        risk: 'high',
        reason: 'Reads and writes cookies on any matched domain.',
      },
      {
        name: 'tabs',
        risk: 'medium',
        reason: 'Exposes full browsing URLs, including sensitive document titles and query tokens.',
      },
      {
        name: 'storage',
        risk: 'low',
        reason: 'Stores user preferences and coupon cache locally.',
      },
    ],
    correctDecision: 'block',
    verdictTitle: 'Block — Excessive Host & Cookie Scope',
    verdictExplanation:
      'Even popular consumer extensions are risky on work profiles. Broad <all_urls> plus cookies access creates a direct session-hijacking channel if the extension is compromised or sold to a malicious publisher during a silent auto-update.',
  },
  {
    id: 'ext-sso',
    name: 'CorpSSO Launcher',
    publisher: 'Internal IT Engineering (Signed)',
    version: '2.8.1',
    category: 'Identity & Access',
    userCount: 'Internal org (managed)',
    description:
      'Provides quick bookmark launch shortcuts for company-approved applications inside the managed SSO portal.',
    permissions: [
      {
        name: 'https://sso.acme-corp.internal/*',
        risk: 'low',
        reason: 'Strictly scoped to a single verified internal identity domain.',
      },
      {
        name: 'activeTab',
        risk: 'low',
        reason: 'Temporary access only when the user explicitly clicks the extension icon.',
      },
      {
        name: 'storage',
        risk: 'low',
        reason: 'Saves pinned app shortcuts locally in the managed profile.',
      },
    ],
    correctDecision: 'allow',
    verdictTitle: 'Allow — Least-Privilege Enterprise Extension',
    verdictExplanation:
      'Signed by internal IT, pinned to a single corporate origin, and lacking cookies or webRequest permissions. This follows least-privilege extension governance and belongs on the managed allowlist.',
  },
  {
    id: 'ext-note',
    name: 'FocusNote Clipper',
    publisher: 'OpenNote Foundation (Audited)',
    version: '1.5.4',
    category: 'Notes',
    userCount: '41,000+ users',
    description:
      'Saves the title and selected text of the current article into your local scratchpad only when clicked.',
    permissions: [
      {
        name: 'activeTab',
        risk: 'low',
        reason: 'Only grants temporary access to the active tab after an explicit click.',
      },
      {
        name: 'storage',
        risk: 'low',
        reason: 'Persists saved note snippets inside isolated extension storage.',
      },
    ],
    correctDecision: 'allow',
    verdictTitle: 'Allow — Properly Scoped User-Triggered Access',
    verdictExplanation:
      'Using activeTab instead of <all_urls> eliminates background surveillance across corporate SaaS tabs, and omitting cookies and webRequest prevents direct session token interception.',
  },
];

export const IR_STEPS: IrStepData[] = [
  {
    id: 'ir-isolate',
    title: 'Isolate affected endpoint from network',
    shortDetail: 'Use EDR containment to sever outbound C2 and prevent further credential/cookie exfiltration.',
    correctRank: 1,
    windowLabel: 'Min 0–5',
    rationale:
      'If the infostealer is still running, resetting passwords or signing back in on the same machine immediately hands fresh credentials and cookies back to the attacker.',
  },
  {
    id: 'ir-revoke',
    title: 'Revoke active IdP sessions & refresh tokens',
    shortDetail: 'Invalidate all SSO cookies, refresh tokens, and active mobile/web sessions globally.',
    correctRank: 2,
    windowLabel: 'Min 5–10',
    rationale:
      'Must happen BEFORE password resets. Active refresh tokens and session cookies remain usable across cloud apps even after a password changes.',
  },
  {
    id: 'ir-reset',
    title: 'Reset passwords & rotate API/OAuth secrets',
    shortDetail: 'Change account passwords from a clean device and rotate saved keys, PATs, and SSH credentials.',
    correctRank: 3,
    windowLabel: 'Min 10–15',
    rationale:
      'Once the host is isolated and live sessions are dead, resetting passwords and secrets safely shuts down future login attempts without racing an active hijacker.',
  },
  {
    id: 'ir-audit',
    title: 'Audit mailbox rules & SSO app consents',
    shortDetail: 'Check for hidden forwarding rules, rogue MFA methods, and unauthorized third-party OAuth grants.',
    correctRank: 4,
    windowLabel: 'Min 15–22',
    rationale:
      'Attackers frequently plant inbox rules, backup passkeys, or OAuth tokens during the hijack window to survive both revocation and password resets.',
  },
  {
    id: 'ir-close',
    title: 'Close initial delivery gap & harden controls',
    shortDetail: 'Block the malicious domain/file hash, remove risky extensions, and confirm managed browser policies.',
    correctRank: 5,
    windowLabel: 'Min 22–30',
    rationale:
      'Finalizing IOC blocks and tightening browser extension or download rules prevents the same delivery chain from compromising a second employee.',
  },
];

// Intentionally scrambled so the user cannot submit immediately as-is.
export const INITIAL_SCRAMBLED_IR_ORDER = [
  'ir-reset',
  'ir-audit',
  'ir-isolate',
  'ir-close',
  'ir-revoke',
];

export function evaluateIrOrder(order: string[]): {
  correctPositions: number;
  score: number;
  passwordBeforeRevoke: boolean;
  isolateNotFirst: boolean;
} {
  let correctPositions = 0;
  order.forEach((id, idx) => {
    const step = IR_STEPS.find((s) => s.id === id);
    if (step && step.correctRank === idx + 1) {
      correctPositions += 1;
    }
  });

  const revokeIdx = order.indexOf('ir-revoke');
  const resetIdx = order.indexOf('ir-reset');
  const isolateIdx = order.indexOf('ir-isolate');

  return {
    correctPositions,
    score: Math.round((correctPositions / IR_STEPS.length) * 100),
    passwordBeforeRevoke: resetIdx !== -1 && revokeIdx !== -1 && resetIdx < revokeIdx,
    isolateNotFirst: isolateIdx !== 0,
  };
}
