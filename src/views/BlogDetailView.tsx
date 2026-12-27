import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Share2,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { SmartWealthPreview } from '../components/SmartWealthPreview';
import { ARTICLES, PROFILE } from '../data/portfolioData';
import type { RouteView } from '../components/Header';

interface BlogDetailViewProps {
  slug: string;
  onNavigate: (view: RouteView, slug?: string) => void;
  bookmarks: string[];
  onToggleBookmark: (slug: string) => void;
}

export function BlogDetailView({
  slug,
  onNavigate,
  bookmarks,
  onToggleBookmark,
}: BlogDetailViewProps) {
  const [linkCopied, setLinkCopied] = useState(false);

  const article = ARTICLES.find((a) => a.slug === slug) ?? ARTICLES[0];
  const nextArticle = ARTICLES.find((a) => a.slug === article.nextSlug) ?? ARTICLES[1];
  const isSaved = bookmarks.includes(article.slug);

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/blogs/${article.slug}`;
    const fallbackCopy = () => {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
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
      navigator.clipboard.writeText(shareUrl).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1800);
  };

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Article Column */}
        <article className="lg:col-span-8 theme-card border theme-border rounded-[20px] p-6 md:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('blogs')}
              className="inline-flex items-center gap-1.5 font-label text-sm font-semibold theme-muted hover:text-[var(--foreground)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Blogs</span>
            </button>
            <span className="px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs font-medium theme-secondary-text">
              {article.kicker}
            </span>
          </div>

          <header className="flex flex-col gap-4">
            <h1 className="font-display text-[32px] leading-[40px] md:text-[42px] md:leading-[50px] font-bold tracking-[-0.5px] text-balance">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b theme-border">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 rounded-full" alt={PROFILE.name} />
                <div>
                  <p className="font-label text-sm font-semibold">{PROFILE.name}</p>
                  <p className="font-mono text-xs theme-muted tabular-nums">
                    {article.readTime} · {article.views} impressions · {article.date}
                  </p>
                </div>
              </div>

              {/* Key Actions Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(article.slug)}
                  aria-pressed={isSaved}
                  className="h-10 inline-flex items-center gap-1.5 px-4 rounded-md theme-card-elevated border theme-border font-label text-sm font-semibold whitespace-nowrap hover:border-[var(--primary)] transition-colors cursor-pointer"
                >
                  <Bookmark
                    className={`w-4 h-4 theme-primary-text shrink-0 ${isSaved ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="h-10 inline-flex items-center gap-1.5 px-4 rounded-md theme-card-elevated border theme-border font-label text-sm font-semibold whitespace-nowrap hover:border-[var(--primary)] transition-colors cursor-pointer"
                >
                  {linkCopied ? (
                    <Check className="w-4 h-4 theme-primary-text shrink-0" aria-hidden="true" />
                  ) : (
                    <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{linkCopied ? 'Copied!' : 'Copy Link'}</span>
                </button>
                {article.repoUrl && (
                  <a
                    href={article.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 inline-flex items-center gap-1.5 px-4 rounded-md theme-primary-bg font-label text-sm font-semibold whitespace-nowrap hover:opacity-90 transition-opacity"
                  >
                    <span>{article.repoLabel || 'View GitHub'}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </header>

          {article.hasSmartWealthPreview && <SmartWealthPreview />}

          <div className="flex flex-col gap-5 max-w-prose">
            {article.sections.map((section) => (
              <section key={section.heading} className="flex flex-col gap-3">
                <h2 className="font-display text-[22px] leading-[28px] font-semibold pt-2">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="font-body text-base leading-6 theme-muted text-pretty">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc pl-5 flex flex-col gap-1.5 font-body text-base leading-6 theme-muted">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
                {section.codeSnippet && (
                  <div className="rounded-xl border theme-border theme-surface overflow-hidden mt-1">
                    <div className="px-4 py-2 border-b theme-border font-mono text-xs theme-muted">
                      {section.codeSnippet.label}
                    </div>
                    <pre className="p-4 overflow-x-auto font-mono text-xs sm:text-[13px] leading-relaxed">
                      <code>{section.codeSnippet.code}</code>
                    </pre>
                  </div>
                )}
              </section>
            ))}
          </div>
        </article>

        {/* Right Sidebar: Article Metadata & Next Read */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-4">
          <section className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <h3 className="font-display text-lg font-semibold">Stack Used</h3>
            <div className="flex flex-wrap gap-1.5">
              {article.stackTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs whitespace-nowrap"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          <section className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-3">
            <span className="font-mono text-xs font-medium theme-primary-text">NEXT IN SERIES</span>
            <h3 className="font-display text-lg font-semibold leading-6 text-balance">
              {nextArticle.title}
            </h3>
            <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
              {nextArticle.summary}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('detail', nextArticle.slug)}
                className="inline-flex items-center gap-1.5 font-label text-sm font-semibold theme-primary-text hover:underline cursor-pointer"
              >
                <span>Read Next</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('blogs')}
                className="font-label text-sm font-semibold theme-muted hover:text-[var(--foreground)] cursor-pointer"
              >
                Browse All Articles
              </button>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
