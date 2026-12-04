'use client';

import {ArrowLeft} from 'lucide-react';
import {computeWeeklyAnalytics} from '@/lib/analytics';
import {formatMessage, getDayStrings, type LocaleDictionary} from '@/lib/i18n';
import {getCategoryColorToken} from '@/lib/planner';
import type {Category, TaskBlock} from '@/lib/types';

interface AnalyticsViewProps {
  tasks: TaskBlock[];
  categories: Category[];
  dict: LocaleDictionary;
  onBack: () => void;
}

export function AnalyticsView({
  tasks,
  categories,
  dict,
  onBack,
}: AnalyticsViewProps) {
  const analytics = computeWeeklyAnalytics(tasks, categories);
  const weekdayPct =
    analytics.totalPlannedHours > 0
      ? Math.round(
          (analytics.weekdayHours / analytics.totalPlannedHours) * 100
        )
      : 0;
  const weekendPct =
    analytics.totalPlannedHours > 0 ? 100 - weekdayPct : 0;

  const bandLabels = {
    morning: dict.analytics.bandMorning,
    afternoon: dict.analytics.bandAfternoon,
    evening: dict.analytics.bandEvening,
    night: dict.analytics.bandNight,
  };

  return (
    <section
      aria-label={dict.analytics.title}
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
            {dict.analytics.title}
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] truncate">
            {dict.analytics.subtitle}
          </p>
        </div>
      </div>

      {analytics.totalPlannedHours === 0 ? (
        <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-6 text-center border border-[var(--md-outline-variant)]/40">
          <p className="text-sm font-medium text-[var(--md-on-surface-variant)]">
            {dict.analytics.emptyAnalytics}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[20px] bg-[var(--md-primary-container)] p-4 text-[var(--md-on-primary-container)]">
              <p className="text-xs font-semibold opacity-80">
                {dict.analytics.totalPlanned}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold">
                {analytics.totalPlannedHours}h
              </p>
              <p className="mt-0.5 text-[11px] font-mono-tabular opacity-80">
                {formatMessage(dict.analytics.ofWeek, {
                  pct: analytics.utilizationPercent,
                })}
              </p>
            </div>

            <div className="rounded-[20px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40">
              <p className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
                {dict.analytics.openHours}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--md-on-surface)]">
                {analytics.openHours}h
              </p>
              <p className="mt-0.5 text-[11px] font-mono-tabular text-[var(--md-on-surface-variant)]">
                {analytics.activeDaysCount} / 7 {dict.analytics.activeDays}
              </p>
            </div>

            <div className="rounded-[20px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40">
              <p className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
                {dict.analytics.dailyAverage}
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-[var(--md-on-surface)]">
                {analytics.dailyAverageHours}h
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--md-on-surface-variant)]">
                {dict.analytics.perDay}
              </p>
            </div>

            <div className="rounded-[20px] bg-[var(--md-secondary-container)] p-4 text-[var(--md-on-secondary-container)]">
              <p className="text-xs font-semibold opacity-80">
                {dict.analytics.busiestDay}
              </p>
              <p className="mt-1 text-lg font-bold truncate">
                {analytics.busiestDay
                  ? `${getDayStrings(dict, analytics.busiestDay.day).short} · ${analytics.busiestDay.hours}h`
                  : dict.analytics.noneScheduled}
              </p>
              <p className="mt-0.5 text-[11px] opacity-80 truncate">
                {dict.analytics.lightestDay}:{' '}
                {analytics.lightestDay
                  ? `${getDayStrings(dict, analytics.lightestDay.day).short} · ${analytics.lightestDay.hours}h`
                  : dict.analytics.noneScheduled}
              </p>
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-3">
            <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
              {dict.analytics.weekdayVsWeekend}
            </h3>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--md-surface-container-highest)] gap-0.5">
              {analytics.weekdayHours > 0 && (
                <div
                  style={{width: `${weekdayPct}%`}}
                  className="h-full bg-[var(--md-primary)]"
                />
              )}
              {analytics.weekendHours > 0 && (
                <div
                  style={{width: `${weekendPct}%`}}
                  className="h-full bg-[var(--md-tertiary)]"
                />
              )}
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--md-on-surface)]">
                {dict.analytics.weekdays}:{' '}
                <strong className="font-mono-tabular">
                  {analytics.weekdayHours}h ({weekdayPct}%)
                </strong>
              </span>
              <span className="font-medium text-[var(--md-on-surface)]">
                {dict.analytics.weekend}:{' '}
                <strong className="font-mono-tabular">
                  {analytics.weekendHours}h ({weekendPct}%)
                </strong>
              </span>
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-3">
            <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
              {dict.analytics.timeOfDay}
            </h3>
            <div className="space-y-2.5">
              {analytics.timeBands.map((band) => (
                <div key={band.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--md-on-surface)]">
                      {bandLabels[band.id]}
                    </span>
                    <span className="font-mono-tabular text-[var(--md-on-surface-variant)]">
                      {band.hours}h · {band.percentOfPlanned}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--md-surface-container-highest)]">
                    <div
                      style={{width: `${band.percentOfPlanned}%`}}
                      className="h-full rounded-full bg-[var(--md-primary)]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40">
            <h3 className="text-sm font-bold text-[var(--md-on-surface)] mb-3">
              {dict.analytics.rhythmTitle}
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-[var(--md-surface-container)] p-2.5">
                <p className="font-mono-tabular text-lg font-bold text-[var(--md-on-surface)]">
                  {analytics.totalBlocks}
                </p>
                <p className="text-[11px] text-[var(--md-on-surface-variant)]">
                  {dict.analytics.totalBlocks}
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--md-surface-container)] p-2.5">
                <p className="font-mono-tabular text-lg font-bold text-[var(--md-on-surface)]">
                  {analytics.avgBlockLength}h
                </p>
                <p className="text-[11px] text-[var(--md-on-surface-variant)]">
                  {dict.analytics.avgBlockLength}
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--md-surface-container)] p-2.5">
                <p className="font-mono-tabular text-lg font-bold text-[var(--md-on-surface)]">
                  {analytics.longestBlockHours}h
                </p>
                <p className="text-[11px] text-[var(--md-on-surface-variant)]">
                  {dict.analytics.longestBlock}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40 space-y-2.5">
            <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
              {dict.analytics.categoryShareTitle}
            </h3>
            <div className="space-y-2">
              {analytics.categories.map((item) => {
                const token = getCategoryColorToken(item.category.colorId);
                return (
                  <div
                    key={item.category.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--md-surface-container)] px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-3 w-3 shrink-0 rounded-sm ${token.accentDotClass}`}
                      />
                      <span className="text-xs font-semibold text-[var(--md-on-surface)] truncate">
                        {item.category.name}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-xs text-[var(--md-on-surface-variant)] shrink-0">
                      {item.totalHours}h · {item.percentOfPlanned}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
