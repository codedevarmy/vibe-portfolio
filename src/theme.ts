export type PaletteKey = 'emerald' | 'cobalt' | 'amber' | 'rose';
export type ColorMode = 'dark' | 'light';

export interface PaletteTokens {
  '--background': string;
  '--foreground': string;
  '--card': string;
  '--card-elevated': string;
  '--card-foreground': string;
  '--muted-foreground': string;
  '--primary': string;
  '--primary-foreground': string;
  '--secondary': string;
  '--secondary-foreground': string;
  '--border': string;
}

export const PALETTE_LABELS: Record<PaletteKey, string> = {
  emerald: 'Emerald',
  cobalt: 'Cobalt',
  amber: 'Amber',
  rose: 'Rose',
};

export const PALETTE_DESCRIPTIONS: Record<PaletteKey, string> = {
  emerald: 'Emerald Zinc palette',
  cobalt: 'Cobalt Slate palette',
  amber: 'Amber Stone palette',
  rose: 'Rose Neutral palette',
};

export const PALETTES: Record<PaletteKey, Record<ColorMode, PaletteTokens>> = {
  emerald: {
    dark: {
      '--background': '#09090B',
      '--foreground': '#FAFAFA',
      '--card': '#18181B',
      '--card-elevated': '#27272A',
      '--card-foreground': '#FAFAFA',
      '--muted-foreground': '#A1A1AA',
      '--primary': '#4EDEA3',
      '--primary-foreground': '#003824',
      '--secondary': '#38BDF8',
      '--secondary-foreground': '#082F49',
      '--border': '#27272A',
    },
    light: {
      '--background': '#FAFAFA',
      '--foreground': '#09090B',
      '--card': '#FFFFFF',
      '--card-elevated': '#F4F4F5',
      '--card-foreground': '#09090B',
      '--muted-foreground': '#52525B',
      '--primary': '#006C49',
      '--primary-foreground': '#FFFFFF',
      '--secondary': '#0369A1',
      '--secondary-foreground': '#E0F2FE',
      '--border': '#E4E4E7',
    },
  },
  cobalt: {
    dark: {
      '--background': '#0B1120',
      '--foreground': '#F8FAFC',
      '--card': '#0F172A',
      '--card-elevated': '#1E293B',
      '--card-foreground': '#F8FAFC',
      '--muted-foreground': '#94A3B8',
      '--primary': '#60A5FA',
      '--primary-foreground': '#082F49',
      '--secondary': '#34D399',
      '--secondary-foreground': '#022C22',
      '--border': '#1E293B',
    },
    light: {
      '--background': '#F8FAFC',
      '--foreground': '#0F172A',
      '--card': '#FFFFFF',
      '--card-elevated': '#F1F5F9',
      '--card-foreground': '#0F172A',
      '--muted-foreground': '#475569',
      '--primary': '#2563EB',
      '--primary-foreground': '#FFFFFF',
      '--secondary': '#059669',
      '--secondary-foreground': '#ECFDF5',
      '--border': '#E2E8F0',
    },
  },
  amber: {
    dark: {
      '--background': '#0C0A09',
      '--foreground': '#FAFAF9',
      '--card': '#1C1917',
      '--card-elevated': '#292524',
      '--card-foreground': '#FAFAF9',
      '--muted-foreground': '#A8A29E',
      '--primary': '#FBBF24',
      '--primary-foreground': '#451A03',
      '--secondary': '#2DD4BF',
      '--secondary-foreground': '#042F2E',
      '--border': '#292524',
    },
    light: {
      '--background': '#FAF8F5',
      '--foreground': '#1C1917',
      '--card': '#FFFFFF',
      '--card-elevated': '#F5F5F4',
      '--card-foreground': '#1C1917',
      '--muted-foreground': '#57534E',
      '--primary': '#B45309',
      '--primary-foreground': '#FFFFFF',
      '--secondary': '#0F766E',
      '--secondary-foreground': '#F0FDFA',
      '--border': '#E7E5E4',
    },
  },
  rose: {
    dark: {
      '--background': '#09090B',
      '--foreground': '#FAFAFA',
      '--card': '#18181B',
      '--card-elevated': '#27272A',
      '--card-foreground': '#FAFAFA',
      '--muted-foreground': '#A1A1AA',
      '--primary': '#FB7185',
      '--primary-foreground': '#4C0519',
      '--secondary': '#A78BFA',
      '--secondary-foreground': '#2E1065',
      '--border': '#27272A',
    },
    light: {
      '--background': '#FAFAFA',
      '--foreground': '#09090B',
      '--card': '#FFFFFF',
      '--card-elevated': '#F4F4F5',
      '--card-foreground': '#09090B',
      '--muted-foreground': '#52525B',
      '--primary': '#BE123C',
      '--primary-foreground': '#FFFFFF',
      '--secondary': '#6D28D9',
      '--secondary-foreground': '#F5F3FF',
      '--border': '#E4E4E7',
    },
  },
};

export const PALETTE_KEYS: PaletteKey[] = ['emerald', 'cobalt', 'amber', 'rose'];

export const STORAGE_PALETTE_KEY = 'abhijit_portfolio_palette';
export const STORAGE_MODE_KEY = 'abhijit_portfolio_mode';
export const STORAGE_BOOKMARKS_KEY = 'abhijit_portfolio_bookmarks';

export function readStorage(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function applyPaletteToDocument(palette: PaletteKey, mode: ColorMode): void {
  const tokens = PALETTES[palette][mode];
  const root = document.documentElement;
  (Object.keys(tokens) as Array<keyof PaletteTokens>).forEach((key) => {
    root.style.setProperty(key, tokens[key]);
  });
  root.classList.toggle('dark', mode === 'dark');
}
