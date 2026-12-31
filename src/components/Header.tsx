import { useState } from 'react';
import { Check, Copy, Moon, Sun } from 'lucide-react';
import { Link, useRouterState } from '@tanstack/react-router';
import { Button } from '@/src/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/src/components/ui/tooltip';
import {
  PALETTE_DESCRIPTIONS,
  PALETTE_KEYS,
  PALETTE_LABELS,
} from '../theme';
import { PROFILE } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

export function Header() {
  const { palette, setPalette, mode, toggleMode } = usePortfolio();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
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

    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const navItems = [
    { to: '/' as const, label: 'Overview', active: pathname === '/' },
    { to: '/blogs' as const, label: 'Blogs', active: pathname.startsWith('/blogs') },
    { to: '/analytics' as const, label: 'Analytics', active: pathname.startsWith('/analytics') },
  ];

  return (
    <header
      className="sticky top-0 z-30 border-b border-border backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--background) 92%, transparent)' }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        {/* Left: Wordmark + Primary Navigation */}
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            to="/"
            viewTransition
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" aria-hidden="true" />
            <span className="font-mono text-xs font-medium tracking-tight">{PROFILE.handle}</span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {navItems.map((item) => (
              <Button
                key={item.to}
                asChild
                variant={item.active ? 'secondary' : 'ghost'}
                size="sm"
                className="font-semibold"
              >
                <Link
                  to={item.to}
                  aria-current={item.active ? 'page' : undefined}
                  viewTransition
                >
                  {item.label}
                </Link>
              </Button>
            ))}
          </nav>
        </div>

        {/* Right: Palette Switcher + Light/Dark Toggle + Copy Email */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-card border border-border"
            role="group"
            aria-label="Color palette switcher"
          >
            <span className="font-mono text-xs text-muted-foreground px-1.5 hidden md:inline whitespace-nowrap">
              Palette:
            </span>
            {PALETTE_KEYS.map((key) => {
              const selected = palette === key;
              return (
                <Button
                  key={key}
                  type="button"
                  size="xs"
                  variant={selected ? 'default' : 'ghost'}
                  aria-label={PALETTE_DESCRIPTIONS[key]}
                  aria-pressed={selected}
                  onClick={() => setPalette(key)}
                  className="rounded-full font-mono"
                >
                  {PALETTE_LABELS[key]}
                </Button>
              );
            })}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleMode}
                aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {mode === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {mode === 'dark' ? 'Light mode' : 'Dark mode'}
            </TooltipContent>
          </Tooltip>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopyEmail}
            className="font-semibold"
          >
            {copied ? (
              <Check className="size-4 text-primary" aria-hidden="true" />
            ) : (
              <Copy className="size-4 text-muted-foreground" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Email'}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
