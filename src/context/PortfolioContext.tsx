import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  applyPaletteToDocument,
  ColorMode,
  PALETTE_KEYS,
  PaletteKey,
  readStorage,
  STORAGE_BOOKMARKS_KEY,
  STORAGE_MODE_KEY,
  STORAGE_PALETTE_KEY,
  writeStorage,
} from '../theme';

interface PortfolioContextValue {
  palette: PaletteKey;
  setPalette: (palette: PaletteKey) => void;
  mode: ColorMode;
  toggleMode: () => void;
  bookmarks: string[];
  toggleBookmark: (slug: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  // Deterministic initial state for SSR/client hydration parity
  const [palette, setPaletteState] = useState<PaletteKey>('emerald');
  const [mode, setModeState] = useState<ColorMode>('dark');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const storedPalette = readStorage(STORAGE_PALETTE_KEY, 'emerald');
    const nextPalette = PALETTE_KEYS.includes(storedPalette as PaletteKey)
      ? (storedPalette as PaletteKey)
      : 'emerald';

    const storedMode = readStorage(STORAGE_MODE_KEY, 'dark');
    const nextMode: ColorMode = storedMode === 'light' ? 'light' : 'dark';

    let nextBookmarks: string[] = [];
    try {
      const raw = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          nextBookmarks = parsed.filter((x): x is string => typeof x === 'string');
        }
      }
    } catch {
      nextBookmarks = [];
    }

    setPaletteState(nextPalette);
    setModeState(nextMode);
    setBookmarks(nextBookmarks);
    applyPaletteToDocument(nextPalette, nextMode);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applyPaletteToDocument(palette, mode);
    writeStorage(STORAGE_PALETTE_KEY, palette);
    writeStorage(STORAGE_MODE_KEY, mode);
  }, [palette, mode, hydrated]);

  const setPalette = useCallback((next: PaletteKey) => {
    setPaletteState(next);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleBookmark = useCallback((slug: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug];
      writeStorage(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        palette,
        setPalette,
        mode,
        toggleMode,
        bookmarks,
        toggleBookmark,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
