'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { useTerms, useWords } from '@/lib/store';
import type { StdTerm } from '@/lib/types';
import {
  inputClass,
  Modal,
  primaryButtonClass,
  secondaryButtonClass,
} from './Modal';

const headerCellClass =
  'h-9 px-3 text-left text-[12px] font-normal leading-4 text-muted whitespace-nowrap';
const cellClass = 'h-10 px-3 text-[14px] leading-5 text-ink';
const rowActionClass =
  'inline-flex items-center justify-center min-h-[44px] md:min-h-[32px] px-3 rounded-lg border border-border bg-card text-[13px] font-medium leading-4 text-ink hover:bg-surface';
const codeTagClass =
  'inline-block px-2 py-0.5 rounded bg-surface border border-border font-mono text-ink whitespace-nowrap';

function EditTermModal({
  term,
  onClose,
  onSave,
}: {
  term: StdTerm;
  onClose: () => void;
  onSave: (patch: { definition: string; dataType?: string }) => void;
}) {
  const [definition, setDefinition] = useState(term.definition);
  const [dataType, setDataType] = useState(term.dataType ?? '');

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const nextType = dataType.trim();
    onSave({
      definition: definition.trim(),
      dataType: nextType ? nextType : undefined,
    });
  };

  return (
    <Modal
      title="표준용어 수정"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={secondaryButtonClass}
          >
            취소
          </button>
          <button
            type="submit"
            form="term-edit-form"
            className={primaryButtonClass}
          >
            저장
          </button>
        </>
      }
    >
      <form id="term-edit-form" onSubmit={handleSubmit} className="space-y-4">
        <p>
          <span className="break-all">{term.name}</span>{' '}
          <span className="font-mono text-[13px] font-medium break-all">
            {term.abbr}
          </span>
        </p>
        <p className="text-[12px] leading-4 text-muted">
          용어명과 약어는 등록 당시 값을 유지합니다. 바꾸려면 삭제 후 다시
          등록하세요.
        </p>
        <div>
          <label
            htmlFor="term-edit-type"
            className="block text-[13px] font-medium leading-4 text-ink"
          >
            데이터 타입
          </label>
          <input
            id="term-edit-type"
            type="text"
            value={dataType}
            onChange={(event) => setDataType(event.target.value)}
            placeholder="예: VARCHAR(20)"
            autoComplete="off"
            maxLength={40}
            className={`${inputClass} mt-2 h-11 md:h-9 font-mono text-[13px]`}
          />
        </div>
        <div>
          <label
            htmlFor="term-edit-definition"
            className="block text-[13px] font-medium leading-4 text-ink"
          >
            정의
          </label>
          <textarea
            id="term-edit-definition"
            value={definition}
            onChange={(event) => setDefinition(event.target.value)}
            rows={3}
            maxLength={200}
            className={`${inputClass} mt-2 py-2 text-[14px] leading-5`}
          />
        </div>
      </form>
    </Modal>
  );
}

export function TermTable() {
  const { words } = useWords();
  const { terms, update, remove } = useTerms();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const wordNameById = useMemo(
    () => new Map(words.map((word) => [word.id, word.name])),
    [words]
  );

  const editing = terms.find((term) => term.id === editingId) ?? null;
  const deleting = terms.find((term) => term.id === deletingId) ?? null;

  return (
    <section className="bg-card border border-border rounded-xl">
      <div className="flex items-center justify-between gap-3 p-4 md:px-6">
        <h2 className="text-[16px] font-semibold leading-6 text-ink">
          표준용어 목록
        </h2>
        <span className="text-[12px] leading-4 text-muted tabular-nums">
          {terms.length}개
        </span>
      </div>

      <div className="overflow-x-auto border-t border-border">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr className="bg-surface border-b border-border">
              <th scope="col" className={headerCellClass}>
                용어명
              </th>
              <th scope="col" className={headerCellClass}>
                약어
              </th>
              <th scope="col" className={headerCellClass}>
                구성 단어
              </th>
              <th scope="col" className={headerCellClass}>
                데이터 타입
              </th>
              <th scope="col" className={headerCellClass}>
                정의
              </th>
              <th scope="col" className={`${headerCellClass} text-right`}>
                관리
              </th>
            </tr>
          </thead>
          <tbody>
            {terms.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="h-10 px-3 py-6 text-center text-[14px] leading-5 text-muted"
                >
                  등록된 표준용어가 없습니다. 위에서 용어를 만들어 등록해
                  보세요.
                </td>
              </tr>
            ) : (
              terms.map((term) => (
                <tr
                  key={term.id}
                  className="border-b border-border last:border-b-0 hover:bg-surface"
                >
                  <td className={`${cellClass} font-medium`}>
                    <div className="max-w-[200px] truncate" title={term.name}>
                      {term.name}
                    </div>
                  </td>
                  <td className={cellClass}>
                    <span
                      className={`${codeTagClass} text-[13px] font-medium`}
                    >
                      {term.abbr}
                    </span>
                  </td>
                  <td className={`${cellClass} whitespace-nowrap`}>
                    {term.wordIds.length === 0
                      ? '-'
                      : term.wordIds
                          .map((id) => wordNameById.get(id) ?? '(삭제된 단어)')
                          .join(' + ')}
                  </td>
                  <td className={cellClass}>
                    {term.dataType ? (
                      <span
                        className={`${codeTagClass} text-[11px] font-medium`}
                      >
                        {term.dataType}
                      </span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td className={cellClass}>
                    <div
                      className="max-w-[320px] truncate"
                      title={term.definition}
                    >
                      {term.definition || (
                        <span className="text-muted">-</span>
                      )}
                    </div>
                  </td>
                  <td className={`${cellClass} text-right whitespace-nowrap`}>
                    <div className="inline-flex gap-2 py-1">
                      <button
                        type="button"
                        onClick={() => setEditingId(term.id)}
                        className={rowActionClass}
                        aria-label={`${term.name} 수정`}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(term.id)}
                        className={rowActionClass}
                        aria-label={`${term.name} 삭제`}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditTermModal
          key={editing.id}
          term={editing}
          onClose={() => setEditingId(null)}
          onSave={(patch) => {
            update(editing.id, patch);
            setEditingId(null);
          }}
        />
      )}

      {deleting && (
        <Modal
          title="표준용어를 삭제할까요?"
          onClose={() => setDeletingId(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className={secondaryButtonClass}
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  remove(deleting.id);
                  setDeletingId(null);
                }}
                className={primaryButtonClass}
              >
                삭제
              </button>
            </>
          }
        >
          <p>
            <span className="break-all">{deleting.name}</span>{' '}
            <span className="font-mono text-[13px] font-medium break-all">
              {deleting.abbr}
            </span>
          </p>
          <p className="mt-2 text-muted">삭제한 용어는 되돌릴 수 없습니다.</p>
        </Modal>
      )}
    </section>
  );
}
