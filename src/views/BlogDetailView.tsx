import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { allBlogs, type Blog } from 'content-collections';
import { MDXContent } from '@content-collections/mdx/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Share2,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { mdxComponents } from '../components/MdxComponents';
import { SmartWealthPreview } from '../components/SmartWealthPreview';
import { Badge } from '@/src/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/src/components/ui/breadcrumb';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { Separator } from '@/src/components/ui/separator';
import { usePortfolio } from '../context/PortfolioContext';

interface BlogDetailViewProps {
  article: Blog;
}

export function BlogDetailView({ article }: BlogDetailViewProps) {
  const { bookmarks, toggleBookmark } = usePortfolio();
  const [linkCopied, setLinkCopied] = useState(false);

  const nextArticle =
    allBlogs.find((a) => a.slug === article.nextSlug) ??
    allBlogs.find((a) => a.slug !== article.slug) ??
    article;

  const isSaved = bookmarks.includes(article.slug);

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}${article.canonicalPath}`;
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

    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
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
        <Card className="lg:col-span-8 rounded-[20px]">
          <CardHeader className="gap-4 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/blogs" className="inline-flex items-center gap-1.5">
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Blogs</span>
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="truncate max-w-[220px] sm:max-w-[320px]">
                      {article.title}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>

              <Badge variant="outline" className="font-mono text-chart-2">
                {article.kicker}
              </Badge>
            </div>

            <h1 className="font-heading text-[32px] leading-[40px] md:text-[42px] md:leading-[50px] font-bold tracking-[-0.5px] text-balance">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 rounded-full" alt={article.author} />
                <div>
                  <p className="text-sm font-semibold">{article.author}</p>
                  <p className="font-mono text-xs text-muted-foreground tabular-nums">
                    {article.readTime} · {article.views} impressions · {article.formattedDate}
                    {article.lastModifiedFormatted !== article.formattedDate
                      ? ` · Updated ${article.lastModifiedFormatted}`
                      : ''}
                  </p>
                </div>
              </div>

              {/* Key Actions Row */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant={isSaved ? 'secondary' : 'outline'}
                  onClick={() => toggleBookmark(article.slug)}
                  aria-pressed={isSaved}
                  className="font-semibold"
                >
                  <Bookmark
                    className={`size-4 text-chart-2 shrink-0 ${isSaved ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyLink}
                  className="font-semibold"
                >
                  {linkCopied ? (
                    <Check className="size-4 text-chart-2 shrink-0" aria-hidden="true" />
                  ) : (
                    <Share2 className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{linkCopied ? 'Copied!' : 'Copy Link'}</span>
                </Button>
                {article.repoUrl && (
                  <Button asChild className="font-semibold">
                    <a
                      href={article.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{article.repoLabel || 'View GitHub'}</span>
                      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </a>
                  </Button>
                )}
              </div>
            </div>

            <Separator />
          </CardHeader>

          <CardContent className="gap-6 md:px-8">
            {article.hasSmartWealthPreview && <SmartWealthPreview />}

            {/* Freeform MDX Content Body styled with @tailwindcss/typography */}
            <div className="prose prose-portfolio max-w-prose">
              <MDXContent code={article.mdx} components={mdxComponents} />
            </div>
          </CardContent>
        </Card>

        {/* Right Sidebar: Article Metadata & Next Read */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-4">
          <Card className="rounded-[20px]">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Stack Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {article.stackTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="font-mono">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[20px]">
            <CardHeader>
              <span className="font-mono text-xs font-medium text-chart-2">NEXT IN SERIES</span>
              <CardTitle className="text-lg font-semibold leading-6 text-balance">
                {nextArticle.title}
              </CardTitle>
              <CardDescription className="leading-[21px] text-pretty">
                {nextArticle.summary}
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex-wrap gap-3">
              <Button asChild size="sm" className="font-semibold">
                <Link to="/blogs/$slug" params={{ slug: nextArticle.slug }}>
                  <span>Read Next</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="sm" className="font-semibold">
                <Link to="/blogs">Browse All Articles</Link>
              </Button>
            </CardFooter>
          </Card>
        </aside>
      </div>
    </main>
  );
}
