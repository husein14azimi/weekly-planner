'use client';

import {CalendarClock, LayoutGrid, Tags} from 'lucide-react';
import type {LocaleDictionary} from '@/lib/i18n';
import type {AppTab} from '@/lib/types';

interface BottomNavBarProps {
  activeTab: AppTab;
  dict: LocaleDictionary;
  onChangeTab: (tab: AppTab) => void;
}

export function BottomNavBar({
  activeTab,
  dict,
  onChangeTab,
}: BottomNavBarProps) {
  const navItems: {
    id: 'today' | 'week' | 'categories';
    label: string;
    Icon: typeof CalendarClock;
  }[] = [
    {id: 'today', label: dict.nav.today, Icon: CalendarClock},
    {id: 'week', label: dict.nav.week, Icon: LayoutGrid},
    {id: 'categories', label: dict.nav.categories, Icon: Tags},
  ];

  return (
    <nav
      aria-label={dict.nav.navigationLabel}
      className="fixed bottom-0 left-0 right-0 z-30"
    >
      <div className="mx-auto grid h-16 max-w-[460px] grid-cols-3 items-center border-t border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container)]/95 backdrop-blur-md px-2">
        {navItems.map(({id, label, Icon}) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className="group flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
            >
              <span
                className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-150 ${
                  isActive
                    ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                    : 'text-[var(--md-on-surface-variant)] group-hover:bg-[var(--md-surface-container-highest)]'
                }`}
              >
                <Icon
                  className="h-[18px] w-[18px]"
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden="true"
                />
              </span>
              <span
                className={`text-[11px] leading-none whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'font-semibold text-[var(--md-on-surface)]'
                    : 'font-medium text-[var(--md-on-surface-variant)]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
