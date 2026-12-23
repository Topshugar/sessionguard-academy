export type ThemeMode = 'light' | 'dark';
export type RoleLens = 'beginner' | 'blue' | 'pentester';
export type ControlMode = 'before' | 'after';

export interface RedesignProgress {
  theme: ThemeMode;
  roleLens: RoleLens;
  controlMode: ControlMode;
  storyFixes: Record<string, boolean>;
  cookieShield: {
    hideFromScripts: boolean;
    httpsOnly: boolean;
    blockCrossSite: boolean;
  };
  moveAnswers: Record<string, string>;
}

export const REDESIGN_STORAGE_KEY = 'sessionguard-editorial-v2';

export function createDefaultRedesignProgress(): RedesignProgress {
  return {
    theme: 'light',
    roleLens: 'beginner',
    controlMode: 'before',
    storyFixes: {},
    cookieShield: {
      hideFromScripts: false,
      httpsOnly: false,
      blockCrossSite: false,
    },
    moveAnswers: {},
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

    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      roleLens: validLens,
      controlMode: validMode,
      storyFixes: parsed.storyFixes ?? {},
      cookieShield: {
        hideFromScripts: Boolean(parsed.cookieShield?.hideFromScripts),
        httpsOnly: Boolean(parsed.cookieShield?.httpsOnly),
        blockCrossSite: Boolean(parsed.cookieShield?.blockCrossSite),
      },
      moveAnswers: parsed.moveAnswers ?? {},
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
