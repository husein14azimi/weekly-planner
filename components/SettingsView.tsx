'use client';

import {
  ArrowLeft,
  Check,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import {useState} from 'react';
import {getDayStrings, type LoadedLocale, type LocaleDictionary} from '@/lib/i18n';
import {
  ACCENT_PRESETS,
  DARK_SURFACE_PRESETS,
  DEFAULT_THEME_COLORS,
  LIGHT_SURFACE_PRESETS,
  type ThemeColorsConfig,
} from '@/lib/theme';
import type {ThemeMode, WeekStartDay} from '@/lib/types';

interface SettingsViewProps {
  theme: ThemeMode;
  themeColors: ThemeColorsConfig;
  localeCode: string;
  locales: LoadedLocale[];
  showAllHours: boolean;
  weekStartsOn: WeekStartDay;
  dict: LocaleDictionary;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeThemeColors: (colors: ThemeColorsConfig) => void;
  onChangeLocale: (code: string) => void;
  onChangeShowAllHours: (showAll: boolean) => void;
  onChangeWeekStart: (day: WeekStartDay) => void;
  onBack: () => void;
}

type SettingsTabId = 'style' | 'general';

export function SettingsView({
  theme,
  themeColors,
  localeCode,
  locales,
  showAllHours,
  weekStartsOn,
  dict,
  onChangeTheme,
  onChangeThemeColors,
  onChangeLocale,
  onChangeShowAllHours,
  onChangeWeekStart,
  onBack,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>('style');

  const weekStartOptions: WeekStartDay[] = ['mon', 'sun', 'sat'];

  return (
    <section
      aria-label={dict.settings.title}
      className="px-4 pt-3 pb-24 space-y-4"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={dict.app.back}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
        >
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[var(--md-on-surface)] truncate">
            {dict.settings.title}
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] truncate">
            {dict.settings.subtitle}
          </p>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={dict.settings.tabsLabel}
        className="flex gap-1.5 rounded-2xl bg-[var(--md-surface-container)] p-1 border border-[var(--md-outline-variant)]/40"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'style'}
          onClick={() => setActiveTab('style')}
          className={`flex flex-[1.65] min-w-0 min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
            activeTab === 'style'
              ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
              : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
          }`}
        >
          <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{dict.settings.tabStyle}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'general'}
          onClick={() => setActiveTab('general')}
          className={`flex flex-1 min-w-0 min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
            activeTab === 'general'
              ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
              : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{dict.settings.tabGeneral}</span>
        </button>
      </div>

      {activeTab === 'style' && (
        <div className="space-y-4">
          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-3">
            <span className="block text-xs font-bold text-[var(--md-on-surface)]">
              {dict.settings.themeModeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                aria-pressed={theme === 'light'}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                  theme === 'light'
                    ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : 'border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]'
                }`}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>{dict.settings.modeLight}</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                  theme === 'dark'
                    ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : 'border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]'
                }`}
              >
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>{dict.settings.modeDark}</span>
              </button>
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-3">
            <div>
              <span className="block text-xs font-bold text-[var(--md-on-surface)]">
                {dict.settings.accentColorLabel}
              </span>
              <p className="mt-0.5 text-[11px] text-[var(--md-on-surface-variant)]">
                {dict.settings.accentColorHint}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((preset) => {
                const selected =
                  themeColors.accentHex.toLowerCase() ===
                  preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChangeThemeColors({
                        ...themeColors,
                        accentHex: preset.hex,
                      })
                    }
                    aria-label={`${dict.colors[preset.id as keyof typeof dict.colors] ?? preset.id} (${preset.hex})`}
                    aria-pressed={selected}
                    style={{backgroundColor: preset.hex}}
                    className={`flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                      selected
                        ? 'ring-2 ring-[var(--md-on-surface)] ring-offset-2 ring-offset-[var(--md-surface-container-low)]'
                        : ''
                    }`}
                  >
                    {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                  </button>
                );
              })}

              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--md-outline)] bg-[var(--md-surface)] px-3 text-xs font-semibold text-[var(--md-on-surface)]">
                <input
                  type="color"
                  aria-label={`${dict.settings.accentColorLabel} ${dict.settings.customColorLabel}`}
                  value={themeColors.accentHex}
                  onChange={(e) =>
                    onChangeThemeColors({
                      ...themeColors,
                      accentHex: e.target.value,
                    })
                  }
                  className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                />
                <span className="font-mono-tabular uppercase">
                  {themeColors.accentHex}
                </span>
              </label>
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-4">
            <div className="space-y-2">
              <span className="block text-xs font-bold text-[var(--md-on-surface)]">
                {dict.settings.lightBaseLabel}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {LIGHT_SURFACE_PRESETS.map((hex) => {
                  const selected =
                    themeColors.lightSurfaceHex.toLowerCase() ===
                    hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() =>
                        onChangeThemeColors({
                          ...themeColors,
                          lightSurfaceHex: hex,
                        })
                      }
                      aria-label={`${dict.settings.lightBaseLabel} ${hex}`}
                      aria-pressed={selected}
                      style={{backgroundColor: hex}}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border border-[var(--md-outline-variant)] text-[#181d1b] transition-transform active:scale-95 ${
                        selected
                          ? 'ring-2 ring-[var(--md-primary)] ring-offset-2 ring-offset-[var(--md-surface-container-low)]'
                          : ''
                      }`}
                    >
                      {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  );
                })}
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--md-outline)] bg-[var(--md-surface)] px-3 text-xs font-semibold text-[var(--md-on-surface)]">
                  <input
                    type="color"
                    aria-label={`${dict.settings.lightBaseLabel} ${dict.settings.customColorLabel}`}
                    value={themeColors.lightSurfaceHex}
                    onChange={(e) =>
                      onChangeThemeColors({
                        ...themeColors,
                        lightSurfaceHex: e.target.value,
                      })
                    }
                    className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                  <span className="font-mono-tabular uppercase">
                    {themeColors.lightSurfaceHex}
                  </span>
                </label>
              </div>
            </div>

            <div className="border-t border-[var(--md-outline-variant)]/35 pt-4 space-y-2">
              <span className="block text-xs font-bold text-[var(--md-on-surface)]">
                {dict.settings.darkBaseLabel}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {DARK_SURFACE_PRESETS.map((hex) => {
                  const selected =
                    themeColors.darkSurfaceHex.toLowerCase() ===
                    hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() =>
                        onChangeThemeColors({
                          ...themeColors,
                          darkSurfaceHex: hex,
                        })
                      }
                      aria-label={`${dict.settings.darkBaseLabel} ${hex}`}
                      aria-pressed={selected}
                      style={{backgroundColor: hex}}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border border-[var(--md-outline-variant)] text-white transition-transform active:scale-95 ${
                        selected
                          ? 'ring-2 ring-[var(--md-primary)] ring-offset-2 ring-offset-[var(--md-surface-container-low)]'
                          : ''
                      }`}
                    >
                      {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  );
                })}
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--md-outline)] bg-[var(--md-surface)] px-3 text-xs font-semibold text-[var(--md-on-surface)]">
                  <input
                    type="color"
                    aria-label={`${dict.settings.darkBaseLabel} ${dict.settings.customColorLabel}`}
                    value={themeColors.darkSurfaceHex}
                    onChange={(e) =>
                      onChangeThemeColors({
                        ...themeColors,
                        darkSurfaceHex: e.target.value,
                      })
                    }
                    className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                  <span className="font-mono-tabular uppercase">
                    {themeColors.darkSurfaceHex}
                  </span>
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChangeThemeColors({...DEFAULT_THEME_COLORS})}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--md-outline-variant)] px-4 text-xs font-semibold text-[var(--md-primary)] hover:bg-[var(--md-surface-container-high)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.settings.resetColors}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'general' && (
        <div className="space-y-4">
          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-2.5">
            <div>
              <label
                htmlFor="settings-language-select"
                className="block text-xs font-bold text-[var(--md-on-surface)]"
              >
                {dict.settings.languageSettingLabel}
              </label>
              <p className="mt-0.5 text-[11px] text-[var(--md-on-surface-variant)]">
                {dict.settings.languageSettingHint}
              </p>
            </div>
            <select
              id="settings-language-select"
              value={localeCode}
              onChange={(e) => onChangeLocale(e.target.value)}
              className="h-12 w-full rounded-2xl border border-[var(--md-outline)] bg-[var(--md-surface)] px-3.5 text-sm font-medium text-[var(--md-on-surface)] focus:border-[var(--md-primary)] focus:outline-none"
            >
              {locales.map((loc) => (
                <option key={loc.code} value={loc.code}>
                  {loc.dictionary.meta.nativeName} ({loc.badge})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-2.5">
            <span className="block text-xs font-bold text-[var(--md-on-surface)]">
              {dict.settings.timelineDefaultLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeShowAllHours(false)}
                aria-pressed={!showAllHours}
                className={`min-h-[44px] rounded-2xl border px-3 text-xs font-semibold transition-colors ${
                  !showAllHours
                    ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : 'border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]'
                }`}
              >
                {dict.timeline.dayHours}
              </button>
              <button
                type="button"
                onClick={() => onChangeShowAllHours(true)}
                aria-pressed={showAllHours}
                className={`min-h-[44px] rounded-2xl border px-3 text-xs font-semibold transition-colors ${
                  showAllHours
                    ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : 'border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]'
                }`}
              >
                {dict.timeline.allHours}
              </button>
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-2.5">
            <span className="block text-xs font-bold text-[var(--md-on-surface)]">
              {dict.settings.weekStartLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {weekStartOptions.map((dayId) => {
                const active = weekStartsOn === dayId;
                return (
                  <button
                    key={dayId}
                    type="button"
                    onClick={() => onChangeWeekStart(dayId)}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-2xl border px-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                        : 'border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    {getDayStrings(dict, dayId).label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[20px] bg-[var(--md-surface-container)] p-4">
            <p className="text-xs font-bold text-[var(--md-on-surface)]">
              {dict.settings.sessionNoticeTitle}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--md-on-surface-variant)]">
              {dict.settings.sessionNoticeBody}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
