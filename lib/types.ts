import type {ThemeColorsConfig} from './theme';

export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type WeekStartDay = 'mon' | 'sun' | 'sat';

export type CategoryColorId =
  | 'teal'
  | 'indigo'
  | 'amber'
  | 'coral'
  | 'sage'
  | 'plum'
  | 'sky'
  | 'slate';

export interface Category {
  id: string;
  name: string;
  colorId: CategoryColorId;
}

export interface TaskBlock {
  id: string;
  day: DayId;
  startHour: number; // 0..23
  duration: number; // 1..24, startHour + duration <= 24
  title: string;
  categoryId: string;
  notes?: string;
}

export type ThemeMode = 'light' | 'dark';

export type AppTab = 'today' | 'week' | 'categories' | 'analytics' | 'settings';

export interface PlannerState {
  categories: Category[];
  tasks: TaskBlock[];
  theme: ThemeMode;
  themeColors: ThemeColorsConfig;
  localeCode: string;
  weekStartsOn: WeekStartDay;
  selectedDay: DayId;
  showAllHours: boolean;
}
