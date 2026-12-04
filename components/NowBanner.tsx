'use client';

import {ArrowRight, Clock, Plus} from 'lucide-react';
import {formatMessage, getDayStrings, type LocaleDictionary} from '@/lib/i18n';
import {
  formatHour,
  formatTimeRange,
  getCategoryColorToken,
  getTaskAtHour,
} from '@/lib/planner';
import type {Category, DayId, TaskBlock} from '@/lib/types';

interface NowBannerProps {
  currentDay: DayId;
  currentHour: number;
  selectedDay: DayId;
  tasks: TaskBlock[];
  categories: Category[];
  dict: LocaleDictionary;
  onEditTask: (task: TaskBlock) => void;
  onCreateAtCurrentHour: (day: DayId, hour: number) => void;
  onJumpToToday: (day: DayId) => void;
}

export function NowBanner({
  currentDay,
  currentHour,
  selectedDay,
  tasks,
  categories,
  dict,
  onEditTask,
  onCreateAtCurrentHour,
  onJumpToToday,
}: NowBannerProps) {
  const dayStrings = getDayStrings(dict, currentDay);
  const activeTask = getTaskAtHour(tasks, currentDay, currentHour);
  const category = activeTask
    ? categories.find((c) => c.id === activeTask.categoryId) ?? categories[0]
    : undefined;
  const colorToken = category
    ? getCategoryColorToken(category.colorId)
    : undefined;

  return (
    <section
      aria-label={dict.nowBanner.rightNow}
      className="px-4 pt-3 pb-2"
    >
      <div className="rounded-[20px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--md-on-surface-variant)]">
            <Clock className="h-3.5 w-3.5 text-[var(--md-primary)]" aria-hidden="true" />
            <span>{dict.nowBanner.rightNow}</span>
            <span aria-hidden="true">·</span>
            <span>{dayStrings.label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{formatHour(currentHour)}</span>
          </div>

          {selectedDay !== currentDay && (
            <button
              type="button"
              onClick={() => onJumpToToday(currentDay)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[var(--md-secondary-container)] px-3 py-1 text-xs font-semibold text-[var(--md-on-secondary-container)] whitespace-nowrap shrink-0 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
            >
              <span>{dict.nowBanner.todayButton}</span>
              <ArrowRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
            </button>
          )}
        </div>

        {activeTask && colorToken ? (
          <button
            type="button"
            onClick={() => onEditTask(activeTask)}
            className={`w-full text-start rounded-2xl p-3.5 transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${colorToken.containerClass} ${colorToken.onContainerClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[15px] font-semibold leading-snug truncate">
                {activeTask.title}
              </span>
              <span className="font-mono-tabular text-xs font-medium opacity-85 whitespace-nowrap shrink-0">
                {formatTimeRange(activeTask.startHour, activeTask.duration)}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs opacity-80">
              <span>{category?.name ?? ''}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {formatMessage(dict.nowBanner.blockSuffix, {
                  hours: activeTask.duration,
                })}
              </span>
            </div>
          </button>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[var(--md-on-surface)]">
                {dict.nowBanner.openHour}
              </p>
              <p className="text-xs text-[var(--md-on-surface-variant)] truncate">
                {formatMessage(dict.nowBanner.nothingScheduled, {
                  day: dayStrings.short,
                  time: formatHour(currentHour),
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCreateAtCurrentHour(currentDay, currentHour)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--md-primary)] px-4 py-2 text-xs font-semibold text-[var(--md-on-primary)] whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{dict.nowBanner.planHour}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
