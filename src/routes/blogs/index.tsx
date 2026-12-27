import { createFileRoute } from '@tanstack/react-router';
import { BlogsView } from '../../views/BlogsView';
import type { TopicKey } from '../../data/portfolioData';

const VALID_TOPICS: TopicKey[] = ['all', 'genai', 'nextjs', 'a11y', 'backend'];

export interface BlogsSearch {
  topic?: TopicKey;
  q?: string;
}

export const Route = createFileRoute('/blogs/')({
  validateSearch: (search: Record<string, unknown>): BlogsSearch => {
    const rawTopic = typeof search.topic === 'string' ? search.topic : undefined;
    const topic =
      rawTopic && VALID_TOPICS.includes(rawTopic as TopicKey)
        ? (rawTopic as TopicKey)
        : undefined;
    const q = typeof search.q === 'string' && search.q.trim() ? search.q : undefined;
    return { topic, q };
  },
  head: () => ({
    meta: [
      { title: 'Blogs & Writing — Abhijit Karmakar' },
      {
        name: 'description',
        content:
          'Technical write-ups on Next.js App Router, Generative AI, web accessibility, and full-stack architecture.',
      },
      { property: 'og:title', content: 'Blogs & Writing — Abhijit Karmakar' },
      {
        property: 'og:description',
        content:
          'Technical write-ups on Next.js App Router, Generative AI, web accessibility, and full-stack architecture.',
      },
      { property: 'og:type', content: 'website' },
    ],
  }),
  component: BlogsRouteComponent,
});

function BlogsRouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <BlogsView
      topic={search.topic ?? 'all'}
      query={search.q ?? ''}
      onTopicChange={(nextTopic) =>
        navigate({
          search: (prev) => ({
            ...prev,
            topic: nextTopic === 'all' ? undefined : nextTopic,
          }),
          replace: true,
        })
      }
      onQueryChange={(nextQuery) =>
        navigate({
          search: (prev) => ({
            ...prev,
            q: nextQuery.trim() ? nextQuery : undefined,
          }),
          replace: true,
        })
      }
      onResetFilters={() =>
        navigate({
          search: {},
          replace: true,
        })
      }
    />
  );
}
