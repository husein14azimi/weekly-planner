import fs from 'node:fs';
import path from 'node:path';
import {WeeklyPlanApp} from '@/components/WeeklyPlanApp';
import type {LoadedLocale, LocaleDictionary} from '@/lib/i18n';
import enFallback from '@/locales/en.json';

function loadLocalesFromDisk(): LoadedLocale[] {
  const localesDir = path.join(process.cwd(), 'locales');
  try {
    const files = fs
      .readdirSync(localesDir)
      .filter((f) => f.endsWith('.json'))
      .sort((a, b) => {
        if (a === 'en.json') return -1;
        if (b === 'en.json') return 1;
        return a.localeCompare(b);
      });

    const loaded: LoadedLocale[] = [];
    for (const file of files) {
      const code = file.replace(/\.json$/i, '');
      const raw = fs.readFileSync(path.join(localesDir, file), 'utf8');
      const parsed = JSON.parse(raw) as LocaleDictionary;
      if (parsed && parsed.meta && parsed.app && parsed.nav) {
        loaded.push({
          code,
          badge: code.toUpperCase(),
          dictionary: parsed,
        });
      }
    }

    if (loaded.length > 0) return loaded;
  } catch {
    // Fallback to bundled English locale
  }

  return [
    {
      code: 'en',
      badge: 'EN',
      dictionary: enFallback,
    },
  ];
}

export default function HomePage() {
  const locales = loadLocalesFromDisk();
  return <WeeklyPlanApp locales={locales} />;
}
