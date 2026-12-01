'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { useTerms, useWords } from '@/lib/store';
import { DeleteWordDialog } from './DeleteWordDialog';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './Modal';
import { WordFormModal, type WordFormValues } from './WordFormModal';
import { WordsTable } from './WordsTable';

type ModalState =
  | { kind: 'add'; initialName: string; fromQuery: boolean }
  | { kind: 'edit'; wordId: string }
  | { kind: 'delete'; wordId: string }
  | null;

interface Notice {
  text: string;
  /** 진단 화면의 [사전에 추가]로 들어와 등록했을 때 다시 진단하러 가는 링크를 보여준다 */
  showDiagnosisLink: boolean;
}

function readAddParam(value: string | null): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
}

export function WordsScreen() {
  const { words, add, update, remove } = useWords();
  const { terms } = useTerms();
  const [query, setQuery] = useState('');
  const [classOnly, setClassOnly] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  // ?add=<단어명>: 진단 화면에서 넘어오면 단어명이 채워진 등록 모달을 바로 연다.
  const addParam = readAddParam(searchParams.get('add'));
  const [seenAddParam, setSeenAddParam] = useState(addParam);
  const [modal, setModal] = useState<ModalState>(
    addParam ? { kind: 'add', initialName: addParam, fromQuery: true } : null
  );
  const [notice, setNotice] = useState<Notice | null>(null);

  if (addParam !== seenAddParam) {
    // 같은 화면에 머문 채 쿼리만 바뀐 경우에도 모달을 연다.
    setSeenAddParam(addParam);
    if (addParam) {
      setModal({ kind: 'add', initialName: addParam, fromQuery: true });
    }
  }

  const closeModal = useCallback(() => {
    setModal(null);
    // 새로고침할 때 모달이 다시 열리지 않도록 쿼리를 지운다.
    if (addParam) router.replace('/words');
  }, [addParam, router]);

  const editingWord =
    modal?.kind === 'edit'
      ? words.find((word) => word.id === modal.wordId)
      : undefined;

  const editingUsageCount = editingWord
    ? terms.filter((term) => term.wordIds.includes(editingWord.id)).length
    : 0;

  const deletingWord =
    modal?.kind === 'delete'
      ? words.find((word) => word.id === modal.wordId)
      : undefined;
  const deletingUsage = deletingWord
    ? terms.filter((term) => term.wordIds.includes(deletingWord.id))
    : [];

  const handleDelete = () => {
    // 표준용어가 쓰고 있는 단어는 어떤 경로로도 삭제하지 않는다.
    if (!deletingWord || deletingUsage.length > 0) return;
    remove(deletingWord.id);
    setNotice({
      text: `'${deletingWord.name}' 단어를 삭제했습니다.`,
      showDiagnosisLink: false,
    });
    closeModal();
  };

  const handleSubmit = (values: WordFormValues) => {
    if (modal?.kind === 'edit') {
      update(modal.wordId, values);
      setNotice({
        text: `'${values.name}' 단어를 수정했습니다.`,
        showDiagnosisLink: false,
      });
    } else {
      add(values);
      setNotice({
        text: `'${values.name}' 단어를 등록했습니다.`,
        showDiagnosisLink: modal?.kind === 'add' && modal.fromQuery,
      });
    }
    closeModal();
  };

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
        <button
          type="button"
          onClick={() =>
            setModal({ kind: 'add', initialName: '', fromQuery: false })
          }
          className={`${PRIMARY_BUTTON_CLASS} shrink-0`}
        >
          단어 등록
        </button>
      </div>

      {notice ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-xl px-4 py-3"
        >
          <p className="flex items-center gap-2 min-w-0 text-[14px] leading-5 text-ink">
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-status-pass-bg border border-status-pass-border text-status-pass text-[11px] font-semibold shrink-0"
            >
              ✓
            </span>
            <span className="break-all">
              {notice.text}
              {notice.showDiagnosisLink
                ? ' 진단 화면에서 다시 진단하면 결과에 반영됩니다.'
                : ''}
            </span>
          </p>
          <div className="flex items-center gap-2 ml-auto">
            {notice.showDiagnosisLink ? (
              <Link href="/diagnosis" className={SECONDARY_BUTTON_CLASS}>
                다시 진단
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="inline-flex items-center justify-center min-h-[44px] md:min-h-0 md:h-9 px-3 rounded-lg text-[13px] leading-4 font-medium text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      ) : null}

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
        onEdit={(word) => setModal({ kind: 'edit', wordId: word.id })}
        onDelete={(word) => setModal({ kind: 'delete', wordId: word.id })}
      />

      {modal?.kind === 'add' ? (
        <WordFormModal
          key={`add-${modal.initialName}`}
          initialName={modal.initialName}
          words={words}
          onSubmit={handleSubmit}
          onClose={closeModal}
        />
      ) : null}

      {modal?.kind === 'edit' && editingWord ? (
        <WordFormModal
          key={editingWord.id}
          editing={editingWord}
          words={words}
          usingTermCount={editingUsageCount}
          onSubmit={handleSubmit}
          onClose={closeModal}
        />
      ) : null}

      {modal?.kind === 'delete' && deletingWord ? (
        <DeleteWordDialog
          word={deletingWord}
          usingTerms={deletingUsage}
          onConfirm={handleDelete}
          onClose={closeModal}
        />
      ) : null}
    </div>
  );
}
