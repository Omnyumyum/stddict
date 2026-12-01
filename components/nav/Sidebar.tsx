'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { resetToSeed, useTerms, useWords } from '@/lib/store';
import { NavIcon, ResetIcon } from './NavIcons';
import { isNavItemActive, NAV_ITEMS } from './nav-items';

export function Sidebar() {
  const pathname = usePathname();
  useWords();
  useTerms();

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
    <aside className="hidden md:flex md:flex-col md:justify-between md:w-56 xl:w-60 shrink-0 bg-card border-r border-border h-screen sticky top-0 select-none">
      <div className="p-4">
        <Link
          href="/"
          className="flex items-center gap-3 px-2 py-2 mb-4 rounded-lg hover:bg-surface transition-colors"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-card font-mono text-[13px] font-semibold shrink-0">
            SD
          </span>
          <div className="min-w-0">
            <div className="text-[16px] font-semibold leading-5 text-ink truncate">
              StdDict
            </div>
            <div className="text-[12px] leading-4 text-muted truncate">
              데이터 표준용어 사전
            </div>
          </div>
        </Link>

        <nav aria-label="주 내비게이션" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3 h-10 rounded-lg text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-primary text-card'
                    : 'text-muted hover:bg-surface hover:text-ink'
                }`}
              >
                <NavIcon name={item.icon} className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-border">
        <button
          type="button"
          onClick={handleReset}
          className="w-full flex items-center gap-2 px-3 h-9 rounded-lg text-[13px] font-medium text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
        >
          <ResetIcon className="w-4 h-4 shrink-0" />
          <span className="truncate">샘플 데이터로 초기화</span>
        </button>
      </div>
    </aside>
  );
}
