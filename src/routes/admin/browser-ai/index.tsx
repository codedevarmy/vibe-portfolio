import { createFileRoute } from '@tanstack/react-router';
import { Cpu, FlaskConical, HardDrive, Sparkles } from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIToolbar } from '@/src/components/admin/browser-ai-toolbar';
import { Badge } from '@/src/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/src/components/ui/code-block';
import { useBrowserAI } from '@/src/context/BrowserAIContext';

export const Route = createFileRoute('/admin/browser-ai/')({
  head: () => ({
    meta: [
      { title: 'Browser AI — Private Workspace' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: BrowserAIPage,
});

function BrowserAIPage() {
  const { gpuStatus, selectedModel, loadedModelId, loadedWithWorker, useWorker } =
    useBrowserAI();

  const quickStartSnippet = `import { BrowserAI } from '@browserai/browserai';

const browserAI = new BrowserAI();

async function quickStart() {
  await browserAI.loadModel('${selectedModel.id}', {
    useWorker: ${useWorker},
  });
  const response = await browserAI.generateText('Hello, BrowserAI!', {
    useWorker: ${useWorker},
  });
  console.log(response.choices[0].message.content);
}`;

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-5xl w-full mx-auto">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
            Experiments
          </span>
          <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-wider">
            @browserai/browserai installed
          </Badge>
          <Badge
            variant={
              gpuStatus === 'supported'
                ? 'default'
                : gpuStatus === 'unavailable'
                  ? 'destructive'
                  : 'secondary'
            }
            className="font-mono text-[10px] uppercase tracking-wider"
          >
            {gpuStatus === 'checking'
              ? 'Checking WebGPU...'
              : gpuStatus === 'supported'
                ? 'WebGPU available'
                : 'WebGPU unavailable'}
          </Badge>
        </div>
        <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
          Browser AI
        </h2>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Sandbox route prepared for running client-side models with{' '}
          <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
            @browserai/browserai
          </code>{' '}
          directly in the browser via WebGPU.
        </p>
      </div>

      {/* Shared Model Selector, Global Progress Tracker & Mapped Error Alert */}
      <BrowserAIToolbar />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <FlaskConical className="size-4 text-chart-2" aria-hidden="true" />
              Package Ready
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground leading-relaxed">
            <code className="font-mono text-foreground">@browserai/browserai</code> is loaded
            dynamically on the client via a shared context across every Browser AI page.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Cpu className="size-4 text-chart-2" aria-hidden="true" />
              WebGPU Runtime
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground leading-relaxed">
            {gpuStatus === 'checking' && 'Detecting browser WebGPU support...'}
            {gpuStatus === 'supported' &&
              'This browser exposes navigator.gpu and is ready for local WebGPU inference.'}
            {gpuStatus === 'unavailable' &&
              'navigator.gpu was not detected in this browser. Switch to Chrome/Edge Canary for WebGPU experiments.'}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <HardDrive className="size-4 text-chart-2" aria-hidden="true" />
              {loadedModelId ? 'Model Loaded' : 'No Model Loaded'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground leading-relaxed">
            {loadedModelId ? (
              <>
                <code className="font-mono text-foreground">{loadedModelId}</code> is active in
                memory ({loadedWithWorker ? 'Web Worker' : 'main thread'}) and cached locally in
                the browser Cache API.
              </>
            ) : (
              <>
                Selected <code className="font-mono text-foreground">{selectedModel.id}</code> (
                {selectedModel.memory}). Once loaded, it stays active in memory across Browser AI
                pages and is cached locally in the browser Cache API.
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="size-4 text-chart-2" aria-hidden="true" />
            Quick Start Snippet
          </CardTitle>
          <CardDescription>
            Reference snippet updated for{' '}
            <code className="font-mono text-xs">{selectedModel.id}</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CodeBlock size="sm">
            <CodeBlockHeader>
              <CodeBlockTitle>browser-ai.ts</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={quickStartSnippet} />
              </CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent wrap>{quickStartSnippet}</CodeBlockContent>
          </CodeBlock>
        </CardContent>
      </Card>
    </main>
  );
}
