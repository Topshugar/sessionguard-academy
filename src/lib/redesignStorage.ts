export type ThemeMode = 'light' | 'dark';
export type RoleLens = 'beginner' | 'blue' | 'pentester';
export type ControlMode = 'before' | 'after';

export interface ReplayLabProgress {
  testedPasswordOnly: boolean;
  testedRevoke: boolean;
}

export interface CookieShieldState {
  hideFromScripts: boolean;
  httpsOnly: boolean;
  blockCrossSite: boolean;
  deviceBound: boolean;
}

export interface EthicalLabsProgress {
  bola: boolean;
  sqli: boolean;
}

export interface QuizProgress {
  completed: boolean;
  bestScore: number;
  lastTimeSeconds: number | null;
}

export interface OAuthConsentProgress {
  completed: boolean;
  lastChoice: 'approve' | 'block' | null;
}

export interface RedesignProgress {
  theme: ThemeMode;
  soundEnabled: boolean;
  roleLens: RoleLens;
  controlMode: ControlMode;
  storyFixes: Record<string, boolean>;
  cookieShield: CookieShieldState;
  moveAnswers: Record<string, string>;
  replayLab: ReplayLabProgress;
  ethicalLabs: EthicalLabsProgress;
  spotTheLeak: boolean;
  oauthConsent: OAuthConsentProgress;
  quiz: QuizProgress;
  completedAt: string | null;
}

export const REDESIGN_STORAGE_KEY = 'sessionguard-editorial-v2';

export function createDefaultRedesignProgress(): RedesignProgress {
  return {
    theme: 'light',
    soundEnabled: false,
    roleLens: 'beginner',
    controlMode: 'before',
    storyFixes: {},
    cookieShield: {
      hideFromScripts: false,
      httpsOnly: false,
      blockCrossSite: false,
      deviceBound: false,
    },
    moveAnswers: {},
    replayLab: {
      testedPasswordOnly: false,
      testedRevoke: false,
    },
    ethicalLabs: {
      bola: false,
      sqli: false,
    },
    spotTheLeak: false,
    oauthConsent: {
      completed: false,
      lastChoice: null,
    },
    quiz: {
      completed: false,
      bestScore: 0,
      lastTimeSeconds: null,
    },
    completedAt: null,
  };
}

export function loadRedesignProgress(): RedesignProgress {
  const defaults = createDefaultRedesignProgress();
  try {
    const raw = window.localStorage.getItem(REDESIGN_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<RedesignProgress>;
    const validLens =
      parsed.roleLens === 'blue' || parsed.roleLens === 'pentester'
        ? parsed.roleLens
        : 'beginner';
    const validMode = parsed.controlMode === 'after' ? 'after' : 'before';

    const rawBest = Number(parsed.quiz?.bestScore);
    const bestScore = Number.isFinite(rawBest)
      ? Math.max(0, Math.min(6, Math.round(rawBest)))
      : 0;
    const rawTime = parsed.quiz?.lastTimeSeconds;
    const lastTimeSeconds =
      typeof rawTime === 'number' && Number.isFinite(rawTime)
        ? Math.max(0, Math.min(60, Math.round(rawTime)))
        : null;
    const rawChoice = parsed.oauthConsent?.lastChoice;
    const lastChoice =
      rawChoice === 'approve' || rawChoice === 'block' ? rawChoice : null;

    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      soundEnabled: Boolean(parsed.soundEnabled),
      roleLens: validLens,
      controlMode: validMode,
      storyFixes: parsed.storyFixes ?? {},
      cookieShield: {
        hideFromScripts: Boolean(parsed.cookieShield?.hideFromScripts),
        httpsOnly: Boolean(parsed.cookieShield?.httpsOnly),
        blockCrossSite: Boolean(parsed.cookieShield?.blockCrossSite),
        deviceBound: Boolean(parsed.cookieShield?.deviceBound),
      },
      moveAnswers: parsed.moveAnswers ?? {},
      replayLab: {
        testedPasswordOnly: Boolean(parsed.replayLab?.testedPasswordOnly),
        testedRevoke: Boolean(parsed.replayLab?.testedRevoke),
      },
      ethicalLabs: {
        bola: Boolean(parsed.ethicalLabs?.bola),
        sqli: Boolean(parsed.ethicalLabs?.sqli),
      },
      spotTheLeak: Boolean(parsed.spotTheLeak),
      oauthConsent: {
        completed: Boolean(parsed.oauthConsent?.completed),
        lastChoice,
      },
      quiz: {
        completed: Boolean(parsed.quiz?.completed),
        bestScore,
        lastTimeSeconds,
      },
      completedAt: typeof parsed.completedAt === 'string' ? parsed.completedAt : null,
    };
  } catch {
    return defaults;
  }
}

export function saveRedesignProgress(state: RedesignProgress): void {
  try {
    window.localStorage.setItem(REDESIGN_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage failures in restricted modes.
  }
}

export function clearRedesignProgress(): void {
  try {
    window.localStorage.removeItem(REDESIGN_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
}
