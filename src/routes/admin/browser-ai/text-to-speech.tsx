import { createFileRoute } from '@tanstack/react-router';
import { Volume2 } from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIPlaceholder } from '@/src/components/admin/browser-ai-placeholder';

export const Route = createFileRoute('/admin/browser-ai/text-to-speech')({
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  head: () => ({
    meta: [
      { title: 'Text-to-Speech · Browser AI · Admin' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: BrowserAITextToSpeechPage,
});

function BrowserAITextToSpeechPage() {
  return (
    <BrowserAIPlaceholder
      title="Text-to-Speech"
      description="Synthesize natural speech from text entirely on-device without sending audio requests to a backend server."
      icon={<Volume2 className="size-5" aria-hidden="true" />}
      comingSoon={false}
      recommendedModels="kokoro-tts"
    />
  );
}
