'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NavIcon } from './NavIcons';
import { isNavItemActive, NAV_ITEMS } from './nav-items';

export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="하단 내비게이션"
      className="grid md:hidden fixed bottom-0 inset-x-0 z-30 bg-card border-t border-border grid-cols-4"
    >
      {NAV_ITEMS.map((item) => {
        const active = isNavItemActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 min-h-[56px] px-1 py-1 text-[11px] font-medium transition-colors ${
              active ? 'text-primary font-semibold' : 'text-muted hover:text-ink'
            }`}
          >
            <NavIcon name={item.icon} className="w-5 h-5 shrink-0" />
            <span className="truncate max-w-full">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
