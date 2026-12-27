import { useState } from 'react';
import { Check, Copy, Moon, Sun } from 'lucide-react';
import {
  ColorMode,
  PALETTE_DESCRIPTIONS,
  PALETTE_KEYS,
  PALETTE_LABELS,
  PaletteKey,
} from '../theme';
import { PROFILE } from '../data/portfolioData';

export type RouteView = 'overview' | 'blogs' | 'detail' | 'analytics';

interface HeaderProps {
  activeView: RouteView;
  onNavigate: (view: RouteView, slug?: string) => void;
  palette: PaletteKey;
  onPaletteChange: (palette: PaletteKey) => void;
  mode: ColorMode;
  onModeToggle: () => void;
}

export function Header({
  activeView,
  onNavigate,
  palette,
  onPaletteChange,
  mode,
  onModeToggle,
}: HeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    const email = PROFILE.email;
    const fallbackCopy = () => {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore copy failure
      }
      document.body.removeChild(ta);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const navItems: Array<{ key: Exclude<RouteView, 'detail'>; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'blogs', label: 'Blogs' },
    { key: 'analytics', label: 'Analytics' },
  ];

  const isNavActive = (key: Exclude<RouteView, 'detail'>) =>
    activeView === key || (key === 'blogs' && activeView === 'detail');

  return (
    <header
      className="sticky top-0 z-30 border-b theme-border backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--background) 92%, transparent)' }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        {/* Left: Wordmark + Primary Navigation */}
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-2.5 h-2.5 rounded-full theme-primary-bg inline-block" aria-hidden="true" />
            <span className="font-mono text-xs font-medium tracking-tight">{PROFILE.handle}</span>
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = isNavActive(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-md font-label text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'theme-card-elevated text-[var(--foreground)]'
                      : 'theme-muted hover:text-[var(--foreground)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Palette Switcher + Light/Dark Toggle + Copy Email */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full theme-card border theme-border"
            role="group"
            aria-label="Color palette switcher"
          >
            <span className="font-mono text-xs theme-muted px-1.5 hidden md:inline whitespace-nowrap">
              Palette:
            </span>
            {PALETTE_KEYS.map((key) => {
              const selected = palette === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={PALETTE_DESCRIPTIONS[key]}
                  aria-pressed={selected}
                  onClick={() => onPaletteChange(key)}
                  className={`px-2.5 py-1 rounded-full font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'theme-primary-bg'
                      : 'theme-muted hover:text-[var(--foreground)]'
                  }`}
                >
                  {PALETTE_LABELS[key]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onModeToggle}
            aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md theme-card border theme-border hover:border-[var(--primary)] transition-colors cursor-pointer shrink-0"
          >
            {mode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-md theme-card border theme-border font-label text-sm font-semibold whitespace-nowrap shrink-0 hover:border-[var(--primary)] transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 theme-primary-text" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4 theme-primary-text" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Email'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
