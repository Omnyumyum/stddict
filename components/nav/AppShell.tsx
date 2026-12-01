import type { ReactNode } from 'react';
import { BottomTabBar } from './BottomTabBar';
import { MobileHeader } from './MobileHeader';
import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface text-ink">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <MobileHeader />
        <main className="flex-1 min-w-0 w-full max-w-[1600px] mx-auto px-4 py-4 pb-20 md:px-6 md:py-6 md:pb-8 xl:px-8 xl:py-8">
          {children}
        </main>
      </div>
      <BottomTabBar />
    </div>
  );
}
