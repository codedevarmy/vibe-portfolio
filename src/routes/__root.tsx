import { useState, type ReactNode } from 'react';
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { AlertTriangle, ChevronDown, Home, RefreshCw } from 'lucide-react';
import { Header } from '../components/Header';
import { PortfolioProvider } from '../context/PortfolioContext';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/src/components/ui/collapsible';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/src/components/ui/empty';
import { TooltipProvider } from '@/src/components/ui/tooltip';
import appCss from '../index.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Abhijit Karmakar — Full-Stack Developer Bento Portfolio' },
      {
        name: 'description',
        content:
          'Full-stack developer bento portfolio, technical writing explorer, article reader, and GitHub/LinkedIn activity analytics with live palette switching.',
      },
      {
        property: 'og:title',
        content: 'Abhijit Karmakar — Full-Stack Developer Bento Portfolio',
      },
      {
        property: 'og:description',
        content:
          'Full-stack developer bento portfolio, technical writing explorer, article reader, and GitHub/LinkedIn activity analytics with live palette switching.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400;500&display=swap',
      },
    ],
  }),
  component: RootComponent,
  errorComponent: RootErrorComponent,
  notFoundComponent: NotFoundView,
});

function RootComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <RootDocument>
      <TooltipProvider>
        <PortfolioProvider>
          <div className="min-h-screen bg-background text-foreground">
            {!isAdminRoute && <Header />}
            <Outlet />
          </div>
        </PortfolioProvider>
      </TooltipProvider>
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function sanitizePublicError(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'An unexpected error occurred.';

  return raw
    .replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted-connection]')
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [redacted]')
    .replace(/(api[_-]?key|secret|password|token)=[^\s&]+/gi, '$1=[redacted]')
    .slice(0, 320);
}

export function DefaultErrorView({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const safeMessage = sanitizePublicError(error);

  async function handleRetry() {
    reset();
    await router.invalidate();
  }

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
      <Card>
        <CardContent className="p-0">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Something went wrong</EmptyTitle>
              <EmptyDescription>
                We hit an unexpected error while loading this page. Try again or return to the overview.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="w-full max-w-md gap-4">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button onClick={handleRetry}>
                  <RefreshCw className="size-4" aria-hidden="true" />
                  <span>Try again</span>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/">
                    <Home className="size-4" aria-hidden="true" />
                    <span>Go to Overview</span>
                  </Link>
                </Button>
              </div>

              {import.meta.env.DEV && safeMessage ? (
                <Collapsible
                  open={detailsOpen}
                  onOpenChange={setDetailsOpen}
                  className="w-full text-left"
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mx-auto flex text-xs text-muted-foreground"
                    >
                      <span>{detailsOpen ? 'Hide details' : 'Show error details'}</span>
                      <ChevronDown
                        className={`size-3.5 transition-transform ${detailsOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2">
                    <pre className="rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs text-muted-foreground whitespace-pre-wrap break-words">
                      {safeMessage}
                    </pre>
                  </CollapsibleContent>
                </Collapsible>
              ) : null}
            </EmptyContent>
          </Empty>
        </CardContent>
      </Card>
    </main>
  );
}

export function RootErrorComponent(props: ErrorComponentProps) {
  return (
    <RootDocument>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground">
          <DefaultErrorView {...props} />
        </div>
      </TooltipProvider>
    </RootDocument>
  );
}

function NotFoundView() {
  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
      <Card>
        <CardContent className="p-0">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <span className="font-mono text-xs font-semibold">404</span>
              </EmptyMedia>
              <EmptyTitle>Page not found</EmptyTitle>
              <EmptyDescription>
                The route you requested does not exist. Head back to the overview or browse the articles.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <div className="flex items-center gap-3">
                <Button asChild>
                  <Link to="/">Go to Overview</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/blogs">Explore Blogs</Link>
                </Button>
              </div>
            </EmptyContent>
          </Empty>
        </CardContent>
      </Card>
    </main>
  );
}
