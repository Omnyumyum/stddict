'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { SEED_DIAGNOSIS_TEXT } from '@/lib/seed';
import { useLastDiagnosis, useTerms, useWords } from '@/lib/store';
import { analyzeTerm } from '@/lib/validator';
import { buildDiagnosis, parseLines } from './diagnose';
import { RateCard } from './RateCard';
import { ResultTable } from './ResultTable';

export function DiagnosisClient() {
  const { words } = useWords();
  const { terms } = useTerms();
  const { last, save } = useLastDiagnosis();

  // draft가 null이면 사용자가 아직 입력하지 않은 상태 → 마지막 진단의 입력으로 복원한다.
  // (단어사전에서 단어를 등록하고 돌아와 바로 [진단]을 누를 수 있게 한다.)
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const text =
    draft ?? (last ? last.rows.map((row) => row.input).join('\n') : '');
  const lineCount = parseLines(text).length;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = parseLines(text);
    if (lines.length === 0) {
      setError('컬럼명을 한 줄 이상 입력하세요.');
      return;
    }
    setError(null);
    const results = lines.map((line) => analyzeTerm(line, words, terms));
    save(buildDiagnosis(results, new Date().toISOString()));
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5 md:gap-6">
        <section
          aria-labelledby="input-title"
          className="order-2 md:order-1 md:col-span-2 bg-card border border-border rounded-xl p-4 md:p-6"
        >
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <label
                id="input-title"
                htmlFor="diagnosis-input"
                className="text-[16px] font-semibold leading-6 text-ink"
              >
                컬럼명 입력
              </label>
              <span className="text-[12px] leading-4 text-muted tabular-nums">
                {lineCount}줄
              </span>
            </div>
            <textarea
              id="diagnosis-input"
              value={text}
              onChange={(event) => {
                setDraft(event.target.value);
                if (error) setError(null);
              }}
              rows={8}
              spellCheck={false}
              placeholder={'한 줄에 컬럼명 하나씩 입력하세요.\n예) 고객전화번호'}
              aria-invalid={error ? true : undefined}
              aria-describedby="diagnosis-input-help"
              className="w-full min-h-48 resize-y rounded-lg border border-border bg-card px-3 py-2 text-[14px] leading-6 text-ink placeholder:text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
            {error ? (
              <p
                id="diagnosis-input-help"
                role="alert"
                className="flex items-center gap-1 text-[12px] leading-4 text-ink"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-status-error-bg border border-status-error-border text-status-error text-[11px] font-semibold shrink-0"
                >
                  !
                </span>
                <span>{error}</span>
              </p>
            ) : (
              <p
                id="diagnosis-input-help"
                className="text-[12px] leading-4 text-muted"
              >
                앞뒤 공백은 제거하고 빈 줄은 무시합니다. 중복된 줄은 각각 1건으로
                셉니다.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(SEED_DIAGNOSIS_TEXT);
                  setError(null);
                }}
                className="inline-flex items-center justify-center h-11 md:h-9 px-4 rounded-lg border border-border bg-card text-[13px] font-medium leading-4 text-ink whitespace-nowrap hover:bg-surface focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
              >
                예시 8줄 불러오기
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center h-11 md:h-9 min-w-20 px-4 rounded-lg bg-primary text-[13px] font-medium leading-4 text-card whitespace-nowrap hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
              >
                진단
              </button>
            </div>
          </form>
        </section>

        <div className="order-1 md:order-2 md:col-span-3">
          <RateCard last={last} />
        </div>
      </div>

      <ResultTable rows={last ? last.rows : []} />
    </div>
  );
}
