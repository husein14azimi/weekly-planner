export interface ThemeColorsConfig {
  accentHex: string;
  lightSurfaceHex: string;
  darkSurfaceHex: string;
}

export const DEFAULT_THEME_COLORS: ThemeColorsConfig = {
  accentHex: '#006a60',
  lightSurfaceHex: '#f7faf8',
  darkSurfaceHex: '#101413',
};

export interface AccentPreset {
  id: string;
  hex: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  {id: 'teal', hex: '#006a60'},
  {id: 'indigo', hex: '#3b5ba9'},
  {id: 'sage', hex: '#3a693b'},
  {id: 'coral', hex: '#9c4146'},
  {id: 'amber', hex: '#825500'},
  {id: 'plum', hex: '#715188'},
  {id: 'sky', hex: '#006493'},
];

export const LIGHT_SURFACE_PRESETS: string[] = [
  '#f7faf8',
  '#f9f9fc',
  '#faf8f5',
  '#ffffff',
];

export const DARK_SURFACE_PRESETS: string[] = [
  '#101413',
  '#111318',
  '#151311',
  '#0b0d0e',
];

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

export function normalizeHex(hex: string, fallback: string): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return fallback;
}

export function hexToRgb(hex: string): Rgb {
  const norm = normalizeHex(hex, '#006a60').slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex({r, g, b}: Rgb): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function rgbToHsl({r, g, b}: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {h: h * 360, s: s * 100, l: l * 100};
}

export function hslToRgb({h, s, l}: Hsl): Rgb {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = ln * 255;
    return {r: v, g: v, b: v};
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: hue2rgb(p, q, hn + 1 / 3) * 255,
    g: hue2rgb(p, q, hn) * 255,
    b: hue2rgb(p, q, hn - 1 / 3) * 255,
  };
}

export function hslToHex(hsl: Hsl): string {
  return rgbToHex(hslToRgb(hsl));
}

