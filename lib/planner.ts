import {DEFAULT_THEME_COLORS} from './theme';
import type {
  Category,
  CategoryColorId,
  DayId,
  PlannerState,
  TaskBlock,
  WeekStartDay,
} from './types';

export interface DayMeta {
  id: DayId;
  short: string;
  single: string;
  label: string;
}

export const DAYS_OF_WEEK: DayMeta[] = [
  {id: 'mon', short: 'Mon', single: 'M', label: 'Monday'},
  {id: 'tue', short: 'Tue', single: 'T', label: 'Tuesday'},
  {id: 'wed', short: 'Wed', single: 'W', label: 'Wednesday'},
  {id: 'thu', short: 'Thu', single: 'T', label: 'Thursday'},
  {id: 'fri', short: 'Fri', single: 'F', label: 'Friday'},
  {id: 'sat', short: 'Sat', single: 'S', label: 'Saturday'},
  {id: 'sun', short: 'Sun', single: 'S', label: 'Sunday'},
];

export function getOrderedDays(weekStartsOn: WeekStartDay = 'mon'): DayMeta[] {
  const idx = DAYS_OF_WEEK.findIndex((d) => d.id === weekStartsOn);
  if (idx <= 0) return DAYS_OF_WEEK;
  return [...DAYS_OF_WEEK.slice(idx), ...DAYS_OF_WEEK.slice(0, idx)];
}

export interface CategoryColorToken {
  id: CategoryColorId;
  label: string;
  swatchHex: string;
  containerClass: string;
  onContainerClass: string;
  accentDotClass: string;
}

export const CATEGORY_COLORS: CategoryColorToken[] = [
  {
    id: 'teal',
    label: 'Teal',
    swatchHex: '#006A60',
    containerClass: 'bg-[#CCE8E2] dark:bg-[#005048]',
    onContainerClass: 'text-[#00201C] dark:text-[#A3F2E7]',
    accentDotClass: 'bg-[#006A60] dark:bg-[#72D6CA]',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    swatchHex: '#3B5BA9',
    containerClass: 'bg-[#D9E2FF] dark:bg-[#23428F]',
    onContainerClass: 'text-[#001945] dark:text-[#D9E2FF]',
    accentDotClass: 'bg-[#3B5BA9] dark:bg-[#B0C6FF]',
  },
  {
    id: 'amber',
    label: 'Amber',
    swatchHex: '#825500',
    containerClass: 'bg-[#FFDDB3] dark:bg-[#633F00]',
    onContainerClass: 'text-[#291800] dark:text-[#FFDDB3]',
    accentDotClass: 'bg-[#825500] dark:bg-[#FFB951]',
  },
  {
    id: 'coral',
    label: 'Coral',
    swatchHex: '#9C4146',
    containerClass: 'bg-[#FFDAD9] dark:bg-[#7D2A2F]',
    onContainerClass: 'text-[#40000A] dark:text-[#FFDAD9]',
    accentDotClass: 'bg-[#9C4146] dark:bg-[#FFB3B4]',
  },
  {
    id: 'sage',
    label: 'Sage',
    swatchHex: '#3A693B',
    containerClass: 'bg-[#BBF0B6] dark:bg-[#235025]',
    onContainerClass: 'text-[#002105] dark:text-[#BBF0B6]',
    accentDotClass: 'bg-[#3A693B] dark:bg-[#A0D49B]',
  },
  {
    id: 'plum',
    label: 'Plum',
    swatchHex: '#715188',
    containerClass: 'bg-[#F2DAFF] dark:bg-[#58396E]',
    onContainerClass: 'text-[#290C40] dark:text-[#F2DAFF]',
    accentDotClass: 'bg-[#715188] dark:bg-[#DEB8F7]',
  },
  {
    id: 'sky',
    label: 'Sky',
    swatchHex: '#006493',
    containerClass: 'bg-[#CAE6FF] dark:bg-[#004B70]',
    onContainerClass: 'text-[#001E30] dark:text-[#CAE6FF]',
    accentDotClass: 'bg-[#006493] dark:bg-[#8DCDFF]',
  },
  {
    id: 'slate',
    label: 'Stone',
    swatchHex: '#5E6562',
    containerClass: 'bg-[#E3E7E5] dark:bg-[#323735]',
    onContainerClass: 'text-[#1B201E] dark:text-[#DCE1DE]',
    accentDotClass: 'bg-[#5E6562] dark:bg-[#AEB5B2]',
  },
];

