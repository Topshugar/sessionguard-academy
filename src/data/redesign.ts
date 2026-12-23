import { RoleLens } from '../lib/redesignStorage';

export interface LensTriad {
  firstLabel: string;
  firstText: string;
  secondLabel: string;
  secondText: string;
  thirdLabel: string;
  thirdText: string;
}

export interface EverydaySurface {
  id: 'browser' | 'extensions' | 'ai-chat' | 'desktop';
  label: string;
  headline: string;
  pathSummary: string;
  lenses: Record<RoleLens, LensTriad>;
}

export const ROLE_LENS_OPTIONS: {
  id: RoleLens;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: 'beginner',
    label: 'Beginner',
    shortDesc: 'Plain English & first move',
  },
  {
    id: 'blue',
    label: 'Blue Team',
    shortDesc: 'Signals, policy & containment',
  },
  {
    id: 'pentester',
    label: 'Pentester',
    shortDesc: 'Surface, checks & verification',
  },
];

export const EVERYDAY_SURFACES: EverydaySurface[] = [
  {
    id: 'browser',
    label: 'Browser',
    headline: 'How one bad tab turns into a stolen login',
    pathSummary:
      'Your browser keeps you signed in using tiny session cookies saved right on your laptop. If a rogue script or local tool grabs that file, someone else steps straight into your open tabs without asking for your password.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'Active logins sit quietly inside your local browser profile.',
        secondLabel: 'Everyday analogy',
        secondText: 'It’s like leaving a spare house key taped inside your unlocked front porch.',
        thirdLabel: 'Do this first',
        thirdText: 'Keep work logins in a separate, managed browser profile that stays updated.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'Alert on non-browser processes reading Cookies or Login Data files.',
        secondLabel: 'Telemetry & policy',
        secondText: 'Enforce managed-device compliance and disk encryption in Conditional Access.',
        thirdLabel: 'Containment first',
        thirdText: 'Isolate the endpoint via EDR, then revoke all active IdP sessions.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Local profile cookie stores, weak TTLs, and missing HttpOnly/Secure flags.',
        secondLabel: 'Non-PII check',
        secondText: 'Inspect test-account response headers and confirm cookie scope stays tight.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm HttpOnly, Secure, SameSite, and rapid expiry on re-auth.',
      },
    },
  },
  {
    id: 'extensions',
    label: 'Extensions',
    headline: 'How a free extension steals your login without touching your password',
    pathSummary:
      'A handy PDF reader or coupon finder often asks for permission to read every website you visit. If the maker sells it or ships a quiet update, it can pocket your active logins from the background.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'Broad permissions let a tiny helper read almost every tab you open.',
        secondLabel: 'Everyday analogy',
        secondText: 'Giving a coat-check attendant the master key to every room in the building.',
        thirdLabel: 'Do this first',
        thirdText: 'Block unknown extensions on work browsers and keep only reviewed ones.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'Monitor newly added extensions requesting <all_urls>, cookies, or webRequest.',
        secondLabel: 'Telemetry & policy',
        secondText: 'Switch MDM browser policy from blocklist to default-deny allowlist.',
        thirdLabel: 'Containment first',
        thirdText: 'Force-remove flagged extension IDs and rotate affected SSO sessions.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Over-scoped manifest permissions paired with silent publisher auto-updates.',
        secondLabel: 'Non-PII check',
        secondText: 'Audit manifest.json permissions in a test profile against least privilege.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm enterprise policy rejects unapproved IDs and broad host scopes.',
      },
    },
  },
  {
    id: 'ai-chat',
    label: 'AI & Chat Apps',
    headline: 'How casual copy-paste leaks tokens into the wrong workspace',
    pathSummary:
      'People paste logs, config snippets, or shareable links into chat threads and third-party helpers to debug faster. One stray session token or API key stays searchable for months after the conversation ends.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'Live tokens often hide inside pasted headers, URLs, or debug output.',
        secondLabel: 'Everyday analogy',
        secondText: 'Writing your card number on a whiteboard in a busy conference room.',
        thirdLabel: 'Do this first',
        thirdText: 'Scrub secrets before pasting, and rotate any token shared by mistake.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'DLP rules watching for bearer tokens, API key prefixes, and auth headers.',
        secondLabel: 'Telemetry & policy',
        secondText: 'Log unsanctioned AI/SaaS uploads and apply short-lived OAuth grants.',
        thirdLabel: 'Containment first',
        thirdText: 'Revoke the exposed token immediately before editing or deleting chat history.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Verbose debug logs, share links, and chat histories retaining stale tokens.',
        secondLabel: 'Non-PII check',
        secondText: 'Search test repos and mock traces for unredacted Authorization headers.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm automated secret scanning and header redaction strip dummy tokens.',
      },
    },
  },
  {
    id: 'desktop',
    label: 'Desktop Apps',
    headline: 'How one cracked download quietly empties your keychain',
    pathSummary:
      'A look-alike installer from a search ad runs under your normal user account. In two seconds it copies browser cookies, saved passwords, and local app tokens out of your profile folder.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'Unsigned downloads can read the exact same files you can.',
        secondLabel: 'Everyday analogy',
        secondText: 'Inviting a stranger into your office while all your desk drawers are unlocked.',
        thirdLabel: 'Do this first',
        thirdText: 'Remove everyday admin rights and install apps only from trusted catalogs.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'Unsigned binaries spawning from Downloads and accessing profile databases.',
        secondLabel: 'Telemetry & policy',
        secondText: 'Enforce application control, SmartScreen/Safe Browsing, and EDR alerts.',
        thirdLabel: 'Containment first',
        thirdText: 'Network-isolate the laptop first, then revoke tokens before password reset.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Unrestricted local execution, standing admin rights, and plaintext caches.',
        secondLabel: 'Non-PII check',
        secondText: 'Validate whether test profiles permit unsigned binary launch from temp paths.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm app-allowlisting blocks unsigned test files and logs the attempt.',
      },
    },
  },
];

