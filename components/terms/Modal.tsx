'use client';

import { useEffect, useId, type ReactNode } from 'react';

export const primaryButtonClass =
  'inline-flex items-center justify-center min-h-[44px] md:min-h-[36px] px-4 rounded-lg bg-primary text-card text-[13px] font-medium leading-4 hover:bg-primary-hover disabled:bg-border disabled:text-muted disabled:cursor-not-allowed';

export const secondaryButtonClass =
  'inline-flex items-center justify-center min-h-[44px] md:min-h-[36px] px-4 rounded-lg bg-card border border-border text-ink text-[13px] font-medium leading-4 hover:bg-surface';

export const inputClass =
  'w-full rounded-lg bg-card border border-border px-3 text-ink placeholder:text-muted outline-none focus:border-primary focus:ring-2 focus:ring-primary/15';

export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  const titleId = useId();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md max-h-full overflow-y-auto bg-card border border-border rounded-xl p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id={titleId}
          className="text-[16px] font-semibold leading-6 text-ink"
        >
          {title}
        </h2>
        <div className="mt-3 text-[14px] leading-5 text-ink">{children}</div>
        <div className="mt-6 flex justify-end gap-2">{footer}</div>
      </div>
    </div>
  );
}
