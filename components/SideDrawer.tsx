'use client';

import {
  BarChart3,
  CalendarClock,
  LayoutGrid,
  Settings,
  Tags,
  X,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import type {LocaleDictionary} from '@/lib/i18n';
import type {AppTab} from '@/lib/types';

interface SideDrawerProps {
  open: boolean;
  activeTab: AppTab;
  dir: 'ltr' | 'rtl';
  dict: LocaleDictionary;
  onClose: () => void;
  onNavigate: (tab: AppTab) => void;
}

export function SideDrawer({
  open,
  activeTab,
  dir,
  dict,
  onClose,
  onNavigate,
}: SideDrawerProps) {
  const closedOffset = dir === 'rtl' ? '100%' : '-100%';

  const primaryItems: {id: AppTab; label: string; Icon: typeof CalendarClock}[] = [
    {id: 'today', label: dict.nav.today, Icon: CalendarClock},
    {id: 'week', label: dict.nav.week, Icon: LayoutGrid},
    {id: 'categories', label: dict.nav.categories, Icon: Tags},
  ];

  const toolItems: {id: AppTab; label: string; Icon: typeof BarChart3}[] = [
    {id: 'analytics', label: dict.nav.analytics, Icon: BarChart3},
    {id: 'settings', label: dict.nav.settings, Icon: Settings},
  ];

  function handleSelect(tab: AppTab) {
    onNavigate(tab);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="side-drawer-backdrop"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-start bg-black/45 backdrop-blur-[2px]"
        >
          <motion.aside
            key="side-drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label={dict.nav.navigationLabel}
            initial={{x: closedOffset}}
            animate={{x: 0}}
            exit={{x: closedOffset}}
            transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-[296px] max-w-[82vw] flex-col rounded-e-[28px] bg-[var(--md-surface-container-low)] px-3 py-4 shadow-2xl"
          >
            <div className="flex items-center justify-between px-3 pb-3">
              <span className="text-lg font-bold tracking-tight text-[var(--md-on-surface)]">
                {dict.app.title}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label={dict.app.closeMenu}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 px-1">
              <div>
                <p className="px-3 pb-1.5 text-xs font-semibold text-[var(--md-on-surface-variant)]">
                  {dict.nav.drawerSectionViews}
                </p>
                <div className="space-y-1">
                  {primaryItems.map(({id, label, Icon}) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleSelect(id)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-[48px] w-full items-center gap-3 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                          active
                            ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                            : 'text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[var(--md-outline-variant)]/40 pt-3">
                <p className="px-3 pb-1.5 text-xs font-semibold text-[var(--md-on-surface-variant)]">
                  {dict.nav.drawerSectionTools}
                </p>
                <div className="space-y-1">
                  {toolItems.map(({id, label, Icon}) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleSelect(id)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-[48px] w-full items-center gap-3 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                          active
                            ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                            : 'text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
