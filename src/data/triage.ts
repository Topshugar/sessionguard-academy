import { TriageSample } from '../types/academy';

export const TRIAGE_SAMPLES: TriageSample[] = [
  {
    id: 'log-benign',
    filename: 'auth_signin_01.json',
    source: 'Identity Provider Sign-In Log',
    title: 'Sample 01: Routine Morning Sign-In',
    context:
      'An analyst queued three authentication and endpoint records for quick review. Classify this sign-in event.',
    expected: 'benign',
    jsonLines: [
      '{',
      '  "timestamp": "2026-12-22T08:42:11Z",',
      '  "event_type": "user.authentication.sso",',
      '  "user": "maya.patel@northwind-corp.example",',
      '  "session_id": "ses_4a81f0c9",',
      '  "src_ip": "198.51.100.24",',
      '  "geo": { "country": "US", "city": "Seattle", "asn": "AS7922" },',
      '  "device": { "managed": true, "edr_compliant": true, "os": "macOS 15.2" },',
      '  "auth_method": "fido2_platform_passkey",',
      '  "mfa_result": "verified",',
      '  "risk_score": "low",',
      '  "files_downloaded_15m": 4',
      '}',
    ],
    highlights: [
      {
        lineNumber: 7,
        severity: 'safe',
        note: 'Expected home/office region and ISP ASN consistent with user baseline.',
      },
      {
        lineNumber: 8,
        severity: 'safe',
        note: 'Device is corporate-managed and passes EDR compliance checks.',
      },
      {
        lineNumber: 9,
        severity: 'safe',
        note: 'Phishing-resistant FIDO2 platform passkey prevents credential relay.',
      },
      {
        lineNumber: 12,
        severity: 'safe',
        note: 'Normal volume of workspace file activity (4 files in 15 minutes).',
      },
    ],
    summaryVerdict: 'Benign — Normal Managed Authentication',
    recommendedAction:
      'No containment needed. Close as expected baseline activity.',
  },
  {
    id: 'log-suspicious',
    filename: 'idp_session_02.json',
    source: 'Cloud Session Activity Log',
    title: 'Sample 02: Mid-Session Network Shift & Bulk Download',
    context:
      'An active browser session generated an anomaly alert shortly after an earlier successful login from Boston.',
    expected: 'suspicious',
    jsonLines: [
      '{',
      '  "timestamp": "2026-12-22T14:19:04Z",',
      '  "event_type": "session.activity.anomaly",',
      '  "user": "david.kim@northwind-corp.example",',
      '  "session_id": "ses_9b2d71ea",',
      '  "previous_geo": { "country": "US", "city": "Boston", "asn": "AS7922", "seen_min_ago": 4 },',
      '  "current_geo": { "country": "NL", "city": "Amsterdam", "asn": "AS209854" },',
      '  "network_classification": "hosting_vps_proxy",',
      '  "auth_method": "replayed_session_cookie",',
      '  "user_agent_changed": true,',
      '  "drive_bulk_downloads_10m": 1840,',
      '  "inbox_rule_attempt": "forward_external_blocked"',
      '}',
    ],
    highlights: [
      {
        lineNumber: 6,
        severity: 'warning',
        note: 'Same session_id appeared in Boston only 4 minutes earlier—physically impossible travel.',
      },
      {
        lineNumber: 7,
        severity: 'warning',
        note: 'Sudden mid-session jump to an overseas ASN (AS209854).',
      },
      {
        lineNumber: 8,
        severity: 'warning',
        note: 'Traffic originates from a commercial hosting VPS/proxy rather than a residential ISP.',
      },
      {
        lineNumber: 11,
        severity: 'warning',
        note: 'Automated bulk download of 1,840 files alongside a blocked external inbox rule attempt.',
      },
    ],
    summaryVerdict: 'Suspicious — Probable Session Replay / Hijack',
    recommendedAction:
      'Verify with the user immediately, revoke ses_9b2d71ea and all refresh tokens, and investigate the originating endpoint for infostealer activity.',
  },
  {
    id: 'log-critical',
    filename: 'edr_file_access_03.json',
    source: 'Endpoint Detection & Response (EDR)',
    title: 'Sample 03: Unsigned Process Reading Cookie Store',
    context:
      'Endpoint telemetry flagged an unexpected read operation against a user’s Chromium profile directory.',
    expected: 'critical',
    jsonLines: [
      '{',
      '  "timestamp": "2026-12-22T11:07:38Z",',
      '  "event_type": "edr.sensitive_file_access",',
      '  "host": "LAPTOP-FIN-042",',
      '  "user": "elena.rossi@northwind-corp.example",',
      '  "process_name": "pdf_converter_setup_tmp.exe",',
      '  "process_signed": false,',
      '  "parent_process": "explorer.exe (Downloads archive)",',
      '  "target_path": "%LOCALAPPDATA%\\\\Google\\\\Chrome\\\\User Data\\\\Default\\\\Network\\\\Cookies",',
      '  "secondary_access": "Login Data (saved credentials DB)",',
      '  "staging_copy": "%TEMP%\\\\bundle_8841.zip",',
      '  "outbound_post": { "dest_ip": "203.0.113.91", "bytes_sent": 482910, "status": "attempted" }',
      '}',
    ],
    highlights: [
      {
        lineNumber: 7,
        severity: 'critical',
        note: 'Unsigned executable launched directly from a downloaded archive—classic infostealer loader behavior.',
      },
      {
        lineNumber: 9,
        severity: 'critical',
        note: 'Non-browser process directly accessing Chromium’s live SQLite Cookies database.',
      },
      {
        lineNumber: 10,
        severity: 'critical',
        note: 'Also touched Chrome’s Login Data file holding saved user credentials.',
      },
      {
        lineNumber: 12,
        severity: 'critical',
        note: 'Staged profile archive in %TEMP% and attempted outbound exfiltration POST.',
      },
    ],
    summaryVerdict: 'Critical Compromise — Active Infostealer Behavior',
    recommendedAction:
      'Immediately isolate LAPTOP-FIN-042 via EDR, revoke ALL active IdP sessions and refresh tokens for the user, then rotate passwords/secrets and audit SaaS persistence.',
  },
];