export function getCategoryColorToken(
  colorId: CategoryColorId
): CategoryColorToken {
  return (
    CATEGORY_COLORS.find((c) => c.id === colorId) ?? CATEGORY_COLORS[0]
  );
}

export function formatHour(hour: number): string {
  if (hour === 24) return '24:00';
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  return `${normalized.toString().padStart(2, '0')}:00`;
}

export function formatTimeRange(startHour: number, duration: number): string {
  const endHour = startHour + duration;
  const endLabel =
    endHour === 24 ? '24:00' : formatHour(endHour);
  return `${formatHour(startHour)}–${endLabel}`;
}

export function getMaxDurationForStart(startHour: number): number {
  return Math.max(1, 24 - startHour);
}

export function jsDayToDayId(jsDay: number): DayId {
  // JS Date.getDay(): 0 = Sun, 1 = Mon ... 6 = Sat
  const map: DayId[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[jsDay] ?? 'mon';
}

export function getDayMeta(dayId: DayId): DayMeta {
  return DAYS_OF_WEEK.find((d) => d.id === dayId) ?? DAYS_OF_WEEK[0];
}

export function findOverlappingTasks(
  tasks: TaskBlock[],
  day: DayId,
  startHour: number,
  duration: number,
  excludeTaskId?: string
): TaskBlock[] {
  const endHour = startHour + duration;
  return tasks.filter((task) => {
    if (task.day !== day) return false;
    if (excludeTaskId && task.id === excludeTaskId) return false;
    const taskEnd = task.startHour + task.duration;
    return startHour < taskEnd && endHour > task.startHour;
  });
}

export function getTaskAtHour(
  tasks: TaskBlock[],
  day: DayId,
  hour: number
): TaskBlock | undefined {
  return tasks.find(
    (task) =>
      task.day === day &&
      hour >= task.startHour &&
      hour < task.startHour + task.duration
  );
}

export function getTasksForDay(tasks: TaskBlock[], day: DayId): TaskBlock[] {
  return tasks
    .filter((t) => t.day === day)
    .sort((a, b) => a.startHour - b.startHour);
}

export function getDayTotalHours(tasks: TaskBlock[], day: DayId): number {
  return tasks
    .filter((t) => t.day === day)
    .reduce((sum, t) => sum + t.duration, 0);
}

export interface CategoryUsageSummary {
  category: Category;
  totalHours: number;
  taskCount: number;
}

export function getCategoryBreakdown(
  tasks: TaskBlock[],
  categories: Category[]
): CategoryUsageSummary[] {
  return categories.map((category) => {
    const matching = tasks.filter((t) => t.categoryId === category.id);
    return {
      category,
      totalHours: matching.reduce((sum, t) => sum + t.duration, 0),
      taskCount: matching.length,
    };
  });
}

export interface UpsertTaskInput {
  id?: string;
  day: DayId;
  startHour: number;
  duration: number;
  title: string;
  categoryId: string;
  notes?: string;
}

export interface UpsertTaskResult {
  tasks: TaskBlock[];
  savedTask: TaskBlock;
  error?: string;
}

export function upsertTaskBlock(
  existingTasks: TaskBlock[],
  input: UpsertTaskInput,
  options: {replaceOverlaps?: boolean} = {}
): UpsertTaskResult {
  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    return {
      tasks: existingTasks,
      savedTask: {
        id: input.id ?? '',
        day: input.day,
        startHour: input.startHour,
        duration: input.duration,
        title: '',
        categoryId: input.categoryId,
        notes: input.notes?.trim() || undefined,
      },
      error: 'Task title is required.',
    };
  }

  const startHour = Math.max(0, Math.min(23, Math.floor(input.startHour)));
  const maxDur = getMaxDurationForStart(startHour);
  const duration = Math.max(1, Math.min(maxDur, Math.floor(input.duration)));

  const overlaps = findOverlappingTasks(
    existingTasks,
    input.day,
    startHour,
    duration,
    input.id
  );

  if (overlaps.length > 0 && !options.replaceOverlaps) {
    return {
      tasks: existingTasks,
      savedTask: {
        id: input.id ?? '',
        day: input.day,
        startHour,
        duration,
        title: trimmedTitle,
        categoryId: input.categoryId,
        notes: input.notes?.trim() || undefined,
      },
      error: `Overlaps with "${overlaps[0].title}".`,
    };
  }

  const overlapIds = new Set(overlaps.map((o) => o.id));
  const savedTask: TaskBlock = {
    id: input.id ?? generateId('task'),
    day: input.day,
    startHour,
    duration,
    title: trimmedTitle,
    categoryId: input.categoryId,
    notes: input.notes?.trim() || undefined,
  };

  const filtered = existingTasks.filter(
    (t) => t.id !== savedTask.id && !overlapIds.has(t.id)
  );

  return {
    tasks: [...filtered, savedTask],
    savedTask,
  };
}

