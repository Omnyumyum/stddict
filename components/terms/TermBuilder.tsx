'use client';

import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import { useTerms, useWords } from '@/lib/store';
import type { AnalysisResult, Violation } from '@/lib/types';
import { analyzeTerm } from '@/lib/validator';
import {
  inputClass,
  Modal,
  primaryButtonClass,
  secondaryButtonClass,
} from './Modal';

type TokenStatus = AnalysisResult['tokens'][number]['status'];

const CHIP_CLASS: Record<TokenStatus, string> = {
  ok: 'bg-status-pass-bg border-status-pass-border text-status-pass',
  forbidden: 'bg-status-error-bg border-status-error-border text-status-error',
  unknown: 'bg-status-error-bg border-status-error-border text-status-error',
};

const CHIP_LABEL: Record<TokenStatus, string> = {
  ok: '표준',
  forbidden: '금칙어',
  unknown: '미등록',
};

const LEVEL_CLASS: Record<Violation['level'], string> = {
  error: 'bg-status-error-bg border-status-error-border text-status-error',
  warning:
    'bg-status-warning-bg border-status-warning-border text-status-warning',
};

const LEVEL_LABEL: Record<Violation['level'], string> = {
  error: '오류',
  warning: '경고',
};

const badgeClass =
  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[12px] font-medium leading-4 whitespace-nowrap';

