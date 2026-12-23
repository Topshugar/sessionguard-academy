import { AcademyProgress } from '../types/academy';
import { INITIAL_SCRAMBLED_IR_ORDER } from '../data/labs';

export const STORAGE_KEY = 'sessionguard-academy-progress-v1';

export function createDefaultProgress(): AcademyProgress {
  return {
    completedModules: [],
    labA: {
      httpOnly: false,
      secure: false,
      sameSite: 'None',
      maxAge: '365d',
      bestScore: 0,
      completed: false,
    },
    labB: {
      decisions: {},
      submitted: false,
      score: 0,
    },
    labC: {
      order: [...INITIAL_SCRAMBLED_IR_ORDER],
      submitted: false,
      score: 0,
      attempts: 0,
    },
    triage: {
      answers: {},
      revealed: {},
      score: 0,
    },
    checkedItems: {},
    ethicalHacking: {
      bolaTestedDefense: false,
      sandboxTestedDefense: false,
      foundFlags: [],
    },
  };
}

export function loadProgress(): AcademyProgress {
  const defaults = createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AcademyProgress>;
    return {
      completedModules: Array.isArray(parsed.completedModules)
        ? parsed.completedModules
        : defaults.completedModules,
      labA: {
        ...defaults.labA,
        ...(parsed.labA ?? {}),
      },
      labB: {
        ...defaults.labB,
        ...(parsed.labB ?? {}),
        decisions: parsed.labB?.decisions ?? {},
      },
      labC: {
        ...defaults.labC,
        ...(parsed.labC ?? {}),
        order:
          Array.isArray(parsed.labC?.order) && parsed.labC.order.length === 5
            ? parsed.labC.order
            : defaults.labC.order,
      },
      triage: {
        ...defaults.triage,
        ...(parsed.triage ?? {}),
        answers: parsed.triage?.answers ?? {},
        revealed: parsed.triage?.revealed ?? {},
      },
      checkedItems: parsed.checkedItems ?? {},
      ethicalHacking: {
        bolaTestedDefense: Boolean(parsed.ethicalHacking?.bolaTestedDefense),
        sandboxTestedDefense: Boolean(parsed.ethicalHacking?.sandboxTestedDefense),
        foundFlags: Array.isArray(parsed.ethicalHacking?.foundFlags)
          ? parsed.ethicalHacking.foundFlags
          : [],
      },
    };
  } catch {
    return defaults;
  }
}

export function saveProgress(progress: AcademyProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage quota or privacy mode; keep running cleanly in memory.
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
}

export function computeOverallCompletion(progress: AcademyProgress): {
  completedUnits: number;
  totalUnits: number;
  percent: number;
} {
  const modulesDone = Math.min(4, progress.completedModules.length);
  const labADone = progress.labA.completed ? 1 : 0;
  const labBDone = progress.labB.submitted && progress.labB.score >= 75 ? 1 : 0;
  const labCDone = progress.labC.submitted && progress.labC.score === 100 ? 1 : 0;
  const triageDone = Object.keys(progress.triage.revealed).length >= 3 ? 1 : 0;
  const ethicalDone =
    (progress.ethicalHacking.bolaTestedDefense ? 1 : 0) +
    (progress.ethicalHacking.sandboxTestedDefense ? 1 : 0) +
    (progress.ethicalHacking.foundFlags.length >= 3 ? 1 : 0);

  const completedUnits = modulesDone + labADone + labBDone + labCDone + triageDone + ethicalDone;
  const totalUnits = 11;
  return {
    completedUnits,
    totalUnits,
    percent: Math.round((completedUnits / totalUnits) * 100),
  };
}
