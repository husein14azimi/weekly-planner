import test from 'node:test';
import assert from 'node:assert/strict';
import {computeWeeklyAnalytics} from './analytics';
import {formatMessage} from './i18n';
import {
  createEmptyState,
  createSeedState,
  deleteCategorySafely,
  deleteTaskBlock,
  findOverlappingTasks,
  formatHour,
  formatTimeRange,
  getCategoryBreakdown,
  getDayTotalHours,
  getOrderedDays,
  getTaskAtHour,
  replicateTaskToDays,
  upsertCategory,
  upsertTaskBlock,
} from './planner';
import {
  computeMaterial3CssVars,
  DEFAULT_THEME_COLORS,
  getContrastRatio,
} from './theme';

test('formatHour and formatTimeRange use 24h tabular format', () => {
  assert.equal(formatHour(0), '00:00');
  assert.equal(formatHour(9), '09:00');
  assert.equal(formatHour(24), '24:00');
  assert.equal(formatTimeRange(9, 2), '09:00–11:00');
  assert.equal(formatTimeRange(22, 2), '22:00–24:00');
});

test('upsertTaskBlock rejects empty titles and detects overlaps', () => {
  const empty = createEmptyState('mon');
  const invalid = upsertTaskBlock(empty.tasks, {
    day: 'mon',
    startHour: 9,
    duration: 1,
    title: '   ',
    categoryId: 'cat_focus',
  });
  assert.ok(invalid.error);
  assert.equal(invalid.tasks.length, 0);

  const first = upsertTaskBlock(empty.tasks, {
    day: 'mon',
    startHour: 9,
    duration: 2,
    title: 'Deep Focus',
    categoryId: 'cat_focus',
  });
  assert.equal(first.error, undefined);
  assert.equal(first.tasks.length, 1);

  const overlap = findOverlappingTasks(first.tasks, 'mon', 10, 2);
  assert.equal(overlap.length, 1);

  const blocked = upsertTaskBlock(first.tasks, {
    day: 'mon',
    startHour: 10,
    duration: 1,
    title: 'Conflict',
    categoryId: 'cat_routine',
  });
  assert.ok(blocked.error);
  assert.equal(blocked.tasks.length, 1);

  const replaced = upsertTaskBlock(
    first.tasks,
    {
      day: 'mon',
      startHour: 10,
      duration: 1,
      title: 'Replacement',
      categoryId: 'cat_routine',
    },
    {replaceOverlaps: true}
  );
  assert.equal(replaced.error, undefined);
  assert.equal(replaced.tasks.length, 1);
  assert.equal(replaced.tasks[0].title, 'Replacement');
});

test('getTaskAtHour resolves multi-hour blocks across spanned hours', () => {
  const state = createSeedState('mon');
  const atNine = getTaskAtHour(state.tasks, 'mon', 9);
  const atTen = getTaskAtHour(state.tasks, 'mon', 10);
  const atEleven = getTaskAtHour(state.tasks, 'mon', 11);

  assert.equal(atNine?.title, 'Deep Focus Block');
  assert.equal(atTen?.title, 'Deep Focus Block');
  assert.equal(atEleven, undefined);
});

test('replicateTaskToDays copies routine to multiple days and deleteTaskBlock removes it', () => {
  const empty = createEmptyState('mon');
  const replicated = replicateTaskToDays(
    empty.tasks,
    {
      startHour: 7,
      duration: 1,
      title: 'Morning Stretch',
      categoryId: 'cat_health',
    },
    ['mon', 'wed', 'fri']
  );

  assert.equal(replicated.length, 3);
  assert.equal(getDayTotalHours(replicated, 'mon'), 1);
  assert.equal(getDayTotalHours(replicated, 'wed'), 1);
  assert.equal(getDayTotalHours(replicated, 'fri'), 1);

  const afterDelete = deleteTaskBlock(replicated, replicated[0].id);
  assert.equal(afterDelete.length, 2);
});

test('category CRUD enforces unique names and safely reassigns tasks on delete', () => {
  const state = createSeedState('mon');

  const dup = upsertCategory(state.categories, {
    name: 'focus work',
    colorId: 'sky',
  });
  assert.ok(dup.error);

  const added = upsertCategory(state.categories, {
    name: 'Side Project',
    colorId: 'plum',
  });
  assert.equal(added.error, undefined);
  assert.equal(added.categories.length, state.categories.length + 1);

  const deleted = deleteCategorySafely(
    state.categories,
    state.tasks,
    'cat_focus'
  );
  assert.equal(deleted.error, undefined);
  assert.equal(
    deleted.tasks.some((t) => t.categoryId === 'cat_focus'),
    false
  );
  const breakdown = getCategoryBreakdown(deleted.tasks, deleted.categories);
  const total = breakdown.reduce((s, b) => s + b.totalHours, 0);
  assert.equal(
    total,
    state.tasks.reduce((s, t) => s + t.duration, 0)
  );
});

test('getOrderedDays rotates week days based on start-of-week preference', () => {
  assert.equal(getOrderedDays('mon')[0].id, 'mon');
  assert.equal(getOrderedDays('sun')[0].id, 'sun');
  assert.equal(getOrderedDays('sat')[0].id, 'sat');
  assert.equal(getOrderedDays('sat')[6].id, 'fri');
});

test('computeWeeklyAnalytics aggregates utilization, weekday/weekend split, and time bands', () => {
  const state = createSeedState('mon');
  const analytics = computeWeeklyAnalytics(state.tasks, state.categories);
  assert.equal(analytics.totalPlannedHours, 21);
  assert.equal(analytics.openHours, 147);
  assert.equal(analytics.weekdayHours + analytics.weekendHours, 21);
  assert.equal(analytics.busiestDay?.day, 'mon');
  assert.equal(analytics.lightestDay?.day, 'sun');
  const bandSum = analytics.timeBands.reduce((s, b) => s + b.hours, 0);
  assert.equal(bandSum, 21);
});

test('computeMaterial3CssVars generates readable contrast in light and dark modes', () => {
  const lightVars = computeMaterial3CssVars(
    {...DEFAULT_THEME_COLORS, accentHex: '#2563eb'},
    'light'
  );
  const darkVars = computeMaterial3CssVars(
    {...DEFAULT_THEME_COLORS, accentHex: '#2563eb'},
    'dark'
  );
  assert.ok(
    getContrastRatio(lightVars['--md-primary'], lightVars['--md-on-primary']) >=
      4.5
  );
  assert.ok(
    getContrastRatio(darkVars['--md-primary'], darkVars['--md-on-primary']) >=
      4.5
  );
  assert.ok(
    getContrastRatio(
      lightVars['--md-surface'],
      lightVars['--md-on-surface']
    ) >= 7
  );
  assert.ok(
    getContrastRatio(darkVars['--md-surface'], darkVars['--md-on-surface']) >= 7
  );
});

test('formatMessage interpolates localized placeholders cleanly', () => {
  assert.equal(
    formatMessage('Nothing scheduled for {day} {time}', {
      day: 'Mon',
      time: '09:00',
    }),
    'Nothing scheduled for Mon 09:00'
  );
});
