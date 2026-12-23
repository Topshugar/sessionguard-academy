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