export interface StoryStep {
  id: 'click' | 'steal' | 'skip-mfa' | 'revoke';
  number: string;
  shortTitle: string;
  title: string;
  storyLine: string;
  lenses: Record<RoleLens, LensTriad>;
  fixTitle: string;
  fixSummary: string;
  fixResult: string;
}

export const STORY_STEPS: StoryStep[] = [
  {
    id: 'click',
    number: '01',
    shortTitle: 'The Click',
    title: 'A free extension or fake installer lands on the laptop',
    storyLine:
      'At 9:14 AM, Maya installs a free PDF converter she found via search. It looks normal, works for her document, and quietly runs with access to every open browser tab.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'Helpful-looking free tools often ask for way more access than they need.',
        secondLabel: 'Everyday analogy',
        secondText: 'Buying a flashlight app that insists on reading your text messages.',
        thirdLabel: 'Do this first',
        thirdText: 'Use company-approved apps and block unreviewed browser extensions.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'Browser install telemetry showing unapproved extension IDs or unsigned drops.',
        secondLabel: 'Policy control',
        secondText: 'Enforce default-deny extension allowlists and block risky executable downloads.',
        thirdLabel: 'Containment first',
        thirdText: 'Remove the extension/binary via MDM and check peer devices for the same hash.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Permissive endpoint download rules and unmanaged extension marketplaces.',
        secondLabel: 'Non-PII check',
        secondText: 'Review whether a standard user profile can install arbitrary extensions.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm MDM rejects unapproved installs cleanly and records the event.',
      },
    },
    fixTitle: 'Extension allowlist + managed catalog',
    fixSummary: 'Only IT-reviewed extensions and signed apps can run on Maya’s work browser.',
    fixResult: 'The fake PDF tool never installs. The takeover chain ends at second zero.',
  },
  {
    id: 'steal',
    number: '02',
    shortTitle: 'Cookie Stolen',
    title: 'Your active login cookie gets copied silently',
    storyLine:
      'Seconds later, the rogue helper reads the session cookie that keeps Maya signed into email and cloud docs. There is no pop-up, no lock screen, and no failed login alert.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'A stolen cookie carries full proof you already signed in.',
        secondLabel: 'Everyday analogy',
        secondText: 'Someone photocopying your concert wristband and walking straight through the gate.',
        thirdLabel: 'Do this first',
        thirdText: 'Shorten how long logins stay valid and keep cookies protected by default.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'EDR alerts on profile-store access plus outbound spikes from unexpected hosts.',
        secondLabel: 'Policy control',
        secondText: 'Shorten session TTLs, rotate refresh tokens, and enforce device binding.',
        thirdLabel: 'Containment first',
        thirdText: 'Invalidate the exposed session family and quarantine the source host.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Missing HttpOnly/Secure/SameSite flags and long-lived bearer cookies.',
        secondLabel: 'Non-PII check',
        secondText: 'Inspect cookie attributes and TTL on a dedicated QA test login.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm cookies set HttpOnly, Secure, SameSite, and reject rotated-token reuse.',
      },
    },
    fixTitle: 'Short-lived, device-bound sessions',
    fixSummary: 'Tokens expire quickly and require a private key that never leaves the laptop chip.',
    fixResult: 'Even if the text of the cookie is copied, it stops working off the laptop.',
  },
  {
    id: 'skip-mfa',
    number: '03',
    shortTitle: 'Skips MFA',
    title: 'The attacker walks straight past MFA from another city',
    storyLine:
      'At 9:15 AM, someone opens Maya’s exact session from a rented server overseas. Because the cookie proves she already passed MFA this morning, the app never asks for a code.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'MFA only checks the front door when you first type your password.',
        secondLabel: 'Everyday analogy',
        secondText: 'A bouncer checks your ID outside, then lets anyone holding your stamp walk back in.',
        thirdLabel: 'Do this first',
        thirdText: 'Turn on alerts when one login suddenly jumps cities or networks.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'Same session_id jumping ASNs, countries, or user agents within minutes.',
        secondLabel: 'Policy control',
        secondText: 'Bind Conditional Access to compliant devices and trigger step-up re-auth on risk.',
        thirdLabel: 'Containment first',
        thirdText: 'Terminate the anomalous session immediately and block the proxy ASN if needed.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Unbound bearer sessions accepted across mismatched IP, ASN, or device posture.',
        secondLabel: 'Non-PII check',
        secondText: 'Verify with test sessions whether IdP enforces continuous access checks.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm replayed test tokens trigger revocation or step-up authentication.',
      },
    },
    fixTitle: 'Continuous session checks',
    fixSummary: 'When a session jumps to a strange server network mid-stream, access pauses immediately.',
    fixResult: 'The overseas replay hits a re-auth wall and triggers a real alert.',
  },
  {
    id: 'revoke',
    number: '04',
    shortTitle: 'Revoke First',
    title: 'The defender kills the active session before resetting the password',
    storyLine:
      'If support resets Maya’s password first, the stolen session can stay open—giving the thief time to hide forwarding rules. Killing all active sessions first slams the door shut immediately.',
    lenses: {
      beginner: {
        firstLabel: 'What’s the risk?',
        firstText: 'Changing a password alone doesn’t always kick out someone already inside.',
        secondLabel: 'Everyday analogy',
        secondText: 'Changing the front-door lock while the burglar is still standing in the living room.',
        thirdLabel: 'Do this first',
        thirdText: 'Hit “sign out everywhere” first, then reset the password from a clean device.',
      },
      blue: {
        firstLabel: 'Detection signal',
        firstText: 'Watch post-incident logs for inbox rules, backup MFA adds, or OAuth consents.',
        secondLabel: 'Containment order',
        secondText: 'Isolate endpoint → revoke IdP sessions & refresh tokens → reset passwords.',
        thirdLabel: 'Follow-up audit',
        thirdText: 'Verify zero surviving refresh tokens or third-party app grants remain.',
      },
      pentester: {
        firstLabel: 'Attack surface',
        firstText: 'Password-reset flows failing to invalidate active JWTs or refresh-token families.',
        secondLabel: 'Non-PII check',
        secondText: 'On a test account, check if an old session token still works after password change.',
        thirdLabel: 'Verify fix',
        thirdText: 'Confirm global revocation immediately yields 401 on prior test tokens.',
      },
    },
    fixTitle: 'Session-first response playbook',
    fixSummary: 'One-click global sign-out clears every cookie and refresh token before the password changes.',
    fixResult: 'The hijacked session drops dead immediately. Then Maya resets safely.',
  },
];

