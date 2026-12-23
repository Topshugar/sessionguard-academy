export type NavRoute = 'modules' | 'labs' | 'triage' | 'cheatsheets' | 'ethical-hacking';

export type SameSiteOption = 'Strict' | 'Lax' | 'None';
export type MaxAgeOption = '1h' | '24h' | '30d' | '365d';
export type ExtensionDecision = 'allow' | 'block';
export type TriageClassification = 'benign' | 'suspicious' | 'critical';

export interface LabAState {
  httpOnly: boolean;
  secure: boolean;
  sameSite: SameSiteOption;
  maxAge: MaxAgeOption;
  bestScore: number;
  completed: boolean;
}

export interface LabBState {
  decisions: Record<string, ExtensionDecision>;
  submitted: boolean;
  score: number;
}

export interface LabCState {
  order: string[];
  submitted: boolean;
  score: number;
  attempts: number;
}

export interface TriageState {
  answers: Record<string, TriageClassification>;
  revealed: Record<string, boolean>;
  score: number;
}

export interface EthicalHackingState {
  bolaTestedDefense: boolean;
  sandboxTestedDefense: boolean;
  foundFlags: string[];
}

export interface AcademyProgress {
  completedModules: string[];
  labA: LabAState;
  labB: LabBState;
  labC: LabCState;
  triage: TriageState;
  checkedItems: Record<string, boolean>;
  ethicalHacking: EthicalHackingState;
}

export interface ComparisonRow {
  topic: string;
  goesWrong: string;
  defenderStop: string;
}

export interface CurriculumModule {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  readTime: string;
  summary: string;
  coreConcepts: {
    heading: string;
    body: string;
  }[];
  comparisons: ComparisonRow[];
  takeaways: string[];
  relatedLab?: {
    label: string;
    route: NavRoute;
    labTab?: 'cookie' | 'extensions' | 'ir';
  };
}

export interface ExtensionCardData {
  id: string;
  name: string;
  publisher: string;
  version: string;
  category: string;
  description: string;
  permissions: {
    name: string;
    risk: 'low' | 'medium' | 'high';
    reason: string;
  }[];
  correctDecision: ExtensionDecision;
  verdictTitle: string;
  verdictExplanation: string;
  userCount: string;
}

export interface IrStepData {
  id: string;
  title: string;
  shortDetail: string;
  correctRank: number;
  windowLabel: string;
  rationale: string;
}

export interface TriageLineHighlight {
  lineNumber: number;
  severity: 'safe' | 'warning' | 'critical';
  note: string;
}

export interface TriageSample {
  id: string;
  filename: string;
  source: string;
  title: string;
  context: string;
  expected: TriageClassification;
  jsonLines: string[];
  highlights: TriageLineHighlight[];
  summaryVerdict: string;
  recommendedAction: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  detail: string;
}

export interface ChecklistSection {
  id: string;
  title: string;
  subtitle: string;
  audience: string;
  items: ChecklistItem[];
}
