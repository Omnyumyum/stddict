import type {
  AnalysisResult,
  DiagnosisRow,
  LastDiagnosis,
  Violation,
} from '@/lib/types';

export type CountedCode = 'V1' | 'V2' | 'V3' | 'V4';

export const COUNTED_CODES: CountedCode[] = ['V1', 'V2', 'V3', 'V4'];

/** 줄마다 trim, 빈 줄 무시. 중복 줄은 제거하지 않고 각각 1건으로 둔다. */
export function parseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * 진단 화면 판정: V5(기존 표준용어와 일치)는 재사용으로 보아 판정에서 제외한다.
 * V5 아닌 위반이 없으면 pass, error 등급이 있으면 error, 경고만 있으면 warning.
 */
export function judgeStatus(violations: Violation[]): DiagnosisRow['status'] {
  const effective = violations.filter((v) => v.code !== 'V5');
  if (effective.length === 0) return 'pass';
  return effective.some((v) => v.level === 'error') ? 'error' : 'warning';
}

export function toRow(result: AnalysisResult): DiagnosisRow {
  return {
    input: result.input,
    abbr: result.abbr,
    status: judgeStatus(result.violations),
    violations: result.violations,
  };
}

/** V1~V4만 위반 건수 기준으로 집계한다(한 행에 V2가 2건이면 2). */
export function countViolations(
  rows: DiagnosisRow[]
): Record<CountedCode, number> {
  const counts: Record<CountedCode, number> = { V1: 0, V2: 0, V3: 0, V4: 0 };
  for (const row of rows) {
    for (const violation of row.violations) {
      if (violation.code !== 'V5') counts[violation.code] += 1;
    }
  }
  return counts;
}

export function buildDiagnosis(
  results: AnalysisResult[],
  runAt: string
): LastDiagnosis {
  const rows = results.map(toRow);
  const total = rows.length;
  const passCount = rows.filter((row) => row.status === 'pass').length;
  return {
    runAt,
    rows,
    total,
    passCount,
    rate: total === 0 ? 0 : (passCount / total) * 100,
    counts: countViolations(rows),
  };
}

/** 소수 첫째 자리까지 표시: 50 → "50", 62.5 → "62.5" */
export function formatRate(rate: number): string {
  if (!Number.isFinite(rate)) return '0';
  return String(Math.round(rate * 10) / 10);
}

/** 프로그레스 바 너비용(0~100으로 제한) */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}
