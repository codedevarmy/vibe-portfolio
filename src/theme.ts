export type PaletteKey = 'emerald' | 'cobalt' | 'amber' | 'rose';
export type ColorMode = 'dark' | 'light';

export interface PaletteTokens {
  '--background': string;
  '--foreground': string;
  '--card': string;
  '--card-foreground': string;
  '--popover': string;
  '--popover-foreground': string;
  '--primary': string;
  '--primary-foreground': string;
  '--secondary': string;
  '--secondary-foreground': string;
  '--muted': string;
  '--muted-foreground': string;
  '--accent': string;
  '--accent-foreground': string;
  '--destructive': string;
  '--border': string;
  '--input': string;
  '--ring': string;
  '--chart-1': string;
  '--chart-2': string;
  '--chart-3': string;
  '--chart-4': string;
  '--chart-5': string;
  '--radius': string;
  '--sidebar': string;
  '--sidebar-foreground': string;
  '--sidebar-primary': string;
  '--sidebar-primary-foreground': string;
  '--sidebar-accent': string;
  '--sidebar-accent-foreground': string;
  '--sidebar-border': string;
  '--sidebar-ring': string;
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
      '--background': 'oklch(0.147 0.004 49.3)',
      '--foreground': 'oklch(0.986 0.002 67.8)',
      '--card': 'oklch(0.214 0.009 43.1)',
      '--card-foreground': 'oklch(0.986 0.002 67.8)',
      '--popover': 'oklch(0.214 0.009 43.1)',
      '--popover-foreground': 'oklch(0.986 0.002 67.8)',
      '--primary': 'oklch(0.432 0.095 166.913)',
      '--primary-foreground': 'oklch(0.979 0.021 166.113)',
      '--secondary': 'oklch(0.274 0.006 286.033)',
      '--secondary-foreground': 'oklch(0.985 0 0)',
      '--muted': 'oklch(0.268 0.011 36.5)',
      '--muted-foreground': 'oklch(0.714 0.014 41.2)',
      '--accent': 'oklch(0.268 0.011 36.5)',
      '--accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--destructive': 'oklch(0.704 0.191 22.216)',
      '--border': 'oklch(1 0 0 / 10%)',
      '--input': 'oklch(1 0 0 / 15%)',
      '--ring': 'oklch(0.547 0.021 43.1)',
      '--chart-1': 'oklch(0.871 0.15 154.449)',
      '--chart-2': 'oklch(0.723 0.219 149.579)',
      '--chart-3': 'oklch(0.627 0.194 149.214)',
      '--chart-4': 'oklch(0.527 0.154 150.069)',
      '--chart-5': 'oklch(0.448 0.119 151.328)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.214 0.009 43.1)',
      '--sidebar-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-primary': 'oklch(0.696 0.17 162.48)',
      '--sidebar-primary-foreground': 'oklch(0.262 0.051 172.552)',
      '--sidebar-accent': 'oklch(0.268 0.011 36.5)',
      '--sidebar-accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-border': 'oklch(1 0 0 / 10%)',
      '--sidebar-ring': 'oklch(0.547 0.021 43.1)',
    },
    light: {
      '--background': 'oklch(1 0 0)',
      '--foreground': 'oklch(0.147 0.004 49.3)',
      '--card': 'oklch(1 0 0)',
      '--card-foreground': 'oklch(0.147 0.004 49.3)',
      '--popover': 'oklch(1 0 0)',
      '--popover-foreground': 'oklch(0.147 0.004 49.3)',
      '--primary': 'oklch(0.508 0.118 165.612)',
      '--primary-foreground': 'oklch(0.979 0.021 166.113)',
      '--secondary': 'oklch(0.967 0.001 286.375)',
      '--secondary-foreground': 'oklch(0.21 0.006 285.885)',
      '--muted': 'oklch(0.96 0.002 17.2)',
      '--muted-foreground': 'oklch(0.547 0.021 43.1)',
      '--accent': 'oklch(0.96 0.002 17.2)',
      '--accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--destructive': 'oklch(0.577 0.245 27.325)',
      '--border': 'oklch(0.922 0.005 34.3)',
      '--input': 'oklch(0.922 0.005 34.3)',
      '--ring': 'oklch(0.714 0.014 41.2)',
      '--chart-1': 'oklch(0.871 0.15 154.449)',
      '--chart-2': 'oklch(0.723 0.219 149.579)',
      '--chart-3': 'oklch(0.627 0.194 149.214)',
      '--chart-4': 'oklch(0.527 0.154 150.069)',
      '--chart-5': 'oklch(0.448 0.119 151.328)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.986 0.002 67.8)',
      '--sidebar-foreground': 'oklch(0.147 0.004 49.3)',
      '--sidebar-primary': 'oklch(0.596 0.145 163.225)',
      '--sidebar-primary-foreground': 'oklch(0.979 0.021 166.113)',
      '--sidebar-accent': 'oklch(0.96 0.002 17.2)',
      '--sidebar-accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--sidebar-border': 'oklch(0.922 0.005 34.3)',
      '--sidebar-ring': 'oklch(0.714 0.014 41.2)',
    },
  },
  cobalt: {
    dark: {
      '--background': 'oklch(0.147 0.004 49.3)',
      '--foreground': 'oklch(0.986 0.002 67.8)',
      '--card': 'oklch(0.214 0.009 43.1)',
      '--card-foreground': 'oklch(0.986 0.002 67.8)',
      '--popover': 'oklch(0.214 0.009 43.1)',
      '--popover-foreground': 'oklch(0.986 0.002 67.8)',
      '--primary': 'oklch(0.424 0.199 265.638)',
      '--primary-foreground': 'oklch(0.97 0.014 254.604)',
      '--secondary': 'oklch(0.274 0.006 286.033)',
      '--secondary-foreground': 'oklch(0.985 0 0)',
      '--muted': 'oklch(0.268 0.011 36.5)',
      '--muted-foreground': 'oklch(0.714 0.014 41.2)',
      '--accent': 'oklch(0.268 0.011 36.5)',
      '--accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--destructive': 'oklch(0.704 0.191 22.216)',
      '--border': 'oklch(1 0 0 / 10%)',
      '--input': 'oklch(1 0 0 / 15%)',
      '--ring': 'oklch(0.547 0.021 43.1)',
      '--chart-1': 'oklch(0.809 0.105 251.813)',
      '--chart-2': 'oklch(0.623 0.214 259.815)',
      '--chart-3': 'oklch(0.546 0.245 262.881)',
      '--chart-4': 'oklch(0.488 0.243 264.376)',
      '--chart-5': 'oklch(0.424 0.199 265.638)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.214 0.009 43.1)',
      '--sidebar-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-primary': 'oklch(0.623 0.214 259.815)',
      '--sidebar-primary-foreground': 'oklch(0.97 0.014 254.604)',
      '--sidebar-accent': 'oklch(0.268 0.011 36.5)',
      '--sidebar-accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-border': 'oklch(1 0 0 / 10%)',
      '--sidebar-ring': 'oklch(0.547 0.021 43.1)',
    },
    light: {
      '--background': 'oklch(1 0 0)',
      '--foreground': 'oklch(0.147 0.004 49.3)',
      '--card': 'oklch(1 0 0)',
      '--card-foreground': 'oklch(0.147 0.004 49.3)',
      '--popover': 'oklch(1 0 0)',
      '--popover-foreground': 'oklch(0.147 0.004 49.3)',
      '--primary': 'oklch(0.488 0.243 264.376)',
      '--primary-foreground': 'oklch(0.97 0.014 254.604)',
      '--secondary': 'oklch(0.967 0.001 286.375)',
      '--secondary-foreground': 'oklch(0.21 0.006 285.885)',
      '--muted': 'oklch(0.96 0.002 17.2)',
      '--muted-foreground': 'oklch(0.547 0.021 43.1)',
      '--accent': 'oklch(0.96 0.002 17.2)',
      '--accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--destructive': 'oklch(0.577 0.245 27.325)',
      '--border': 'oklch(0.922 0.005 34.3)',
      '--input': 'oklch(0.922 0.005 34.3)',
      '--ring': 'oklch(0.714 0.014 41.2)',
      '--chart-1': 'oklch(0.809 0.105 251.813)',
      '--chart-2': 'oklch(0.623 0.214 259.815)',
      '--chart-3': 'oklch(0.546 0.245 262.881)',
      '--chart-4': 'oklch(0.488 0.243 264.376)',
      '--chart-5': 'oklch(0.424 0.199 265.638)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.986 0.002 67.8)',
      '--sidebar-foreground': 'oklch(0.147 0.004 49.3)',
      '--sidebar-primary': 'oklch(0.546 0.245 262.881)',
      '--sidebar-primary-foreground': 'oklch(0.97 0.014 254.604)',
      '--sidebar-accent': 'oklch(0.96 0.002 17.2)',
      '--sidebar-accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--sidebar-border': 'oklch(0.922 0.005 34.3)',
      '--sidebar-ring': 'oklch(0.714 0.014 41.2)',
    },
  },
  amber: {
    dark: {
      '--background': 'oklch(0.147 0.004 49.3)',
      '--foreground': 'oklch(0.986 0.002 67.8)',
      '--card': 'oklch(0.214 0.009 43.1)',
      '--card-foreground': 'oklch(0.986 0.002 67.8)',
      '--popover': 'oklch(0.214 0.009 43.1)',
      '--popover-foreground': 'oklch(0.986 0.002 67.8)',
      '--primary': 'oklch(0.473 0.137 46.201)',
      '--primary-foreground': 'oklch(0.987 0.022 95.277)',
      '--secondary': 'oklch(0.274 0.006 286.033)',
      '--secondary-foreground': 'oklch(0.985 0 0)',
      '--muted': 'oklch(0.268 0.011 36.5)',
      '--muted-foreground': 'oklch(0.714 0.014 41.2)',
      '--accent': 'oklch(0.268 0.011 36.5)',
      '--accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--destructive': 'oklch(0.704 0.191 22.216)',
      '--border': 'oklch(1 0 0 / 10%)',
      '--input': 'oklch(1 0 0 / 15%)',
      '--ring': 'oklch(0.547 0.021 43.1)',
      '--chart-1': 'oklch(0.879 0.169 91.605)',
      '--chart-2': 'oklch(0.769 0.188 70.08)',
      '--chart-3': 'oklch(0.666 0.179 58.318)',
      '--chart-4': 'oklch(0.555 0.163 48.998)',
      '--chart-5': 'oklch(0.473 0.137 46.201)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.214 0.009 43.1)',
      '--sidebar-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-primary': 'oklch(0.769 0.188 70.08)',
      '--sidebar-primary-foreground': 'oklch(0.279 0.077 45.635)',
      '--sidebar-accent': 'oklch(0.268 0.011 36.5)',
      '--sidebar-accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-border': 'oklch(1 0 0 / 10%)',
      '--sidebar-ring': 'oklch(0.547 0.021 43.1)',
    },
    light: {
      '--background': 'oklch(1 0 0)',
      '--foreground': 'oklch(0.147 0.004 49.3)',
      '--card': 'oklch(1 0 0)',
      '--card-foreground': 'oklch(0.147 0.004 49.3)',
      '--popover': 'oklch(1 0 0)',
      '--popover-foreground': 'oklch(0.147 0.004 49.3)',
      '--primary': 'oklch(0.555 0.163 48.998)',
      '--primary-foreground': 'oklch(0.987 0.022 95.277)',
      '--secondary': 'oklch(0.967 0.001 286.375)',
      '--secondary-foreground': 'oklch(0.21 0.006 285.885)',
      '--muted': 'oklch(0.96 0.002 17.2)',
      '--muted-foreground': 'oklch(0.547 0.021 43.1)',
      '--accent': 'oklch(0.96 0.002 17.2)',
      '--accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--destructive': 'oklch(0.577 0.245 27.325)',
      '--border': 'oklch(0.922 0.005 34.3)',
      '--input': 'oklch(0.922 0.005 34.3)',
      '--ring': 'oklch(0.714 0.014 41.2)',
      '--chart-1': 'oklch(0.879 0.169 91.605)',
      '--chart-2': 'oklch(0.769 0.188 70.08)',
      '--chart-3': 'oklch(0.666 0.179 58.318)',
      '--chart-4': 'oklch(0.555 0.163 48.998)',
      '--chart-5': 'oklch(0.473 0.137 46.201)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.986 0.002 67.8)',
      '--sidebar-foreground': 'oklch(0.147 0.004 49.3)',
      '--sidebar-primary': 'oklch(0.666 0.179 58.318)',
      '--sidebar-primary-foreground': 'oklch(0.987 0.022 95.277)',
      '--sidebar-accent': 'oklch(0.96 0.002 17.2)',
      '--sidebar-accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--sidebar-border': 'oklch(0.922 0.005 34.3)',
      '--sidebar-ring': 'oklch(0.714 0.014 41.2)',
    },
  },
  rose: {
    dark: {
      '--background': 'oklch(0.147 0.004 49.3)',
      '--foreground': 'oklch(0.986 0.002 67.8)',
      '--card': 'oklch(0.214 0.009 43.1)',
      '--card-foreground': 'oklch(0.986 0.002 67.8)',
      '--popover': 'oklch(0.214 0.009 43.1)',
      '--popover-foreground': 'oklch(0.986 0.002 67.8)',
      '--primary': 'oklch(0.455 0.188 13.697)',
      '--primary-foreground': 'oklch(0.969 0.015 12.422)',
      '--secondary': 'oklch(0.274 0.006 286.033)',
      '--secondary-foreground': 'oklch(0.985 0 0)',
      '--muted': 'oklch(0.268 0.011 36.5)',
      '--muted-foreground': 'oklch(0.714 0.014 41.2)',
      '--accent': 'oklch(0.268 0.011 36.5)',
      '--accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--destructive': 'oklch(0.704 0.191 22.216)',
      '--border': 'oklch(1 0 0 / 10%)',
      '--input': 'oklch(1 0 0 / 15%)',
      '--ring': 'oklch(0.547 0.021 43.1)',
      '--chart-1': 'oklch(0.81 0.117 11.638)',
      '--chart-2': 'oklch(0.645 0.246 16.439)',
      '--chart-3': 'oklch(0.586 0.253 17.585)',
      '--chart-4': 'oklch(0.514 0.222 16.935)',
      '--chart-5': 'oklch(0.455 0.188 13.697)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.21 0.006 285.885)',
      '--sidebar-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-primary': 'oklch(0.645 0.246 16.439)',
      '--sidebar-primary-foreground': 'oklch(0.969 0.015 12.422)',
      '--sidebar-accent': 'oklch(0.268 0.011 36.5)',
      '--sidebar-accent-foreground': 'oklch(0.986 0.002 67.8)',
      '--sidebar-border': 'oklch(1 0 0 / 10%)',
      '--sidebar-ring': 'oklch(0.547 0.021 43.1)',
    },
    light: {
      '--background': 'oklch(1 0 0)',
      '--foreground': 'oklch(0.147 0.004 49.3)',
      '--card': 'oklch(1 0 0)',
      '--card-foreground': 'oklch(0.147 0.004 49.3)',
      '--popover': 'oklch(1 0 0)',
      '--popover-foreground': 'oklch(0.147 0.004 49.3)',
      '--primary': 'oklch(0.514 0.222 16.935)',
      '--primary-foreground': 'oklch(0.969 0.015 12.422)',
      '--secondary': 'oklch(0.967 0.001 286.375)',
      '--secondary-foreground': 'oklch(0.21 0.006 285.885)',
      '--muted': 'oklch(0.96 0.002 17.2)',
      '--muted-foreground': 'oklch(0.547 0.021 43.1)',
      '--accent': 'oklch(0.96 0.002 17.2)',
      '--accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--destructive': 'oklch(0.577 0.245 27.325)',
      '--border': 'oklch(0.922 0.005 34.3)',
      '--input': 'oklch(0.922 0.005 34.3)',
      '--ring': 'oklch(0.714 0.014 41.2)',
      '--chart-1': 'oklch(0.81 0.117 11.638)',
      '--chart-2': 'oklch(0.645 0.246 16.439)',
      '--chart-3': 'oklch(0.586 0.253 17.585)',
      '--chart-4': 'oklch(0.514 0.222 16.935)',
      '--chart-5': 'oklch(0.455 0.188 13.697)',
      '--radius': '0.625rem',
      '--sidebar': 'oklch(0.986 0.002 67.8)',
      '--sidebar-foreground': 'oklch(0.147 0.004 49.3)',
      '--sidebar-primary': 'oklch(0.586 0.253 17.585)',
      '--sidebar-primary-foreground': 'oklch(0.969 0.015 12.422)',
      '--sidebar-accent': 'oklch(0.96 0.002 17.2)',
      '--sidebar-accent-foreground': 'oklch(0.214 0.009 43.1)',
      '--sidebar-border': 'oklch(0.922 0.005 34.3)',
      '--sidebar-ring': 'oklch(0.714 0.014 41.2)',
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