export function getRelativeLuminance(hex: string): number {
  const {r, g, b} = hexToRgb(hex);
  const linear = [r, g, b].map((c) => {
    const srgb = c / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const bright = Math.max(lumA, lumB);
  const dark = Math.min(lumA, lumB);
  return (bright + 0.05) / (dark + 0.05);
}

export function pickReadableOnColor(bgHex: string, hue: number): string {
  const darkInk = hslToHex({h: hue, s: 45, l: 8});
  const lightInk = '#ffffff';
  return getContrastRatio(bgHex, lightInk) >= getContrastRatio(bgHex, darkInk)
    ? lightInk
    : darkInk;
}

export function computeMaterial3CssVars(
  config: ThemeColorsConfig,
  mode: 'light' | 'dark'
): Record<string, string> {
  const accentHsl = rgbToHsl(hexToRgb(normalizeHex(config.accentHex, '#006a60')));
  const hue = accentHsl.h;
  const sat = Math.max(20, Math.min(85, accentHsl.s));

  if (mode === 'light') {
    const surfHsl = rgbToHsl(
      hexToRgb(normalizeHex(config.lightSurfaceHex, '#f7faf8'))
    );
    const surfL = Math.max(88, Math.min(99, surfHsl.l));
    const surfSat = Math.min(14, surfHsl.s);
    const surfHue = surfSat > 1 ? surfHsl.h : hue;

    const primary = hslToHex({
      h: hue,
      s: sat,
      l: Math.max(24, Math.min(42, accentHsl.l)),
    });
    const primaryContainer = hslToHex({h: hue, s: Math.min(90, sat + 10), l: 86});
    const secondaryContainer = hslToHex({
      h: hue,
      s: Math.max(18, sat * 0.42),
      l: 87,
    });
    const tertiaryHue = (hue + 35) % 360;
    const tertiaryContainer = hslToHex({h: tertiaryHue, s: 65, l: 88});

    return {
      '--md-primary': primary,
      '--md-on-primary': pickReadableOnColor(primary, hue),
      '--md-primary-container': primaryContainer,
      '--md-on-primary-container': hslToHex({h: hue, s: Math.min(80, sat), l: 10}),

      '--md-secondary': hslToHex({h: hue, s: Math.max(12, sat * 0.35), l: 35}),
      '--md-on-secondary': '#ffffff',
      '--md-secondary-container': secondaryContainer,
      '--md-on-secondary-container': hslToHex({h: hue, s: 45, l: 11}),

      '--md-tertiary': hslToHex({h: tertiaryHue, s: 32, l: 38}),
      '--md-on-tertiary': '#ffffff',
      '--md-tertiary-container': tertiaryContainer,
      '--md-on-tertiary-container': hslToHex({h: tertiaryHue, s: 55, l: 12}),

      '--md-surface': hslToHex({h: surfHue, s: surfSat, l: surfL}),
      '--md-surface-container-lowest': '#ffffff',
      '--md-surface-container-low': hslToHex({
        h: surfHue,
        s: surfSat,
        l: Math.max(84, surfL - 2.5),
      }),
      '--md-surface-container': hslToHex({
        h: surfHue,
        s: surfSat,
        l: Math.max(81, surfL - 4.8),
      }),
      '--md-surface-container-high': hslToHex({
        h: surfHue,
        s: surfSat,
        l: Math.max(78, surfL - 6.8),
      }),
      '--md-surface-container-highest': hslToHex({
        h: surfHue,
        s: surfSat,
        l: Math.max(75, surfL - 8.8),
      }),

      '--md-on-surface': hslToHex({h: surfHue, s: 12, l: 11}),
      '--md-on-surface-variant': hslToHex({h: surfHue, s: 10, l: 27}),
      '--md-outline': hslToHex({h: surfHue, s: 8, l: 45}),
      '--md-outline-variant': hslToHex({h: surfHue, s: 10, l: 77}),
    };
  }

  // Dark mode M3 tonal derivation
  const darkHsl = rgbToHsl(
    hexToRgb(normalizeHex(config.darkSurfaceHex, '#101413'))
  );
  const darkL = Math.max(4, Math.min(16, darkHsl.l));
  const darkSat = Math.min(18, darkHsl.s);
  const darkHue = darkSat > 1 ? darkHsl.h : hue;

  const primary = hslToHex({h: hue, s: Math.max(35, sat * 0.85), l: 70});
  const primaryContainer = hslToHex({h: hue, s: Math.min(80, sat), l: 22});
  const secondaryContainer = hslToHex({
    h: hue,
    s: Math.max(16, sat * 0.35),
    l: 25,
  });
  const tertiaryHue = (hue + 35) % 360;
  const tertiaryContainer = hslToHex({h: tertiaryHue, s: 38, l: 28});

  return {
    '--md-primary': primary,
    '--md-on-primary': pickReadableOnColor(primary, hue),
    '--md-primary-container': primaryContainer,
    '--md-on-primary-container': hslToHex({h: hue, s: 75, l: 86}),

    '--md-secondary': hslToHex({h: hue, s: 25, l: 74}),
    '--md-on-secondary': hslToHex({h: hue, s: 35, l: 16}),
    '--md-secondary-container': secondaryContainer,
    '--md-on-secondary-container': hslToHex({h: hue, s: 45, l: 86}),

    '--md-tertiary': hslToHex({h: tertiaryHue, s: 45, l: 76}),
    '--md-on-tertiary': hslToHex({h: tertiaryHue, s: 45, l: 18}),
    '--md-tertiary-container': tertiaryContainer,
    '--md-on-tertiary-container': hslToHex({h: tertiaryHue, s: 65, l: 88}),

    '--md-surface': hslToHex({h: darkHue, s: darkSat, l: darkL}),
    '--md-surface-container-lowest': hslToHex({
      h: darkHue,
      s: darkSat,
      l: Math.max(2, darkL - 3),
    }),
    '--md-surface-container-low': hslToHex({
      h: darkHue,
      s: darkSat,
      l: Math.min(22, darkL + 3.5),
    }),
    '--md-surface-container': hslToHex({
      h: darkHue,
      s: darkSat,
      l: Math.min(25, darkL + 5.5),
    }),
    '--md-surface-container-high': hslToHex({
      h: darkHue,
      s: darkSat,
      l: Math.min(29, darkL + 9),
    }),
    '--md-surface-container-highest': hslToHex({
      h: darkHue,
      s: darkSat,
      l: Math.min(34, darkL + 13),
    }),

    '--md-on-surface': hslToHex({h: darkHue, s: 8, l: 89}),
    '--md-on-surface-variant': hslToHex({h: darkHue, s: 10, l: 76}),
    '--md-outline': hslToHex({h: darkHue, s: 8, l: 55}),
    '--md-outline-variant': hslToHex({h: darkHue, s: 10, l: 27}),
  };
}