export const COOKIE_SHIELD_LENSES: Record<RoleLens, { heading: string; note: string }> = {
  beginner: {
    heading: 'First step',
    note: 'Ask your team to turn on all three defaults on every login cookie before buying complex tools.',
  },
  blue: {
    heading: 'Telemetry & policy',
    note: 'Pair these flags with short access-token TTLs, refresh-token rotation, and IdP sign-out wired to EDR alerts.',
  },
  pentester: {
    heading: 'Verification check',
    note: 'Inspect Set-Cookie on a staging login to confirm HttpOnly, Secure, SameSite, and strict Path/Domain scoping.',
  },
};

export const BEFORE_AFTER_ITEMS: {
  id: string;
  label: string;
  beforeTitle: string;
  beforeDetail: string;
  afterTitle: string;
  afterDetail: string;
}[] = [
  {
    id: 'access',
    label: 'Access scope',
    beforeTitle: 'Broad, unscoped access',
    beforeDetail: 'Unmanaged profiles, random extensions, and long-lived sessions anywhere.',
    afterTitle: 'Scoped, managed sessions',
    afterDetail: 'Extension allowlists, compliant devices, and least-privilege access per app.',
  },
  {
    id: 'cookies',
    label: 'Cookie flags',
    beforeTitle: 'Missing cookie flags',
    beforeDetail: 'Tokens readable by scripts, sent over HTTP, and valid for months.',
    afterTitle: 'HttpOnly, Secure, SameSite + rotation',
    afterDetail: 'Tightly scoped cookies with short TTLs and rotating refresh tokens.',
  },
  {
    id: 'response',
    label: 'Incident response',
    beforeTitle: 'Password-only response',
    beforeDetail: 'Resetting passwords while stolen cookies and refresh tokens stay alive.',
    afterTitle: 'IdP session revocation first',
    afterDetail: 'Global session revocation kills active access before password reset.',
  },
  {
    id: 'ownership',
    label: 'API checks',
    beforeTitle: 'Replay & ID exposure',
    beforeDetail: 'Endpoints trust URL IDs and replay tokens without checking who owns the record.',
    afterTitle: 'Server-side ownership checks',
    afterDetail: 'Every read verifies authenticated owner ID and returns 403 on mismatch.',
  },
];

