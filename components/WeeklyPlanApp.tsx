'use client';

import {Plus} from 'lucide-react';
import {useEffect, useMemo, useState, useSyncExternalStore} from 'react';
import {formatMessage, type LoadedLocale} from '@/lib/i18n';
import {
  deleteCategorySafely,
  deleteTaskBlock,
  findOverlappingTasks,
  jsDayToDayId,
  replicateTaskToDays,
  upsertCategory,
  upsertTaskBlock,
} from '@/lib/planner';
import {
  getPlannerServerSnapshot,
  getPlannerSnapshot,
  setPlannerSnapshot,
  subscribePlannerStore,
} from '@/lib/storage';
import {computeMaterial3CssVars} from '@/lib/theme';
import type {
  AppTab,
  CategoryColorId,
  DayId,
  TaskBlock,
} from '@/lib/types';
import {AnalyticsView} from './AnalyticsView';
import {BottomNavBar} from './BottomNavBar';
import {CategoryManager} from './CategoryManager';
import {DaySelectorStrip} from './DaySelectorStrip';
import {HourlyTimeline} from './HourlyTimeline';
import {NowBanner} from './NowBanner';
import {SettingsView} from './SettingsView';
import {SideDrawer} from './SideDrawer';
import {
  TaskEditorSheet,
  type TaskEditorInitial,
  type TaskErrorField,
} from './TaskEditorSheet';
import {TopAppBar} from './TopAppBar';
import {WeekOverview} from './WeekOverview';

const emptySubscribe = () => () => {};

function getCurrentClock(): {day: DayId; hour: number} {
  if (typeof window === 'undefined') {
    return {day: 'mon', hour: 9};
  }
  const now = new Date();
  return {
    day: jsDayToDayId(now.getDay()),
    hour: now.getHours(),
  };
}

interface WeeklyPlanAppProps {
  locales: LoadedLocale[];
}

