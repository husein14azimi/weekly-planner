'use client';

import {Pencil, Plus, X} from 'lucide-react';
import {useRef, useState} from 'react';
import {formatMessage, getDayStrings, type LocaleDictionary} from '@/lib/i18n';
import {
  formatHour,
  formatTimeRange,
  getCategoryColorToken,
  getOrderedDays,
  getTaskAtHour,
} from '@/lib/planner';
import type {Category, DayId, TaskBlock, WeekStartDay} from '@/lib/types';

interface WeekAtAGlanceProps {
  tasks: TaskBlock[];
  categories: Category[];
  weekStartsOn: WeekStartDay;
  dict: LocaleDictionary;
  onEditTask: (task: TaskBlock) => void;
  onCreateAtHour: (day: DayId, hour: number) => void;
}

interface InspectedCell {
  day: DayId;
  hour: number;
  task?: TaskBlock;
}

const HOUR_MARKERS = [0, 6, 12, 18, 23];

export function WeekAtAGlance({
  tasks,
  categories,
  weekStartsOn,
  dict,
  onEditTask,
  onCreateAtHour,
}: WeekAtAGlanceProps) {
  const [inspected, setInspected] = useState<InspectedCell | null>(null);
  const [holdingKey, setHoldingKey] = useState<string | null>(null);

  const holdTimerRef = useRef<number | null>(null);
  const startPointRef = useRef<{x: number; y: number} | null>(null);
  const holdTriggeredRef = useRef(false);

  const orderedDays = getOrderedDays(weekStartsOn);

  function clearHold() {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldingKey(null);
    startPointRef.current = null;
  }

  function handlePointerDown(
    e: React.PointerEvent,
    day: DayId,
    hour: number,
    task?: TaskBlock
  ) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    clearHold();
    holdTriggeredRef.current = false;
    startPointRef.current = {x: e.clientX, y: e.clientY};
    const key = `${day}_${hour}`;
    setHoldingKey(key);

    holdTimerRef.current = window.setTimeout(() => {
      holdTriggeredRef.current = true;
      setHoldingKey(null);
      setInspected(null);
      if (task) {
        onEditTask(task);
      } else {
        onCreateAtHour(day, hour);
      }
    }, 420);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!startPointRef.current) return;
    const dx = Math.abs(e.clientX - startPointRef.current.x);
    const dy = Math.abs(e.clientY - startPointRef.current.y);
    if (dx > 8 || dy > 8) {
      clearHold();
    }
  }

  function handleCellClick(day: DayId, hour: number, task?: TaskBlock) {
    if (holdTriggeredRef.current) {
      holdTriggeredRef.current = false;
      return;
    }
    setInspected((prev) => {
      if (prev && prev.day === day && prev.hour === hour) {
        return null;
      }
      return {day, hour, task};
    });
  }

  const inspectedDayLabel = inspected
    ? getDayStrings(dict, inspected.day).label
    : '';
  const inspectedCategory = inspected?.task
    ? categories.find((c) => c.id === inspected.task?.categoryId) ??
      categories[0]
    : undefined;
  const inspectedToken = inspectedCategory
    ? getCategoryColorToken(inspectedCategory.colorId)
    : undefined;

  return (
    <section
      aria-label={dict.week.glanceTitle}
      className="rounded-[24px] bg-[var(--md-surface-container-low)] p-4 border border-[var(--md-outline-variant)]/40"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            {dict.week.glanceTitle}
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)]">
            {dict.week.glanceSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-[var(--md-on-surface-variant)] shrink-0 pt-0.5">
          <span>{dict.week.glanceLess}</span>
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-[2px] bg-[var(--md-surface-container-highest)]"
          />
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-[2px] bg-[var(--md-primary)]"
          />
          <span>{dict.week.glanceMore}</span>
        </div>
      </div>

      {inspected && (
        <div
          role="dialog"
          aria-label={
            inspected.task
              ? inspected.task.title
              : formatMessage(dict.week.glanceOpenCell, {
                  day: inspectedDayLabel,
                  time: formatHour(inspected.hour),
                })
          }
          className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-lowest)] dark:bg-[var(--md-surface-container-high)] px-3.5 py-2.5 shadow-sm"
        >
          {inspected.task && inspectedToken ? (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 rounded-sm ${inspectedToken.accentDotClass}`}
                />
                <p className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                  {inspected.task.title}
                </p>
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--md-on-surface-variant)] truncate">
                <span>{inspectedCategory?.name}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono-tabular">
                  {inspectedDayLabel}{' '}
                  {formatTimeRange(
                    inspected.task.startHour,
                    inspected.task.duration
                  )}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{dict.week.glanceHoldHint}</span>
              </p>
            </div>
          ) : (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[var(--md-on-surface)] truncate">
                {formatMessage(dict.week.glanceOpenCell, {
                  day: inspectedDayLabel,
                  time: formatHour(inspected.hour),
                })}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--md-on-surface-variant)]">
                {dict.week.glanceAddHint}
              </p>
            </div>
          )}

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                const target = inspected;
                setInspected(null);
                if (target.task) {
                  onEditTask(target.task);
                } else {
                  onCreateAtHour(target.day, target.hour);
                }
              }}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[var(--md-primary-container)] px-3 text-[11px] font-semibold text-[var(--md-on-primary-container)]"
            >
              {inspected.task ? (
                <>
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{dict.week.glanceEditAction}</span>
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>{dict.week.glancePlanAction}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setInspected(null)}
              aria-label={dict.taskEditor.closeAria}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-highest)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="mt-3 select-none">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="w-7 shrink-0" aria-hidden="true" />
          <div
            className="grid flex-1 gap-[2px]"
            style={{gridTemplateColumns: 'repeat(24, minmax(0, 1fr))'}}
          >
            {Array.from({length: 24}, (_, h) => (
              <span
                key={h}
                className="font-mono-tabular text-[9px] leading-none text-center text-[var(--md-on-surface-variant)]"
              >
                {HOUR_MARKERS.includes(h) ? h.toString().padStart(2, '0') : ''}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-[3px]">
          {orderedDays.map((day) => {
            const dayStr = getDayStrings(dict, day.id);
            return (
              <div key={day.id} className="flex items-center gap-1.5">
                <span className="w-7 shrink-0 text-[10px] font-semibold text-[var(--md-on-surface-variant)] text-start truncate">
                  {dayStr.short}
                </span>

                <div
                  className="grid flex-1 gap-[2px]"
                  style={{gridTemplateColumns: 'repeat(24, minmax(0, 1fr))'}}
                >
                  {Array.from({length: 24}, (_, hour) => {
                    const task = getTaskAtHour(tasks, day.id, hour);
                    const cat = task
                      ? categories.find((c) => c.id === task.categoryId) ??
                        categories[0]
                      : undefined;
                    const token = cat
                      ? getCategoryColorToken(cat.colorId)
                      : undefined;
                    const cellKey = `${day.id}_${hour}`;
                    const isHolding = holdingKey === cellKey;
                    const isHighlighted =
                      inspected !== null &&
                      ((inspected.task && task?.id === inspected.task.id) ||
                        (!inspected.task &&
                          inspected.day === day.id &&
                          inspected.hour === hour));

                    return (
                      <button
                        key={hour}
                        type="button"
                        aria-label={
                          task
                            ? `${dayStr.label} ${formatHour(hour)}: ${task.title}`
                            : `${dayStr.label} ${formatHour(hour)}: ${dict.timeline.available}`
                        }
                        onPointerDown={(e) =>
                          handlePointerDown(e, day.id, hour, task)
                        }
                        onPointerMove={handlePointerMove}
                        onPointerUp={clearHold}
                        onPointerCancel={clearHold}
                        onPointerLeave={clearHold}
                        onClick={() => handleCellClick(day.id, hour, task)}
                        className={`h-[18px] w-full rounded-[3px] transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                          token
                            ? token.accentDotClass
                            : 'bg-[var(--md-surface-container-highest)]/85 hover:bg-[var(--md-outline-variant)]/60'
                        } ${isHolding ? 'scale-90 opacity-80' : ''} ${
                          isHighlighted
                            ? 'ring-2 ring-[var(--md-on-surface)] ring-offset-1 ring-offset-[var(--md-surface-container-low)]'
                            : ''
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
