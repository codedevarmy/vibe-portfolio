import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
} from 'lucide-react';
import { z } from 'zod';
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
  generateFromTranscriptFn,
  getContentMakerMetaFn,
  listInterviewsFn,
  listVoiceProfilesFn,
  type SerializedDraft,
} from '@/src/server/content-maker';

const searchSchema = z.object({
  interviewId: z.string().optional(),
});

export const Route = createFileRoute('/admin/write-article')({
  validateSearch: (search) => searchSchema.parse(search),
  loader: async () => {
    const [meta, interviews, voices] = await Promise.all([
      getContentMakerMetaFn(),
      listInterviewsFn(),
      listVoiceProfilesFn(),
    ]);
    return { meta, interviews, voices };
  },
  head: () => ({
    meta: [
      { title: 'Write Article — Content Maker' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: WriteArticlePage,
});

function WriteArticlePage() {
  const { meta, interviews, voices } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();

  const [interviewId, setInterviewId] = useState<string>(() => {
    if (search.interviewId && interviews.some((i) => i.id === search.interviewId)) {
      return search.interviewId;
    }
    return interviews[0]?.id ?? '';
  });
  const [voiceFile, setVoiceFile] = useState<string>(voices[0]?.fileName ?? 'none');
  const [style, setStyle] = useState<'formal' | 'casual' | 'conversational'>('conversational');
  const [seoEnabled, setSeoEnabled] = useState(true);
  const [targetKeywords, setTargetKeywords] = useState('');
  const [customHint, setCustomHint] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>(meta.defaultModel);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedDraft, setSavedDraft] = useState<SerializedDraft | null>(null);

  useEffect(() => {
    if (search.interviewId && interviews.some((i) => i.id === search.interviewId)) {
      setInterviewId(search.interviewId);
    }
  }, [search.interviewId, interviews]);

  const selectedInterview = useMemo(
    () => interviews.find((i) => i.id === interviewId) ?? null,
    [interviews, interviewId]
  );

  async function handleGenerate(event: React.FormEvent) {
    event.preventDefault();
    if (!interviewId) {
      setErrorMessage('Select an interview transcript from the dropdown first.');
      return;
    }
    setErrorMessage(null);
    setIsGenerating(true);
    try {
      const draft = await generateFromTranscriptFn({
        data: {
          interviewId,
          voiceFile: voiceFile === 'none' ? undefined : voiceFile,
          style,
          seoEnabled,
          targetKeywords: targetKeywords.trim() || undefined,
          customHint: customHint.trim() || undefined,
          model: selectedModel,
        },
      });
      setSavedDraft(draft);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate article from transcript.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-6xl w-full mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
              Content Maker · Step 3
            </span>
            <Badge
              variant={meta.providers.gemini ? 'outline' : 'destructive'}
              className="font-mono text-[10px] uppercase tracking-wider"
            >
              {meta.providers.gemini ? 'Gemini ready' : 'GEMINI_API_KEY unset'}
            </Badge>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            Write Article from Interview
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Pick a saved interview transcript from your database, optionally apply a voice profile
            from <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">public/voices/</code>,
            and generate a full draft saved straight to My Draft.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link to="/admin/my-draft">
            <span>My Drafts</span>
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      {interviews.length === 0 && (
        <Alert>
          <AlertCircle className="size-4" />
          <AlertTitle>No saved interviews found</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>Complete or start an interview first so there is a transcript in the database.</span>
            <Button asChild size="xs">
              <Link to="/admin/get-interviewed">Go to Get Interviewed</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Generation failed</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Article Configuration</CardTitle>
            <CardDescription>
              Uses the Ghostwriter writer prompt with citations, voice adherence, and SEO structure.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="flex flex-col gap-5">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="writer-interview">Interview transcript (from DB)</FieldLabel>
                  <Select value={interviewId} onValueChange={setInterviewId}>
                    <SelectTrigger id="writer-interview" className="w-full">
                      <SelectValue placeholder="Choose an interview transcript" />
                    </SelectTrigger>
                    <SelectContent>
                      {interviews.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate">{item.topic}</span>
                            <Badge
                              variant={item.status === 'completed' ? 'default' : 'secondary'}
                              className="text-[10px] shrink-0"
                            >
                              {item.status === 'completed' ? 'Completed' : 'In progress'}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedInterview && (
                    <FieldDescription>
                      {selectedInterview.contentType || 'General'} ·{' '}
                      {selectedInterview.messages.length} turns saved
                    </FieldDescription>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="writer-voice">Voice profile (from public/voices/)</FieldLabel>
                  <Select value={voiceFile} onValueChange={setVoiceFile}>
                    <SelectTrigger id="writer-voice" className="w-full">
                      <SelectValue placeholder="No voice file" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (use tone selector below)</SelectItem>
                      {voices.map((v) => (
                        <SelectItem key={v.fileName} value={v.fileName}>
                          {v.fileName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="writer-style">Writing style</FieldLabel>
                    <Select
                      value={style}
                      onValueChange={(v) =>
                        setStyle(v as 'formal' | 'casual' | 'conversational')
                      }
                    >
                      <SelectTrigger id="writer-style" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conversational">Conversational</SelectItem>
                        <SelectItem value="casual">Casual</SelectItem>
                        <SelectItem value="formal">Formal</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="writer-model">Gemini model</FieldLabel>
                    <Select value={selectedModel} onValueChange={setSelectedModel}>
                      <SelectTrigger id="writer-model" className="w-full">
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
                </div>

                <div className="flex items-center justify-between rounded-md border border-input px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium">SEO optimization</p>
                    <p className="text-xs text-muted-foreground">
                      Optimize headings, opening clarity, and target keywords
                    </p>
                  </div>
                  <Switch checked={seoEnabled} onCheckedChange={setSeoEnabled} />
                </div>

                {seoEnabled && (
                  <Field>
                    <FieldLabel htmlFor="writer-keywords">Target keywords (optional)</FieldLabel>
                    <Input
                      id="writer-keywords"
                      placeholder="e.g. TanStack Start, Prisma 7, PostgreSQL indexing"
                      value={targetKeywords}
                      onChange={(e) => setTargetKeywords(e.target.value)}
                    />
                  </Field>
                )}

                <Field>
                  <FieldLabel htmlFor="writer-hint">Focus hint (optional)</FieldLabel>
                  <Textarea
                    id="writer-hint"
                    rows={3}
                    placeholder="Emphasize trade-offs, add a benchmark comparison table, or expand the debugging section..."
                    value={customHint}
                    onChange={(e) => setCustomHint(e.target.value)}
                  />
                </Field>
              </FieldGroup>

              <Button type="submit" disabled={isGenerating || !interviewId}>
                {isGenerating ? <Spinner /> : <Sparkles className="size-4" />}
                <span>
                  {isGenerating ? 'Writing & saving draft...' : 'Generate Article & Save Draft'}
                </span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-6 flex flex-col gap-4">
          {savedDraft ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-chart-2" />
                  <CardTitle className="text-base">Draft saved to database</CardTitle>
                </div>
                <CardDescription>
                  {savedDraft.title} · Revision 1 ready for iteration
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Button
                  type="button"
                  onClick={() =>
                    void navigate({
                      to: '/admin/my-draft',
                      search: { draftId: savedDraft.id },
                    })
                  }
                >
                  <span>Open in My Draft</span>
                  <ArrowRight className="size-4" />
                </Button>

                <CodeBlock size="sm">
                  <CodeBlockHeader>
                    <CodeBlockTitle>Generated Draft Preview</CodeBlockTitle>
                    <CodeBlockActions>
                      <CodeBlockCopyButton value={savedDraft.content} />
                    </CodeBlockActions>
                  </CodeBlockHeader>
                  <CodeBlockContent wrap className="max-h-[480px]">
                    {savedDraft.content}
                  </CodeBlockContent>
                </CodeBlock>
              </CardContent>
            </Card>
          ) : selectedInterview ? (
            <CodeBlock size="sm">
              <CodeBlockHeader>
                <CodeBlockTitle>
                  <FileText className="size-4" />
                  Selected Transcript Preview
                </CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={selectedInterview.transcriptMd} />
                </CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent wrap className="max-h-[540px]">
                {selectedInterview.transcriptMd}
              </CodeBlockContent>
            </CodeBlock>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                Select an interview transcript on the left to inspect its material and generate a
                draft.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