export function replicateTaskToDays(
  existingTasks: TaskBlock[],
  source: Omit<UpsertTaskInput, 'id' | 'day'>,
  targetDays: DayId[],
  options: {replaceOverlaps?: boolean} = {replaceOverlaps: true}
): TaskBlock[] {
  let nextTasks = [...existingTasks];
  for (const day of targetDays) {
    const res = upsertTaskBlock(
      nextTasks,
      {
        ...source,
        day,
      },
      options
    );
    if (!res.error) {
      nextTasks = res.tasks;
    }
  }
  return nextTasks;
}

export function deleteTaskBlock(
  tasks: TaskBlock[],
  taskId: string
): TaskBlock[] {
  return tasks.filter((t) => t.id !== taskId);
}

export function upsertCategory(
  categories: Category[],
  input: {id?: string; name: string; colorId: CategoryColorId}
): {categories: Category[]; error?: string} {
  const trimmed = input.name.trim();
  if (!trimmed) {
    return {categories, error: 'Category name is required.'};
  }
  const duplicate = categories.find(
    (c) =>
      c.name.toLowerCase() === trimmed.toLowerCase() && c.id !== input.id
  );
  if (duplicate) {
    return {categories, error: 'A category with this name already exists.'};
  }

  if (input.id) {
    return {
      categories: categories.map((c) =>
        c.id === input.id ? {...c, name: trimmed, colorId: input.colorId} : c
      ),
    };
  }

  return {
    categories: [
      ...categories,
      {
        id: generateId('cat'),
        name: trimmed,
        colorId: input.colorId,
      },
    ],
  };
}

export function deleteCategorySafely(
  categories: Category[],
  tasks: TaskBlock[],
  categoryId: string
): {categories: Category[]; tasks: TaskBlock[]; error?: string} {
  if (categories.length <= 1) {
    return {
      categories,
      tasks,
      error: 'Keep at least one category for organizing tasks.',
    };
  }

  const remaining = categories.filter((c) => c.id !== categoryId);
  const fallbackId = remaining[0].id;
  const updatedTasks = tasks.map((t) =>
    t.categoryId === categoryId ? {...t, categoryId: fallbackId} : t
  );

  return {
    categories: remaining,
    tasks: updatedTasks,
  };
}

let idCounter = 0;
export function generateId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

