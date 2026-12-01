'use client';

import { useMemo, useState } from 'react';
import { useWords } from '@/lib/store';
import { WordsTable } from './WordsTable';

export function WordsScreen() {
  const { words } = useWords();
  const [query, setQuery] = useState('');
  const [classOnly, setClassOnly] = useState(false);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return words.filter((word) => {
      if (classOnly && !word.isClassWord) return false;
      if (keyword === '') return true;
      return (
        word.name.toLowerCase().includes(keyword) ||
        word.abbr.toLowerCase().includes(keyword)
      );
    });
  }, [words, query, classOnly]);

  const classCount = useMemo(
    () => words.filter((word) => word.isClassWord).length,
    [words]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <h1 className="text-[20px] font-semibold leading-7 text-ink">
            단어사전
          </h1>
          <p className="text-[14px] leading-5 text-muted">
            표준단어, 분류어, 금칙어 목록을 조회하고 관리합니다.
          </p>
        </div>
      </div>

      <section className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex-1 min-w-0 md:max-w-sm">
          <label htmlFor="word-search" className="sr-only">
            단어명 또는 영문약어 검색
          </label>
          <input
            id="word-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="단어명 또는 영문약어 검색"
            autoComplete="off"
            className="w-full min-h-[44px] md:min-h-0 md:h-9 px-3 rounded-lg bg-card border border-border text-[14px] leading-5 text-ink placeholder:text-muted outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <button
            type="button"
            role="switch"
            aria-checked={classOnly}
            onClick={() => setClassOnly((prev) => !prev)}
            className="inline-flex items-center gap-2 min-h-[44px] md:min-h-0 md:h-9 px-1 rounded-lg text-[13px] leading-4 font-medium text-ink cursor-pointer"
          >
            <span
              aria-hidden="true"
              className={`relative inline-block w-8 h-4 rounded-full transition-colors ${
                classOnly ? 'bg-primary' : 'bg-border'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-card transition-transform ${
                  classOnly ? 'translate-x-4' : ''
                }`}
              />
            </span>
            <span>분류어만 보기</span>
          </button>
          <p className="text-[12px] leading-4 text-muted tabular-nums whitespace-nowrap">
            전체 {words.length}개 · 분류어 {classCount}개 · 표시{' '}
            {filtered.length}개
          </p>
        </div>
      </section>

      <WordsTable
        words={filtered}
        emptyMessage={
          words.length === 0
            ? '등록된 표준단어가 없습니다.'
            : '조건에 맞는 단어가 없습니다.'
        }
      />
    </div>
  );
}
