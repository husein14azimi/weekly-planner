'use client';

import {ChevronRight, Plus} from 'lucide-react';
import {formatMessage, getDayStrings, type LocaleDictionary} from '@/lib/i18n';
import {
  formatTimeRange,
  getCategoryBreakdown,
  getCategoryColorToken,
  getDayTotalHours,
  getOrderedDays,
  getTasksForDay,
} from '@/lib/planner';
import type {Category, DayId, TaskBlock, WeekStartDay} from '@/lib/types';
import {WeekAtAGlance} from './WeekAtAGlance';

interface WeekOverviewProps {
  tasks: TaskBlock[];
  categories: Category[];
  todayDay: DayId;
  weekStartsOn: WeekStartDay;
  dict: LocaleDictionary;
  onSelectDay: (day: DayId) => void;
  onEditTask: (task: TaskBlock) => void;
  onCreateAtHour: (day: DayId, hour: number) => void;
  onAddTaskForDay: (day: DayId) => void;
}

export function WeekOverview({
  tasks,
  categories,
  todayDay,
  weekStartsOn,
  dict,
  onSelectDay,
  onEditTask,
  onCreateAtHour,
  onAddTaskForDay,
}: WeekOverviewProps) {
  const orderedDays = getOrderedDays(weekStartsOn);
  const totalWeeklyHours = tasks.reduce((sum, t) => sum + t.duration, 0);
  const breakdown = getCategoryBreakdown(tasks, categories).filter(
    (b) => b.totalHours > 0
  );

  return (
    <section
      aria-label={dict.nav.week}
      className="px-4 pt-4 pb-24 space-y-4"
    >
      <WeekAtAGlance
        tasks={tasks}
        categories={categories}
        weekStartsOn={weekStartsOn}
        dict={dict}
        onEditTask={onEditTask}
        onCreateAtHour={onCreateAtHour}
      />

      <div className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              {dict.week.balanceTitle}
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)]">
              {dict.week.balanceSubtitle}
            </p>
          </div>
          <p className="font-mono-tabular text-lg font-bold text-[var(--md-primary)]">
            {totalWeeklyHours}h
            <span className="text-xs font-medium text-[var(--md-on-surface-variant)]">
              {' '}
              / 168h
            </span>
          </p>
        </div>

        {totalWeeklyHours > 0 ? (
          <>
            <div
              aria-hidden="true"
              className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-[var(--md-surface-container-highest)] gap-0.5"
            >
              {breakdown.map(({category, totalHours}) => {
                const token = getCategoryColorToken(category.colorId);
                const pct = Math.max(4, (totalHours / totalWeeklyHours) * 100);
                return (
                  <div
                    key={category.id}
                    style={{width: `${pct}%`}}
                    className={`h-full ${token.accentDotClass}`}
                  />
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--md-on-surface-variant)]">
              {breakdown.map(({category, totalHours}) => {
                const token = getCategoryColorToken(category.colorId);
                return (
                  <div key={category.id} className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-sm ${token.accentDotClass}`}
                    />
                    <span className="font-medium text-[var(--md-on-surface)]">
                      {category.name}
                    </span>
                    <span className="font-mono-tabular">{totalHours}h</span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p className="mt-3 text-xs text-[var(--md-on-surface-variant)]">
            {dict.week.emptyWeek}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {orderedDays.map((day) => {
          const dayTasks = getTasksForDay(tasks, day.id);
          const dayHours = getDayTotalHours(tasks, day.id);
          const isToday = day.id === todayDay;
          const dayStr = getDayStrings(dict, day.id);

          return (
            <div
              key={day.id}
              className={`rounded-[20px] border p-3.5 transition-colors ${
                isToday
                  ? 'border-[var(--md-primary)]/50 bg-[var(--md-surface-container-low)]'
                  : 'border-[var(--md-outline-variant)]/40 bg-[var(--md-surface-container-lowest)] dark:bg-[var(--md-surface-container-low)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectDay(day.id)}
                  className="flex min-h-[44px] flex-1 items-center justify-between rounded-xl px-1 text-start focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold text-[var(--md-on-surface)]">
                      {dayStr.label}
                    </span>
                    {isToday && (
                      <span className="text-xs font-semibold text-[var(--md-primary)]">
                        {dict.week.todayBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs font-mono-tabular text-[var(--md-on-surface-variant)]">
                    <span>{dayHours}h</span>
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onAddTaskForDay(day.id)}
                  aria-label={formatMessage(dict.week.addToDayAria, {
                    day: dayStr.label,
                  })}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--md-primary)] transition-colors hover:bg-[var(--md-primary-container)]/40 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {dayTasks.length > 0 ? (
                <div className="mt-2 space-y-1.5">
                  {dayTasks.map((task) => {
                    const cat =
                      categories.find((c) => c.id === task.categoryId) ??
                      categories[0];
                    const token = getCategoryColorToken(cat?.colorId ?? 'teal');
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => onEditTask(task)}
                        className={`flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-start transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${token.containerClass} ${token.onContainerClass}`}
                      >
                        <span className="text-xs font-semibold truncate">
                          {task.title}
                        </span>
                        <span className="font-mono-tabular text-[11px] opacity-80 whitespace-nowrap shrink-0">
                          {formatTimeRange(task.startHour, task.duration)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-1 px-1 text-xs text-[var(--md-on-surface-variant)]/75">
                  {dict.week.openDayHint}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
