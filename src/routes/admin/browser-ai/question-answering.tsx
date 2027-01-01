import { createFileRoute } from '@tanstack/react-router';
import { HelpCircle } from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIPlaceholder } from '@/src/components/admin/browser-ai-placeholder';

export const Route = createFileRoute('/admin/browser-ai/question-answering')({
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  head: () => ({
    meta: [
      { title: 'Question Answering · Browser AI · Admin' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: BrowserAIQuestionAnsweringPage,
});

function BrowserAIQuestionAnsweringPage() {
  return (
    <BrowserAIPlaceholder
      title="Question Answering"
      description="Ask targeted questions against local passages and documents without leaving the browser."
      icon={<HelpCircle className="size-5" aria-hidden="true" />}
      comingSoon
    />
  );
}
