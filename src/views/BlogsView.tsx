import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { allBlogs } from 'content-collections';
import { ArrowRight, ArrowUpRight, Bookmark, FileSearch, Search } from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/src/components/ui/empty';
import { Input } from '@/src/components/ui/input';
import { Separator } from '@/src/components/ui/separator';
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
      <Card className="rounded-[20px]">
        <CardContent className="gap-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs font-medium text-chart-2">
                ENGINEERING NOTES &amp; POSTS
              </span>
              <h1 className="font-heading text-[32px] leading-[40px] font-bold tracking-[-0.25px] text-balance">
                Explore Articles
              </h1>
              <p className="text-sm leading-[21px] text-muted-foreground max-w-prose text-pretty">
                Technical write-ups on Next.js App Router, Generative AI, web accessibility, and
                full-stack architecture.
              </p>
            </div>

            <div className="w-full md:w-80 relative">
              <Search
                className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search articles, stacks..."
                aria-label="Search articles"
                className="pl-9"
              />
            </div>
          </div>

          <Separator />

          {/* Filter Chips Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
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
                  <Button
                    key={topic.key}
                    type="button"
                    size="sm"
                    variant={selected ? 'default' : 'outline'}
                    onClick={() => onTopicChange(topic.key)}
                    aria-pressed={selected}
                    className="rounded-full font-mono text-xs"
                  >
                    {label}
                  </Button>
                );
              })}
            </div>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              Showing {filteredArticles.length}{' '}
              {filteredArticles.length === 1 ? 'article' : 'articles'}
              {bookmarks.length > 0 ? ` · ${bookmarks.length} saved` : ''}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Bento Grid of Articles */}
      {filteredArticles.length === 0 ? (
        <Card className="rounded-[20px]">
          <CardContent className="p-0">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileSearch aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No articles match your filter</EmptyTitle>
                <EmptyDescription>
                  Try clearing your search query or switching to another topic.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button type="button" onClick={onResetFilters}>
                  Reset filters
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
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
                  className="md:col-span-2 block rounded-[20px] focus-visible:outline-2"
                >
                  <Card className="h-full rounded-[20px] theme-interactive hover:ring-primary/50 justify-between">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                        <Badge variant="outline" className="font-mono text-chart-2">
                          {article.categoryLabel}
                        </Badge>
                        <span className="font-mono text-xs text-muted-foreground tabular-nums inline-flex items-center gap-1.5">
                          {isSaved && (
                            <Bookmark
                              className="w-3.5 h-3.5 text-chart-2 fill-current"
                              aria-label="Saved"
                            />
                          )}
                          <span>
                            {article.readTime} · {article.views} views
                          </span>
                        </span>
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        <div className="sm:col-span-5">
                          <SmartWealthPreview compact />
                        </div>
                        <div className="sm:col-span-7 flex flex-col gap-2">
                          <h2 className="font-heading text-[22px] leading-[28px] font-semibold text-balance">
                            {article.title}
                          </h2>
                          <p className="text-sm leading-[21px] text-muted-foreground text-pretty">
                            {article.summary}
                          </p>
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="border-t border-border justify-between gap-3">
                      <span className="font-mono text-xs text-muted-foreground">
                        {article.footerTags}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-chart-2 whitespace-nowrap">
                        <span>Read Article</span>
                        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </span>
                    </CardFooter>
                  </Card>
                </Link>
              );
            }

            const accentClass = index % 2 === 0 ? 'text-chart-2' : 'text-muted-foreground';

            return (
              <Link
                key={article.slug}
                to="/blogs/$slug"
                params={{ slug: article.slug }}
                className="md:col-span-1 block rounded-[20px] focus-visible:outline-2"
              >
                <Card className="h-full rounded-[20px] theme-interactive hover:ring-primary/50 justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className={`font-mono text-xs font-medium ${accentClass}`}>
                        {article.categoryLabel.replace('FEATURED · ', '')}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums inline-flex items-center gap-1.5">
                        {isSaved && (
                          <Bookmark
                            className="w-3.5 h-3.5 text-chart-2 fill-current"
                            aria-label="Saved"
                          />
                        )}
                        <span>{article.views} views</span>
                      </span>
                    </div>
                    <CardTitle className="text-lg font-semibold leading-6 text-balance mt-1">
                      {article.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <p className="text-sm leading-[21px] text-muted-foreground text-pretty">
                      {article.summary}
                    </p>
                  </CardContent>

                  <CardFooter className="border-t border-border justify-between">
                    <span className="font-mono text-xs text-muted-foreground">
                      {article.footerTags}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-chart-2 shrink-0" aria-hidden="true" />
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </section>
      )}
    </main>
  );
}
