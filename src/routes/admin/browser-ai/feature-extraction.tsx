import { createFileRoute } from '@tanstack/react-router';
import { Binary } from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIPlaceholder } from '@/src/components/admin/browser-ai-placeholder';

export const Route = createFileRoute('/admin/browser-ai/feature-extraction')({
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  head: () => ({
    meta: [
      { title: 'Feature Extraction · Browser AI · Admin' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: BrowserAIFeatureExtractionPage,
});

function BrowserAIFeatureExtractionPage() {
  return (
    <BrowserAIPlaceholder
      title="Feature Extraction"
      description="Generate dense vector embeddings locally for semantic search, clustering, and similarity experiments."
      icon={<Binary className="size-5" aria-hidden="true" />}
      comingSoon
      recommendedModels="snowflake-arctic-embed-s, snowflake-arctic-embed-m"
    />
  );
}
