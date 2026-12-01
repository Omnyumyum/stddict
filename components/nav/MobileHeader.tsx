'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { resetToSeed } from '@/lib/store';
import { ResetIcon } from './NavIcons';
import { getPageTitle } from './nav-items';

export function MobileHeader() {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  const handleReset = () => {
    if (
      window.confirm(
        '현재 저장된 단어·용어·진단 결과를 샘플 데이터로 초기화할까요?'
      )
    ) {
      resetToSeed();
    }
  };

  return (
    <header className="flex md:hidden sticky top-0 z-20 bg-card border-b border-border px-4 h-14 items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <Link
          href="/"
          className="text-[15px] font-bold text-primary shrink-0"
        >
          StdDict
        </Link>
        <span className="text-muted text-[14px]" aria-hidden="true">
          /
        </span>
        <span className="text-[15px] font-semibold text-ink truncate">
          {pageTitle}
        </span>
      </div>

      <button
        type="button"
        onClick={handleReset}
        className="inline-flex items-center gap-1 px-2 min-h-[44px] min-w-[44px] justify-center rounded-lg text-[13px] font-medium text-muted hover:text-ink hover:bg-surface transition-colors shrink-0 cursor-pointer"
        aria-label="샘플 데이터로 초기화"
      >
        <ResetIcon className="w-4 h-4 shrink-0" />
        <span>초기화</span>
      </button>
    </header>
  );
}
