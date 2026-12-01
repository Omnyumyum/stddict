'use client';

import type { StdTerm, StdWord } from '@/lib/types';
import { Modal, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './Modal';

interface DeleteWordDialogProps {
  word: StdWord;
  /** 이 단어를 구성 단어로 쓰는 표준용어 */
  usingTerms: StdTerm[];
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteWordDialog({
  word,
  usingTerms,
  onConfirm,
  onClose,
}: DeleteWordDialogProps) {
  const blocked = usingTerms.length > 0;

  return (
    <Modal title={blocked ? '삭제할 수 없는 단어' : '단어 삭제'} onClose={onClose}>
      <div className="flex flex-col gap-4">
        {blocked ? (
          <>
            <p className="flex items-start gap-2 text-[14px] leading-5 text-ink">
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-4 h-4 mt-0.5 rounded-full bg-status-error-bg border border-status-error-border text-status-error text-[11px] font-semibold shrink-0"
              >
                !
              </span>
              <span className="break-all">
                &lsquo;{word.name}&rsquo; 단어는 표준용어 {usingTerms.length}개에서
                사용 중이라 삭제할 수 없습니다. 아래 용어를 먼저 수정하거나
                삭제하세요.
              </span>
            </p>
            <ul className="max-h-60 overflow-y-auto border border-border rounded-lg divide-y divide-border">
              {usingTerms.map((term) => (
                <li
                  key={term.id}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <span className="min-w-0 truncate text-[14px] leading-5 text-ink">
                    {term.name}
                  </span>
                  <span className="max-w-[60%] truncate px-2 py-1 rounded bg-surface border border-border font-mono text-[11px] leading-[14px] font-medium text-ink shrink-0">
                    {term.abbr}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className={PRIMARY_BUTTON_CLASS}
              >
                확인
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-[14px] leading-5 text-ink break-all">
              &lsquo;{word.name}&rsquo;{' '}
              <span className="px-1 py-[2px] rounded bg-surface border border-border font-mono text-[11px] leading-[14px] font-medium">
                {word.abbr}
              </span>{' '}
              단어를 삭제할까요? 삭제한 단어는 되돌릴 수 없습니다.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className={SECONDARY_BUTTON_CLASS}
              >
                취소
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={PRIMARY_BUTTON_CLASS}
              >
                삭제
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
