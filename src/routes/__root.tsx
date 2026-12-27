import type { ReactNode } from 'react';
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from '@tanstack/react-router';
import { Header } from '../components/Header';
import { PortfolioProvider } from '../context/PortfolioContext';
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
        href: 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Red+Hat+Display:wght@600;700&family=Source+Code+Pro:wght@400;500&display=swap',
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundView,
});

function RootComponent() {
  return (
    <RootDocument>
      <PortfolioProvider>
        <div className="min-h-screen theme-surface">
          <Header />
          <Outlet />
        </div>
      </PortfolioProvider>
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
      <section className="theme-card border theme-border rounded-[20px] p-10 flex flex-col items-center text-center gap-3">
        <span className="font-mono text-xs font-medium theme-primary-text">404</span>
        <h1 className="font-display text-3xl font-bold">Page not found</h1>
        <p className="font-body text-sm theme-muted max-w-md">
          The route you requested does not exist. Head back to the overview or browse the articles.
        </p>
        <div className="flex items-center gap-3 mt-2">
          <Link
            to="/"
            className="px-4 py-2 rounded-md theme-primary-bg font-label text-sm font-semibold"
          >
            Go to Overview
          </Link>
          <Link
            to="/blogs"
            className="px-4 py-2 rounded-md theme-card-elevated border theme-border font-label text-sm font-semibold hover:border-[var(--primary)] transition-colors"
          >
            Explore Blogs
          </Link>
        </div>
      </section>
    </main>
  );
}