export interface MoveScenario {
  id: string;
  label: string;
  situation: string;
  risk: string;
  options: {
    id: string;
    label: string;
    isSmartest: boolean;
    feedback: string;
  }[];
}

export const FIRST_MOVES_SCENARIOS: MoveScenario[] = [
  {
    id: 'move-1',
    label: 'Scenario 1 of 3',
    situation:
      'An alert says someone just opened your coworker’s active email session from an overseas server.',
    risk: 'A live session is open right now.',
    options: [
      {
        id: 'reset-pw',
        label: 'Reset the password first',
        isSmartest: false,
        feedback:
          'Close, but risky first. Password resets stop future logins, while stolen cookies and refresh tokens can stay alive long enough for the intruder to add forwarding rules.',
      },
      {
        id: 'kill-session',
        label: 'Kill active sessions first',
        isSmartest: true,
        feedback:
          'Spot on. Global sign-out drops the live cookie immediately. Once the intruder is kicked out, resetting the password from a clean device locks the front door too.',
      },
    ],
  },
  {
    id: 'move-2',
    label: 'Scenario 2 of 3',
    situation:
      'A teammate pasted a raw API debug header into a public project chat by mistake.',
    risk: 'A live token may already be copied or cached.',
    options: [
      {
        id: 'rotate-now',
        label: 'Revoke and rotate the token',
        isSmartest: true,
        feedback:
          'Smart move. Deleting the message helps, but anyone who saw the chat notification already has the string. Rotating the token makes the old copy useless right away.',
      },
      {
        id: 'just-delete',
        label: 'Just delete the chat message',
        isSmartest: false,
        feedback:
          'Not enough on its own. Chat notifications, screenshots, and audit caches can preserve the value even after deletion—always rotate an exposed token.',
      },
    ],
  },
  {
    id: 'move-3',
    label: 'Scenario 3 of 3',
    situation:
      'A popular free browser extension updates and asks to read cookies on every website you visit.',
    risk: 'Broad access reaches every corporate tab.',
    options: [
      {
        id: 'remove-ext',
        label: 'Remove it from work browsers',
        isSmartest: true,
        feedback:
          'Exactly right. A utility tool shouldn’t read cookies across your email, banking, or SSO dashboard. Removing it closes the session-theft path immediately.',
      },
      {
        id: 'keep-ext',
        label: 'Approve it since it has good reviews',
        isSmartest: false,
        feedback:
          'Star ratings don’t equal safety. Even popular extensions get bought out or compromised during quiet auto-updates, putting every logged-in tab at risk.',
      },
    ],
  },
];

