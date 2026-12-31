import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Edit3,
  FileText,
  PencilLine,
  Plus,
  Save,
  Settings2,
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
} from '@/src/components/ui/dialog';
import { Field, FieldDescription, FieldLabel } from '@/src/components/ui/field';
import { Input } from '@/src/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/src/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { Separator } from '@/src/components/ui/separator';
import { Spinner } from '@/src/components/ui/spinner';
import { Textarea } from '@/src/components/ui/textarea';
import {
  DEFAULT_FRONTMATTER_TEMPLATE,
  validateFrontmatterTemplate,
} from '@/src/lib/blog-schema';
import {
  BCP47_LANGUAGES,
  WRITING_STYLES,
  type WritingStyleValue,
} from '@/src/lib/languages';
import {
  createWriterAgentFn,
  deleteWriterAgentFn,
  generateFromTranscriptFn,
  getContentMakerMetaFn,
  getWriterConfigFn,
  listInterviewsFn,
  listVoiceProfilesFn,
  listWriterAgentsFn,
  saveWriterConfigFn,
  suggestSeoKeywordsFn,
  updateWriterAgentFn,
  type SerializedDraft,
  type SerializedWriterAgent,
} from '@/src/server/content-maker';

import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';

const searchSchema = z.object({
  interviewId: z.string().optional(),
});