export function TermBuilder() {
  const { words } = useWords();
  const { terms, add } = useTerms();

  const [input, setInput] = useState('');
  const [definition, setDefinition] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [registered, setRegistered] = useState<string | null>(null);

  const result = useMemo(
    () => analyzeTerm(input, words, terms),
    [input, words, terms]
  );

  const hasInput = result.tokens.length > 0;
  const errors = result.violations.filter((v) => v.level === 'error');
  const warnings = result.violations.filter((v) => v.level === 'warning');
  const canRegister = hasInput && errors.length === 0;

  const register = (): void => {
    // 등록 직전에 한 번 더 검증한다(빈 값·오류가 있으면 저장하지 않는다).
    const latest = analyzeTerm(input, words, terms);
    if (
      latest.tokens.length === 0 ||
      latest.violations.some((v) => v.level === 'error')
    ) {
      setConfirmOpen(false);
      return;
    }
    add({
      name: latest.input,
      wordIds: latest.tokens.flatMap((token) =>
        token.wordId ? [token.wordId] : []
      ),
      abbr: latest.abbr,
      dataType: latest.dataType,
      definition: definition.trim(),
    });
    setRegistered(`${latest.input} (${latest.abbr})`);
    setInput('');
    setDefinition('');
    setConfirmOpen(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canRegister) return;
    if (warnings.length > 0) {
      setConfirmOpen(true);
      return;
    }
    register();
  };

  let statusBadge: { label: string; className: string } | null = null;
  if (hasInput) {
    if (errors.length > 0) {
      statusBadge = { label: '오류', className: LEVEL_CLASS.error };
    } else if (warnings.length > 0) {
      statusBadge = { label: '경고', className: LEVEL_CLASS.warning };
    } else {
      statusBadge = {
        label: '통과',
        className:
          'bg-status-pass-bg border-status-pass-border text-status-pass',
      };
    }
  }

  return (
    <section className="bg-card border border-border rounded-xl p-4 md:p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="term-input"
              className="block text-[13px] font-medium leading-4 text-ink"
            >
              한글 용어
            </label>
            <input
              id="term-input"
              type="text"
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setRegistered(null);
              }}
              placeholder="예: 고객전화번호"
              autoComplete="off"
              maxLength={100}
              className={`${inputClass} mt-2 h-12 text-[16px] leading-6`}
            />
          </div>
          <div>
            <label
              htmlFor="term-definition"
              className="block text-[13px] font-medium leading-4 text-ink"
            >
              정의 <span className="font-normal text-muted">(선택)</span>
            </label>
            <input
              id="term-definition"
              type="text"
              value={definition}
              onChange={(event) => setDefinition(event.target.value)}
              placeholder="이 용어가 무엇을 뜻하는지 적어 주세요"
              autoComplete="off"
              maxLength={200}
              className={`${inputClass} mt-2 h-12 text-[14px] leading-5`}
            />
          </div>
        </div>

        {registered && !hasInput && (
          <p role="status" className="text-[14px] leading-5 text-ink">
            <span
              className={`${badgeClass} bg-status-pass-bg border-status-pass-border text-status-pass mr-2`}
            >
              등록 완료
            </span>
            {registered}
          </p>
        )}

        {!hasInput ? (
          <p className="text-[14px] leading-5 text-muted">
            한글 용어를 입력하면 단어 분해, 영문 약어, 표준 위반 여부를 바로
            보여줍니다.
          </p>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-[12px] leading-4 text-muted">단어 분해</h2>
              <ul className="mt-2 flex flex-wrap items-center gap-2">
                {result.tokens.map((token, index) => (
                  <li
                    key={`${index}-${token.text}`}
                    className={`${badgeClass} max-w-full ${CHIP_CLASS[token.status]}`}
                  >
                    <span className="break-all whitespace-normal">
                      {token.text}
                    </span>
                    <span className="text-[11px] font-normal">
                      {CHIP_LABEL[token.status]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0 bg-surface border border-border rounded-lg p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] leading-4 text-muted">
                    영문 약어
                  </span>
                  {statusBadge && (
                    <span className={`${badgeClass} ${statusBadge.className}`}>
                      {statusBadge.label}
                    </span>
                  )}
                </div>
                <div className="mt-1 font-mono text-[13px] font-medium leading-[18px] text-ink break-all">
                  {result.abbr || '-'}
                </div>
              </div>
              <div className="min-w-0 bg-surface border border-border rounded-lg p-3">
                <span className="text-[12px] leading-4 text-muted">
                  데이터 타입
                </span>
                <div className="mt-1 font-mono text-[13px] font-medium leading-[18px] text-ink break-all">
                  {result.dataType ?? '-'}
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-[12px] leading-4 text-muted">
                위반 목록{' '}
                <span className="tabular-nums">
                  ({result.violations.length}건)
                </span>
              </h2>
              {result.violations.length === 0 ? (
                <p className="mt-2 text-[14px] leading-5 text-ink">
                  표준 위반이 없습니다.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-border border border-border rounded-lg">
                  {result.violations.map((violation, index) => (
                    <li
                      key={`${index}-${violation.code}`}
                      className="flex flex-wrap items-center gap-2 p-3 text-[14px] leading-5 text-ink"
                    >
                      <span
                        className={`${badgeClass} ${LEVEL_CLASS[violation.level]}`}
                      >
                        <span className="font-mono text-[11px]">
                          {violation.code}
                        </span>
                        {LEVEL_LABEL[violation.level]}
                      </span>
                      <span className="min-w-0 break-all">
                        {violation.message}
                      </span>
                      {violation.code === 'V2' && violation.suggestion && (
                        <span className="text-muted">
                          제안: {violation.suggestion}
                        </span>
                      )}
                      {violation.code === 'V1' && violation.token && (
                        <Link
                          href={`/words?add=${encodeURIComponent(violation.token)}`}
                          className="inline-flex items-center min-h-[44px] md:min-h-0 text-[13px] font-medium text-primary hover:text-primary-hover hover:underline"
                        >
                          사전에 추가
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!canRegister}
            className={primaryButtonClass}
          >
            표준용어로 등록
          </button>
          {hasInput && errors.length > 0 && (
            <span className="text-[12px] leading-4 text-muted">
              오류 {errors.length}건을 해결해야 등록할 수 있습니다.
            </span>
          )}
          {hasInput && errors.length === 0 && warnings.length > 0 && (
            <span className="text-[12px] leading-4 text-muted">
              경고 {warnings.length}건이 있어 등록 전에 확인을 거칩니다.
            </span>
          )}
        </div>
      </form>

      {confirmOpen && (
        <Modal
          title="경고가 있는 용어를 등록할까요?"
          onClose={() => setConfirmOpen(false)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className={secondaryButtonClass}
              >
                취소
              </button>
              <button
                type="button"
                onClick={register}
                className={primaryButtonClass}
              >
                등록
              </button>
            </>
          }
        >
          <p>
            <span className="break-all">{result.input}</span>{' '}
            <span className="font-mono text-[13px] font-medium break-all">
              {result.abbr}
            </span>
          </p>
          <ul className="mt-3 space-y-2">
            {warnings.map((violation, index) => (
              <li
                key={`${index}-${violation.code}`}
                className="flex flex-wrap items-center gap-2"
              >
                <span className={`${badgeClass} ${LEVEL_CLASS.warning}`}>
                  <span className="font-mono text-[11px]">
                    {violation.code}
                  </span>
                  경고
                </span>
                <span className="min-w-0 break-all">{violation.message}</span>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </section>
  );
}
