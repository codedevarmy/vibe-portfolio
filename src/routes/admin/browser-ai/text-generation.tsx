import { useState, type KeyboardEvent } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import {
  AlertTriangle,
  Check,
  Copy,
  Cpu,
  MessageSquareText,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { BrowserAIToolbar } from '@/src/components/admin/browser-ai-toolbar';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/src/components/ui/empty';
import { Field, FieldDescription, FieldLabel } from '@/src/components/ui/field';
import { Slider } from '@/src/components/ui/slider';
import { Spinner } from '@/src/components/ui/spinner';
import { Switch } from '@/src/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/components/ui/table';
import { Textarea } from '@/src/components/ui/textarea';
import {
  BROWSER_AI_ERROR_GUIDE,
  useBrowserAI,
  type TextGenerationResult,
} from '@/src/context/BrowserAIContext';

export const Route = createFileRoute('/admin/browser-ai/text-generation')({
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  head: () => ({
    meta: [
      { title: 'Text Generation · Browser AI · Admin' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: BrowserAITextGenerationPage,
});

const SAMPLE_PROMPTS = [
  'What is machine learning?',
  'Write a short story about AI helping a city gardener.',
  'Explain WebGPU to a frontend developer in 3 bullet points.',
];

function BrowserAITextGenerationPage() {
  const {
    gpuStatus,
    selectedModel,
    setSelectedModelId,
    loadedModelId,
    loadedWithWorker,
    useWorker,
    setUseWorker,
    isLoading,
    isGenerating,
    generateText,
  } = useBrowserAI();

  const [prompt, setPrompt] = useState('What is machine learning?');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(300);
  const [topP, setTopP] = useState(0.95);
  const [result, setResult] = useState<TextGenerationResult | null>(null);
  const [copied, setCopied] = useState(false);

  const isTextModelSelected = selectedModel.category === 'Text Generation';
  const busy = isLoading || isGenerating;
  const needsReloadForWorker =
    loadedModelId === selectedModel.id && loadedWithWorker !== useWorker;

  const handleGenerate = async () => {
    if (!prompt.trim() || busy || !isTextModelSelected) return;
    try {
      const response = await generateText(prompt, {
        useWorker,
        temperature,
        maxTokens,
        topP,
        systemPrompt,
      });
      setResult(response);
      setCopied(false);
    } catch {
      // Mapped error is surfaced in BrowserAIToolbar above
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void handleGenerate();
    }
  };

  const handleCopy = async () => {
    if (!result?.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleReset = () => {
    setPrompt('');
    setResult(null);
    setCopied(false);
  };

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-5xl w-full mx-auto">
      {/* Page Heading */}
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
            Browser AI
          </span>
          <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-wider">
            Text Generation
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
          Text Generation
        </h2>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Generate human-like responses, stories, and code locally in your browser with{' '}
          <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
            @browserai/browserai
          </code>
          .
        </p>
      </div>

      {/* Shared Model Selector, Global Progress Tracker & Mapped Error Alert */}
      <BrowserAIToolbar />

      {/* Category mismatch guard */}
      {!isTextModelSelected && (
        <Alert>
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Select a text generation model</AlertTitle>
          <AlertDescription>
            Currently selected <code className="font-mono text-xs">{selectedModel.id}</code> is a{' '}
            {selectedModel.category.toLowerCase()} model. Switch to a text generation model to run
            prompts here.
          </AlertDescription>
          <AlertAction>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSelectedModelId('llama-3.2-1b-instruct')}
              disabled={busy}
            >
              Use Llama 3.2 1B
            </Button>
          </AlertAction>
        </Alert>
      )}

      {/* Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Prompt Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="size-4 text-chart-2" aria-hidden="true" />
                Prompt
              </CardTitle>
              <CardDescription>
                Enter a prompt below. If the selected model is not loaded yet, it loads
                automatically with up to 3 retry attempts.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((sample) => (
                  <Button
                    key={sample}
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={busy}
                    onClick={() => setPrompt(sample)}
                  >
                    {sample}
                  </Button>
                ))}
              </div>

              <Field>
                <FieldLabel htmlFor="browser-ai-prompt">Your Prompt</FieldLabel>
                <Textarea
                  id="browser-ai-prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="What is machine learning?"
                  rows={5}
                  disabled={busy}
                  className="resize-y"
                />
                <FieldDescription>
                  Press <code className="font-mono text-[11px]">Ctrl/Cmd + Enter</code> to
                  generate.
                </FieldDescription>
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => void handleGenerate()}
                    disabled={
                      busy ||
                      !prompt.trim() ||
                      !isTextModelSelected ||
                      gpuStatus === 'unavailable'
                    }
                  >
                    {isLoading ? (
                      <>
                        <Spinner className="size-4" />
                        <span>Loading model…</span>
                      </>
                    ) : isGenerating ? (
                      <>
                        <Spinner className="size-4" />
                        <span>Generating…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="size-4" aria-hidden="true" />
                        <span>Generate Text</span>
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    disabled={busy || (!prompt && !result)}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    <span>Clear</span>
                  </Button>
                </div>

                {needsReloadForWorker && (
                  <span className="text-[11px] text-muted-foreground">
                    Worker setting changed — model will reload on next run.
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Response Card */}
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div className="flex flex-col gap-1">
                <CardTitle className="text-base">Response</CardTitle>
                <CardDescription>
                  {result
                    ? `Generated by ${result.modelId} in ${(result.durationMs / 1000).toFixed(2)}s`
                    : 'Model output will appear here after generation.'}
                </CardDescription>
              </div>

              {result && (
                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant="outline"
                    className="font-mono text-[10px] uppercase tracking-wider"
                  >
                    {result.usedWorker ? 'Worker' : 'Main thread'}
                  </Badge>
                  <Button type="button" variant="outline" size="xs" onClick={() => void handleCopy()}>
                    {copied ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {isGenerating ? (
                <div className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 p-6 text-sm text-muted-foreground">
                  <Spinner className="size-4 text-chart-2" />
                  <span>
                    Generating response locally
                    {useWorker ? ' inside a Web Worker' : ' on the main thread'}…
                  </span>
                </div>
              ) : result ? (
                <div className="flex flex-col gap-3">
                  <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {result.text}
                  </div>
                  {result.usage && (
                    <div className="flex flex-wrap gap-2 text-[11px] font-mono text-muted-foreground">
                      {result.usage.promptTokens !== undefined && (
                        <span>Prompt: {result.usage.promptTokens} tokens</span>
                      )}
                      {result.usage.completionTokens !== undefined && (
                        <span>Output: {result.usage.completionTokens} tokens</span>
                      )}
                      {result.usage.totalTokens !== undefined && (
                        <span>Total: {result.usage.totalTokens} tokens</span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <Empty className="border-0 py-8">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <MessageSquareText className="size-5" aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle>No response yet</EmptyTitle>
                    <EmptyDescription>
                      Pick a prompt and click Generate Text to run inference right inside your
                      browser.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Settings Sidebar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Cpu className="size-4 text-chart-2" aria-hidden="true" />
              Generation Options
            </CardTitle>
            <CardDescription>
              Tune inference behavior and Web Worker execution.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {/* Web Worker Support */}
            <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="browser-ai-use-worker"
                  className="text-sm font-medium leading-none cursor-pointer"
                >
                  Web Worker Support
                </label>
                <p className="text-xs text-muted-foreground leading-snug">
                  Passes <code className="font-mono text-[11px]">useWorker: true</code> to avoid
                  blocking the main thread during generation.
                </p>
              </div>
              <Switch
                id="browser-ai-use-worker"
                checked={useWorker}
                onCheckedChange={setUseWorker}
                disabled={busy}
              />
            </div>

            {/* System Prompt */}
            <Field>
              <FieldLabel htmlFor="browser-ai-system-prompt">
                System Prompt (optional)
              </FieldLabel>
              <Textarea
                id="browser-ai-system-prompt"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="You are a concise, helpful assistant."
                rows={3}
                disabled={busy}
              />
            </Field>

            {/* Temperature */}
            <Field>
              <div className="flex items-center justify-between text-sm">
                <FieldLabel htmlFor="browser-ai-temperature">Temperature</FieldLabel>
                <span className="font-mono text-xs text-chart-2">{temperature.toFixed(2)}</span>
              </div>
              <Slider
                id="browser-ai-temperature"
                value={[temperature]}
                onValueChange={([value]) => setTemperature(value ?? 0.7)}
                min={0}
                max={1.5}
                step={0.05}
                disabled={busy}
              />
              <FieldDescription>
                Lower values are more focused; higher values are more creative.
              </FieldDescription>
            </Field>

            {/* Max Tokens */}
            <Field>
              <div className="flex items-center justify-between text-sm">
                <FieldLabel htmlFor="browser-ai-max-tokens">Max Tokens</FieldLabel>
                <span className="font-mono text-xs text-chart-2">{maxTokens}</span>
              </div>
              <Slider
                id="browser-ai-max-tokens"
                value={[maxTokens]}
                onValueChange={([value]) => setMaxTokens(value ?? 300)}
                min={64}
                max={1024}
                step={32}
                disabled={busy}
              />
              <FieldDescription>
                Lower this if you hit a generation timeout.
              </FieldDescription>
            </Field>

            {/* Top-P */}
            <Field>
              <div className="flex items-center justify-between text-sm">
                <FieldLabel htmlFor="browser-ai-top-p">Top-P</FieldLabel>
                <span className="font-mono text-xs text-chart-2">{topP.toFixed(2)}</span>
              </div>
              <Slider
                id="browser-ai-top-p"
                value={[topP]}
                onValueChange={([value]) => setTopP(value ?? 0.95)}
                min={0.1}
                max={1}
                step={0.05}
                disabled={busy}
              />
            </Field>
          </CardContent>
        </Card>
      </div>

      {/* Mapped Error Reference Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Troubleshooting &amp; Error Mapping</CardTitle>
          <CardDescription>
            Common Browser AI errors are automatically mapped to actionable guidance above.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Error</TableHead>
                <TableHead>Cause</TableHead>
                <TableHead>Solution</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {BROWSER_AI_ERROR_GUIDE.map((row) => (
                <TableRow key={row.error}>
                  <TableCell className="font-medium whitespace-normal">{row.error}</TableCell>
                  <TableCell className="text-muted-foreground whitespace-normal">
                    {row.cause}
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-normal">
                    {row.solution}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
