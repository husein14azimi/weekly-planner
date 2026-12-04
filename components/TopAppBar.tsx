'use client';

import {Check, Globe, Menu, Moon, Sun} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {LoadedLocale, LocaleDictionary} from '@/lib/i18n';
import type {ThemeMode} from '@/lib/types';

interface TopAppBarProps {
  theme: ThemeMode;
  localeCode: string;
  locales: LoadedLocale[];
  dict: LocaleDictionary;
  onOpenMenu: () => void;
  onToggleTheme: () => void;
  onSelectLocale: (code: string) => void;
}

export function TopAppBar({
  theme,
  localeCode,
  locales,
  dict,
  onOpenMenu,
  onToggleTheme,
  onSelectLocale,
}: TopAppBarProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const activeLocale =
    locales.find((l) => l.code === localeCode) ?? locales[0];

  useEffect(() => {
    if (!langMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [langMenuOpen]);

  return (
    <header className="sticky top-0 z-30 w-full bg-[var(--md-surface)]/95 backdrop-blur-md border-b border-[var(--md-outline-variant)]/50">
      <div className="mx-auto flex h-14 max-w-[460px] items-center justify-between gap-2 px-3">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={dict.app.openMenu}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface)] transition-colors duration-150 hover:bg-[var(--md-surface-container-high)] active:bg-[var(--md-surface-container-highest)] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <h1 className="text-[20px] font-bold tracking-tight text-[var(--md-on-surface)] whitespace-nowrap truncate">
            {dict.app.title}
          </h1>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={langMenuOpen}
              aria-label={`${dict.app.selectLanguage} (${activeLocale?.badge ?? 'EN'})`}
              className="relative flex h-11 min-w-[48px] items-center justify-center gap-1.5 rounded-full px-2.5 text-[var(--md-on-surface-variant)] transition-colors duration-150 hover:bg-[var(--md-surface-container-high)] active:bg-[var(--md-surface-container-highest)] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
            >
              <Globe className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className="rounded-md bg-[var(--md-primary-container)] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold leading-none text-[var(--md-on-primary-container)]">
                {activeLocale?.badge ?? localeCode.toUpperCase()}
              </span>
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                aria-label={dict.app.selectLanguage}
                className="absolute end-0 top-12 z-50 min-w-[180px] rounded-2xl border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-high)] p-1.5 shadow-lg"
              >
                {locales.map((loc) => {
                  const isCurrent = loc.code === activeLocale?.code;
                  return (
                    <button
                      key={loc.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isCurrent}
                      onClick={() => {
                        onSelectLocale(loc.code);
                        setLangMenuOpen(false);
                      }}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                          : 'text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-highest)]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span className="rounded bg-[var(--md-surface-container-lowest)] dark:bg-[var(--md-surface-container)] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[var(--md-primary)]">
                          {loc.badge}
                        </span>
                        <span className="truncate">
                          {loc.dictionary.meta.nativeName}
                        </span>
                      </span>
                      {isCurrent && (
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? dict.app.switchToLight : dict.app.switchToDark
            }
            className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition-colors duration-150 hover:bg-[var(--md-surface-container-high)] active:bg-[var(--md-surface-container-highest)] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
