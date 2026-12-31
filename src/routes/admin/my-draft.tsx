import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileUp,
  History,
  Save,
  Sparkles,
  Trash2,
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
import { Checkbox } from '@/src/components/ui/checkbox';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/src/components/ui/code-block';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/src/components/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/src/components/ui/field';
import { Input } from '@/src/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from '@/src/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { Spinner } from '@/src/components/ui/spinner';
import { Switch } from '@/src/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { Textarea } from '@/src/components/ui/textarea';
import { TOPIC_VALUES, slugifyTopic, type TopicValue } from '@/src/lib/blog-schema';
import {
  deleteDraftFn,
  exportDraftToMdxFn,
  generateSeoSummaryFn,
  getContentMakerMetaFn,
  listDraftsFn,
  refineDraftFn,
  saveDraftContentFn,
  type SerializedDraft,
} from '@/src/server/content-maker';

import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';

const searchSchema = z.object({
  draftId: z.string().optional(),
});

export const Route = createFileRoute('/admin/my-draft')({
  validateSearch: (search) => searchSchema.parse(search),
  loader: async () => {
    const [meta, drafts] = await Promise.all([getContentMakerMetaFn(), listDraftsFn()]);
    return { meta, drafts };
  },
  head: () => ({
    meta: [
      { title: 'My Draft — Content Maker' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: MyDraftPage,
});

const UTC_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatUtcDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${UTC_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function MyDraftPage() {
  const { meta, drafts: initialDrafts } = Route.useLoaderData();
  const search = Route.useSearch();

  const [drafts, setDrafts] = useState<SerializedDraft[]>(initialDrafts);
  const [activeId, setActiveId] = useState<string | null>(() => {
    if (search.draftId && initialDrafts.some((d) => d.id === search.draftId)) {
      return search.draftId;
    }
    return initialDrafts[0]?.id ?? null;
  });

  const activeDraft = useMemo(
    () => drafts.find((d) => d.id === activeId) ?? null,
    [drafts, activeId]
  );

  const [revisionIndex, setRevisionIndex] = useState(0);
  const [titleInput, setTitleInput] = useState(activeDraft?.title ?? '');
  const [contentInput, setContentInput] = useState(activeDraft?.content ?? '');
  const [refinePrompt, setRefinePrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>(meta.defaultModel);

  const [isSaving, setIsSaving] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const [exportSlug, setExportSlug] = useState('');
  const [exportSummary, setExportSummary] = useState('');
  const [exportTopics, setExportTopics] = useState<TopicValue[]>(['genai']);
  const [exportStackTags, setExportStackTags] = useState('TypeScript, TanStack');
  const [exportAsDraft, setExportAsDraft] = useState(true);
  const [exportOverwrite, setExportOverwrite] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  useEffect(() => {
    if (activeDraft) {
      setTitleInput(activeDraft.title);
      setContentInput(activeDraft.content);
      setRevisionIndex(Math.max(0, activeDraft.revisions.length - 1));
      setExportSlug(activeDraft.slug || slugifyTopic(activeDraft.title));
      setSummaryError(null);
    }
  }, [activeDraft?.id]);

  function upsertDraft(updated: SerializedDraft) {
    setDrafts((prev) => [updated, ...prev.filter((d) => d.id !== updated.id)]);
    setActiveId(updated.id);
    setTitleInput(updated.title);
    setContentInput(updated.content);
    setRevisionIndex(Math.max(0, updated.revisions.length - 1));
  }

  function selectRevision(idx: number) {
    if (!activeDraft || !activeDraft.revisions[idx]) return;
    setRevisionIndex(idx);
    setContentInput(activeDraft.revisions[idx].content);
  }

  async function handleSave(saveAsRevision: boolean) {
    if (!activeDraft) return;
    setErrorMessage(null);
    setNoticeMessage(null);
    setIsSaving(true);
    try {
      const updated = await saveDraftContentFn({
        data: {
          draftId: activeDraft.id,
          title: titleInput.trim() || activeDraft.title,
          content: contentInput,
          saveAsRevision,
        },
      });
      upsertDraft(updated);
      setNoticeMessage(
        saveAsRevision ? 'Saved new revision to database.' : 'Draft updated in database.'
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save draft.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRefine(event: React.FormEvent) {
    event.preventDefault();
    if (!activeDraft || refinePrompt.trim().length < 3) return;
    setErrorMessage(null);
    setNoticeMessage(null);
    setIsRefining(true);
    try {
      const updated = await refineDraftFn({
        data: {
          draftId: activeDraft.id,
          instruction: refinePrompt.trim(),
          model: selectedModel,
        },
      });
      upsertDraft(updated);
      setRefinePrompt('');
      setNoticeMessage(`Created revision ${updated.revisions.length}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Refinement failed.');
    } finally {
      setIsRefining(false);
    }
  }

  async function handleDelete(id: string) {
    setErrorMessage(null);
    try {
      await deleteDraftFn({ data: { id } });
      setDrafts((prev) => {
        const next = prev.filter((d) => d.id !== id);
        if (activeId === id) setActiveId(next[0]?.id ?? null);
        return next;
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete draft.');
    }
  }

  async function handleGenerateSeoSummary() {
    if (!activeDraft) return;
    setSummaryError(null);
    setIsGeneratingSummary(true);
    try {
      const result = await generateSeoSummaryFn({
        data: {
          draftId: activeDraft.id,
          titleOverride: titleInput.trim() || activeDraft.title,
          contentOverride: contentInput.trim() || activeDraft.content,
          model: selectedModel,
        },
      });
      setExportSummary(result.seoSummary);
    } catch (err) {
      setSummaryError(
        err instanceof Error ? err.message : 'Unable to generate SEO summary right now.'
      );
    } finally {
      setIsGeneratingSummary(false);
    }
  }

  async function handleExport() {
    if (!activeDraft) return;
    setErrorMessage(null);
    setNoticeMessage(null);
    setIsExporting(true);
    try {
      const result = await exportDraftToMdxFn({
        data: {
          draftId: activeDraft.id,
          slug: exportSlug.trim(),
          summary: exportSummary.trim(),
          topics: exportTopics,
          stackTags: exportStackTags
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          draftMode: exportAsDraft,
          overwrite: exportOverwrite,
        },
      });
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === activeDraft.id
            ? { ...d, status: 'exported', slug: result.slug, exportedPath: result.relativePath }
            : d
        )
      );
      setExportOpen(false);
      setNoticeMessage(`Exported to ${result.relativePath}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
              Content Maker · Step 4
            </span>
            <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-wider">
              {drafts.length} saved
            </Badge>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            My Drafts
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Manage database-backed drafts, iterate conversationally with full revision history, and
            export final posts directly into{' '}
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
              content/blogs/
            </code>
            .
          </p>
        </div>

        <Button asChild size="sm">
          <Link to="/admin/write-article">New Draft from Interview</Link>
        </Button>
      </div>

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {noticeMessage && (
        <Alert>
          <CheckCircle2 className="size-4 text-chart-2" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{noticeMessage}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Draft Library</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {drafts.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">
                No drafts saved yet. Generate one in Write Article.
              </p>
            ) : (
              drafts.map((d) => (
                <div
                  key={d.id}
                  className={`rounded-lg border p-3 flex flex-col gap-1.5 ${
                    d.id === activeId ? 'border-primary bg-muted/60' : 'border-border'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(d.id);
                      setErrorMessage(null);
                      setNoticeMessage(null);
                    }}
                    className="text-left flex flex-col gap-1"
                  >
                    <span className="text-sm font-medium line-clamp-2 leading-snug">{d.title}</span>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Badge
                        variant={d.status === 'exported' ? 'default' : 'secondary'}
                        className="text-[10px]"
                      >
                        {d.status === 'exported' ? 'Exported' : 'Draft'}
                      </Badge>
                      <span>v{Math.max(1, d.revisions.length)}</span>
                      <span>· {formatUtcDate(d.updatedAt)}</span>
                    </div>
                  </button>
                  <div className="flex justify-end pt-1 border-t border-border/60">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Delete draft ${d.title}`}
                      onClick={() => void handleDelete(d.id)}
                    >
                      <Trash2 className="size-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-9 flex flex-col gap-4">
          {!activeDraft ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                Select a draft from the library or generate a new one from an interview transcript.
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={activeDraft.status === 'exported' ? 'default' : 'secondary'}>
                      {activeDraft.status === 'exported' ? 'Exported' : 'Draft'}
                    </Badge>
                    {activeDraft.exportedPath && (
                      <code className="font-mono text-xs text-muted-foreground">
                        {activeDraft.exportedPath}
                      </code>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => setShowHistory((s) => !s)}
                    >
                      <History className="size-3.5" />
                      <span>History ({activeDraft.revisions.length})</span>
                    </Button>

                    <div className="inline-flex items-center border border-border rounded-md">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={revisionIndex <= 0}
                        onClick={() => selectRevision(revisionIndex - 1)}
                        aria-label="Previous revision"
                      >
                        <ChevronLeft className="size-3.5" />
                      </Button>
                      <span className="px-2 font-mono text-xs">
                        v{revisionIndex + 1}/{Math.max(1, activeDraft.revisions.length)}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={revisionIndex >= activeDraft.revisions.length - 1}
                        onClick={() => selectRevision(revisionIndex + 1)}
                        aria-label="Next revision"
                      >
                        <ChevronRight className="size-3.5" />
                      </Button>
                    </div>

                    <Dialog open={exportOpen} onOpenChange={setExportOpen}>
                      <DialogTrigger asChild>
                        <Button type="button" size="xs">
                          <FileUp className="size-3.5" />
                          <span>Export MDX</span>
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Export Draft to content/blogs/</DialogTitle>
                          <DialogDescription>
                            Generates validated frontmatter matching{' '}
                            <code className="font-mono text-xs">content-collections.ts</code>.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col gap-4 py-2">
                          <Field>
                            <FieldLabel htmlFor="exp-slug">Slug</FieldLabel>
                            <Input
                              id="exp-slug"
                              value={exportSlug}
                              onChange={(e) => setExportSlug(e.target.value)}
                              className="font-mono text-xs"
                            />
                            <FieldDescription>
                              Saves to content/blogs/{exportSlug || '...'}.mdx
                            </FieldDescription>
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="exp-summary">Summary / SEO description</FieldLabel>
                            <InputGroup>
                              <InputGroupTextarea
                                id="exp-summary"
                                rows={3}
                                maxLength={160}
                                placeholder="Write a concise SEO summary (120–160 characters) or generate one from this draft..."
                                value={exportSummary}
                                onChange={(e) => setExportSummary(e.target.value)}
                                disabled={isGeneratingSummary || isExporting}
                              />
                              <InputGroupAddon
                                align="block-end"
                                className="justify-between border-t border-border/60"
                              >
                                <InputGroupText className="font-mono text-[11px] tabular-nums">
                                  {exportSummary.trim().length}/160 chars
                                  {exportSummary.trim().length >= 120 &&
                                  exportSummary.trim().length <= 160
                                    ? ' · Optimal'
                                    : exportSummary.trim().length > 0 &&
                                        exportSummary.trim().length < 120
                                      ? ' · Short'
                                      : ''}
                                </InputGroupText>
                                <InputGroupButton
                                  size="xs"
                                  variant="secondary"
                                  onClick={() => void handleGenerateSeoSummary()}
                                  disabled={isGeneratingSummary || isExporting}
                                  aria-label="Generate concise SEO summary from draft"
                                >
                                  {isGeneratingSummary ? (
                                    <Spinner className="size-3.5" />
                                  ) : (
                                    <Sparkles className="size-3.5" />
                                  )}
                                  <span>
                                    {isGeneratingSummary ? 'Generating...' : 'Generate SEO Summary'}
                                  </span>
                                </InputGroupButton>
                              </InputGroupAddon>
                            </InputGroup>
                            {summaryError && (
                              <p className="text-xs text-destructive">{summaryError}</p>
                            )}
                            <FieldDescription>
                              Google SERP meta description standard: aim for 120–160 characters.
                            </FieldDescription>
                          </Field>
                          <Field>
                            <FieldLabel htmlFor="exp-tags">Stack tags (comma-separated)</FieldLabel>
                            <Input
                              id="exp-tags"
                              value={exportStackTags}
                              onChange={(e) => setExportStackTags(e.target.value)}
                            />
                          </Field>
                          <Field>
                            <FieldLabel>Topics</FieldLabel>
                            <div className="flex flex-wrap gap-3 pt-1">
                              {TOPIC_VALUES.map((t) => (
                                <label key={t} className="inline-flex items-center gap-1.5 text-xs">
                                  <Checkbox
                                    checked={exportTopics.includes(t)}
                                    onCheckedChange={(checked) => {
                                      setExportTopics((prev) => {
                                        const next = checked
                                          ? Array.from(new Set([...prev, t]))
                                          : prev.filter((item) => item !== t);
                                        return next.length > 0 ? next : prev;
                                      });
                                    }}
                                  />
                                  <span>{t}</span>
                                </label>
                              ))}
                            </div>
                          </Field>
                          <div className="flex items-center justify-between">
                            <span className="text-xs">Save with draft: true</span>
                            <Switch checked={exportAsDraft} onCheckedChange={setExportAsDraft} />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs">Overwrite if file exists</span>
                            <Switch checked={exportOverwrite} onCheckedChange={setExportOverwrite} />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            type="button"
                            onClick={handleExport}
                            disabled={isExporting || exportSummary.trim().length < 15}
                          >
                            {isExporting ? <Spinner /> : <FileUp className="size-4" />}
                            <span>{isExporting ? 'Exporting...' : 'Save MDX File'}</span>
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                <Input
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  className="font-heading text-lg font-bold"
                />
              </CardHeader>

              <CardContent className="flex flex-col gap-5">
                {showHistory && activeDraft.revisions.length > 0 && (
                  <div className="rounded-lg border border-border bg-muted/30 p-3 flex flex-col gap-2">
                    <p className="text-xs font-medium text-muted-foreground">Revision History</p>
                    <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
                      {activeDraft.revisions.map((rev, idx) => (
                        <button
                          key={rev.id}
                          type="button"
                          onClick={() => selectRevision(idx)}
                          className={`text-left rounded px-2.5 py-1.5 text-xs flex items-center justify-between gap-2 ${
                            idx === revisionIndex
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-muted'
                          }`}
                        >
                          <span className="truncate">
                            <strong>v{idx + 1}:</strong> {rev.prompt}
                          </span>
                          <span className="shrink-0 opacity-75">
                            {formatUtcDate(rev.createdAt)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <Tabs defaultValue="edit">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <TabsList>
                      <TabsTrigger value="edit">Edit Markdown</TabsTrigger>
                      <TabsTrigger value="source">Copyable Source</TabsTrigger>
                    </TabsList>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => void handleSave(false)}
                        disabled={isSaving}
                      >
                        {isSaving ? <Spinner /> : <Save className="size-3.5" />}
                        <span>Save</span>
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="xs"
                        onClick={() => void handleSave(true)}
                        disabled={isSaving}
                      >
                        <span>Save Revision</span>
                      </Button>
                    </div>
                  </div>

                  <TabsContent value="edit" className="mt-3">
                    <Textarea
                      value={contentInput}
                      onChange={(e) => setContentInput(e.target.value)}
                      rows={18}
                      className="font-mono text-xs leading-relaxed"
                    />
                  </TabsContent>

                  <TabsContent value="source" className="mt-3">
                    <CodeBlock size="sm">
                      <CodeBlockHeader>
                        <CodeBlockTitle>{activeDraft.title}</CodeBlockTitle>
                        <CodeBlockActions>
                          <CodeBlockCopyButton value={contentInput} />
                        </CodeBlockActions>
                      </CodeBlockHeader>
                      <CodeBlockContent wrap className="max-h-[480px]">
                        {contentInput}
                      </CodeBlockContent>
                    </CodeBlock>
                  </TabsContent>
                </Tabs>

                <form
                  onSubmit={handleRefine}
                  className="pt-4 border-t border-border flex flex-col gap-3"
                >
                  <Field>
                    <FieldLabel htmlFor="refine-prompt">
                      Conversational Draft Refinement
                    </FieldLabel>
                    <Textarea
                      id="refine-prompt"
                      rows={2}
                      placeholder='e.g. "Make the intro punchier", "Add more technical depth to section 3", or "Tone down the formality"'
                      value={refinePrompt}
                      onChange={(e) => setRefinePrompt(e.target.value)}
                      disabled={isRefining}
                    />
                  </Field>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Select value={selectedModel} onValueChange={setSelectedModel}>
                      <SelectTrigger className="w-52 h-8 text-xs">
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

                    <Button
                      type="submit"
                      disabled={isRefining || refinePrompt.trim().length < 3}
                    >
                      {isRefining ? <Spinner /> : <Sparkles className="size-4" />}
                      <span>{isRefining ? 'Refining...' : 'Refine & Save New Revision'}</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
