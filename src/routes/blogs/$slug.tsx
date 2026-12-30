import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { allBlogs } from 'content-collections';
import { BlogDetailView } from '../../views/BlogDetailView';

export const Route = createFileRoute('/blogs/$slug')({
  loader: ({ params }) => {
    const article = allBlogs.find((a) => a.slug === params.slug);
    if (!article) {
      throw notFound();
    }
    return article;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: 'Article — Abhijit Karmakar' }],
      };
    }

    const previewImage = loaderData.cover || loaderData.ogImage;

    return {
      meta: [
        { title: loaderData.seoTitle },
        { name: 'description', content: loaderData.seoDescription },
        { name: 'keywords', content: loaderData.keywords.join(', ') },
        { name: 'author', content: loaderData.author },
        { property: 'og:title', content: loaderData.seoTitle },
        { property: 'og:description', content: loaderData.seoDescription },
        { property: 'og:type', content: 'article' },
        { property: 'article:published_time', content: loaderData.date },
        { property: 'article:modified_time', content: loaderData.lastModified },
        { property: 'article:author', content: loaderData.author },
        ...(previewImage ? [{ property: 'og:image', content: previewImage }] : []),
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: loaderData.seoTitle },
        { name: 'twitter:description', content: loaderData.seoDescription },
        ...(previewImage ? [{ name: 'twitter:image', content: previewImage }] : []),
      ],
    };
  },
  notFoundComponent: ArticleNotFound,
  component: BlogDetailRouteComponent,
});

function BlogDetailRouteComponent() {
  const article = Route.useLoaderData();
  return <BlogDetailView article={article} />;
}

function ArticleNotFound() {
  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
      <section className="theme-card border theme-border rounded-[20px] p-10 flex flex-col items-center text-center gap-3">
        <span className="font-mono text-xs font-medium theme-primary-text">ARTICLE NOT FOUND</span>
        <h1 className="font-display text-2xl font-bold">We could not find that article</h1>
        <p className="font-body text-sm theme-muted">
          It may have been renamed or removed. Browse all available engineering notes below.
        </p>
        <Link
          to="/blogs"
          className="mt-2 px-4 py-2 rounded-md theme-primary-bg font-label text-sm font-semibold"
        >
          Back to Blogs
        </Link>
      </section>
    </main>
  );
}
