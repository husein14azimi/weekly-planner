'use client';

import {getDayStrings, type LocaleDictionary} from '@/lib/i18n';
import {getDayTotalHours, getOrderedDays} from '@/lib/planner';
import type {DayId, TaskBlock, WeekStartDay} from '@/lib/types';

interface DaySelectorStripProps {
  selectedDay: DayId;
  todayDay: DayId;
  weekStartsOn: WeekStartDay;
  tasks: TaskBlock[];
  dict: LocaleDictionary;
  onSelectDay: (day: DayId) => void;
}

export function DaySelectorStrip({
  selectedDay,
  todayDay,
  weekStartsOn,
  tasks,
  dict,
  onSelectDay,
}: DaySelectorStripProps) {
  const orderedDays = getOrderedDays(weekStartsOn);

  return (
    <div
      role="tablist"
      aria-label={dict.taskEditor.daysEditLabel}
      className="grid grid-cols-7 gap-1 px-4 py-2"
    >
      {orderedDays.map((day) => {
        const isSelected = selectedDay === day.id;
        const isToday = todayDay === day.id;
        const hours = getDayTotalHours(tasks, day.id);
        const dayStr = getDayStrings(dict, day.id);

        return (
          <button
            key={day.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-label={`${dayStr.label}, ${hours}h`}
            onClick={() => onSelectDay(day.id)}
            className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl px-1 py-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
              isSelected
                ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                : isToday
                  ? 'bg-[var(--md-secondary-container)]/60 text-[var(--md-on-surface)] hover:bg-[var(--md-secondary-container)]'
                  : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
            }`}
          >
            <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
              {dayStr.short}
            </span>
            <span
              className={`mt-0.5 font-mono-tabular text-[11px] whitespace-nowrap ${
                isSelected ? 'opacity-90' : 'opacity-75'
              }`}
            >
              {hours}h
            </span>
          </button>
        );
      })}
    </div>
  );
}