export const Route = createFileRoute('/admin/write-article')({
  validateSearch: (search) => searchSchema.parse(search),
  loader: async () => {
    const [meta, interviews, voices, agents, config] = await Promise.all([
      getContentMakerMetaFn(),
      listInterviewsFn(),
      listVoiceProfilesFn(),
      listWriterAgentsFn(),
      getWriterConfigFn(),
    ]);
    return { meta, interviews, voices, agents, config };
  },
  head: () => ({
    meta: [
      { title: 'Write Article — Content Maker' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: WriteArticlePage,
});

function WriteArticlePage() {
  const { meta, interviews, voices, agents: initialAgents, config } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();

  // DB-backed writer agents
  const [agents, setAgents] = useState<SerializedWriterAgent[]>(initialAgents);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    config.selectedAgentId && initialAgents.some((a) => a.id === config.selectedAgentId)
      ? config.selectedAgentId
      : 'default'
  );

  // DB-backed writer configuration state
  const [selectedModel, setSelectedModel] = useState<string>(config.model || meta.defaultModel);
  const [style, setStyle] = useState<WritingStyleValue>(
    WRITING_STYLES.some((s) => s.value === config.writingStyle)
      ? (config.writingStyle as WritingStyleValue)
      : 'conversational'
  );
  const [includeHeadings, setIncludeHeadings] = useState<boolean>(config.includeHeadings);
  const [seoEnabled, setSeoEnabled] = useState<boolean>(config.seoEnabled);
  const [language, setLanguage] = useState<string>(config.language || 'en');
  const [targetKeywords, setTargetKeywords] = useState<string>(config.targetKeywords || '');
  const [frontmatterTemplate, setFrontmatterTemplate] = useState<string>(
    config.frontmatterTemplate || DEFAULT_FRONTMATTER_TEMPLATE
  );
  const [savedTemplateSnapshot, setSavedTemplateSnapshot] = useState<string>(
    config.frontmatterTemplate || DEFAULT_FRONTMATTER_TEMPLATE
  );

  // Per-run inputs
  const [interviewId, setInterviewId] = useState<string>(() => {
    if (search.interviewId && interviews.some((i) => i.id === search.interviewId)) {
      return search.interviewId;
    }
    return interviews[0]?.id ?? '';
  });
  const [voiceFile, setVoiceFile] = useState<string>(voices[0]?.fileName ?? 'none');
  const [customHint, setCustomHint] = useState<string>('');

  // Status & dialogs
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [isSuggestingKeywords, setIsSuggestingKeywords] = useState(false);
  const [suggestedKeywords, setSuggestedKeywords] = useState<string[]>([]);
  const [keywordError, setKeywordError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [savedDraft, setSavedDraft] = useState<SerializedDraft | null>(null);

  // Agent modals
  const [manageModalOpen, setManageModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<SerializedWriterAgent | null>(null);
  const [agentName, setAgentName] = useState('');
  const [agentDescription, setAgentDescription] = useState('');
  const [agentPrompt, setAgentPrompt] = useState('');
  const [isSavingAgent, setIsSavingAgent] = useState(false);
  const [agentModalError, setAgentModalError] = useState<string | null>(null);

  useEffect(() => {
    if (search.interviewId && interviews.some((i) => i.id === search.interviewId)) {
      setInterviewId(search.interviewId);
    }
  }, [search.interviewId, interviews]);

  useEffect(() => {
    setSuggestedKeywords([]);
    setKeywordError(null);
  }, [interviewId]);

  const parsedKeywordSet = useMemo(() => {
    return new Set(
      targetKeywords
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean)
    );
  }, [targetKeywords]);

  async function handleSuggestKeywords() {
    setKeywordError(null);
    if (!interviewId) {
      setKeywordError('Select an interview transcript first.');
      return;
    }

    setIsSuggestingKeywords(true);
    try {
      const result = await suggestSeoKeywordsFn({
        data: {
          interviewId,
          model: selectedModel,
          language,
          existingKeywords: targetKeywords.trim() || undefined,
        },
      });
      setSuggestedKeywords(result.keywords);

      const existing = targetKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      const existingLower = new Set(existing.map((k) => k.toLowerCase()));
      const additions = result.keywords.filter((k) => !existingLower.has(k.toLowerCase()));
      const merged = [...existing, ...additions].join(', ').slice(0, 400);
      setTargetKeywords(merged);
    } catch (err) {
      setKeywordError(
        err instanceof Error ? err.message : 'Unable to suggest SEO keywords right now.'
      );
    } finally {
      setIsSuggestingKeywords(false);
    }
  }

  function handleToggleSuggestedKeyword(keyword: string) {
    const items = targetKeywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    const targetLower = keyword.toLowerCase();
    const exists = items.some((k) => k.toLowerCase() === targetLower);
    const next = exists
      ? items.filter((k) => k.toLowerCase() !== targetLower)
      : [...items, keyword];
    setTargetKeywords(next.join(', ').slice(0, 400));
  }

  const selectedInterview = useMemo(
    () => interviews.find((i) => i.id === interviewId) ?? null,
    [interviews, interviewId]
  );

  const selectedAgent = useMemo(
    () => (selectedAgentId === 'default' ? null : agents.find((a) => a.id === selectedAgentId) ?? null),
    [agents, selectedAgentId]
  );

  const frontmatterCheck = useMemo(
    () => validateFrontmatterTemplate(frontmatterTemplate),
    [frontmatterTemplate]
  );

  function openNewAgentModal() {
    setEditingAgent(null);
    setAgentName('');
    setAgentDescription('');
    setAgentPrompt('');
    setAgentModalError(null);
    setCreateModalOpen(true);
  }

  function openEditAgentModal(agent: SerializedWriterAgent) {
    setEditingAgent(agent);
    setAgentName(agent.name);
    setAgentDescription(agent.description ?? '');
    setAgentPrompt(agent.systemPrompt);
    setAgentModalError(null);
    setCreateModalOpen(true);
  }

  async function handleSaveAgent(event: React.FormEvent) {
    event.preventDefault();
    if (agentName.trim().length < 2) {
      setAgentModalError('Agent name must be at least 2 characters.');
      return;
    }
    setAgentModalError(null);
    setIsSavingAgent(true);
    try {
      if (editingAgent) {
        const updated = await updateWriterAgentFn({
          data: {
            id: editingAgent.id,
            name: agentName.trim(),
            description: agentDescription.trim() || undefined,
            systemPrompt: agentPrompt.trim(),
          },
        });
        setAgents((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        setNoticeMessage(`Updated writer agent "${updated.name}".`);
      } else {
        const created = await createWriterAgentFn({
          data: {
            name: agentName.trim(),
            description: agentDescription.trim() || undefined,
            systemPrompt: agentPrompt.trim(),
          },
        });
        setAgents((prev) => [created, ...prev]);
        setSelectedAgentId(created.id);
        setNoticeMessage(`Created writer agent "${created.name}".`);
      }
      setCreateModalOpen(false);
    } catch (err) {
      setAgentModalError(
        err instanceof Error ? err.message : 'Unable to save writer agent.'
      );
    } finally {
      setIsSavingAgent(false);
    }
  }

  async function handleDeleteAgent(id: string) {
    setErrorMessage(null);
    try {
      await deleteWriterAgentFn({ data: { id } });
      setAgents((prev) => prev.filter((a) => a.id !== id));
      if (selectedAgentId === id) {
        setSelectedAgentId('default');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to delete writer agent.'
      );
    }
  }

  async function handleSaveTemplateConfig() {
    setErrorMessage(null);
    setNoticeMessage(null);
    if (!frontmatterCheck.valid) {
      setErrorMessage('Fix frontmatter validation errors before saving.');
      return;
    }
    setIsSavingConfig(true);
    try {
      const saved = await saveWriterConfigFn({
        data: {
          selectedAgentId: selectedAgentId === 'default' ? null : selectedAgentId,
          model: selectedModel,
          writingStyle: style,
          includeHeadings,
          seoEnabled,
          language,
          targetKeywords: targetKeywords.trim() || undefined,
          frontmatterTemplate,
        },
      });
      setSavedTemplateSnapshot(saved.frontmatterTemplate);
      setNoticeMessage('Writer configuration and frontmatter template saved to database.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not save writer configuration.'
      );
    } finally {
      setIsSavingConfig(false);
    }
  }

  async function handleGenerate(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setNoticeMessage(null);
    if (!interviewId) {
      setErrorMessage('Select an interview transcript first.');
      return;
    }
    if (!frontmatterCheck.valid) {
      setErrorMessage('Fix the frontmatter template validation errors before generating.');
      return;
    }

    setIsGenerating(true);
    try {
      const draft = await generateFromTranscriptFn({
        data: {
          interviewId,
          writerAgentId: selectedAgentId === 'default' ? null : selectedAgentId,
          voiceFile: voiceFile === 'none' ? undefined : voiceFile,
          style,
          includeHeadings,
          seoEnabled,
          language,
          targetKeywords: targetKeywords.trim() || undefined,
          frontmatterTemplate: frontmatterTemplate.trim() || undefined,
          customHint: customHint.trim() || undefined,
          model: selectedModel,
        },
      });
      setSavedDraft(draft);
      setSavedTemplateSnapshot(frontmatterTemplate);
      setNoticeMessage('Article generated and saved to My Drafts.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate article from transcript.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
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
            Write Article
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Configure your writer agent, model, language, and validated frontmatter template—saved
            directly in your database—then turn any interview transcript into a polished draft.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link to="/admin/my-draft">
            <span>My Drafts</span>
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Action needed</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {noticeMessage && (
        <Alert>
          <CheckCircle2 className="size-4 text-chart-2" />
          <AlertTitle>Saved</AlertTitle>
          <AlertDescription>{noticeMessage}</AlertDescription>
        </Alert>
      )}

      <form
        onSubmit={handleGenerate}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* COLUMN 1 — INPUT SOURCE */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <span className="size-6 rounded-full bg-primary/15 text-chart-2 border border-primary/30 flex items-center justify-center font-mono text-xs font-semibold">
              1
            </span>
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Input Source
            </h3>
          </div>

          {/* Writer Configuration */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Writer Configuration</CardTitle>
              <CardDescription className="text-xs">
                Stored in PostgreSQL so your agent & model stay synced across sessions.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex-1 min-w-[180px] flex items-center gap-2 rounded-md border border-input bg-background px-2.5 py-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                    Writer Agent
                  </span>
                  <Separator orientation="vertical" className="h-4" />
                  <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                    <SelectTrigger className="border-0 shadow-none h-7 px-1 focus-visible:ring-0 flex-1 min-w-0">
                      <SelectValue placeholder="Default Writer" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default Writer</SelectItem>
                      {agents.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id}>
                          {agent.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setManageModalOpen(true)}
                >
                  <Settings2 className="size-3.5" />
                  <span>Manage</span>
                </Button>
                <Button type="button" size="sm" onClick={openNewAgentModal}>
                  <Plus className="size-3.5" />
                  <span>New</span>
                </Button>
              </div>

              {selectedAgent?.description && (
                <p className="text-xs text-muted-foreground px-1">
                  {selectedAgent.description}
                </p>
              )}

              <div className="flex items-center gap-2 rounded-md border border-input bg-background px-2.5 py-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                  Model
                </span>
                <Separator orientation="vertical" className="h-4" />
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="border-0 shadow-none h-7 px-1 py-0 items-center focus-visible:ring-0 flex-1 min-w-0">
                    <SelectValue placeholder="Select model">
                      {meta.geminiModels.find((m) => m.id === selectedModel)?.label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {meta.geminiModels.map((m) => (
                      <SelectItem
                        key={m.id}
                        value={m.id}
                        className="items-center"
                      >
                        <div className="flex flex-col items-start text-left">
                          <span className="leading-snug">{m.label}</span>
                          <span className="text-[11px] leading-snug text-muted-foreground">
                            {m.description}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Interview Transcript */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Interview Transcript</CardTitle>
              <CardDescription className="text-xs">
                Browse transcripts stored in your database.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {interviews.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-4 flex flex-col items-center gap-2 text-center">
                  <p className="text-xs text-muted-foreground">
                    No transcripts found in database yet.
                  </p>
                  <Button asChild variant="outline" size="xs">
                    <Link to="/admin/get-interviewed">Start an Interview</Link>
                  </Button>
                </div>
              ) : (
                <>
                  <Select value={interviewId} onValueChange={setInterviewId}>
                    <SelectTrigger className="w-full">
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
                    <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        {selectedInterview.contentType || 'General'}
                      </Badge>
                      <span>{selectedInterview.messages.length} saved turns</span>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Voice File */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Voice File (Optional)</CardTitle>
              <CardDescription className="text-xs">
                Apply a generated writing voice from{' '}
                <code className="font-mono">public/voices/</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {voices.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-4 flex flex-col items-center gap-2 text-center">
                  <p className="text-xs text-muted-foreground">
                    No voice files found in <code className="font-mono">public/voices/</code>.
                  </p>
                  <Button asChild variant="outline" size="xs">
                    <Link to="/admin/generate-voice">Generate Voice Profile</Link>
                  </Button>
                </div>
              ) : (
                <Select value={voiceFile} onValueChange={setVoiceFile}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a voice file" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (use writing style below)</SelectItem>
                    {voices.map((v) => (
                      <SelectItem key={v.fileName} value={v.fileName}>
                        {v.fileName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </CardContent>
          </Card>

          {selectedInterview && !savedDraft && (
            <CodeBlock size="sm">
              <CodeBlockHeader>
                <CodeBlockTitle>
                  <FileText className="size-3.5" />
                  Transcript Preview
                </CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={selectedInterview.transcriptMd} />
                </CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent wrap className="max-h-[260px]">
                {selectedInterview.transcriptMd}
              </CodeBlockContent>
            </CodeBlock>
          )}
        </section>

        {/* COLUMN 2 — GENERATION SETTINGS */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <span className="size-6 rounded-full bg-primary/15 text-chart-2 border border-primary/30 flex items-center justify-center font-mono text-xs font-semibold">
              2
            </span>
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Generation Settings
            </h3>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Writing Options</CardTitle>
              <CardDescription className="text-xs">
                All preferences save to your database when clicking Save Template or Generate
                Article.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              {/* Writing Style */}
              <Field>
                <FieldLabel htmlFor="writer-style">Writing Style</FieldLabel>
                <Select
                  value={style}
                  onValueChange={(v) => setStyle(v as WritingStyleValue)}
                >
                  <SelectTrigger id="writer-style" className="w-full items-center">
                    <SelectValue placeholder="Select writing style">
                      {WRITING_STYLES.find((opt) => opt.value === style)?.label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {WRITING_STYLES.map((opt) => (
                      <SelectItem
                        key={opt.value}
                        value={opt.value}
                        className="items-center"
                      >
                        <div className="flex flex-col items-start text-left">
                          <span className="leading-snug">{opt.label}</span>
                          <span className="text-[11px] leading-snug text-muted-foreground">
                            {opt.description}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {/* Checkboxes */}
              <div className="flex flex-col gap-2.5">
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <Checkbox
                    checked={includeHeadings}
                    onCheckedChange={(v) => setIncludeHeadings(Boolean(v))}
                  />
                  <span>Include Headings</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <Checkbox
                    checked={seoEnabled}
                    onCheckedChange={(v) => setSeoEnabled(Boolean(v))}
                  />
                  <span>Optimize for SEO</span>
                </label>
              </div>

              <Separator />

              {/* Content Language (BCP-47) */}
              <Field>
                <FieldLabel htmlFor="writer-lang">
                  Content Language <span className="text-muted-foreground font-normal">(Optional)</span>
                </FieldLabel>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="writer-lang" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {BCP47_LANGUAGES.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span>
                            {lang.code === 'en'
                              ? lang.label
                              : `${lang.label} (${lang.nativeLabel})`}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {lang.code}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Uses standard BCP-47 locale tags to localize prose while keeping technical code
                  accurate.
                </FieldDescription>
              </Field>

              {/* Keyword Optimization */}
              <Field>
                <FieldLabel htmlFor="writer-keywords">
                  Keyword Optimization{' '}
                  <span className="text-muted-foreground font-normal">(Optional)</span>
                </FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="writer-keywords"
                    placeholder="Enter keywords separated by commas (e.g., TanStack Start, Prisma 7, AI)"
                    value={targetKeywords}
                    onChange={(e) => setTargetKeywords(e.target.value)}
                    disabled={isSuggestingKeywords}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="xs"
                      variant="secondary"
                      onClick={handleSuggestKeywords}
                      disabled={!interviewId || isSuggestingKeywords}
                      title={
                        interviewId
                          ? 'Suggest SEO keywords from the selected interview transcript'
                          : 'Select an interview transcript first'
                      }
                      aria-label="Suggest SEO keywords from selected interview"
                    >
                      {isSuggestingKeywords ? (
                        <Spinner className="size-3.5" />
                      ) : (
                        <Sparkles className="size-3.5" />
                      )}
                      <span>{isSuggestingKeywords ? 'Generating...' : 'Suggest'}</span>
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {keywordError && (
                  <p className="text-xs text-destructive">{keywordError}</p>
                )}
                {suggestedKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {suggestedKeywords.map((kw) => {
                      const active = parsedKeywordSet.has(kw.toLowerCase());
                      return (
                        <Badge
                          key={kw}
                          variant={active ? 'default' : 'outline'}
                          className="cursor-pointer font-normal transition-opacity hover:opacity-85"
                          onClick={() => handleToggleSuggestedKeyword(kw)}
                        >
                          {kw}
                        </Badge>
                      );
                    })}
                  </div>
                )}
                <FieldDescription>
                  Type comma-separated keywords manually or click Suggest to extract SEO keywords
                  from the selected interview transcript.
                </FieldDescription>
              </Field>

              {/* Frontmatter Template (Zod Validated) */}
              <Field>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FieldLabel htmlFor="writer-frontmatter">
                    Frontmatter Template{' '}
                    <span className="text-muted-foreground font-normal">(Optional)</span>
                  </FieldLabel>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={frontmatterCheck.valid ? 'outline' : 'destructive'}
                      className="font-mono text-[10px] uppercase tracking-wider"
                    >
                      {frontmatterCheck.valid ? 'Schema valid' : 'Validation error'}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => setFrontmatterTemplate(DEFAULT_FRONTMATTER_TEMPLATE)}
                    >
                      Load Default Schema
                    </Button>
                  </div>
                </div>

                <Textarea
                  id="writer-frontmatter"
                  rows={10}
                  value={frontmatterTemplate}
                  onChange={(e) => setFrontmatterTemplate(e.target.value)}
                  className="font-mono text-xs leading-relaxed"
                />
                <FieldDescription>
                  Validated live against <code className="font-mono text-xs">blogFrontmatterSchema</code>{' '}
                  in <code className="font-mono text-xs">content-collections.ts</code>. Empty
                  placeholder values (like <code className="font-mono text-xs">title: ""</code>) are
                  allowed.
                </FieldDescription>

                {!frontmatterCheck.valid && (
                  <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 flex flex-col gap-1 text-xs text-destructive">
                    {frontmatterCheck.errors.map((err, idx) => (
                      <p key={idx}>
                        <strong className="font-mono">{err.field}:</strong> {err.message}
                      </p>
                    ))}
                  </div>
                )}

                {frontmatterCheck.warnings.length > 0 && (
                  <div className="rounded-md border border-border bg-muted/50 p-2.5 flex flex-col gap-1 text-xs text-muted-foreground">
                    {frontmatterCheck.warnings.map((w, idx) => (
                      <p key={idx}>• {w}</p>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleSaveTemplateConfig}
                    disabled={isSavingConfig || !frontmatterCheck.valid}
                  >
                    {isSavingConfig ? <Spinner /> : <Save className="size-4" />}
                    <span>{isSavingConfig ? 'Saving...' : 'Save Template'}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFrontmatterTemplate(savedTemplateSnapshot)}
                    disabled={isSavingConfig || frontmatterTemplate === savedTemplateSnapshot}
                  >
                    Reset
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {frontmatterTemplate !== savedTemplateSnapshot
                    ? 'Unsaved edits — Save Template persists to PostgreSQL; Reset reverts to the last saved DB template.'
                    : 'Synced with PostgreSQL (no localStorage). Use Load Default Schema to insert the latest content-collections.ts keys.'}
                </p>
              </Field>

              {/* Focus hint */}
              <Field>
                <FieldLabel htmlFor="writer-hint">
                  Focus Hint <span className="text-muted-foreground font-normal">(Optional)</span>
                </FieldLabel>
                <Textarea
                  id="writer-hint"
                  rows={2}
                  placeholder="Optional guidance for this run (e.g., emphasize benchmarks or add a quick-start section)..."
                  value={customHint}
                  onChange={(e) => setCustomHint(e.target.value)}
                />
              </Field>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <Button
              type="submit"
              size="lg"
              disabled={isGenerating || !interviewId || !frontmatterCheck.valid}
              className="w-full font-semibold"
            >
              {isGenerating ? <Spinner /> : <PencilLine className="size-4" />}
              <span>
                {isGenerating ? 'Generating Article...' : 'Generate Article'}
              </span>
            </Button>
            {!interviewId && (
              <p className="text-center text-xs text-muted-foreground">
                Select an interview transcript to start generation.
              </p>
            )}
          </div>

          {savedDraft && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-5 text-chart-2" />
                    <CardTitle className="text-base">Draft saved to database</CardTitle>
                  </div>
                  <Button
                    type="button"
                    size="sm"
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
                </div>
                <CardDescription>
                  {savedDraft.title} · Language: {savedDraft.language || language}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock size="sm">
                  <CodeBlockHeader>
                    <CodeBlockTitle>Generated Draft Preview</CodeBlockTitle>
                    <CodeBlockActions>
                      <CodeBlockCopyButton value={savedDraft.content} />
                    </CodeBlockActions>
                  </CodeBlockHeader>
                  <CodeBlockContent wrap className="max-h-[420px]">
                    {savedDraft.content}
                  </CodeBlockContent>
                </CodeBlock>
              </CardContent>
            </Card>
          )}
        </section>
      </form>

      {/* MANAGE WRITER AGENTS MODAL */}
      <Dialog open={manageModalOpen} onOpenChange={setManageModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage Writer Agents</DialogTitle>
            <DialogDescription>
              Custom writer personas persisted in your database.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2 py-2 max-h-80 overflow-y-auto">
            {agents.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No writer agents yet. Create one to get started.
              </p>
            ) : (
              agents.map((agent) => (
                <div
                  key={agent.id}
                  className="rounded-lg border border-border p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold truncate">{agent.name}</span>
                      {selectedAgentId === agent.id && (
                        <Badge variant="default" className="text-[10px]">
                          Active
                        </Badge>
                      )}
                    </div>
                    {agent.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {agent.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {selectedAgentId !== agent.id && (
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => {
                          setSelectedAgentId(agent.id);
                          setManageModalOpen(false);
                        }}
                      >
                        Use
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Edit ${agent.name}`}
                      onClick={() => {
                        setManageModalOpen(false);
                        openEditAgentModal(agent);
                      }}
                    >
                      <Edit3 className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`Delete ${agent.name}`}
                      onClick={() => void handleDeleteAgent(agent.id)}
                    >
                      <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              onClick={() => {
                setManageModalOpen(false);
                openNewAgentModal();
              }}
            >
              <Plus className="size-4" />
              <span>New</span>
            </Button>
            <Button type="button" variant="outline" onClick={() => setManageModalOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CREATE / EDIT WRITER AGENT MODAL */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingAgent ? 'Edit Writer Agent' : 'Create Writer Agent'}
            </DialogTitle>
            <DialogDescription>
              Saved directly to your database so you can reuse and refine this persona anytime.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveAgent} className="flex flex-col gap-4 py-1">
            {agentModalError && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{agentModalError}</AlertDescription>
              </Alert>
            )}

            <Field>
              <FieldLabel htmlFor="agent-name">Agent Name</FieldLabel>
              <Input
                id="agent-name"
                placeholder="e.g., Technical Reviewer"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="agent-desc">
                Description <span className="text-muted-foreground font-normal">(Optional)</span>
              </FieldLabel>
              <Input
                id="agent-desc"
                placeholder="Short summary of when to use this agent"
                value={agentDescription}
                onChange={(e) => setAgentDescription(e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="agent-prompt">System Prompt Instructions</FieldLabel>
              <Textarea
                id="agent-prompt"
                rows={5}
                placeholder="Describe tone, formatting rules, code snippet expectations, and target reader..."
                value={agentPrompt}
                onChange={(e) => setAgentPrompt(e.target.value)}
              />
              <FieldDescription>
                Appended to the Ghostwriter writer prompt during generation.
              </FieldDescription>
            </Field>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSavingAgent || agentName.trim().length < 2}>
                {isSavingAgent ? <Spinner /> : <Sparkles className="size-4" />}
                <span>{editingAgent ? 'Save Changes' : 'Create'}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
