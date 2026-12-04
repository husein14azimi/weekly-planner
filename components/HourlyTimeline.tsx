'use client';

import {ChevronRight, Plus} from 'lucide-react';
import {formatMessage, getDayStrings, type LocaleDictionary} from '@/lib/i18n';
import {
  formatHour,
  formatTimeRange,
  getCategoryColorToken,
  getDayTotalHours,
  getTaskAtHour,
} from '@/lib/planner';
import type {Category, DayId, TaskBlock} from '@/lib/types';

interface HourlyTimelineProps {
  selectedDay: DayId;
  currentDay: DayId;
  currentHour: number;
  showAllHours: boolean;
  tasks: TaskBlock[];
  categories: Category[];
  dict: LocaleDictionary;
  onToggleShowAllHours: (showAll: boolean) => void;
  onSelectEmptyHour: (hour: number) => void;
  onSelectTask: (task: TaskBlock) => void;
}

export function HourlyTimeline({
  selectedDay,
  currentDay,
  currentHour,
  showAllHours,
  tasks,
  categories,
  dict,
  onToggleShowAllHours,
  onSelectEmptyHour,
  onSelectTask,
}: HourlyTimelineProps) {
  const dayStr = getDayStrings(dict, selectedDay);
  const totalHours = getDayTotalHours(tasks, selectedDay);
  const startRange = showAllHours ? 0 : 6;
  const endRange = 23;

  const rows: Array<
    | {type: 'task'; task: TaskBlock; visibleStart: number; visibleSpan: number}
    | {type: 'empty'; hour: number}
  > = [];

  let hour = startRange;
  while (hour <= endRange) {
    const task = getTaskAtHour(tasks, selectedDay, hour);
    if (task) {
      const taskEnd = task.startHour + task.duration;
      const clampedEnd = Math.min(endRange + 1, taskEnd);
      const visibleSpan = Math.max(1, clampedEnd - hour);
      rows.push({
        type: 'task',
        task,
        visibleStart: hour,
        visibleSpan,
      });
      hour += visibleSpan;
    } else {
      rows.push({type: 'empty', hour});
      hour += 1;
    }
  }

  return (
    <section
      aria-label={dayStr.label}
      className="px-4 pt-2 pb-24"
    >
      <div className="flex items-center justify-between gap-2 pb-3">
        <div>
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            {dayStr.label}
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] font-mono-tabular">
            {formatMessage(dict.timeline.scheduledSummary, {
              scheduled: totalHours,
              open: 24 - totalHours,
            })}
          </p>
        </div>

        <div
          role="group"
          aria-label={dict.timeline.visibleHoursLabel}
          className="flex items-center rounded-full bg-[var(--md-surface-container)] p-0.5 border border-[var(--md-outline-variant)]/40"
        >
          <button
            type="button"
            onClick={() => onToggleShowAllHours(true)}
            aria-pressed={showAllHours}
            className={`min-h-[34px] rounded-full px-3 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
              showAllHours
                ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            {dict.timeline.allHours}
          </button>
          <button
            type="button"
            onClick={() => onToggleShowAllHours(false)}
            aria-pressed={!showAllHours}
            className={`min-h-[34px] rounded-full px-3 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
              !showAllHours
                ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            {dict.timeline.dayHours}
          </button>
        </div>
      </div>

      <div className="divide-y divide-[var(--md-outline-variant)]/35 border-t border-[var(--md-outline-variant)]/35">
        {rows.map((row) => {
          if (row.type === 'empty') {
            const isNow =
              selectedDay === currentDay && row.hour === currentHour;
            return (
              <div
                key={`empty_${row.hour}`}
                id={`hour-slot-${row.hour}`}
                className={`flex min-h-[56px] items-stretch gap-2 py-1 ${
                  isNow ? 'bg-[var(--md-primary-container)]/20' : ''
                }`}
              >
                <div className="flex w-14 shrink-0 flex-col justify-center pe-1 text-end">
                  <span
                    className={`font-mono-tabular text-xs ${
                      isNow
                        ? 'font-bold text-[var(--md-primary)]'
                        : 'font-medium text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    {formatHour(row.hour)}
                  </span>
                  {isNow && (
                    <span className="text-[10px] font-semibold text-[var(--md-primary)]">
                      {dict.timeline.now}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectEmptyHour(row.hour)}
                  aria-label={formatMessage(dict.timeline.addTaskAria, {
                    time: formatHour(row.hour),
                    day: dayStr.label,
                  })}
                  className="group flex flex-1 min-h-[48px] items-center justify-between rounded-xl px-3 text-start transition-colors duration-150 hover:bg-[var(--md-surface-container-low)] active:bg-[var(--md-surface-container)] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
                >
                  <span className="text-xs font-medium text-[var(--md-on-surface-variant)]/60 group-hover:text-[var(--md-on-surface-variant)]">
                    {dict.timeline.available}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--md-primary)] opacity-80 group-hover:opacity-100">
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dict.timeline.add}</span>
                  </span>
                </button>
              </div>
            );
          }

          const {task, visibleStart, visibleSpan} = row;
          const category =
            categories.find((c) => c.id === task.categoryId) ?? categories[0];
          const colorToken = getCategoryColorToken(
            category?.colorId ?? 'teal'
          );
          const isNow =
            selectedDay === currentDay &&
            currentHour >= task.startHour &&
            currentHour < task.startHour + task.duration;

          const spannedHours = Array.from(
            {length: visibleSpan},
            (_, i) => visibleStart + i
          );

          return (
            <div
              key={task.id}
              id={`hour-slot-${visibleStart}`}
              className="flex items-stretch gap-2 py-1"
            >
              <div className="flex w-14 shrink-0 flex-col justify-between py-2 pe-1 text-end">
                {spannedHours.map((h) => {
                  const hourIsNow =
                    selectedDay === currentDay && h === currentHour;
                  return (
                    <div key={h} className="leading-tight">
                      <span
                        className={`font-mono-tabular text-xs block ${
                          hourIsNow
                            ? 'font-bold text-[var(--md-primary)]'
                            : 'font-medium text-[var(--md-on-surface-variant)]'
                        }`}
                      >
                        {formatHour(h)}
                      </span>
                      {hourIsNow && (
                        <span className="text-[10px] font-semibold text-[var(--md-primary)]">
                          {dict.timeline.now}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onSelectTask(task)}
                aria-label={formatMessage(dict.timeline.editTaskAria, {
                  title: task.title,
                  category: category?.name ?? '',
                  range: formatTimeRange(task.startHour, task.duration),
                })}
                style={{minHeight: `${Math.max(58, visibleSpan * 56)}px`}}
                className={`flex flex-1 flex-col justify-between rounded-2xl p-3.5 text-start transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                  colorToken.containerClass
                } ${colorToken.onContainerClass} ${
                  isNow
                    ? 'ring-2 ring-[var(--md-primary)] ring-offset-1 ring-offset-[var(--md-surface)]'
                    : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold leading-snug truncate">
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs opacity-80 truncate">
                      <span>{category?.name ?? ''}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular">
                        {formatTimeRange(task.startHour, task.duration)}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono-tabular">{task.duration}h</span>
                    </p>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 opacity-65 mt-0.5 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </div>

                {task.notes && (
                  <p className="mt-2 text-xs opacity-80 line-clamp-2">
                    {task.notes}
                  </p>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
