'use client';

import {AlertTriangle, Check, Clock, Trash2, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useState} from 'react';
import {formatMessage, getDayStrings, type LocaleDictionary} from '@/lib/i18n';
import {
  findOverlappingTasks,
  formatHour,
  formatTimeRange,
  getCategoryColorToken,
  getOrderedDays,
} from '@/lib/planner';
import type {Category, DayId, TaskBlock, WeekStartDay} from '@/lib/types';

export interface TaskEditorInitial {
  mode: 'create' | 'edit';
  task?: TaskBlock;
  day: DayId;
  startHour: number;
}

export type TaskErrorField = 'title' | 'time' | 'overlap';

interface TaskEditorSheetProps {
  open: boolean;
  initial: TaskEditorInitial | null;
  categories: Category[];
  existingTasks: TaskBlock[];
  weekStartsOn: WeekStartDay;
  dict: LocaleDictionary;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    days: DayId[];
    startHour: number;
    duration: number;
    title: string;
    categoryId: string;
    notes?: string;
    replaceOverlaps: boolean;
  }) => {error?: string; errorField?: TaskErrorField};
  onDelete: (taskId: string) => void;
}

interface TaskEditorFormProps {
  initial: TaskEditorInitial;
  categories: Category[];
  existingTasks: TaskBlock[];
  weekStartsOn: WeekStartDay;
  dict: LocaleDictionary;
  onClose: () => void;
  onSave: TaskEditorSheetProps['onSave'];
  onDelete: TaskEditorSheetProps['onDelete'];
}