export interface MockOrderSimple {
  id: number;
  owner: string;
  isYours: boolean;
  item: string;
  total: string;
  status: string;
}

export const SIMPLE_MOCK_ORDERS: MockOrderSimple[] = [
  {
    id: 101,
    owner: 'You (Alex)',
    isYours: true,
    item: 'Security Key (2-pack)',
    total: '$94.00',
    status: 'Delivered',
  },
  {
    id: 102,
    owner: 'Maya Lin (Another customer)',
    isYours: false,
    item: 'Annual Team Backup Plan',
    total: '$480.00',
    status: 'Processing',
  },
];

export const ETHICAL_LAB_LENSES: {
  api: Record<RoleLens, LensTriad>;
  code: Record<RoleLens, LensTriad>;
} = {
  api: {
    beginner: {
      firstLabel: 'What’s the risk?',
      firstText: 'The server blindly trusts the order number in the URL.',
      secondLabel: 'Everyday analogy',
      secondText: 'A coat check handing you any jacket just because you guessed the ticket number.',
      thirdLabel: 'Do this first',
      thirdText: 'Verify the logged-in user owns the record before returning it.',
    },
    blue: {
      firstLabel: 'Detection signal',
      firstText: 'Sequential 200 OK reads across many distinct object IDs from one user.',
      secondLabel: 'Policy control',
      secondText: 'Enforce centralized authorization middleware and rate-limit object lookups.',
      thirdLabel: 'Containment first',
      thirdText: 'Revoke the abusing token, inspect audit logs, and hotfix the missing check.',
    },
    pentester: {
      firstLabel: 'Attack surface',
      firstText: 'Object-level authorization gaps on predictable numeric REST/GraphQL IDs.',
      secondLabel: 'Non-PII check',
      secondText: 'Swap IDs between two owned test accounts to confirm whether 403 is returned.',
      thirdLabel: 'Verify fix',
      thirdText: 'Confirm cross-account reads and writes consistently return 403 Forbidden.',
    },
  },
  code: {
    beginner: {
      firstLabel: 'What’s the risk?',
      firstText: 'Typing untrusted text directly into a command lets characters alter logic.',
      secondLabel: 'Everyday analogy',
      secondText: 'Reading a guest’s note out loud as if it were an official store instruction.',
      thirdLabel: 'Do this first',
      thirdText: 'Keep user input separated from code using parameterized queries.',
    },
    blue: {
      firstLabel: 'Detection signal',
      firstText: 'WAF/app alerts on syntax errors, unexpected query latency, or anomalous rows.',
      secondLabel: 'Policy control',
      secondText: 'Enforce SAST checks blocking string-concatenated queries in CI pipelines.',
      thirdLabel: 'Containment first',
      thirdText: 'Block offending endpoints/IPs, review DB audit logs, and deploy bound queries.',
    },
    pentester: {
      firstLabel: 'Attack surface',
      firstText: 'Direct string interpolation into SQL queries or unescaped HTML sinks.',
      secondLabel: 'Non-PII check',
      secondText: 'Check code paths for prepared statements and safe context-aware encoding.',
      thirdLabel: 'Verify fix',
      thirdText: 'Confirm special characters are stored and rendered strictly as inert text.',
    },
  },
};

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  abused: string;
  defend: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'session-cookie',
    term: 'Session Cookie',
    definition:
      'A tiny pass stored by your browser after you sign in so apps remember you without asking for your password on every click.',
    abused: 'Copied by rogue extensions or infostealers and replayed from another device to skip MFA.',
    defend: 'Set HttpOnly, Secure, SameSite, keep lifetimes short, and revoke on suspicion.',
  },
  {
    id: 'refresh-token',
    term: 'Refresh Token',
    definition:
      'A longer-lived credential that quietly mints fresh access tokens in the background so you stay signed in across days.',
    abused: 'Even after a password reset, a stolen refresh token can keep generating new sessions.',
    defend: 'Rotate refresh tokens on every use and revoke the entire token family during sign-out.',
  },
  {
    id: 'idp',
    term: 'IdP (Identity Provider)',
    definition:
      'The central login hub (like Entra ID, Okta, or Google Workspace) that checks who you are and hands out app sessions.',
    abused: 'Attackers race to keep stolen IdP tokens alive so they can hop into email, chat, and cloud drives.',
    defend: 'Enforce Conditional Access, compliant devices, and global IdP session revocation first.',
  },
  {
    id: 'infostealer',
    term: 'Infostealer',
    definition:
      'Lightweight malware disguised as a crack, installer, or helper tool that scoops up browser cookies, passwords, and tokens.',
    abused: 'Reads the browser’s cookie database straight from disk in seconds, bypassing header flags.',
    defend: 'Block unsigned downloads, remove standing admin rights, and isolate endpoints via EDR.',
  },
  {
    id: 'bola-idor',
    term: 'BOLA / IDOR',
    definition:
      'A missing authorization check where an API hands back another user’s record simply because someone changed an ID in the URL.',
    abused: 'A logged-in user swaps an order or ticket number (e.g., 101 → 102) to read someone else’s data.',
    defend: 'Verify record ownership server-side on every request and return 403 Forbidden on mismatch.',
  },
  {
    id: 'dpop-dbsc',
    term: 'DPoP / DBSC (Device-Bound Tokens)',
    definition:
      'Modern standards that tie short-lived session tokens to a cryptographic key sealed inside your laptop’s hardware chip.',
    abused: 'Without device binding, any copied bearer token works equally well on an attacker’s machine.',
    defend: 'Enable hardware-bound proof-of-possession and fast rotation so stolen text fails off-device.',
  },
  {
    id: 'asn',
    term: 'ASN (Autonomous System Number)',
    definition:
      'The unique network ID belonging to an ISP, mobile carrier, or cloud host that shows where traffic is actually coming from.',
    abused: 'Replayed sessions often jump abruptly from a home/office ASN to a rented cloud or proxy ASN.',
    defend: 'Alert on sudden mid-session ASN changes and trigger step-up checks or immediate revocation.',
  },
];