export const DEFAULT_CATEGORIES: Category[] = [
  {id: 'cat_focus', name: 'Focus Work', colorId: 'teal'},
  {id: 'cat_routine', name: 'Routine', colorId: 'slate'},
  {id: 'cat_health', name: 'Health', colorId: 'sage'},
  {id: 'cat_learning', name: 'Learning', colorId: 'indigo'},
  {id: 'cat_rest', name: 'Rest', colorId: 'amber'},
];

export const SEED_TASKS: TaskBlock[] = [
  {
    id: 'seed_mon_1',
    day: 'mon',
    startHour: 7,
    duration: 1,
    title: 'Morning Walk & Coffee',
    categoryId: 'cat_health',
    notes: 'Sunlight and hydration before screens.',
  },
  {
    id: 'seed_mon_2',
    day: 'mon',
    startHour: 9,
    duration: 2,
    title: 'Deep Focus Block',
    categoryId: 'cat_focus',
    notes: 'Primary weekly milestone work.',
  },
  {
    id: 'seed_mon_3',
    day: 'mon',
    startHour: 13,
    duration: 1,
    title: 'Inbox & Admin',
    categoryId: 'cat_routine',
  },
  {
    id: 'seed_mon_4',
    day: 'mon',
    startHour: 18,
    duration: 1,
    title: 'Strength Training',
    categoryId: 'cat_health',
  },
  {
    id: 'seed_tue_1',
    day: 'tue',
    startHour: 9,
    duration: 2,
    title: 'Project Execution',
    categoryId: 'cat_focus',
  },
  {
    id: 'seed_tue_2',
    day: 'tue',
    startHour: 19,
    duration: 1,
    title: 'Language & Reading',
    categoryId: 'cat_learning',
  },
  {
    id: 'seed_wed_1',
    day: 'wed',
    startHour: 8,
    duration: 1,
    title: 'Midweek Review',
    categoryId: 'cat_routine',
  },
  {
    id: 'seed_wed_2',
    day: 'wed',
    startHour: 14,
    duration: 2,
    title: 'Skill Practice',
    categoryId: 'cat_learning',
  },
  {
    id: 'seed_thu_1',
    day: 'thu',
    startHour: 9,
    duration: 2,
    title: 'Deep Focus Block',
    categoryId: 'cat_focus',
  },
  {
    id: 'seed_thu_2',
    day: 'thu',
    startHour: 18,
    duration: 1,
    title: 'Mobility & Run',
    categoryId: 'cat_health',
  },
  {
    id: 'seed_fri_1',
    day: 'fri',
    startHour: 9,
    duration: 2,
    title: 'Weekly Wrap-up',
    categoryId: 'cat_focus',
  },
  {
    id: 'seed_fri_2',
    day: 'fri',
    startHour: 20,
    duration: 2,
    title: 'Unplug & Dinner',
    categoryId: 'cat_rest',
  },
  {
    id: 'seed_sat_1',
    day: 'sat',
    startHour: 10,
    duration: 2,
    title: 'Errands & Groceries',
    categoryId: 'cat_routine',
  },
  {
    id: 'seed_sun_1',
    day: 'sun',
    startHour: 17,
    duration: 1,
    title: 'Reset Next Week Plan',
    categoryId: 'cat_routine',
  },
];

export function createSeedState(
  selectedDay: DayId = 'mon',
  showAllHours = false
): PlannerState {
  return {
    categories: DEFAULT_CATEGORIES.map((c) => ({...c})),
    tasks: SEED_TASKS.map((t) => ({...t})),
    theme: 'light',
    themeColors: {...DEFAULT_THEME_COLORS},
    localeCode: 'en',
    weekStartsOn: 'mon',
    selectedDay,
    showAllHours,
  };
}

export function createEmptyState(
  selectedDay: DayId = 'mon',
  showAllHours = false
): PlannerState {
  return {
    categories: DEFAULT_CATEGORIES.map((c) => ({...c})),
    tasks: [],
    theme: 'light',
    themeColors: {...DEFAULT_THEME_COLORS},
    localeCode: 'en',
    weekStartsOn: 'mon',
    selectedDay,
    showAllHours,
  };
}
