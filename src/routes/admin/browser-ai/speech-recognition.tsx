import { createFileRoute } from '@tanstack/react-router';
import { Mic } from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIPlaceholder } from '@/src/components/admin/browser-ai-placeholder';

export const Route = createFileRoute('/admin/browser-ai/speech-recognition')({
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  head: () => ({
    meta: [
      { title: 'Speech Recognition · Browser AI · Admin' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: BrowserAISpeechRecognitionPage,
});

function BrowserAISpeechRecognitionPage() {
  return (
    <BrowserAIPlaceholder
      title="Speech Recognition"
      description="Transcribe microphone recordings or uploaded audio clips locally in the browser using Whisper models."
      icon={<Mic className="size-5" aria-hidden="true" />}
      comingSoon={false}
      recommendedModels="whisper-tiny-en, whisper-base-all, whisper-small-all"
    />
  );
}
