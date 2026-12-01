import type { AnalysisResult, StdTerm, StdWord } from './types';

// Phase 1 stub — Agent B will replace this implementation in Phase 2 (feature/b-terms).
// Do NOT change the function signature; Agent C imports this function directly.
export function analyzeTerm(
  input: string,
  words: StdWord[],
  terms: StdTerm[]
): AnalysisResult {
  void words;
  void terms;
  const trimmed = input.trim();
  return {
    input: trimmed,
    tokens: trimmed ? [{ text: trimmed, status: 'ok' }] : [],
    abbr: '',
    dataType: undefined,
    violations: [],
    passed: true,
  };
}
