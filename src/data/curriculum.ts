import { CurriculumModule } from '../types/academy';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    id: 'm1',
    number: '01',
    title: 'How Infostealers & Session Hijacking Work',
    shortTitle: 'Infostealers & Hijacking',
    readTime: '6 min read',
    summary:
      'Modern attackers often skip password guessing entirely. By capturing active browser session cookies and saved credentials from an endpoint, they step straight into already-authenticated cloud apps.',
    coreConcepts: [
      {
        heading: 'Local Browser Profile Exposure',
        body: 'Infostealer malware targets the local user profile directory where browsers store session cookies, autofill entries, saved passwords, and local extension storage. Because it runs inside the logged-in user context, OS-level protections bound only to the user account rarely block it on their own.',
      },
      {
        heading: 'Why MFA Alone Is Not Enough After Theft',
        body: 'Multi-factor authentication verifies who signed in when the session began. Once the identity provider issues a bearer session cookie or refresh token, presenting that stolen artifact from another device lets an attacker bypass the login prompt and MFA challenge completely until the token expires or is revoked.',
      },
      {
        heading: 'The Browser Extension Blind Spot',
        body: 'Over-permissioned extensions run with broad privileges across every tab the user opens. Even a legitimate extension that is sold to a new publisher or silently updated can read session tokens, intercept form submissions, or modify web requests in place.',
      },
    ],
    comparisons: [
      {
        topic: 'Session Credentials',
        goesWrong:
          'Long-lived bearer cookies sit unprotected on disk and work from any IP address or device without re-checking MFA.',
        defenderStop:
          'Bind sessions to device signals, shorten token lifetimes, and enforce continuous access checks so copied cookies fail outside trusted hosts.',
      },
      {
        topic: 'MFA Coverage',
        goesWrong:
          'Teams assume MFA stops account takeover even when an attacker replays an already-authenticated session token.',
        defenderStop:
          'Pair phishing-resistant MFA (FIDO2/WebAuthn) with rapid server-side session revocation and anomaly detection after sign-in.',
      },
      {
        topic: 'Browser Extensions',
        goesWrong:
          'Users freely install coupon, PDF, or productivity extensions carrying broad host and cookie access permissions.',
        defenderStop:
          'Enforce default-deny extension allowlists and review requested permissions before allowing installation on work profiles.',
      },
    ],
    takeaways: [
      'A stolen session cookie represents an active, pre-authenticated identity—MFA only guards the front door.',
      'Infostealers frequently arrive via fake installers, malicious ad redirects, or trojanized utility tools.',
      'Browser extensions with broad host and cookie access expand your attack surface far beyond the web apps you trust.',
    ],
    relatedLab: {
      label: 'Try Extension Risk Triage',
      route: 'labs',
      labTab: 'extensions',
    },
  },
  {
    id: 'm2',
    number: '02',
    title: 'Endpoint & Browser Hardening',
    shortTitle: 'Endpoint & Browser',
    readTime: '5 min read',
    summary:
      'Preventing infostealer access starts by treating the browser as a managed enterprise workspace—locking down what can execute, which extensions can run, and where credentials live.',
    coreConcepts: [
      {
        heading: 'Managed Devices & Conditional Access',
        body: 'Restrict corporate SaaS sign-ins to healthy, enrolled endpoints verified by EDR and device compliance posture. Even if an employee enters valid credentials or loses a cookie from an unmanaged home PC, Conditional Access blocks access from unrecognized devices.',
      },
      {
        heading: 'Extension Allowlists & Browser Policy',
        body: 'Switch Chrome, Edge, or Firefox management from blocklists to strict allowlists. Block high-risk permissions centrally, force-install only vetted security/SSO extensions, and keep automated browser patching enabled so known sandbox escapes close quickly.',
      },
      {
        heading: 'Disabling Built-In Password Saving & Download Hygiene',
        body: 'Disable browser-native password autofill in favor of an approved enterprise password manager that requires hardware-backed unlock. Pair this with download warnings, blocking risky executable/archive types from email or unverified domains, and separating personal and work browser profiles.',
      },
    ],
    comparisons: [
      {
        topic: 'Device Trust',
        goesWrong:
          'Employees log into corporate SSO from personal laptops or unpatched devices with no endpoint visibility.',
        defenderStop:
          'Require managed, compliant device certificates in Conditional Access before issuing access to sensitive business apps.',
      },
      {
        topic: 'Credential Storage',
        goesWrong:
          'Critical SaaS passwords sit in the browser’s local saved-password store right beside session cookies.',
        defenderStop:
          'Disable built-in browser password saving via MDM policy and standardize on a vaulted enterprise password manager with SSO.',
      },
      {
        topic: 'Download Hygiene',
        goesWrong:
          'Users download look-alike software installers from search ads and run them with local admin privileges.',
        defenderStop:
          'Remove standing local admin rights, enable Enhanced Safe Browsing, and restrict script/unsigned binary execution.',
      },
    ],
    takeaways: [
      'A default-deny extension allowlist removes one of the highest-impact session hijacking paths overnight.',
      'Separating corporate SSO into a dedicated managed browser profile limits spillover from personal browsing.',
      'Removing local administrator privileges raises the cost of installing persistent malware or disabling EDR.',
    ],
    relatedLab: {
      label: 'Open Hardening Checklists',
      route: 'cheatsheets',
    },
  },
  {
    id: 'm3',
    number: '03',
    title: 'Cookie, Token & Session Defense',
    shortTitle: 'Cookies & Tokens',
    readTime: '7 min read',
    summary:
      'Strong application engineering ensures that even if a page runs untrusted script or traffic faces downgrade attempts, session credentials stay unreadable, short-lived, and hard to replay.',
    coreConcepts: [
      {
        heading: 'Hardened Set-Cookie Attributes',
        body: 'Every session cookie should ship with HttpOnly (blocking JavaScript reads during XSS), Secure (restricting transmission strictly to HTTPS), SameSite=Lax or Strict (limiting cross-site submission for CSRF defense), and a tight Max-Age aligned to risk.',
      },
      {
        heading: 'Short-Lived Tokens & Refresh-Token Rotation',
        body: 'Keep access tokens short-lived (minutes to an hour) and rotate refresh tokens on every single use. If both the attacker and legitimate user attempt to spend the same refresh token, reuse detection immediately invalidates the entire token family.',
      },
      {
        heading: 'Proof-of-Possession (DPoP) & FIDO2/WebAuthn',
        body: 'Sender-constrained protocols like DPoP and emerging Device Bound Session Credentials cryptographically tie sessions to a hardware-backed private key on the client. Pairing this with phishing-resistant FIDO2/WebAuthn passkeys blocks adversary-in-the-middle login proxies.',
      },
    ],
    comparisons: [
      {
        topic: 'Cookie Exposure',
        goesWrong:
          'Session cookies omit HttpOnly and Secure, allowing XSS scripts or plaintext HTTP redirects to expose tokens.',
        defenderStop:
          'Set HttpOnly, Secure, SameSite=Lax/Strict, and minimal Max-Age on every authentication cookie by default.',
      },
      {
        topic: 'Token Lifetime',
        goesWrong:
          'Static 365-day tokens remain valid for months with no rotation or reuse detection.',
        defenderStop:
          'Use short-lived access tokens plus rotating refresh tokens with automatic token-family revocation on replay.',
      },
      {
        topic: 'Replay Resistance',
        goesWrong:
          'Bearer tokens work identically on any machine that presents the string.',
        defenderStop:
          'Adopt DPoP/mTLS or device-bound session credentials so stolen tokens cannot be replayed without the device key.',
      },
    ],
    takeaways: [
      'HttpOnly stops XSS from reading cookies via document.cookie; Secure prevents HTTPS-to-HTTP leakage.',
      'SameSite=Strict gives maximum CSRF protection; SameSite=Lax balances usability for normal top-level navigation.',
      'Device-bound sessions and refresh-token rotation turn a silent token theft into a failed or instantly detected event.',
    ],
    relatedLab: {
      label: 'Launch Cookie Hardening Lab',
      route: 'labs',
      labTab: 'cookie',
    },
  },
  {
    id: 'm4',
    number: '04',
    title: 'Detection & Session-First Incident Response',
    shortTitle: 'Detection & Response',
    readTime: '6 min read',
    summary:
      'When a session is hijacked, speed and sequence decide whether the incident ends in minutes or lingers for weeks. Defenders must spot anomalies early and revoke active sessions before resetting passwords.',
    coreConcepts: [
      {
        heading: 'Endpoint & Identity Telemetry',
        body: 'Combine EDR detections (unexpected non-browser processes accessing browser Cookies or Login Data files) with IdP sign-in telemetry (mid-session ASN/IP changes, impossible travel, unusual user-agent shifts, or sudden bulk cloud file exports).',
      },
      {
        heading: 'Stealer-Log Monitoring',
        body: 'Monitor vetted threat-intelligence feeds and breached-credential services for corporate domains and employee email patterns. Early notification of an exposed log lets security teams proactively revoke sessions and isolate endpoints before attackers cash in.',
      },
      {
        heading: 'Why Revocation Must Precede Password Reset',
        body: 'Changing a password only blocks future sign-ins—it does not immediately kill every active session cookie or OAuth refresh token across cloud apps unless explicitly revoked. If an attacker remains logged in during a password reset, they can establish mailbox forwarding rules, register rogue MFA methods, or export sensitive records.',
      },
    ],
    comparisons: [
      {
        topic: 'Early Detection',
        goesWrong:
          'Teams only review failed login attempts and miss valid sessions switching from residential ISPs to foreign VPS proxies.',
        defenderStop:
          'Alert on mid-session ASN/country shifts, sudden OAuth consent spikes, and unsigned binaries reading browser storage.',
      },
      {
        topic: 'Containment Order',
        goesWrong:
          'Help desk resets the password first and closes the ticket while stolen refresh tokens stay active.',
        defenderStop:
          'Isolate the host first, revoke all active IdP sessions and refresh tokens immediately, then rotate passwords and secrets.',
      },
      {
        topic: 'Persistence Cleanup',
        goesWrong:
          'Responders miss hidden inbox rules, backup MFA keys, or third-party OAuth grants created during the hijack.',
        defenderStop:
          'Audit mailbox forwarding rules, newly registered MFA devices, and SaaS OAuth consents before restoring normal access.',
      },
    ],
    takeaways: [
      'A password reset without session revocation leaves an active infostealer session open.',
      'Pair EDR file-access alerts on browser profile directories with IdP session-anomaly detections.',
      'Always finish containment by auditing persistence mechanisms and closing the initial delivery vector.',
    ],
    relatedLab: {
      label: 'Practice IR Order Sorter',
      route: 'labs',
      labTab: 'ir',
    },
  },
];
