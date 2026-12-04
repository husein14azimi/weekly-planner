import {DAYS_OF_WEEK, getDayTotalHours} from './planner';
import type {Category, DayId, TaskBlock} from './types';

export interface TimeBandSummary {
  id: 'night' | 'morning' | 'afternoon' | 'evening';
  hours: number;
  percentOfPlanned: number;
}

export interface CategoryAnalyticsItem {
  category: Category;
  totalHours: number;
  blockCount: number;
  avgDuration: number;
  percentOfPlanned: number;
}

export interface WeeklyAnalytics {
  totalPlannedHours: number;
  openHours: number;
  utilizationPercent: number;
  dailyAverageHours: number;
  activeDaysCount: number;
  busiestDay: {day: DayId; hours: number} | null;
  lightestDay: {day: DayId; hours: number} | null;
  weekdayHours: number;
  weekendHours: number;
  timeBands: TimeBandSummary[];
  totalBlocks: number;
  avgBlockLength: number;
  longestBlockHours: number;
  categories: CategoryAnalyticsItem[];
}

export function computeWeeklyAnalytics(
  tasks: TaskBlock[],
  categories: Category[]
): WeeklyAnalytics {
  const totalPlannedHours = tasks.reduce((sum, t) => sum + t.duration, 0);
  const openHours = Math.max(0, 168 - totalPlannedHours);
  const utilizationPercent = Math.round((totalPlannedHours / 168) * 100);
  const dailyAverageHours = Number((totalPlannedHours / 7).toFixed(1));

  const dayTotals = DAYS_OF_WEEK.map((d) => ({
    day: d.id,
    hours: getDayTotalHours(tasks, d.id),
  }));

  const activeDaysCount = dayTotals.filter((d) => d.hours > 0).length;

  let busiestDay: {day: DayId; hours: number} | null = null;
  let lightestDay: {day: DayId; hours: number} | null = null;
  if (totalPlannedHours > 0) {
    busiestDay = dayTotals.reduce((best, cur) =>
      cur.hours > best.hours ? cur : best
    );
    lightestDay = dayTotals.reduce((low, cur) =>
      cur.hours < low.hours ? cur : low
    );
  }

  const weekdaySet = new Set<DayId>(['mon', 'tue', 'wed', 'thu', 'fri']);
  let weekdayHours = 0;
  let weekendHours = 0;
  for (const d of dayTotals) {
    if (weekdaySet.has(d.day)) weekdayHours += d.hours;
    else weekendHours += d.hours;
  }

  const bandHours = {
    night: 0,
    morning: 0,
    afternoon: 0,
    evening: 0,
  };

  for (const task of tasks) {
    for (let h = task.startHour; h < task.startHour + task.duration; h++) {
      if (h >= 0 && h < 6) bandHours.night += 1;
      else if (h >= 6 && h < 12) bandHours.morning += 1;
      else if (h >= 12 && h < 18) bandHours.afternoon += 1;
      else if (h >= 18 && h < 24) bandHours.evening += 1;
    }
  }

  const pct = (h: number) =>
    totalPlannedHours > 0 ? Math.round((h / totalPlannedHours) * 100) : 0;

  const timeBands: TimeBandSummary[] = [
    {id: 'morning', hours: bandHours.morning, percentOfPlanned: pct(bandHours.morning)},
    {id: 'afternoon', hours: bandHours.afternoon, percentOfPlanned: pct(bandHours.afternoon)},
    {id: 'evening', hours: bandHours.evening, percentOfPlanned: pct(bandHours.evening)},
    {id: 'night', hours: bandHours.night, percentOfPlanned: pct(bandHours.night)},
  ];

  const totalBlocks = tasks.length;
  const avgBlockLength =
    totalBlocks > 0 ? Number((totalPlannedHours / totalBlocks).toFixed(1)) : 0;
  const longestBlockHours =
    totalBlocks > 0 ? Math.max(...tasks.map((t) => t.duration)) : 0;

  const categoryItems: CategoryAnalyticsItem[] = categories
    .map((cat) => {
      const catTasks = tasks.filter((t) => t.categoryId === cat.id);
      const catHours = catTasks.reduce((s, t) => s + t.duration, 0);
      return {
        category: cat,
        totalHours: catHours,
        blockCount: catTasks.length,
        avgDuration:
          catTasks.length > 0
            ? Number((catHours / catTasks.length).toFixed(1))
            : 0,
        percentOfPlanned: pct(catHours),
      };
    })
    .sort((a, b) => b.totalHours - a.totalHours);

  return {
    totalPlannedHours,
    openHours,
    utilizationPercent,
    dailyAverageHours,
    activeDaysCount,
    busiestDay,
    lightestDay,
    weekdayHours,
    weekendHours,
    timeBands,
    totalBlocks,
    avgBlockLength,
    longestBlockHours,
    categories: categoryItems,
  };
}
