'use client';

import { useEffect, useId, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ title, onClose, children }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg max-h-full overflow-y-auto bg-card border border-border rounded-xl p-6"
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2
            id={titleId}
            className="text-[16px] font-semibold leading-6 text-ink truncate"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:w-8 md:h-8 rounded-lg text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer shrink-0"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const PRIMARY_BUTTON_CLASS =
  'inline-flex items-center justify-center min-h-[44px] md:min-h-0 md:h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover text-card text-[13px] leading-4 font-medium transition-colors cursor-pointer whitespace-nowrap';

export const SECONDARY_BUTTON_CLASS =
  'inline-flex items-center justify-center min-h-[44px] md:min-h-0 md:h-9 px-4 rounded-lg bg-card hover:bg-surface border border-border text-ink text-[13px] leading-4 font-medium transition-colors cursor-pointer whitespace-nowrap';
