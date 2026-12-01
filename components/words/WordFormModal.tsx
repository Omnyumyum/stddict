'use client';

import {
  useId,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { StdWord } from '@/lib/types';
import { Modal, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './Modal';

export type WordFormValues = Omit<StdWord, 'id'>;

interface WordFormModalProps {
  /** 수정 대상. 없으면 신규 등록 */
  editing?: StdWord;
  /** 신규 등록 시 미리 채울 단어명 (?add=<단어명>) */
  initialName?: string;
  words: StdWord[];
  /** 수정 대상 단어를 쓰고 있는 표준용어 수 */
  usingTermCount?: number;
  onSubmit: (values: WordFormValues) => void;
  onClose: () => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] md:min-h-0 md:h-9 px-3 rounded-lg bg-card border border-border text-[14px] leading-5 text-ink placeholder:text-muted outline-none focus:border-primary focus:ring-2 focus:ring-primary/15';

const NAME_PATTERN = /^[가-힣]+$/;
const ABBR_PATTERN = /^[A-Z0-9]+$/;

function ErrorMessage({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-center gap-1 text-[12px] leading-4 text-ink"
    >
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-status-error-bg border border-status-error-border text-status-error text-[11px] font-semibold shrink-0"
      >
        !
      </span>
      <span>{message}</span>
    </p>
  );
}

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 min-w-0">
      <label
        htmlFor={htmlFor}
        className="text-[13px] leading-4 font-medium text-ink"
      >
        {label}
        {required ? <span className="text-muted"> (필수)</span> : null}
      </label>
      {children}
    </div>
  );
}

