# Copy-Paste Prompt for "weekly plan"

Use the prompt below to reproduce this exact **weekly plan** application in another AI coding session:

---

```text
Build a mobile-only web application named "weekly plan" using Next.js (App Router, TypeScript), Tailwind CSS v4, Lucide icons (`lucide-react`), and Motion (`motion/react`), styled strictly with Google Material Design 3 (M3) components, typography, tonal elevation, dynamic theme shade calculation, multilingual JSON localization, and full LTR/RTL directional support.

### 1. Core Purpose & Behavior
- The app helps the user organize a **generic, recurring week** (Monday through Sunday) without any calendar dates, week numbers, or year—just a reusable weekly template so they always know what they should be doing at any day and hour of the week.
- Split each day into **hourly blocks** (`00:00` to `23:00`, defaulting to `06–23` daytime focus—or `24h` automatically before `06:00`—with a quick `24h` / `06–23` visibility toggle).
- Allow tasks to span **any length of consecutive hours** (`00:00` up to `24:00`) using Start Hour and End Hour selectors, rendered as a single cohesive tonal block on the timeline, and allow **multi-day repetition** when creating a new block.
- Provide **customizable categories** with full Create, Edit, and Delete support, including unique-name validation, an 8-color M3 tonal palette (`Teal`, `Indigo`, `Amber`, `Coral`, `Sage`, `Plum`, `Sky`, `Stone`), and safe deletion (reassigned to a fallback category; prevents deleting the very last remaining category).
- **Testing-Phase Persistence**: There is no backend, file export, or reset-weekly-plan modal. Persist all state (tasks, categories, selected day, theme mode, theme colors, locale code, week start day, hour filter) in `window.sessionStorage` so changes survive page refreshes (`F5` / reload) during the session, and automatically clear when the browser closes.

### 2. Mobile-First Layout, Top App Bar, Side Drawer & Bottom Nav (Material Design 3)
- Target mobile phone viewports (`375px–430px`) with at least `44x44px` touch targets for every interactive control. On desktop screens, center the app cleanly inside a `max-w-[460px]` column over a subtle surface container backdrop.
- **Sticky Top App Bar (`56px`)**: Single-row bar containing:
  1. Start side: Hamburger menu button (`Menu` icon) right before the lowercase brand title `weekly plan`.
  2. End side: Language selector button (`Globe` icon + uppercase badge derived from the active locale JSON filename, e.g. `EN`, `AR`, opening a dropdown menu of all files in `/locales/*.json`), and Light/Dark theme toggle button (`Sun`/`Moon`).
- **Slide-in Side Navigation Drawer (`SideDrawer`)**: Triggered by the hamburger button, sliding smoothly in from the start edge (`left` in LTR, `right` in RTL) and sliding back out on close. Lists primary planner views (`Today`, `Week`, `Categories`) plus **Further analytics** and **Settings**.
- **Fixed Bottom Navigation Bar (`64px`)**: Authentic Material 3 navigation bar with a rounded-full `secondary-container` active pill indicator behind the icon and 3 destinations:
  1. `Today` (Day hourly view)
  2. `Week` (Weekly overview & Week at a Glance chart)
  3. `Categories` (Category manager)
- Keep combined sticky/fixed header + bottom navigation height strictly under 15% of a mobile viewport (`120px` total).
- **Floating Action Button (FAB)**: M3 rounded-2xl (`16px` radius) `primary-container` FAB (`+`) anchored at `end-4` above the navigation bar on `Today` and `Week` tabs.

### 3. Screens & Interactive Flows
1. **Today Tab**:
   - **"Right Now" Focus Banner**: Reads the user's current local weekday and hour (`new Date()`), matches it against the generic weekly plan, and shows either the currently active task block (tappable to edit) or an "Open hour" prompt with a `Plan hour` button. If viewing another day, show a `Today` jump button.
   - **7-Day Selector Strip**: Horizontal 7-day tablist (ordered by the user's `weekStartsOn` setting) showing each day abbreviation and its tabular scheduled hour count (e.g., `5h`).
   - **Hourly Timeline**: Start-aligned tabular monospace hour rail (`00:00`–`23:00`, highlighting `Now` on the current day/hour) paired with either clean `Available` empty-hour tap rows or full-height tonal task cards showing title, unboxed `Category · HH:00–HH:00 · Xh` metadata, and optional notes.
2. **Week Tab**:
   - **"The week at a glance" (First Card, before Weekly Balance)**: A GitHub-contributions-style `7 days × 24 hours` matrix where each cell represents one hour of the week. Allocated cells show their task category's color; unallocated cells show a subtle neutral container tone.
     - **Tap cell**: Opens a compact floating/hover dialogue above the grid showing the task name, category, and time range (or open-hour info) with an Edit/Plan button.
     - **Hold / Long-press cell (~420ms)**: Redirects directly to editing that task in that hour (or creating a task if empty).
   - **Weekly Balance Card**: Displays total planned hours out of `168h`, a proportional horizontal category color distribution bar, and a compact category legend with tabular hour totals.
   - **7-Day Summary Cards**: One card per day showing scheduled blocks for that day. Tapping a day opens its full hourly timeline; tapping `+` opens the task sheet pre-targeted to that day.
3. **Categories Tab**:
   - Lists all categories with a tonal color icon tile, name, weekly block/hour count, and Edit/Delete buttons.
   - Opens an M3 Modal Bottom Sheet (`rounded-t-[28px]`) to create or edit a category name and select from the 8 M3 tonal colors, highlighting the name input if validation fails.
4. **Further Analytics Page (from Side Drawer)**:
   - Displays 2×2 key stat tiles (`Planned hours` & `% of 168h`, `Open hours` & active days, `Daily average`, `Busiest & Lightest day`), `Weekday vs. Weekend` split bar, `Time of Day Distribution` (`Morning 06–12`, `Afternoon 12–18`, `Evening 18–24`, `Night 00–06`), `Block Rhythm` (`Total blocks`, `Average block`, `Longest block`), and sorted `Category Breakdown`.
5. **Settings Page (from Side Drawer)**:
   - Tabbed M3 layout:
     - **Style & Personalization**: Choose Appearance Mode (`Light` / `Dark`), Accent Color (M3 presets + custom `<input type="color">` picker), Light Background Color, and Dark Background Color. Automatically compute all Material 3 primary, container, surface, outline, and readable foreground shades via HSL/luminance math in `lib/theme.ts` and apply them live as CSS variables. Includes a `Reset default palette` button.
     - **General**: Select App Language (populated from `/locales/*.json`), Default Visible Hours (`06–23` vs `24h`), Start of Week (`Monday`, `Sunday`, `Saturday`), and session storage notice.
6. **Task Editor Modal Bottom Sheet**:
   - Slides up smoothly using `motion/react` (`rounded-t-[28px]`, centered drag handle).
   - Native labeled fields: Task title, Day selector (single day in edit mode; multi-day toggle in create mode), **Start hour** (`00:00`–`23:00`) and **End hour** (`01:00`–`24:00`) selectors (allowing tasks of any length), an informational line showing total hours (`This task spans X hours (HH:00–HH:00)`), Category tonal button chips, and optional Notes.
   - **Field-Level Error Highlighting**: Whenever validation or overlap fails (empty title, `endHour <= startHour`, or overlapping block conflict), highlight the exact causing field(s) with `--md-error` borders/rings alongside the inline error message.
   - **Overlap Detection**: Automatically detects overlapping blocks on the selected day(s), displays an inline warning, and lets the user toggle `Replace overlapping block(s)` before saving.

### 4. Multilingual Localization (`/locales/*.json`) & RTL/LTR Support
- Store ALL UI copy in `/locales/en.json` (plus `/locales/ar.json` as an RTL example).
- In `app/page.tsx` (Server Component), read all `*.json` files from `/locales` at build/server time so adding a new `locales/<lang>.json` file automatically registers that language and displays its uppercase filename badge (`EN`, `AR`, `FR`, etc.) in the language dropdown.
- Use CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `rtl:rotate-180`) and bind `dir={dict.meta.dir}` on `document.documentElement` and the app root so RTL languages cleanly mirror headers, drawers, timelines, and icons.

### 5. Material Design 3 Visual System & GitHub Pages Static Export
- Define complete M3 semantic CSS variables in `app/globals.css` for `:root` and `.dark`, declare `@custom-variant dark (&:where(.dark, .dark *));` below `@import "tailwindcss";`, and load `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`) via `next/font/google`.
- Configure `next.config.ts` with `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`, and dynamic `basePath` / `assetPrefix` via `process.env.NEXT_PUBLIC_BASE_PATH || ''`, add `public/.nojekyll`, and create `.github/workflows/deploy.yml` so GitHub Pages deploys automatically when Source is set to "GitHub Actions".
- Keep pure logic decoupled and unit-tested (`lib/planner.ts`, `lib/analytics.ts`, `lib/theme.ts`, `lib/i18n.ts`, tested in `lib/planner.test.ts` via `npx --yes tsx --test`).
```
