import { createFileRoute } from '@tanstack/react-router';
import { Languages } from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIPlaceholder } from '@/src/components/admin/browser-ai-placeholder';

export const Route = createFileRoute('/admin/browser-ai/translation')({
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  head: () => ({
    meta: [
      { title: 'Translation · Browser AI · Admin' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: BrowserAITranslationPage,
});

function BrowserAITranslationPage() {
  return (
    <BrowserAIPlaceholder
      title="Translation"
      description="Translate drafts, snippets, and interview notes across languages directly on-device."
      icon={<Languages className="size-5" aria-hidden="true" />}
      comingSoon
    />
  );
}