export interface DrillQuestion {
  id: string;
  number: string;
  topic: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  keyFix: string;
  lenses: Record<RoleLens, { howItBreaks: string; howToProtect: string }>;
}

export const SESSION_DRILL_QUESTIONS: DrillQuestion[] = [
  {
    id: 'q1-reset',
    number: '01',
    topic: 'Password Reset Gap',
    prompt: 'After a user’s session cookie is stolen, why does resetting only their password often fail?',
    options: [
      { id: 'a', label: 'The browser automatically emails the new password to the attacker.' },
      { id: 'b', label: 'Existing session cookies and refresh tokens can stay valid after the reset.' },
      { id: 'c', label: 'Passwords expire only after 30 days by default.' },
      { id: 'd', label: 'MFA blocks password resets from working.' },
    ],
    correctOptionId: 'b',
    keyFix: 'Revoke all active IdP sessions and refresh-token families before resetting the password.',
    lenses: {
      beginner: {
        howItBreaks: 'Changing the lock doesn’t kick out someone already inside using a copied wristband.',
        howToProtect: 'Hit “sign out everywhere” first, then change the password on a clean device.',
      },
      blue: {
        howItBreaks: 'Surviving refresh tokens keep minting fresh access tokens in the background.',
        howToProtect: 'Trigger IdP global revocation and invalidate token families before password reset.',
      },
      pentester: {
        howItBreaks: 'Reset endpoints often rotate password hashes without invalidating active JWT/refresh state.',
        howToProtect: 'Test whether pre-reset tokens return 401 immediately after a password change.',
      },
    },
  },
  {
    id: 'q2-httponly',
    number: '02',
    topic: 'Script Access Control',
    prompt: 'Which cookie flag stops injected JavaScript (XSS) from reading a session cookie via document.cookie?',
    options: [
      { id: 'a', label: 'Secure' },
      { id: 'b', label: 'SameSite=Lax' },
      { id: 'c', label: 'HttpOnly' },
      { id: 'd', label: 'Max-Age' },
    ],
    correctOptionId: 'c',
    keyFix: 'Set the HttpOnly attribute on every authentication and session cookie.',
    lenses: {
      beginner: {
        howItBreaks: 'Without a script barrier, sneaky code on a page can read your login pass in one line.',
        howToProtect: 'Turn on HttpOnly so cookies travel only to the server—never to page scripts.',
      },
      blue: {
        howItBreaks: 'A single XSS bug dumps bearer session strings straight out of browser memory.',
        howToProtect: 'Enforce HttpOnly via gateway policy and monitor Set-Cookie headers in staging.',
      },
      pentester: {
        howItBreaks: 'Missing HttpOnly turns reflected or stored XSS into instant session theft.',
        howToProtect: 'Verify every auth cookie in Set-Cookie includes HttpOnly and tight Path/Domain scope.',
      },
    },
  },
  {
    id: 'q3-disk',
    number: '03',
    topic: 'Disk Theft Bypass',
    prompt: 'Why can an attacker still steal a cookie that has HttpOnly, Secure, AND SameSite enabled?',
    options: [
      { id: 'a', label: 'Those flags disable encryption inside Chrome and Edge.' },
      { id: 'b', label: 'Infostealer malware reads the browser’s cookie database straight from disk.' },
      { id: 'c', label: 'SameSite only protects cookies on mobile phones.' },
      { id: 'd', label: 'HTTPS strips HttpOnly during redirects.' },
    ],
    correctOptionId: 'b',
    keyFix: 'Pair browser flags with endpoint protection, extension allowlists, and device-bound tokens.',
    lenses: {
      beginner: {
        howItBreaks: 'Cookie flags only guard traffic in the browser—malware can copy the saved file directly.',
        howToProtect: 'Block untrusted downloads and use hardware-bound logins that break off your laptop.',
      },
      blue: {
        howItBreaks: 'Header flags don’t stop local processes reading the SQLite Cookies store under user context.',
        howToProtect: 'Alert on non-browser access to profile stores and pair with EDR isolation + DBSC.',
      },
      pentester: {
        howItBreaks: 'Local infostealers bypass all three browser flags by extracting profile databases offline.',
        howToProtect: 'Validate endpoint execution controls and confirm tokens cannot replay on another host.',
      },
    },
  },
  {
    id: 'q4-dpop',
    number: '04',
    topic: 'Device Binding',
    prompt: 'What makes Device-Bound tokens (DPoP / DBSC) stop replay attacks after a cookie is copied?',
    options: [
      { id: 'a', label: 'They hide the cookie inside an email attachment.' },
      { id: 'b', label: 'The copied token fails without a proof signed by the original laptop’s hardware key.' },
      { id: 'c', label: 'They double the length of the user’s password.' },
      { id: 'd', label: 'They prevent users from opening more than one tab.' },
    ],
    correctOptionId: 'b',
    keyFix: 'Bind short-lived, rotating session tokens to device hardware keys via DPoP or DBSC.',
    lenses: {
      beginner: {
        howItBreaks: 'Plain bearer cookies work for anyone holding the text, no matter which computer they use.',
        howToProtect: 'Hardware-bound tokens act like a badge tied to your laptop chip—copies fail elsewhere.',
      },
      blue: {
        howItBreaks: 'Bearer sessions lack cryptographic proof of possession, enabling cross-device replay.',
        howToProtect: 'Adopt DPoP/DBSC with short TTLs and fast rotation across managed IdP apps.',
      },
      pentester: {
        howItBreaks: 'Replaying an unbound token from a proxy succeeds because possession alone grants access.',
        howToProtect: 'Confirm exported test tokens are rejected without the matching client-side key signature.',
      },
    },
  },
  {
    id: 'q5-asn',
    number: '05',
    topic: 'Live Replay Response',
    prompt: 'An alert shows a coworker’s active email session just jumped to an unfamiliar cloud ASN overseas. What is your first move?',
    options: [
      { id: 'a', label: 'Wait until morning to ask if they are traveling.' },
      { id: 'b', label: 'Change their password and leave active sessions running.' },
      { id: 'c', label: 'Revoke all active IdP sessions and refresh tokens immediately.' },
      { id: 'd', label: 'Delete the alert and clear browser history.' },
    ],
    correctOptionId: 'c',
    keyFix: 'Revoke active IdP sessions and refresh tokens first, isolate the host, then reset credentials.',
    lenses: {
      beginner: {
        howItBreaks: 'Waiting or resetting only the password lets an intruder stay inside reading mail right now.',
        howToProtect: 'Kill live access first, then verify the laptop is clean before updating passwords.',
      },
      blue: {
        howItBreaks: 'A sudden mid-session ASN jump is a classic cookie-replay signal during active takeover.',
        howToProtect: 'Follow containment order: isolate endpoint → revoke IdP tokens → reset → audit rules.',
      },
      pentester: {
        howItBreaks: 'Apps that fail to revoke or step-up on abrupt ASN/posture drift allow silent persistence.',
        howToProtect: 'Confirm continuous access evaluation forces 401/re-auth on simulated replay jumps.',
      },
    },
  },
  {
    id: 'q6-bola',
    number: '06',
    topic: 'API Ownership Check',
    prompt: 'What is the proper server-side fix for BOLA / IDOR on GET /api/orders/102?',
    options: [
      { id: 'a', label: 'Hide the order number button in the frontend UI.' },
      { id: 'b', label: 'Encode 102 in Base64 before sending it in the URL.' },
      { id: 'c', label: 'Verify order.owner_id === session.user_id on the server and return 403 on mismatch.' },
      { id: 'd', label: 'Ask users nicely not to edit numbers in the address bar.' },
    ],
    correctOptionId: 'c',
    keyFix: 'Enforce server-side ownership checks (order.owner_id === session.user_id) and return 403 Forbidden.',
    lenses: {
      beginner: {
        howItBreaks: 'Hiding or scrambling the link still lets anyone peek if the server skips checking ownership.',
        howToProtect: 'Always make the server check “does this belong to you?” before handing back data.',
      },
      blue: {
        howItBreaks: 'Unscoped object lookups let one compromised token scrape records sequentially.',
        howToProtect: 'Use centralized authorization middleware, rate limits, and alerts on sequential ID reads.',
      },
      pentester: {
        howItBreaks: 'Client-side hiding and Base64 obfuscation fail immediately against direct API requests.',
        howToProtect: 'Swap IDs between two owned test accounts and verify consistent 403 Forbidden responses.',
      },
    },
  },
];


