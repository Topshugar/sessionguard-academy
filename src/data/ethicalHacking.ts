export interface MockOrderRecord {
  orderId: number;
  ownerUserId: string;
  ownerLabel: string;
  item: string;
  tier: string;
  amount: string;
  status: string;
  shippingRegion: string;
}

export const CURRENT_MOCK_USER_ID = 'usr_1042';
export const CURRENT_MOCK_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMTA0MiIsIm5hbWUiOiJBbGV4IFBhcmtlciIsInJvbGUiOiJjdXN0b21lciJ9.demo_sig_not_real';

export const MOCK_ORDERS: MockOrderRecord[] = [
  {
    orderId: 1001,
    ownerUserId: 'usr_1042',
    ownerLabel: 'Alex Parker (You)',
    item: 'Hardware Security Key — 2-Pack',
    tier: 'Standard',
    amount: '$94.00',
    status: 'Delivered',
    shippingRegion: 'Austin, US',
  },
  {
    orderId: 1002,
    ownerUserId: 'usr_1099',
    ownerLabel: 'Jordan Lee (Another Account)',
    item: 'Annual Team Backup License',
    tier: 'Enterprise Demo',
    amount: '$480.00',
    status: 'Processing',
    shippingRegion: 'Toronto, CA',
  },
  {
    orderId: 1003,
    ownerUserId: 'usr_1124',
    ownerLabel: 'Sam Rivera (Another Account)',
    item: 'USB-C Privacy Adapter',
    tier: 'Standard',
    amount: '$38.00',
    status: 'In Transit',
    shippingRegion: 'Dublin, IE',
  },
  {
    orderId: 1004,
    ownerUserId: 'usr_1042',
    ownerLabel: 'Alex Parker (You)',
    item: 'Security Awareness Workbook',
    tier: 'Digital',
    amount: '$24.00',
    status: 'Completed',
    shippingRegion: 'Digital Delivery',
  },
];

