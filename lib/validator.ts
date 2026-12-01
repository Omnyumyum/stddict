import type { AnalysisResult, StdTerm, StdWord, Violation } from './types';

type Token = AnalysisResult['tokens'][number];

interface Candidate {
  text: string;
  word: StdWord;
  forbidden: boolean;
}

const MAX_ABBR_LENGTH = 30;
const UNKNOWN_ABBR = '?';

// 사전 단어명과 금칙어를 하나의 후보 목록으로 만든다.
// 같은 글자가 단어명과 금칙어에 모두 있으면 단어명(표준)을 우선한다.
function buildCandidates(words: StdWord[]): Candidate[] {
  const byText = new Map<string, Candidate>();

  for (const word of words) {
    const name = word.name.trim();
    if (name && !byText.has(name)) {
      byText.set(name, { text: name, word, forbidden: false });
    }
  }

  for (const word of words) {
    for (const raw of word.forbidden ?? []) {
      const text = raw.trim();
      if (text && !byText.has(text)) {
        byText.set(text, { text, word, forbidden: true });
      }
    }
  }

  // 긴 후보부터 검사하면 처음 맞는 것이 최장일치가 된다.
  return [...byText.values()].sort((a, b) => b.text.length - a.text.length);
}

// 공백 없는 조각 하나를 왼쪽부터 최장일치로 분해한다.
// 어떤 후보와도 맞지 않는 글자는 다음 일치 지점까지 모아 미등록 토큰 하나로 만든다.
function tokenizeSegment(segment: string, candidates: Candidate[]): Token[] {
  const tokens: Token[] = [];
  let unknown = '';
  let position = 0;

  const flushUnknown = (): void => {
    if (unknown) {
      tokens.push({ text: unknown, status: 'unknown' });
      unknown = '';
    }
  };

  while (position < segment.length) {
    const at = position;
    const match = candidates.find((candidate) =>
      segment.startsWith(candidate.text, at)
    );
    if (match) {
      flushUnknown();
      tokens.push({
        text: match.text,
        wordId: match.word.id,
        status: match.forbidden ? 'forbidden' : 'ok',
      });
      position += match.text.length;
    } else {
      unknown += segment[position];
      position += 1;
    }
  }
  flushUnknown();

  return tokens;
}

function removeWhitespace(value: string): string {
  return value.replace(/\s+/g, '');
}

export function analyzeTerm(
  input: string,
  words: StdWord[],
  terms: StdTerm[]
): AnalysisResult {
  const trimmed = (input ?? '').trim();
  const safeWords = Array.isArray(words) ? words : [];
  const safeTerms = Array.isArray(terms) ? terms : [];

  if (!trimmed) {
    return {
      input: trimmed,
      tokens: [],
      abbr: '',
      dataType: undefined,
      violations: [],
      passed: true,
    };
  }

  const candidates = buildCandidates(safeWords);
  const wordById = new Map(safeWords.map((word) => [word.id, word]));

  // 1) 공백 우선 분할 → 2) 조각별 최장일치 분해
  const tokens = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((segment) => tokenizeSegment(segment, candidates));

  // 토큰별 대응 표준단어(금칙어는 대응 표준단어, 미등록은 undefined)
  const resolved = tokens.map((token) =>
    token.wordId ? wordById.get(token.wordId) : undefined
  );

  // 3) 약어: 금칙어는 대응 표준단어의 약어, 미등록은 '?'
  const abbr = resolved
    .map((word) => (word ? word.abbr : UNKNOWN_ABBR))
    .join('_');

  // 4) 데이터 타입: 마지막 분류어의 기본 타입
  let dataType: string | undefined;
  for (let i = resolved.length - 1; i >= 0; i -= 1) {
    const word = resolved[i];
    if (word?.isClassWord) {
      dataType = word.defaultType;
      break;
    }
  }

  // 5) 규칙 검사
  const violations: Violation[] = [];

  tokens.forEach((token, index) => {
    if (token.status === 'unknown') {
      violations.push({
        code: 'V1',
        level: 'error',
        message: `'${token.text}'은(는) 사전에 없는 단어입니다.`,
        token: token.text,
      });
    } else if (token.status === 'forbidden') {
      const standard = resolved[index];
      violations.push({
        code: 'V2',
        level: 'error',
        message: `'${token.text}'은(는) 금칙어입니다. 표준단어 '${standard?.name ?? ''}'을(를) 사용하세요.`,
        token: token.text,
        suggestion: standard?.name,
      });
    }
  });

  // V3: 마지막 토큰이 미등록이면 검사하지 않는다. 금칙어는 대응 표준단어로 판단한다.
  const lastToken = tokens[tokens.length - 1];
  const lastWord = resolved[resolved.length - 1];
  if (
    lastToken &&
    lastToken.status !== 'unknown' &&
    lastWord &&
    !lastWord.isClassWord
  ) {
    violations.push({
      code: 'V3',
      level: 'warning',
      message: `마지막 단어 '${lastWord.name}'이(가) 분류어가 아닙니다. 번호·명·일자 같은 분류어로 끝나야 합니다.`,
      token: lastToken.text,
    });
  }

  if (abbr.length > MAX_ABBR_LENGTH) {
    violations.push({
      code: 'V4',
      level: 'warning',
      message: `영문 약어가 ${abbr.length}자로 ${MAX_ABBR_LENGTH}자를 넘습니다.`,
    });
  }

  // V5: 모든 토큰이 표준단어일 때만 기존 표준용어와의 중복을 판단한다.
  // 금칙어·미등록이 섞인 입력의 약어는 "고쳤을 때의 미리보기"일 뿐이라
  // 기존 표준용어의 재사용(중복)으로 보지 않는다(README 부록 A-4 기대 결과와 일치).
  if (tokens.every((token) => token.status === 'ok')) {
    const normalizedName = removeWhitespace(trimmed);
    const duplicate = safeTerms.find(
      (term) =>
        removeWhitespace(term.name) === normalizedName || term.abbr === abbr
    );
    if (duplicate) {
      violations.push({
        code: 'V5',
        level: 'error',
        message: `이미 등록된 표준용어입니다: ${duplicate.name} (${duplicate.abbr})`,
        suggestion: duplicate.name,
      });
    }
  }

  return {
    input: trimmed,
    tokens,
    abbr,
    dataType,
    violations,
    passed: violations.length === 0,
  };
}