export function WeeklyPlanApp({locales}: WeeklyPlanAppProps) {
  const state = useSyncExternalStore(
    subscribePlannerStore,
    getPlannerSnapshot,
    getPlannerServerSnapshot
  );
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [lastPrimaryTab, setLastPrimaryTab] = useState<
    'today' | 'week' | 'categories'
  >('today');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [clockTick, setClockTick] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorInitial, setEditorInitial] = useState<TaskEditorInitial | null>(
    null
  );

  const activeLocale = useMemo(
    () => locales.find((l) => l.code === state.localeCode) ?? locales[0],
    [locales, state.localeCode]
  );
  const dict = activeLocale.dictionary;
  const dir: 'ltr' | 'rtl' =
    dict.meta.dir === 'rtl' ? 'rtl' : 'ltr';

  const cssVars = useMemo(
    () => computeMaterial3CssVars(state.themeColors, state.theme),
    [state.themeColors, state.theme]
  );

  const nowClock = isClient
    ? getCurrentClock()
    : {day: 'mon' as DayId, hour: 9};
  void clockTick;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockTick((t) => t + 1);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dir = dir;
    root.lang = activeLocale.code;

    for (const [key, value] of Object.entries(cssVars)) {
      root.style.setProperty(key, value);
    }
  }, [state.theme, dir, activeLocale.code, cssVars, isClient]);

  function handleNavigate(tab: AppTab) {
    if (tab === 'today' || tab === 'week' || tab === 'categories') {
      setLastPrimaryTab(tab);
    }
    setActiveTab(tab);
  }

  function handleToggleTheme() {
    setPlannerSnapshot((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }

  function handleOpenCreate(day: DayId, startHour: number) {
    setEditorInitial({
      mode: 'create',
      day,
      startHour,
    });
    setEditorOpen(true);
  }

  function handleOpenEdit(task: TaskBlock) {
    setEditorInitial({
      mode: 'edit',
      task,
      day: task.day,
      startHour: task.startHour,
    });
    setEditorOpen(true);
  }

  function handleSaveTask(payload: {
    id?: string;
    days: DayId[];
    startHour: number;
    duration: number;
    title: string;
    categoryId: string;
    notes?: string;
    replaceOverlaps: boolean;
  }): {error?: string; errorField?: TaskErrorField} {
    if (!payload.title.trim()) {
      return {error: dict.taskEditor.errorTitleRequired, errorField: 'title'};
    }
    if (payload.duration < 1) {
      return {error: dict.taskEditor.errorTimeRange, errorField: 'time'};
    }

    if (payload.id) {
      const overlaps = findOverlappingTasks(
        state.tasks,
        payload.days[0],
        payload.startHour,
        payload.duration,
        payload.id
      );
      if (overlaps.length > 0 && !payload.replaceOverlaps) {
        return {
          error: `${formatMessage(dict.taskEditor.overlapWarning, {
            count: overlaps.length,
            unit:
              overlaps.length === 1
                ? dict.taskEditor.overlapSingle
                : dict.taskEditor.overlapMultiple,
            title: overlaps[0].title,
            day: dict.days[payload.days[0]].label,
          })} ${dict.taskEditor.errorOverlapOverwrite}`,
          errorField: 'overlap',
        };
      }
      const res = upsertTaskBlock(
        state.tasks,
        {
          id: payload.id,
          day: payload.days[0],
          startHour: payload.startHour,
          duration: payload.duration,
          title: payload.title,
          categoryId: payload.categoryId,
          notes: payload.notes,
        },
        {replaceOverlaps: payload.replaceOverlaps}
      );
      if (res.error) return {error: res.error, errorField: 'overlap'};
      setPlannerSnapshot((prev) => ({...prev, tasks: res.tasks}));
      return {};
    }

    if (payload.days.length === 1) {
      const overlaps = findOverlappingTasks(
        state.tasks,
        payload.days[0],
        payload.startHour,
        payload.duration
      );
      if (overlaps.length > 0 && !payload.replaceOverlaps) {
        return {
          error: `${formatMessage(dict.taskEditor.overlapWarning, {
            count: overlaps.length,
            unit:
              overlaps.length === 1
                ? dict.taskEditor.overlapSingle
                : dict.taskEditor.overlapMultiple,
            title: overlaps[0].title,
            day: dict.days[payload.days[0]].label,
          })} ${dict.taskEditor.errorOverlapOverwrite}`,
          errorField: 'overlap',
        };
      }
      const res = upsertTaskBlock(
        state.tasks,
        {
          day: payload.days[0],
          startHour: payload.startHour,
          duration: payload.duration,
          title: payload.title,
          categoryId: payload.categoryId,
          notes: payload.notes,
        },
        {replaceOverlaps: payload.replaceOverlaps}
      );
      if (res.error) return {error: res.error, errorField: 'overlap'};
      setPlannerSnapshot((prev) => ({...prev, tasks: res.tasks}));
      return {};
    }

    if (!payload.replaceOverlaps) {
      for (const d of payload.days) {
        const overlaps = findOverlappingTasks(
          state.tasks,
          d,
          payload.startHour,
          payload.duration
        );
        if (overlaps.length > 0) {
          return {
            error: `${formatMessage(dict.taskEditor.overlapWarning, {
              count: overlaps.length,
              unit:
                overlaps.length === 1
                  ? dict.taskEditor.overlapSingle
                  : dict.taskEditor.overlapMultiple,
              title: overlaps[0].title,
              day: dict.days[d].label,
            })} ${dict.taskEditor.errorOverlapOverwrite}`,
            errorField: 'overlap',
          };
        }
      }
    }

    const updatedTasks = replicateTaskToDays(
      state.tasks,
      {
        startHour: payload.startHour,
        duration: payload.duration,
        title: payload.title,
        categoryId: payload.categoryId,
        notes: payload.notes,
      },
      payload.days,
      {replaceOverlaps: payload.replaceOverlaps}
    );
    setPlannerSnapshot((prev) => ({...prev, tasks: updatedTasks}));
    return {};
  }

  function handleDeleteTask(taskId: string) {
    setPlannerSnapshot((prev) => ({
      ...prev,
      tasks: deleteTaskBlock(prev.tasks, taskId),
    }));
  }

  function handleSaveCategory(input: {
    id?: string;
    name: string;
    colorId: CategoryColorId;
  }): {errorCode?: 'required' | 'duplicate'} {
    if (!input.name.trim()) return {errorCode: 'required'};
    const res = upsertCategory(state.categories, input);
    if (res.error) return {errorCode: 'duplicate'};
    setPlannerSnapshot((prev) => ({...prev, categories: res.categories}));
    return {};
  }

  function handleDeleteCategory(categoryId: string): {
    errorCode?: 'last_category';
  } {
    const res = deleteCategorySafely(
      state.categories,
      state.tasks,
      categoryId
    );
    if (res.error) return {errorCode: 'last_category'};
    setPlannerSnapshot((prev) => ({
      ...prev,
      categories: res.categories,
      tasks: res.tasks,
    }));
    return {};
  }

  return (
    <div
      dir={dir}
      style={cssVars as React.CSSProperties}
      className="min-h-dvh w-full bg-[var(--md-surface-container-low)] text-[var(--md-on-surface)]"
    >
      <div className="mx-auto min-h-dvh w-full max-w-[460px] bg-[var(--md-surface)] sm:border-x sm:border-[var(--md-outline-variant)]/40 relative">
        <TopAppBar
          theme={state.theme}
          localeCode={activeLocale.code}
          locales={locales}
          dict={dict}
          onOpenMenu={() => setDrawerOpen(true)}
          onToggleTheme={handleToggleTheme}
          onSelectLocale={(code) =>
            setPlannerSnapshot((prev) => ({...prev, localeCode: code}))
          }
        />

        <main>
          {activeTab === 'today' && (
            <>
              <NowBanner
                currentDay={nowClock.day}
                currentHour={nowClock.hour}
                selectedDay={state.selectedDay}
                tasks={state.tasks}
                categories={state.categories}
                dict={dict}
                onEditTask={handleOpenEdit}
                onCreateAtCurrentHour={handleOpenCreate}
                onJumpToToday={(day) =>
                  setPlannerSnapshot((prev) => ({...prev, selectedDay: day}))
                }
              />

              <DaySelectorStrip
                selectedDay={state.selectedDay}
                todayDay={nowClock.day}
                weekStartsOn={state.weekStartsOn}
                tasks={state.tasks}
                dict={dict}
                onSelectDay={(day) =>
                  setPlannerSnapshot((prev) => ({...prev, selectedDay: day}))
                }
              />

              <HourlyTimeline
                selectedDay={state.selectedDay}
                currentDay={nowClock.day}
                currentHour={nowClock.hour}
                showAllHours={state.showAllHours}
                tasks={state.tasks}
                categories={state.categories}
                dict={dict}
                onToggleShowAllHours={(showAllHours) =>
                  setPlannerSnapshot((prev) => ({...prev, showAllHours}))
                }
                onSelectEmptyHour={(hour) =>
                  handleOpenCreate(state.selectedDay, hour)
                }
                onSelectTask={handleOpenEdit}
              />
            </>
          )}

          {activeTab === 'week' && (
            <WeekOverview
              tasks={state.tasks}
              categories={state.categories}
              todayDay={nowClock.day}
              weekStartsOn={state.weekStartsOn}
              dict={dict}
              onSelectDay={(day) => {
                setPlannerSnapshot((prev) => ({...prev, selectedDay: day}));
                handleNavigate('today');
              }}
              onEditTask={handleOpenEdit}
              onCreateAtHour={handleOpenCreate}
              onAddTaskForDay={(day) => handleOpenCreate(day, 9)}
            />
          )}

          {activeTab === 'categories' && (
            <CategoryManager
              categories={state.categories}
              tasks={state.tasks}
              dict={dict}
              onSaveCategory={handleSaveCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              tasks={state.tasks}
              categories={state.categories}
              dict={dict}
              onBack={() => handleNavigate(lastPrimaryTab)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              theme={state.theme}
              themeColors={state.themeColors}
              localeCode={activeLocale.code}
              locales={locales}
              showAllHours={state.showAllHours}
              weekStartsOn={state.weekStartsOn}
              dict={dict}
              onChangeTheme={(theme) =>
                setPlannerSnapshot((prev) => ({...prev, theme}))
              }
              onChangeThemeColors={(themeColors) =>
                setPlannerSnapshot((prev) => ({...prev, themeColors}))
              }
              onChangeLocale={(localeCode) =>
                setPlannerSnapshot((prev) => ({...prev, localeCode}))
              }
              onChangeShowAllHours={(showAllHours) =>
                setPlannerSnapshot((prev) => ({...prev, showAllHours}))
              }
              onChangeWeekStart={(weekStartsOn) =>
                setPlannerSnapshot((prev) => ({...prev, weekStartsOn}))
              }
              onBack={() => handleNavigate(lastPrimaryTab)}
            />
          )}
        </main>

        {(activeTab === 'today' || activeTab === 'week') && (
          <div className="pointer-events-none fixed bottom-20 left-0 right-0 z-20">
            <div className="mx-auto flex max-w-[460px] justify-end px-4">
              <button
                type="button"
                onClick={() => handleOpenCreate(state.selectedDay, nowClock.hour)}
                aria-label={dict.app.newTaskAria}
                className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] shadow-md transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
              >
                <Plus className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <BottomNavBar
          activeTab={activeTab}
          dict={dict}
          onChangeTab={handleNavigate}
        />

        <SideDrawer
          open={drawerOpen}
          activeTab={activeTab}
          dir={dir}
          dict={dict}
          onClose={() => setDrawerOpen(false)}
          onNavigate={handleNavigate}
        />

        <TaskEditorSheet
          open={editorOpen}
          initial={editorInitial}
          categories={state.categories}
          existingTasks={state.tasks}
          weekStartsOn={state.weekStartsOn}
          dict={dict}
          onClose={() => setEditorOpen(false)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      </div>
    </div>
  );
}
