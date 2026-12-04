import {createSeedState, jsDayToDayId} from './planner';
import {DEFAULT_THEME_COLORS} from './theme';
import type {PlannerState} from './types';

const STORAGE_KEY = 'weekly_plan_session_v1';
const SERVER_SNAPSHOT: PlannerState = createSeedState('mon');

let cachedRaw: string | null = null;
let cachedState: PlannerState | null = null;
const listeners = new Set<() => void>();

export function getPlannerServerSnapshot(): PlannerState {
  return SERVER_SNAPSHOT;
}

export function getPlannerSnapshot(): PlannerState {
  if (typeof window === 'undefined') {
    return SERVER_SNAPSHOT;
  }

  const now = new Date();
  const defaultDay = jsDayToDayId(now.getDay());
  const needsEarlyHours = now.getHours() < 6;

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw && cachedState) {
      return cachedState;
    }

    if (!raw) {
      if (!cachedState) {
        const prefersDark =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initial = createSeedState(defaultDay, needsEarlyHours);
        initial.theme = prefersDark ? 'dark' : 'light';
        cachedState = initial;
        cachedRaw = null;
      }
      return cachedState;
    }

    const parsed = JSON.parse(raw) as Partial<PlannerState>;
    if (
      !Array.isArray(parsed.categories) ||
      parsed.categories.length === 0 ||
      !Array.isArray(parsed.tasks)
    ) {
      cachedState = createSeedState(defaultDay, needsEarlyHours);
      cachedRaw = raw;
      return cachedState;
    }

    cachedRaw = raw;
    cachedState = {
      categories: parsed.categories,
      tasks: parsed.tasks,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      themeColors: parsed.themeColors
        ? {
            accentHex:
              parsed.themeColors.accentHex || DEFAULT_THEME_COLORS.accentHex,
            lightSurfaceHex:
              parsed.themeColors.lightSurfaceHex ||
              DEFAULT_THEME_COLORS.lightSurfaceHex,
            darkSurfaceHex:
              parsed.themeColors.darkSurfaceHex ||
              DEFAULT_THEME_COLORS.darkSurfaceHex,
          }
        : {...DEFAULT_THEME_COLORS},
      localeCode:
        typeof parsed.localeCode === 'string' && parsed.localeCode
          ? parsed.localeCode
          : 'en',
      weekStartsOn:
        parsed.weekStartsOn === 'sun' || parsed.weekStartsOn === 'sat'
          ? parsed.weekStartsOn
          : 'mon',
      selectedDay: parsed.selectedDay ?? defaultDay,
      showAllHours:
        typeof parsed.showAllHours === 'boolean'
          ? parsed.showAllHours
          : needsEarlyHours,
    };
    return cachedState;
  } catch {
    if (!cachedState) {
      cachedState = createSeedState(defaultDay, needsEarlyHours);
    }
    return cachedState;
  }
}

export function setPlannerSnapshot(
  updater: PlannerState | ((prev: PlannerState) => PlannerState)
): void {
  const prev = getPlannerSnapshot();
  const next = typeof updater === 'function' ? updater(prev) : updater;
  cachedState = next;
  if (typeof window !== 'undefined') {
    try {
      const raw = JSON.stringify(next);
      cachedRaw = raw;
      window.sessionStorage.setItem(STORAGE_KEY, raw);
    } catch {
      // Ignore storage errors
    }
  }
  listeners.forEach((listener) => listener());
}

export function subscribePlannerStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
