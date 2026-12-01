export interface StdWord {
  id: string;
  name: string;
  abbr: string;
  engName: string;
  definition: string;
  isClassWord: boolean;
  defaultType?: string;
  forbidden: string[];
}

export interface StdTerm {
  id: string;
  name: string;
  wordIds: string[];
  abbr: string;
  dataType?: string;
  definition: string;
  createdAt: string;
}

export type RuleCode = 'V1' | 'V2' | 'V3' | 'V4' | 'V5';

export interface Violation {
  code: RuleCode;
  level: 'error' | 'warning';
  message: string;
  token?: string;
  suggestion?: string;
}

export interface AnalysisResult {
  input: string;
  tokens: {
    text: string;
    wordId?: string;
    status: 'ok' | 'unknown' | 'forbidden';
  }[];
  abbr: string;
  dataType?: string;
  violations: Violation[];
  passed: boolean;
}

export interface DiagnosisRow {
  input: string;
  abbr: string;
  status: 'pass' | 'warning' | 'error';
  violations: Violation[];
}

export interface LastDiagnosis {
  runAt: string;
  rows: DiagnosisRow[];
  total: number;
  passCount: number;
  rate: number;
  counts: Record<'V1' | 'V2' | 'V3' | 'V4', number>;
}
