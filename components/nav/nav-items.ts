export type NavIconKey = 'home' | 'words' | 'terms' | 'diagnosis';

export interface NavItem {
  href: '/' | '/words' | '/terms' | '/diagnosis';
  label: string;
  pageTitle: string;
  icon: NavIconKey;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: '/',
    label: '홈',
    pageTitle: '대시보드',
    icon: 'home',
  },
  {
    href: '/words',
    label: '단어사전',
    pageTitle: '단어사전',
    icon: 'words',
  },
  {
    href: '/terms',
    label: '용어 만들기',
    pageTitle: '용어 만들기',
    icon: 'terms',
  },
  {
    href: '/diagnosis',
    label: '진단',
    pageTitle: '진단',
    icon: 'diagnosis',
  },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getPageTitle(pathname: string): string {
  const matched = NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href));
  return matched ? matched.pageTitle : 'StdDict';
}
