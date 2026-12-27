import { useCallback, useEffect, useState } from 'react';
import { Header, type RouteView } from './components/Header';
import { OverviewView } from './views/OverviewView';
import { BlogsView } from './views/BlogsView';
import { BlogDetailView } from './views/BlogDetailView';
import { AnalyticsView } from './views/AnalyticsView';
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
} from './theme';
import { ARTICLES } from './data/portfolioData';

interface RouteState {
  view: RouteView;
  slug: string;
}

function parseHash(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned || cleaned === 'overview') {
    return { view: 'overview', slug: ARTICLES[0].slug };
  }
  if (cleaned === 'analytics') {
    return { view: 'analytics', slug: ARTICLES[0].slug };
  }
  if (cleaned === 'blogs') {
    return { view: 'blogs', slug: ARTICLES[0].slug };
  }
  if (cleaned.startsWith('blogs/')) {
    const slug = cleaned.slice('blogs/'.length);
    const exists = ARTICLES.some((a) => a.slug === slug);
    return { view: 'detail', slug: exists ? slug : ARTICLES[0].slug };
  }
  return { view: 'overview', slug: ARTICLES[0].slug };
}

function formatHash(view: RouteView, slug: string): string {
  switch (view) {
    case 'blogs':
      return '#/blogs';
    case 'detail':
      return `#/blogs/${slug}`;
    case 'analytics':
      return '#/analytics';
    case 'overview':
    default:
      return '#/';
  }
}

function getInitialPalette(): PaletteKey {
  const stored = readStorage(STORAGE_PALETTE_KEY, 'emerald');
  return PALETTE_KEYS.includes(stored as PaletteKey) ? (stored as PaletteKey) : 'emerald';
}

function getInitialMode(): ColorMode {
  const stored = readStorage(STORAGE_MODE_KEY, 'dark');
  return stored === 'light' ? 'light' : 'dark';
}

function getInitialBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash(window.location.hash));
  const [palette, setPalette] = useState<PaletteKey>(getInitialPalette);
  const [mode, setMode] = useState<ColorMode>(getInitialMode);
  const [bookmarks, setBookmarks] = useState<string[]>(getInitialBookmarks);

  useEffect(() => {
    applyPaletteToDocument(palette, mode);
    writeStorage(STORAGE_PALETTE_KEY, palette);
    writeStorage(STORAGE_MODE_KEY, mode);
  }, [palette, mode]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((view: RouteView, slug?: string) => {
    const targetSlug = slug || ARTICLES[0].slug;
    const nextHash = formatHash(view, targetSlug);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute({ view, slug: targetSlug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleBookmark = useCallback((slug: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug];
      writeStorage(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleModeToggle = useCallback(() => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div className="min-h-screen theme-surface">
      <Header
        activeView={route.view}
        onNavigate={handleNavigate}
        palette={palette}
        onPaletteChange={setPalette}
        mode={mode}
        onModeToggle={handleModeToggle}
      />

      {route.view === 'overview' && <OverviewView onNavigate={handleNavigate} />}
      {route.view === 'blogs' && (
        <BlogsView onNavigate={handleNavigate} bookmarks={bookmarks} />
      )}
      {route.view === 'detail' && (
        <BlogDetailView
          slug={route.slug}
          onNavigate={handleNavigate}
          bookmarks={bookmarks}
          onToggleBookmark={handleToggleBookmark}
        />
      )}
      {route.view === 'analytics' && <AnalyticsView onNavigate={handleNavigate} />}
    </div>
  );
}
