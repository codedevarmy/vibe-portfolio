import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { allBlogs } from 'content-collections';
import { ArrowRight, ArrowUpRight, Bookmark, Search } from 'lucide-react';
import { TOPIC_FILTERS, type TopicKey } from '../data/portfolioData';
import { SmartWealthPreview } from '../components/SmartWealthPreview';
import { usePortfolio } from '../context/PortfolioContext';

interface BlogsViewProps {
  topic: TopicKey;
  query: string;
  onTopicChange: (topic: TopicKey) => void;
  onQueryChange: (query: string) => void;
  onResetFilters: () => void;
}

export function BlogsView({
  topic: activeTopic,
  query,
  onTopicChange,
  onQueryChange,
  onResetFilters,
}: BlogsViewProps) {
  const { bookmarks } = usePortfolio();

  const sortedBlogs = useMemo(() => {
    return [...allBlogs].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.date.localeCompare(a.date);
    });
  }, []);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedBlogs.filter((article) => {
      const matchesTopic = activeTopic === 'all' || article.topics.includes(activeTopic);
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.footerTags.toLowerCase().includes(q) ||
        article.stackTags.some((t) => t.toLowerCase().includes(q)) ||
        article.topics.some((t) => t.includes(q));
      return matchesTopic && matchesQuery;
    });
  }, [sortedBlogs, activeTopic, query]);

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
      {/* Search, Filter & Explore Header Bento */}
      <section className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs font-medium theme-primary-text">
              ENGINEERING NOTES &amp; POSTS
            </span>
            <h1 className="font-display text-[32px] leading-[40px] font-bold tracking-[-0.25px] text-balance">
              Explore Articles
            </h1>
            <p className="font-body text-sm leading-[21px] theme-muted max-w-prose text-pretty">
              Technical write-ups on Next.js App Router, Generative AI, web accessibility, and
              full-stack architecture.
            </p>
          </div>

          <div className="w-full md:w-80 relative">
            <Search
              className="w-4 h-4 theme-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search articles, stacks..."
              aria-label="Search articles"
              className="w-full pl-10 pr-4 py-2 rounded-md theme-surface border theme-border font-body text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>
        </div>

        {/* Filter Chips Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t theme-border">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter articles by topic"
          >
            {TOPIC_FILTERS.map((topic) => {
              const selected = activeTopic === topic.key;
              const label =
                topic.key === 'all' ? `${topic.label} (${sortedBlogs.length})` : topic.label;
              return (
                <button
                  key={topic.key}
                  type="button"
                  onClick={() => onTopicChange(topic.key)}
                  aria-pressed={selected}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    selected
                      ? 'theme-primary-bg'
                      : 'theme-card-elevated border theme-border hover:border-[var(--primary)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-xs theme-muted tabular-nums">
            Showing {filteredArticles.length}{' '}
            {filteredArticles.length === 1 ? 'article' : 'articles'}
            {bookmarks.length > 0 ? ` · ${bookmarks.length} saved` : ''}
          </span>
        </div>
      </section>

      {/* Bento Grid of Articles */}
      {filteredArticles.length === 0 ? (
        <section className="theme-card border theme-border rounded-[20px] p-12 flex flex-col items-center justify-center gap-3 text-center">
          <p className="font-display text-lg font-semibold">No articles match your filter</p>
          <p className="font-body text-sm theme-muted">
            Try clearing your search query or switching to another topic.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-1 px-4 py-2 rounded-md theme-primary-bg font-label text-sm font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredArticles.map((article, index) => {
            const isSaved = bookmarks.includes(article.slug);
            const isFeaturedWide = article.featured && activeTopic === 'all' && !query.trim();

            if (isFeaturedWide) {
              return (
                <Link
                  key={article.slug}
                  to="/blogs/$slug"
                  params={{ slug: article.slug }}
                  className="md:col-span-2 theme-card theme-interactive border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-4 w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs font-medium theme-primary-text">
                        {article.categoryLabel}
                      </span>
                      <span className="font-mono text-xs theme-muted tabular-nums inline-flex items-center gap-1.5">
                        {isSaved && (
                          <Bookmark
                            className="w-3.5 h-3.5 theme-primary-text fill-current"
                            aria-label="Saved"
                          />
                        )}
                        <span>
                          {article.readTime} · {article.views} views
                        </span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-5">
                        <SmartWealthPreview compact />
                      </div>
                      <div className="sm:col-span-7 flex flex-col gap-2">
                        <h2 className="font-display text-[22px] leading-[28px] font-semibold text-balance">
                          {article.title}
                        </h2>
                        <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
                          {article.summary}
                        </p>
                      </div>
                    </div>
                  </div>

                  <footer className="w-full flex items-center justify-between gap-3 pt-3 border-t theme-border">
                    <span className="font-mono text-xs theme-muted">{article.footerTags}</span>
                    <span className="inline-flex items-center gap-1.5 font-label text-sm font-semibold theme-primary-text whitespace-nowrap">
                      <span>Read Article</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </span>
                  </footer>
                </Link>
              );
            }

            const accentClass = index % 2 === 0 ? 'theme-primary-text' : 'theme-secondary-text';

            return (
              <Link
                key={article.slug}
                to="/blogs/$slug"
                params={{ slug: article.slug }}
                className="md:col-span-1 theme-card theme-interactive border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-xs font-medium ${accentClass}`}>
                      {article.categoryLabel.replace('FEATURED · ', '')}
                    </span>
                    <span className="font-mono text-xs theme-muted tabular-nums inline-flex items-center gap-1.5">
                      {isSaved && (
                        <Bookmark
                          className="w-3.5 h-3.5 theme-primary-text fill-current"
                          aria-label="Saved"
                        />
                      )}
                      <span>{article.views} views</span>
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold leading-6 text-balance">
                    {article.title}
                  </h2>
                  <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
                    {article.summary}
                  </p>
                </div>
                <footer className="w-full flex items-center justify-between pt-3 border-t theme-border">
                  <span className="font-mono text-xs theme-muted">{article.footerTags}</span>
                  <ArrowUpRight className="w-4 h-4 theme-primary-text shrink-0" aria-hidden="true" />
                </footer>
              </Link>
            );
          })}
        </section>
      )}
    </main>
  );
}
