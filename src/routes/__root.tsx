import type { ReactNode } from 'react';
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouterState,
} from '@tanstack/react-router';
import { Header } from '../components/Header';
import { PortfolioProvider } from '../context/PortfolioContext';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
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