export function WordFormModal({
  editing,
  initialName = '',
  words,
  usingTermCount = 0,
  onSubmit,
  onClose,
}: WordFormModalProps) {
  const formId = useId();
  const [name, setName] = useState(editing?.name ?? initialName);
  const [abbr, setAbbr] = useState(editing?.abbr ?? '');
  const [engName, setEngName] = useState(editing?.engName ?? '');
  const [definition, setDefinition] = useState(editing?.definition ?? '');
  const [isClassWord, setIsClassWord] = useState(editing?.isClassWord ?? false);
  const [defaultType, setDefaultType] = useState(editing?.defaultType ?? '');
  const [forbidden, setForbidden] = useState<string[]>(
    editing ? [...editing.forbidden] : []
  );
  const [tagDraft, setTagDraft] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const trimmedName = name.trim();
  const trimmedAbbr = abbr.trim();
  const others = words.filter((word) => word.id !== editing?.id);

  let nameError: string | null = null;
  if (trimmedName === '') {
    nameError = '단어명을 입력하세요.';
  } else if (!NAME_PATTERN.test(trimmedName)) {
    nameError = '단어명은 한글만 쓸 수 있습니다.';
  } else if (others.some((word) => word.name === trimmedName)) {
    nameError = '이미 등록된 단어명입니다.';
  }

  let abbrError: string | null = null;
  if (trimmedAbbr === '') {
    abbrError = '영문약어를 입력하세요.';
  } else if (!ABBR_PATTERN.test(trimmedAbbr)) {
    abbrError = '영문약어는 대문자와 숫자만 쓸 수 있습니다.';
  } else if (others.some((word) => word.abbr === trimmedAbbr)) {
    abbrError = '이미 등록된 영문약어입니다.';
  }

  const withTag = (list: string[], raw: string): string[] => {
    const value = raw.trim();
    if (value === '' || list.includes(value)) return list;
    return [...list, value];
  };

  const addTag = () => {
    setForbidden((prev) => withTag(prev, tagDraft));
    setTagDraft('');
  };

  const handleTagKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      // 폼 제출을 막고 태그만 추가한다. 한글 조합 중 Enter는 조합 확정이므로 무시한다.
      event.preventDefault();
      if (event.nativeEvent.isComposing) return;
      addTag();
    } else if (
      event.key === 'Backspace' &&
      tagDraft === '' &&
      forbidden.length > 0
    ) {
      setForbidden((prev) => prev.slice(0, -1));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || abbrError) return;
    const type = defaultType.trim();
    onSubmit({
      name: trimmedName,
      abbr: trimmedAbbr,
      engName: engName.trim(),
      definition: definition.trim(),
      isClassWord,
      defaultType: isClassWord && type !== '' ? type : undefined,
      forbidden: withTag(forbidden, tagDraft),
    });
  };

  const showNameError = submitted && nameError !== null;
  const showAbbrError = submitted && abbrError !== null;

  return (
    <Modal title={editing ? '단어 수정' : '단어 등록'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {editing && usingTermCount > 0 ? (
          <p
            role="note"
            className="flex items-start gap-2 px-3 py-2 rounded-lg bg-surface border border-border text-[13px] leading-5 text-ink"
          >
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-4 h-4 mt-0.5 rounded-full bg-status-warning-bg border border-status-warning-border text-status-warning text-[11px] font-semibold shrink-0"
            >
              !
            </span>
            <span>
              <span className="tabular-nums">{usingTermCount}</span>개 용어는
              기존 약어를 유지합니다
            </span>
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="단어명" htmlFor={`${formId}-name`} required>
            <input
              id={`${formId}-name`}
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="예: 요청"
              autoComplete="off"
              autoFocus={!editing && initialName === ''}
              aria-invalid={showNameError}
              aria-describedby={
                showNameError ? `${formId}-name-error` : `${formId}-name-help`
              }
              className={INPUT_CLASS}
            />
            {showNameError && nameError ? (
              <ErrorMessage id={`${formId}-name-error`} message={nameError} />
            ) : (
              <p
                id={`${formId}-name-help`}
                className="text-[12px] leading-4 text-muted"
              >
                한글만 입력합니다.
              </p>
            )}
          </Field>

          <Field label="영문약어" htmlFor={`${formId}-abbr`} required>
            <input
              id={`${formId}-abbr`}
              type="text"
              value={abbr}
              onChange={(event) => setAbbr(event.target.value.toUpperCase())}
              placeholder="예: REQ"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              autoFocus={!editing && initialName !== ''}
              aria-invalid={showAbbrError}
              aria-describedby={
                showAbbrError ? `${formId}-abbr-error` : `${formId}-abbr-help`
              }
              className={`${INPUT_CLASS} font-mono`}
            />
            {showAbbrError && abbrError ? (
              <ErrorMessage id={`${formId}-abbr-error`} message={abbrError} />
            ) : (
              <p
                id={`${formId}-abbr-help`}
                className="text-[12px] leading-4 text-muted"
              >
                대문자와 숫자만 입력합니다.
              </p>
            )}
          </Field>
        </div>

        <Field label="영문명" htmlFor={`${formId}-eng`}>
          <input
            id={`${formId}-eng`}
            type="text"
            value={engName}
            onChange={(event) => setEngName(event.target.value)}
            placeholder="예: Request"
            autoComplete="off"
            className={INPUT_CLASS}
          />
        </Field>

        <Field label="정의" htmlFor={`${formId}-definition`}>
          <textarea
            id={`${formId}-definition`}
            value={definition}
            onChange={(event) => setDefinition(event.target.value)}
            rows={2}
            placeholder="단어의 뜻을 적습니다."
            className="w-full px-3 py-2 rounded-lg bg-card border border-border text-[14px] leading-5 text-ink placeholder:text-muted outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 resize-y"
          />
        </Field>

        <div className="flex flex-col gap-2">
          <label className="inline-flex items-center gap-2 min-h-[44px] md:min-h-0 text-[13px] leading-4 font-medium text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={isClassWord}
              onChange={(event) => setIsClassWord(event.target.checked)}
              className="w-4 h-4 accent-primary cursor-pointer"
            />
            <span>분류어 (용어 맨 끝에 오는 단어)</span>
          </label>
          {isClassWord ? (
            <Field label="기본 데이터 타입" htmlFor={`${formId}-type`}>
              <input
                id={`${formId}-type`}
                type="text"
                value={defaultType}
                onChange={(event) => setDefaultType(event.target.value)}
                placeholder="예: VARCHAR(20)"
                autoComplete="off"
                spellCheck={false}
                className={`${INPUT_CLASS} font-mono`}
              />
            </Field>
          ) : null}
        </div>

        <Field label="금칙어" htmlFor={`${formId}-forbidden`}>
          {forbidden.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {forbidden.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center max-w-full rounded-full bg-surface border border-border text-[12px] leading-4 text-ink"
                >
                  <span className="pl-2 py-[2px] truncate">{item}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForbidden((prev) =>
                        prev.filter((value) => value !== item)
                      )
                    }
                    aria-label={`금칙어 ${item} 삭제`}
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:w-6 md:h-6 rounded-full text-muted hover:text-ink cursor-pointer shrink-0"
                  >
                    <svg
                      className="w-3 h-3"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12" />
                      <path d="M18 6L6 18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex items-center gap-2">
            <input
              id={`${formId}-forbidden`}
              type="text"
              value={tagDraft}
              onChange={(event) => setTagDraft(event.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="입력 후 Enter로 추가"
              autoComplete="off"
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={addTag}
              className={`${SECONDARY_BUTTON_CLASS} shrink-0`}
            >
              추가
            </button>
          </div>
          <p className="text-[12px] leading-4 text-muted">
            이 표준단어 대신 쓰면 안 되는 말입니다. 예: 고객 ← 손님
          </p>
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className={SECONDARY_BUTTON_CLASS}
          >
            취소
          </button>
          <button type="submit" className={PRIMARY_BUTTON_CLASS}>
            {editing ? '저장' : '등록'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
