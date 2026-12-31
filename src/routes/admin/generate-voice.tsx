import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileAudio2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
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
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/src/components/ui/code-block';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/src/components/ui/field';
import { Input } from '@/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { Spinner } from '@/src/components/ui/spinner';
import { Switch } from '@/src/components/ui/switch';
import { Textarea } from '@/src/components/ui/textarea';
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/src/components/ui/trace';
import {
  deleteVoiceProfileFn,
  generateVoiceProfileFn,
  getContentMakerMetaFn,
  listVoiceProfilesFn,
  type VoiceProfileEntry,
} from '@/src/server/content-maker';

import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';

export const Route = createFileRoute('/admin/generate-voice')({
  loader: async () => {
    const [meta, voices] = await Promise.all([
      getContentMakerMetaFn(),
      listVoiceProfilesFn(),
    ]);
    return { meta, voices };
  },
  head: () => ({
    meta: [
      { title: 'Generate Voice — Content Maker' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: GenerateVoicePage,
});

function GenerateVoicePage() {
  const { meta, voices: initialVoices } = Route.useLoaderData();

  const [voices, setVoices] = useState<VoiceProfileEntry[]>(initialVoices);
  const [selectedFile, setSelectedFile] = useState<string>(initialVoices[0]?.fileName ?? '');

  const [profileName, setProfileName] = useState('');
  const [useLocalBlogs, setUseLocalBlogs] = useState(true);
  const [extraSamples, setExtraSamples] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>(meta.defaultModel);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<(VoiceProfileEntry & { sampleCount: number }) | null>(
    null
  );

  const selectedProfile = voices.find((v) => v.fileName === selectedFile) ?? null;

  async function handleGenerate(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setIsGenerating(true);
    try {
      const created = await generateVoiceProfileFn({
        data: {
          profileName: profileName.trim() || undefined,
          useLocalBlogs,
          extraSamples: extraSamples.trim() || undefined,
          model: selectedModel,
        },
      });
      setLastSaved(created);
      setVoices((prev) => [created, ...prev.filter((v) => v.fileName !== created.fileName)]);
      setSelectedFile(created.fileName);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to generate voice profile.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleDelete(fileName: string) {
    setErrorMessage(null);
    try {
      await deleteVoiceProfileFn({ data: { fileName } });
      setVoices((prev) => {
        const next = prev.filter((v) => v.fileName !== fileName);
        if (selectedFile === fileName) {
          setSelectedFile(next[0]?.fileName ?? '');
        }
        return next;
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete voice profile.');
    }
  }

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-6xl w-full mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
              Content Maker · Step 2
            </span>
            <Badge
              variant={meta.providers.gemini ? 'outline' : 'destructive'}
              className="font-mono text-[10px] uppercase tracking-wider"
            >
              {meta.providers.gemini ? 'Gemini ready' : 'GEMINI_API_KEY unset'}
            </Badge>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            Generate Voice Profile
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Analyze your existing writing to generate a reusable markdown style guide saved under{' '}
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
              public/voices/
            </code>
            . Reuse it in Write Article so every draft matches your natural tone.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link to="/admin/write-article">
            <span>Write Article</span>
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      {!meta.providers.gemini && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Gemini credential missing</AlertTitle>
          <AlertDescription>
            Configure <code className="font-mono text-xs">GEMINI_API_KEY</code> on the server to
            analyze writing samples.
          </AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Voice generator error</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Analyze Writing Style</CardTitle>
            <CardDescription>
              Discovers up to 20 posts from <code className="font-mono text-xs">content/blogs/</code>{' '}
              plus any extra samples you paste below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="flex flex-col gap-5">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="voice-name">Profile filename (optional)</FieldLabel>
                  <Input
                    id="voice-name"
                    placeholder="e.g. abhijit-technical-voice"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                  <FieldDescription>
                    Defaults to <code className="font-mono text-xs">voice-YYYY-MM-DD.md</code> inside{' '}
                    <code className="font-mono text-xs">public/voices/</code>.
                  </FieldDescription>
                </Field>

                <div className="flex items-center justify-between rounded-md border border-input px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium">Scan local blog posts</p>
                    <p className="text-xs text-muted-foreground">
                      {meta.blogSampleCount} MDX article{meta.blogSampleCount === 1 ? '' : 's'} found in{' '}
                      <code className="font-mono text-xs">content/blogs/</code>
                    </p>
                  </div>
                  <Switch checked={useLocalBlogs} onCheckedChange={setUseLocalBlogs} />
                </div>

                <Field>
                  <FieldLabel htmlFor="voice-samples">Extra writing samples (optional)</FieldLabel>
                  <Textarea
                    id="voice-samples"
                    rows={5}
                    placeholder="Paste 1–3 representative paragraphs from your articles, newsletters, or docs..."
                    value={extraSamples}
                    onChange={(e) => setExtraSamples(e.target.value)}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="voice-model">Gemini model</FieldLabel>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger id="voice-model" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {meta.geminiModels.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>

              <Trace>
                <TraceLine status={isGenerating ? 'running' : undefined}>
                  <TraceIcon>
                    {lastSaved ? (
                      <CheckCircle2 className="size-4 text-chart-2" />
                    ) : (
                      <Sparkles className="size-4 text-muted-foreground" />
                    )}
                  </TraceIcon>
                  <TraceTitle>
                    {isGenerating
                      ? 'Analyzing tone, pacing & lexicon...'
                      : lastSaved
                        ? `Saved ${lastSaved.relativePath}`
                        : 'Ready to generate voice profile'}
                  </TraceTitle>
                  {lastSaved && (
                    <TraceDescription>{lastSaved.sampleCount} samples</TraceDescription>
                  )}
                </TraceLine>
              </Trace>

              <Button type="submit" disabled={isGenerating || (!useLocalBlogs && !extraSamples.trim())}>
                {isGenerating ? <Spinner /> : <Sparkles className="size-4" />}
                <span>{isGenerating ? 'Generating profile...' : 'Generate & Save Voice'}</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileAudio2 className="size-4 text-chart-2" />
                <span>Saved Voice Profiles</span>
              </CardTitle>
              <CardDescription>
                {voices.length} file{voices.length === 1 ? '' : 's'} in{' '}
                <code className="font-mono text-xs">public/voices/</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {voices.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">
                  No voice profiles generated yet. Run the analyzer on the left to save one.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {voices.map((v) => (
                    <div
                      key={v.fileName}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs ${
                        selectedFile === v.fileName
                          ? 'border-primary bg-muted font-medium'
                          : 'border-border'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedFile(v.fileName)}
                        className="font-mono"
                      >
                        {v.fileName}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${v.fileName}`}
                        onClick={() => void handleDelete(v.fileName)}
                        className="text-muted-foreground hover:text-destructive ml-1"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {selectedProfile && (
                <CodeBlock size="sm">
                  <CodeBlockHeader>
                    <CodeBlockTitle>{selectedProfile.relativePath}</CodeBlockTitle>
                    <CodeBlockActions>
                      <CodeBlockCopyButton value={selectedProfile.content} />
                    </CodeBlockActions>
                  </CodeBlockHeader>
                  <CodeBlockContent wrap className="max-h-[520px]">
                    {selectedProfile.content}
                  </CodeBlockContent>
                </CodeBlock>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
