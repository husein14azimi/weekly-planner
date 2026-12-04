import type enLocale from '@/locales/en.json';
import type {DayId} from './types';

export type LocaleDictionary = typeof enLocale;

export interface LoadedLocale {
  code: string; // Derived from filename (e.g. "en", "ar")
  badge: string; // Uppercase short code shown on the language button badge
  dictionary: LocaleDictionary;
}

export function formatMessage(
  template: string,
  vars: Record<string, string | number> = {}
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}

export function getDayStrings(dict: LocaleDictionary, dayId: DayId) {
  return dict.days[dayId];
}