export function evaluateSqlInputConcept(username: string, parameterized: boolean): {
  queryPreview: string;
  hasSpecialSyntax: boolean;
  outcome: 'blocked' | 'safe' | 'exposed';
  summary: string;
} {
  const hasSpecialSyntax = /['";`]|--|\b(or|and|union|select|drop)\b/i.test(username);

  if (parameterized) {
    return {
      queryPreview: 'SELECT id, display_name FROM mock_users WHERE username = ?;\n-- Bound parameter $1: ' + JSON.stringify(username || ''),
      hasSpecialSyntax,
      outcome: 'blocked',
      summary: hasSpecialSyntax
        ? 'Input contains query control characters, but parameterized binding treats the entire value strictly as plain data.'
        : 'Query structure stays fixed; user input is safely separated from SQL syntax.',
    };
  }

  return {
    queryPreview: `SELECT id, display_name FROM mock_users WHERE username = '${username}';`,
    hasSpecialSyntax,
    outcome: hasSpecialSyntax ? 'exposed' : 'safe',
    summary: hasSpecialSyntax
      ? 'String concatenation mixes untrusted input directly into the SQL command structure, allowing special characters to alter query logic.'
      : 'No special SQL syntax detected yet. When untrusted input includes quotes or keywords, concatenation can alter the query.',
  };
}

export function escapeHtmlDisplay(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function evaluateCommentConcept(comment: string, encoded: boolean): {
  domPreview: string;
  renderedText: string;
  hasMarkup: boolean;
  outcome: 'blocked' | 'safe' | 'exposed';
  summary: string;
} {
  const hasMarkup = /<|>|onerror=|onload=|javascript:/i.test(comment);
  const safeEncoded = escapeHtmlDisplay(comment);

  if (encoded) {
    return {
      domPreview: `<p class="comment">${safeEncoded}</p>`,
      renderedText: comment,
      hasMarkup,
      outcome: 'blocked',
      summary: hasMarkup
        ? 'Output encoding converts angle brackets and quotes into harmless text entities so the browser never parses them as markup.'
        : 'Safe output encoding is active; untrusted text cannot introduce executable HTML elements.',
    };
  }

  return {
    domPreview: `<p class="comment">${comment}</p>`,
    renderedText: comment,
    hasMarkup,
    outcome: hasMarkup ? 'exposed' : 'safe',
    summary: hasMarkup
      ? 'Inserting raw markup into an HTML sink risks script execution. This sandbox displays the string safely without executing HTML.'
      : 'No markup characters detected yet. Without output encoding, HTML tags typed by users are interpreted by the browser parser.',
  };
}

export interface CtfChallenge {
  id: string;
  number: string;
  title: string;
  category: string;
  difficulty: 'Beginner';
  prompt: string;
  artifactLabel: string;
  artifactContent: string;
  hint: string;
  flagHash: string;
  lesson: string;
  helperActionLabel?: string;
}

// Simple deterministic hash so plaintext flags are not displayed in UI components.
export function simpleHash(value: string): string {
  let h = 2166136261;
  const normalized = value.trim();
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

// Flags constructed dynamically for purely local beginner puzzle validation.
export const CTF_CHALLENGES: CtfChallenge[] = [
  {
    id: 'ctf-b64',
    number: '01',
    title: 'Decode the Mock Session Claim',
    category: 'Token Encoding',
    difficulty: 'Beginner',
    prompt:
      'A mock token note uses Base64 encoding to hold a hidden learning marker. Decode the Base64 string to retrieve the flag value.',
    artifactLabel: 'mock_token_payload.txt',
    artifactContent: 'U0dBe2Jhc2U2NF9pc19ub3RfZW5jcnlwdGlvbn0=',
    hint: 'Base64 is reversible encoding, not encryption. Use the built-in decoder button below or standard decoding.',
    flagHash: simpleHash(atob('U0dBe2Jhc2U2NF9pc19ub3RfZW5jcnlwdGlvbn0=')),
    lesson:
      'Encoding formats like Base64 never protect confidentiality. Sensitive session state should stay server-side or be properly encrypted and signed.',
    helperActionLabel: 'Decode Base64 preview',
  },
  {
    id: 'ctf-secret',
    number: '02',
    title: 'Spot the Client-Side Dummy Secret',
    category: 'Secret Hygiene',
    difficulty: 'Beginner',
    prompt:
      'Review this sample frontend JavaScript snippet and identify the dummy flag accidentally hardcoded as a client-side API key.',
    artifactLabel: 'sample_client_config.js',
    artifactContent: [
      'export const analyticsConfig = {',
      '  region: "us-west-demo",',
      '  timeoutMs: 4000,',
      '  // Dummy educational value — never place real keys in client code',
      '  demoApiKey: "SGA{keep_secrets_server_side}",',
      '  retryCount: 2,',
      '};',
    ].join('\n'),
    hint: 'Look closely at the value assigned to demoApiKey.',
    flagHash: simpleHash('SGA{keep_secrets_server_side}'),
    lesson:
      'Anything shipped inside frontend JavaScript bundles is visible to every visitor. Keep API credentials and signing secrets exclusively on backend servers.',
  },
  {
    id: 'ctf-header',
    number: '03',
    title: 'Inspect the Mock HTTP Response Header',
    category: 'HTTP Inspection',
    difficulty: 'Beginner',
    prompt:
      'Developers sometimes leave debug metadata inside HTTP response headers. Inspect the simulated response below and submit the hidden marker.',
    artifactLabel: 'mock_http_response.txt',
    artifactContent: [
      'HTTP/1.1 200 OK',
      'Content-Type: application/json; charset=utf-8',
      'Cache-Control: no-store',
      'X-Content-Type-Options: nosniff',
      'X-Debug-Notice: SGA{audit_response_headers}',
      'Strict-Transport-Security: max-age=31536000; includeSubDomains',
    ].join('\n'),
    hint: 'Check custom X- prefixed headers in the simulated response.',
    flagHash: simpleHash('SGA{audit_response_headers}'),
    lesson:
      'Custom debug headers can leak internal versions, routing details, or test identifiers. Strip non-essential diagnostic headers before deploying to production.',
  },
];
