import { createFileRoute } from '@tanstack/react-router';
import { Tags } from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIPlaceholder } from '@/src/components/admin/browser-ai-placeholder';

export const Route = createFileRoute('/admin/browser-ai/text-classification')({
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  head: () => ({
    meta: [
      { title: 'Text Classification · Browser AI · Admin' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: BrowserAITextClassificationPage,
});

function BrowserAITextClassificationPage() {
  return (
    <BrowserAIPlaceholder
      title="Text Classification"
      description="Categorize text, detect sentiment, and assign tags locally in the browser."
      icon={<Tags className="size-5" aria-hidden="true" />}
      comingSoon
    />
  );
}