function TaskEditorForm({
  initial,
  categories,
  existingTasks,
  weekStartsOn,
  dict,
  onClose,
  onSave,
  onDelete,
}: TaskEditorFormProps) {
  const isEdit = initial.mode === 'edit' && Boolean(initial.task);
  const orderedDays = getOrderedDays(weekStartsOn);

  const [title, setTitle] = useState(() =>
    isEdit && initial.task ? initial.task.title : ''
  );
  const [selectedDays, setSelectedDays] = useState<DayId[]>(() =>
    isEdit && initial.task ? [initial.task.day] : [initial.day]
  );
  const [startHour, setStartHour] = useState(() =>
    isEdit && initial.task ? initial.task.startHour : initial.startHour
  );
  const [endHour, setEndHour] = useState(() =>
    isEdit && initial.task
      ? Math.min(24, initial.task.startHour + initial.task.duration)
      : Math.min(24, initial.startHour + 1)
  );
  const [categoryId, setCategoryId] = useState(() =>
    isEdit && initial.task
      ? initial.task.categoryId || categories[0]?.id || ''
      : categories[0]?.id || ''
  );
  const [notes, setNotes] = useState(() =>
    isEdit && initial.task ? initial.task.notes ?? '' : ''
  );
  const [replaceOverlaps, setReplaceOverlaps] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [errorField, setErrorField] = useState<TaskErrorField | undefined>(
    undefined
  );

  const rawDuration = endHour - startHour;
  const isTimeValid = rawDuration >= 1;
  const duration = isTimeValid ? rawDuration : 0;

  const primaryDay = selectedDays[0] ?? initial.day;
  const overlaps = isTimeValid
    ? selectedDays.flatMap((d) =>
        findOverlappingTasks(
          existingTasks,
          d,
          startHour,
          duration,
          isEdit ? initial.task?.id : undefined
        )
      )
    : [];

  function toggleDay(dayId: DayId) {
    if (errorField === 'overlap') {
      setError(undefined);
      setErrorField(undefined);
    }
    if (isEdit) {
      setSelectedDays([dayId]);
      return;
    }
    setSelectedDays((prev) => {
      if (prev.includes(dayId)) {
        return prev.length > 1 ? prev.filter((d) => d !== dayId) : prev;
      }
      return [...prev, dayId];
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError(dict.taskEditor.errorTitleRequired);
      setErrorField('title');
      return;
    }
    if (!isTimeValid) {
      setError(dict.taskEditor.errorTimeRange);
      setErrorField('time');
      return;
    }

    const res = onSave({
      id: isEdit ? initial.task?.id : undefined,
      days: selectedDays,
      startHour,
      duration,
      title,
      categoryId,
      notes,
      replaceOverlaps,
    });
    if (res.error) {
      setError(res.error);
      setErrorField(res.errorField ?? 'overlap');
      return;
    }
    onClose();
  }

  const titleHasError = errorField === 'title';
  const timeHasError = errorField === 'time' || errorField === 'overlap';
  const daysHaveError = errorField === 'overlap';

  return (
    <motion.div
      key="task-sheet-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-sheet-title"
      initial={{y: '100%'}}
      animate={{y: 0}}
      exit={{y: '100%'}}
      transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
      onClick={(e) => e.stopPropagation()}
      className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto rounded-t-[28px] bg-[var(--md-surface-container-low)] px-5 pt-3 pb-7 shadow-xl"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--md-outline-variant)]"
      />

      <div className="flex items-center justify-between gap-2 pb-4">
        <div>
          <h2
            id="task-sheet-title"
            className="text-lg font-bold text-[var(--md-on-surface)]"
          >
            {isEdit ? dict.taskEditor.editTitle : dict.taskEditor.newTitle}
          </h2>
          <p className="font-mono-tabular text-xs text-[var(--md-on-surface-variant)]">
            {isTimeValid
              ? `${formatTimeRange(startHour, duration)} · ${duration}h`
              : `${formatHour(startHour)}–${formatHour(endHour)}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={dict.taskEditor.closeAria}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="task-title-input"
            className={`mb-1.5 block text-xs font-semibold ${
              titleHasError
                ? 'text-[var(--md-error)]'
                : 'text-[var(--md-on-surface-variant)]'
            }`}
          >
            {dict.taskEditor.titleLabel}
          </label>
          <input
            id="task-title-input"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleHasError) {
                setError(undefined);
                setErrorField(undefined);
              }
            }}
            placeholder={dict.taskEditor.titlePlaceholder}
            maxLength={60}
            autoFocus
            aria-invalid={titleHasError}
            className={`h-12 w-full rounded-2xl bg-[var(--md-surface)] px-4 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:outline-none ${
              titleHasError
                ? 'border-2 border-[var(--md-error)] ring-2 ring-[var(--md-error)]/20'
                : 'border border-[var(--md-outline)] focus:border-[var(--md-primary)]'
            }`}
          />
        </div>

        <div>
          <span
            className={`mb-1.5 block text-xs font-semibold ${
              daysHaveError
                ? 'text-[var(--md-error)]'
                : 'text-[var(--md-on-surface-variant)]'
            }`}
          >
            {isEdit
              ? dict.taskEditor.daysEditLabel
              : dict.taskEditor.daysCreateLabel}
          </span>
          <div
            className={`grid grid-cols-7 gap-1 rounded-2xl ${
              daysHaveError
                ? 'p-1 ring-2 ring-[var(--md-error)]/60 bg-[var(--md-error-container)]/20'
                : ''
            }`}
          >
            {orderedDays.map((d) => {
              const active = selectedDays.includes(d.id);
              const dayStr = getDayStrings(dict, d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  aria-pressed={active}
                  aria-label={dayStr.label}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                    active
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'bg-[var(--md-surface-container-high)] text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {dayStr.short}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-start-hour"
                className={`mb-1.5 block text-xs font-semibold ${
                  timeHasError
                    ? 'text-[var(--md-error)]'
                    : 'text-[var(--md-on-surface-variant)]'
                }`}
              >
                {dict.taskEditor.startHourLabel}
              </label>
              <select
                id="task-start-hour"
                value={startHour}
                aria-invalid={timeHasError}
                onChange={(e) => {
                  const nextStart = Number(e.target.value);
                  setStartHour(nextStart);
                  if (timeHasError) {
                    setError(undefined);
                    setErrorField(undefined);
                  }
                }}
                className={`h-12 w-full rounded-2xl bg-[var(--md-surface)] px-3 text-sm font-mono-tabular text-[var(--md-on-surface)] focus:outline-none ${
                  timeHasError
                    ? 'border-2 border-[var(--md-error)] ring-2 ring-[var(--md-error)]/20'
                    : 'border border-[var(--md-outline)] focus:border-[var(--md-primary)]'
                }`}
              >
                {Array.from({length: 24}, (_, h) => (
                  <option key={h} value={h}>
                    {formatHour(h)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-end-hour"
                className={`mb-1.5 block text-xs font-semibold ${
                  timeHasError
                    ? 'text-[var(--md-error)]'
                    : 'text-[var(--md-on-surface-variant)]'
                }`}
              >
                {dict.taskEditor.endHourLabel}
              </label>
              <select
                id="task-end-hour"
                value={endHour}
                aria-invalid={timeHasError}
                onChange={(e) => {
                  setEndHour(Number(e.target.value));
                  if (timeHasError) {
                    setError(undefined);
                    setErrorField(undefined);
                  }
                }}
                className={`h-12 w-full rounded-2xl bg-[var(--md-surface)] px-3 text-sm font-mono-tabular text-[var(--md-on-surface)] focus:outline-none ${
                  timeHasError
                    ? 'border-2 border-[var(--md-error)] ring-2 ring-[var(--md-error)]/20'
                    : 'border border-[var(--md-outline)] focus:border-[var(--md-primary)]'
                }`}
              >
                {Array.from({length: 24}, (_, idx) => idx + 1).map((h) => (
                  <option key={h} value={h}>
                    {formatHour(h)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p
            className={`flex items-center gap-1.5 text-xs font-medium ${
              isTimeValid
                ? 'text-[var(--md-on-surface-variant)]'
                : 'text-[var(--md-error)]'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isTimeValid
                ? formatMessage(dict.taskEditor.durationInfo, {
                    hours: duration,
                    unit:
                      duration === 1
                        ? dict.taskEditor.hourSingular
                        : dict.taskEditor.hourPlural,
                    range: formatTimeRange(startHour, duration),
                  })
                : dict.taskEditor.errorTimeRange}
            </span>
          </p>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold text-[var(--md-on-surface-variant)]">
            {dict.taskEditor.categoryLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = categoryId === cat.id;
              const token = getCategoryColorToken(cat.colorId);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                    token.containerClass
                  } ${token.onContainerClass} ${
                    active
                      ? 'ring-2 ring-[var(--md-primary)] ring-offset-1 ring-offset-[var(--md-surface-container-low)]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="task-notes-input"
            className="mb-1.5 block text-xs font-semibold text-[var(--md-on-surface-variant)]"
          >
            {dict.taskEditor.notesLabel}
          </label>
          <textarea
            id="task-notes-input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={dict.taskEditor.notesPlaceholder}
            maxLength={160}
            className="w-full rounded-2xl border border-[var(--md-outline)] bg-[var(--md-surface)] px-4 py-2.5 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:border-[var(--md-primary)] focus:outline-none"
          />
        </div>

        {overlaps.length > 0 && (
          <div
            className={`rounded-2xl bg-[var(--md-error-container)]/75 p-3 text-xs text-[var(--md-on-error-container)] space-y-2 ${
              errorField === 'overlap'
                ? 'ring-2 ring-[var(--md-error)]'
                : ''
            }`}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-medium">
                {formatMessage(dict.taskEditor.overlapWarning, {
                  count: overlaps.length,
                  unit:
                    overlaps.length === 1
                      ? dict.taskEditor.overlapSingle
                      : dict.taskEditor.overlapMultiple,
                  title: overlaps[0].title,
                  day: getDayStrings(dict, primaryDay).label,
                })}
              </p>
            </div>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={replaceOverlaps}
                onChange={(e) => {
                  setReplaceOverlaps(e.target.checked);
                  if (error) {
                    setError(undefined);
                    setErrorField(undefined);
                  }
                }}
                className="h-4 w-4 accent-[var(--md-primary)]"
              />
              <span>{dict.taskEditor.replaceOverlaps}</span>
            </label>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs font-semibold text-[var(--md-error)]">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-2">
          {isEdit && initial.task ? (
            <button
              type="button"
              onClick={() => {
                onDelete(initial.task!.id);
                onClose();
              }}
              aria-label={dict.taskEditor.delete}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-[var(--md-error)] hover:bg-[var(--md-error-container)]/50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{dict.taskEditor.delete}</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-full px-5 text-sm font-semibold text-[var(--md-primary)] hover:bg-[var(--md-primary-container)]/30"
            >
              {dict.taskEditor.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[48px] rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] transition-transform active:scale-95"
            >
              {dict.taskEditor.save}
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}

export function TaskEditorSheet({
  open,
  initial,
  categories,
  existingTasks,
  weekStartsOn,
  dict,
  onClose,
  onSave,
  onDelete,
}: TaskEditorSheetProps) {
  return (
    <AnimatePresence>
      {open && initial && (
        <motion.div
          key="task-sheet-backdrop"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.16}}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <TaskEditorForm
            key={`${initial.mode}_${initial.task?.id ?? 'new'}_${initial.day}_${initial.startHour}`}
            initial={initial}
            categories={categories}
            existingTasks={existingTasks}
            weekStartsOn={weekStartsOn}
            dict={dict}
            onClose={onClose}
            onSave={onSave}
            onDelete={onDelete}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
