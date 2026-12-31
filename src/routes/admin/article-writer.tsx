import { useMemo, useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileCode2,
  FileText,
  ImagePlus,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Badge } from '@/src/components/ui/badge';
import { Bubble, BubbleContent } from '@/src/components/ui/bubble';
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
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/src/components/ui/field';
import { Input } from '@/src/components/ui/input';
import { Marker, MarkerContent } from '@/src/components/ui/marker';
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageGroup,
  MessageHeader,
} from '@/src/components/ui/message';
import { Progress } from '@/src/components/ui/progress';
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@/src/components/ui/questionnaire';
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
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/src/components/ui/trace';
import {
  TOPIC_VALUES,
  serializeMdxFile,
  type BlogFrontmatter,
  type ClarifyingQuestion,
  type TopicValue,
} from '@/src/lib/blog-schema';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import {
  generateArticleDraftFn,
  generateClarifyingQuestionsFn,
  getStudioStatusFn,
  saveArticleMdxFn,
} from '@/src/server/studio';

export const Route = createFileRoute('/admin/article-writer')({
  loader: async () => getStudioStatusFn(),
  head: () => ({
    meta: [
      { title: 'Article Writer — Private Workspace' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: ArticleWriterPage,
});

type WizardStep = 'topic' | 'questions' | 'review' | 'saved';

interface SavedSummary {
  slug: string;
  fileName: string;
  relativePath: string;
  bytes: number;
  draft: boolean;
  savedAt: string;
}

const STEP_PROGRESS: Record<WizardStep, number> = {
  topic: 25,
  questions: 50,
  review: 80,
  saved: 100,
};

const TOPIC_LABELS: Record<TopicValue, string> = {
  genai: 'GenAI & Agents',
  nextjs: 'Next.js & React',
  a11y: 'Accessibility (a11y)',
  backend: 'Backend & APIs',
};

function ArticleWriterPage() {
  const studio = Route.useLoaderData();
  const navigate = useNavigate();

  const [step, setStep] = useState<WizardStep>('topic');
  const [topic, setTopic] = useState('');
  const [initialNotes, setInitialNotes] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>(
    studio.geminiModels[0]?.id ?? 'gemini-4-hydrogen'
  );
  const [draftByDefault, setDraftByDefault] = useState(true);

  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [introMessage, setIntroMessage] = useState('');
  const [suggestedAngle, setSuggestedAngle] = useState('');
  const [questions, setQuestions] = useState<ClarifyingQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [slug, setSlug] = useState('');
  const [frontmatter, setFrontmatter] = useState<BlogFrontmatter | null>(null);
  const [bodyContent, setBodyContent] = useState('');
  const [stackTagsText, setStackTagsText] = useState('');
  const [suggestedImagePrompt, setSuggestedImagePrompt] = useState('');
  const [overwriteExisting, setOverwriteExisting] = useState(false);

  const [savedSummary, setSavedSummary] = useState<SavedSummary | null>(null);

  const liveMdxPreview = useMemo(() => {
    if (!frontmatter) return '';
    return serializeMdxFile(frontmatter, bodyContent);
  }, [frontmatter, bodyContent]);

  function resetWizard() {
    setStep('topic');
    setTopic('');
    setInitialNotes('');
    setErrorMessage(null);
    setIntroMessage('');
    setSuggestedAngle('');
    setQuestions([]);
    setAnswers({});
    setAdditionalNotes('');
    setSlug('');
    setFrontmatter(null);
    setBodyContent('');
    setStackTagsText('');
    setSuggestedImagePrompt('');
    setOverwriteExisting(false);
    setSavedSummary(null);
  }

  async function handleStartQuestions(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = topic.trim();
    if (trimmed.length < 3) {
      setErrorMessage('Please enter an article topic of at least 3 characters.');
      return;
    }

    setErrorMessage(null);
    setIsLoadingQuestions(true);
    try {
      const response = await generateClarifyingQuestionsFn({
        data: {
          topic: trimmed,
          notes: initialNotes.trim() || undefined,
          model: selectedModel,
        },
      });
      setIntroMessage(response.introMessage);
      setSuggestedAngle(response.suggestedAngle);
      setQuestions(response.questions);
      setAnswers({});
      setStep('questions');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not generate clarifying questions. Please try again.'
      );
    } finally {
      setIsLoadingQuestions(false);
    }
  }

  function handleSingleChoice(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function handleMultipleChoice(questionId: string, value: string, checked: boolean) {
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      const next = checked
        ? Array.from(new Set([...current, value]))
        : current.filter((item) => item !== value);
      return { ...prev, [questionId]: next };
    });
  }

  function handleTextAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  async function handleGenerateArticle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsGeneratingDraft(true);

    const formattedAnswers = questions.map((q) => {
      const raw = answers[q.id];
      let readable = '';
      if (Array.isArray(raw)) {
        const labels = raw.map(
          (val) => q.options.find((opt) => opt.value === val)?.label ?? val
        );
        readable = labels.join(', ');
      } else if (typeof raw === 'string' && raw.trim()) {
        const matched = q.options.find((opt) => opt.value === raw);
        readable = matched ? matched.label : raw.trim();
      }
      return {
        question: q.question,
        answer: readable,
      };
    });

    try {
      const draft = await generateArticleDraftFn({
        data: {
          topic: topic.trim(),
          initialNotes: initialNotes.trim() || undefined,
          answers: formattedAnswers,
          additionalNotes: additionalNotes.trim() || undefined,
          draftByDefault,
          model: selectedModel,
        },
      });
      setSlug(draft.slug);
      setFrontmatter(draft.frontmatter);
      setBodyContent(draft.content);
      setStackTagsText(draft.frontmatter.stackTags.join(', '));
      setSuggestedImagePrompt(draft.suggestedImagePrompt);
      setStep('review');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to generate the article draft. Please try again.'
      );
    } finally {
      setIsGeneratingDraft(false);
    }
  }

  function toggleTopicValue(value: TopicValue, checked: boolean) {
    setFrontmatter((prev) => {
      if (!prev) return prev;
      const nextTopics = checked
        ? Array.from(new Set([...prev.topics, value]))
        : prev.topics.filter((t) => t !== value);
      if (nextTopics.length === 0) return prev;
      return { ...prev, topics: nextTopics };
    });
  }

  async function handleSaveMdx() {
    if (!frontmatter) return;
    setErrorMessage(null);
    setIsSaving(true);

    const parsedStackTags = stackTagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const result = await saveArticleMdxFn({
        data: {
          slug: slug.trim(),
          frontmatter: {
            ...frontmatter,
            stackTags: parsedStackTags.length > 0 ? parsedStackTags : frontmatter.stackTags,
          },
          content: bodyContent,
          overwrite: overwriteExisting,
        },
      });
      setSavedSummary(result);
      setStep('saved');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to save the MDX file locally.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  const questionnaireItems = useMemo(
    () =>
      questions.map((q) => ({
        name: q.id,
        choices:
          q.type !== 'text'
            ? q.options.map((opt) => ({ value: opt.value }))
            : undefined,
      })),
    [questions]
  );

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-5xl w-full mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
              Local MDX Studio
            </span>
            <Badge
              variant={studio.providers.gemini ? 'outline' : 'destructive'}
              className="font-mono text-[10px] uppercase tracking-wider"
            >
              {studio.providers.gemini ? 'Gemini ready' : 'GEMINI_API_KEY missing'}
            </Badge>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            AI Article Writer
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Draft schema-valid MDX articles with TanStack AI and Gemini, then save directly to{' '}
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
              content/blogs/
            </code>{' '}
            for local review and git publishing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/generate-image">
              <ImagePlus className="size-4" aria-hidden="true" />
              <span>Image Studio</span>
            </Link>
          </Button>
          {step !== 'topic' && (
            <Button type="button" variant="ghost" size="sm" onClick={resetWizard}>
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Start over</span>
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
          <span>
            Step {step === 'topic' ? 1 : step === 'questions' ? 2 : step === 'review' ? 3 : 4} of 4
          </span>
          <span>
            {step === 'topic' && 'Define Topic'}
            {step === 'questions' && 'Context Interview'}
            {step === 'review' && 'Review Schema & MDX'}
            {step === 'saved' && 'Saved Locally'}
          </span>
        </div>
        <Progress value={STEP_PROGRESS[step]} className="h-2" />
      </div>

      {!studio.providers.gemini && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Gemini server credential not detected</AlertTitle>
          <AlertDescription>
            Add <code className="font-mono text-xs">GEMINI_API_KEY</code> to your local{' '}
            <code className="font-mono text-xs">.env</code> file (or Settings &gt; Secrets in preview)
            to generate clarifying questions and articles.
          </AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Action failed</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="pt-5">
          <Trace>
            <TraceCollapsible>
              <TraceCollapsibleTrigger>
                <TraceLine status={isLoadingQuestions || isGeneratingDraft || isSaving ? 'running' : undefined}>
                  <TraceIcon>
                    <Sparkles className="size-4 text-chart-2" />
                  </TraceIcon>
                  <TraceTitle>Editorial pipeline trace</TraceTitle>
                  <TraceDescription>
                    {isLoadingQuestions
                      ? 'Generating questions...'
                      : isGeneratingDraft
                        ? 'Drafting MDX...'
                        : isSaving
                          ? 'Writing file...'
                          : step === 'saved'
                            ? 'Complete'
                            : 'Ready'}
                  </TraceDescription>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <div className="flex flex-col gap-2 text-xs">
                  <TraceLine status={topic.trim().length >= 3 ? undefined : 'pending'}>
                    <TraceIcon>
                      <CheckCircle2 className="size-3.5 text-chart-2" />
                    </TraceIcon>
                    <TraceTitle>1. Topic brief captured</TraceTitle>
                  </TraceLine>
                  <TraceLine
                    status={
                      isLoadingQuestions
                        ? 'running'
                        : questions.length > 0
                          ? undefined
                          : 'pending'
                    }
                  >
                    <TraceIcon>
                      <CheckCircle2 className="size-3.5 text-chart-2" />
                    </TraceIcon>
                    <TraceTitle>
                      2. Structured interview questions ({questions.length || 5}) via @tanstack/ai-gemini
                    </TraceTitle>
                  </TraceLine>
                  <TraceLine
                    status={
                      isGeneratingDraft
                        ? 'running'
                        : frontmatter
                          ? undefined
                          : 'pending'
                    }
                  >
                    <TraceIcon>
                      <FileCode2 className="size-3.5 text-chart-2" />
                    </TraceIcon>
                    <TraceTitle>
                      3. Zod-validated MDX draft matching content-collections.ts
                    </TraceTitle>
                  </TraceLine>
                  <TraceLine
                    status={
                      isSaving
                        ? 'running'
                        : savedSummary
                          ? undefined
                          : 'pending'
                    }
                  >
                    <TraceIcon>
                      <Save className="size-3.5 text-chart-2" />
                    </TraceIcon>
                    <TraceTitle>
                      4. Saved to local content/blogs/{slug || '<slug>'}.mdx
                    </TraceTitle>
                  </TraceLine>
                </div>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </Trace>
        </CardContent>
      </Card>

      {step === 'topic' && (
        <Card>
          <CardHeader>
            <CardTitle>What do you want to write about?</CardTitle>
            <CardDescription>
              Start with a clear topic or rough idea. Gemini will ask 5 focused follow-up questions so
              the final post reflects your real engineering experience.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleStartQuestions} className="flex flex-col gap-6">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="article-topic">Article topic</FieldLabel>
                  <Input
                    id="article-topic"
                    placeholder="e.g. Building resilient webhook handlers in Node.js with idempotency keys"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    required
                  />
                  <FieldDescription>
                    Be as specific as you like — frameworks, trade-offs, or lessons learned work great.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="article-notes">Initial notes or angle (optional)</FieldLabel>
                  <Textarea
                    id="article-notes"
                    rows={3}
                    placeholder="Key points, real incidents, metrics, or libraries you definitely want mentioned..."
                    value={initialNotes}
                    onChange={(e) => setInitialNotes(e.target.value)}
                  />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="gemini-model">Gemini model</FieldLabel>
                    <Select value={selectedModel} onValueChange={setSelectedModel}>
                      <SelectTrigger id="gemini-model" className="w-full">
                        <SelectValue placeholder="Choose a model" />
                      </SelectTrigger>
                      <SelectContent>
                        {studio.geminiModels.map((model) => (
                          <SelectItem key={model.id} value={model.id}>
                            <div className="flex flex-col">
                              <span>{model.label}</span>
                              <span className="text-xs text-muted-foreground">
                                {model.description}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="draft-toggle">Default publish state</FieldLabel>
                    <div className="flex items-center justify-between rounded-md border border-input px-3 h-9">
                      <span className="text-sm text-muted-foreground">
                        {draftByDefault ? 'Save as draft (draft: true)' : 'Ready to publish (draft: false)'}
                      </span>
                      <Switch
                        id="draft-toggle"
                        checked={draftByDefault}
                        onCheckedChange={setDraftByDefault}
                      />
                    </div>
                  </Field>
                </div>
              </FieldGroup>

              <div className="flex items-center justify-end gap-3">
                <Button
                  type="submit"
                  disabled={isLoadingQuestions || topic.trim().length < 3}
                >
                  {isLoadingQuestions ? (
                    <Spinner />
                  ) : (
                    <Sparkles className="size-4" aria-hidden="true" />
                  )}
                  <span>
                    {isLoadingQuestions
                      ? 'Preparing questions...'
                      : 'Generate clarifying questions'}
                  </span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {step === 'questions' && (
        <div className="flex flex-col gap-5">
          <MessageGroup>
            <Message align="end">
              <MessageContent>
                <MessageHeader>Topic</MessageHeader>
                <Bubble align="end" variant="secondary">
                  <BubbleContent>{topic}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>

            <Message align="start">
              <MessageAvatar>
                <Sparkles className="size-4 text-chart-2" aria-hidden="true" />
              </MessageAvatar>
              <MessageContent>
                <MessageHeader>Gemini Editorial Assistant</MessageHeader>
                <Bubble variant="muted">
                  <BubbleContent className="flex flex-col gap-1.5">
                    <p>{introMessage}</p>
                    {suggestedAngle && (
                      <p className="text-xs text-muted-foreground">
                        Suggested angle: <span className="text-foreground">{suggestedAngle}</span>
                      </p>
                    )}
                  </BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          </MessageGroup>

          <Marker variant="separator">
            <MarkerContent>Quick Context Interview</MarkerContent>
          </Marker>

          <Card>
            <CardContent className="pt-6">
              <Questionnaire
                items={questionnaireItems}
                shortcuts="numbers"
                onSubmit={handleGenerateArticle}
              >
                <QuestionnaireProgress />

                {questions.map((q) => (
                  <QuestionnaireItem
                    key={q.id}
                    name={q.id}
                    multiple={q.type === 'multiple'}
                  >
                    <QuestionnaireTitle>{q.question}</QuestionnaireTitle>
                    <QuestionnaireDescription>{q.description}</QuestionnaireDescription>

                    {q.type === 'text' ? (
                      <QuestionnaireInput
                        type="text"
                        placeholder={q.placeholder || 'Share a concrete detail or example...'}
                        value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                        onChange={(e) => handleTextAnswer(q.id, e.target.value)}
                      />
                    ) : (
                      <QuestionnaireChoices>
                        {q.options.map((opt) => {
                          const currentVal = answers[q.id];
                          const isChecked =
                            q.type === 'multiple'
                              ? Array.isArray(currentVal) && currentVal.includes(opt.value)
                              : currentVal === opt.value;

                          return (
                            <QuestionnaireChoice
                              key={opt.value}
                              value={opt.value}
                              checked={isChecked}
                              onChange={(e) => {
                                if (q.type === 'multiple') {
                                  handleMultipleChoice(q.id, opt.value, e.target.checked);
                                } else {
                                  handleSingleChoice(q.id, opt.value);
                                }
                              }}
                            >
                              <span>{opt.label}</span>
                              {opt.description && (
                                <QuestionnaireChoiceDescription>
                                  {opt.description}
                                </QuestionnaireChoiceDescription>
                              )}
                            </QuestionnaireChoice>
                          );
                        })}
                      </QuestionnaireChoices>
                    )}

                    <QuestionnaireActions>
                      <QuestionnairePrevious />
                      <QuestionnaireSkip />
                      <QuestionnaireNext />
                      <QuestionnaireSubmit disabled={isGeneratingDraft}>
                        {isGeneratingDraft ? (
                          <span className="inline-flex items-center gap-2">
                            <Spinner />
                            Generating article...
                          </span>
                        ) : (
                          'Generate article'
                        )}
                      </QuestionnaireSubmit>
                    </QuestionnaireActions>
                  </QuestionnaireItem>
                ))}
              </Questionnaire>

              <div className="mt-6 pt-5 border-t border-border flex flex-col gap-3">
                <Field>
                  <FieldLabel htmlFor="extra-notes">
                    Anything else to include before generating? (optional)
                  </FieldLabel>
                  <Textarea
                    id="extra-notes"
                    rows={2}
                    placeholder="Specific code snippet language, tone, benchmark numbers, or callouts..."
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                  />
                </Field>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setStep('topic')}
                    disabled={isGeneratingDraft}
                  >
                    Back to topic
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isGeneratingDraft}
                    onClick={() => {
                      const fakeEvent = {
                        preventDefault: () => {},
                      } as React.FormEvent<HTMLFormElement>;
                      void handleGenerateArticle(fakeEvent);
                    }}
                  >
                    {isGeneratingDraft ? (
                      <Spinner />
                    ) : (
                      <Sparkles className="size-4" aria-hidden="true" />
                    )}
                    <span>
                      {isGeneratingDraft
                        ? 'Drafting MDX article...'
                        : 'Skip remaining & generate now'}
                    </span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {step === 'review' && frontmatter && (
        <div className="flex flex-col gap-5">
          <Tabs defaultValue="editor" className="w-full">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabsList>
                <TabsTrigger value="editor">Metadata & Body</TabsTrigger>
                <TabsTrigger value="mdx">MDX Source Preview</TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Checkbox
                    id="overwrite-file"
                    checked={overwriteExisting}
                    onCheckedChange={(v) => setOverwriteExisting(Boolean(v))}
                  />
                  <label htmlFor="overwrite-file" className="cursor-pointer">
                    Allow overwrite
                  </label>
                </div>
                <Button type="button" onClick={handleSaveMdx} disabled={isSaving}>
                  {isSaving ? <Spinner /> : <Save className="size-4" aria-hidden="true" />}
                  <span>{isSaving ? 'Saving...' : 'Save to content/blogs/'}</span>
                </Button>
              </div>
            </div>

            <TabsContent value="editor" className="mt-4 flex flex-col gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="size-4 text-chart-2" />
                    <span>Content Collections Frontmatter</span>
                  </CardTitle>
                  <CardDescription>
                    Validated directly against the Zod schema in{' '}
                    <code className="font-mono text-xs">content-collections.ts</code>.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="fm-slug">Slug (filename)</FieldLabel>
                      <Input
                        id="fm-slug"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        className="font-mono text-xs"
                      />
                      <FieldDescription>
                        Saves as <code className="font-mono text-xs">content/blogs/{slug || '...'}.mdx</code>
                      </FieldDescription>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="fm-date">Date (YYYY-MM-DD)</FieldLabel>
                      <Input
                        id="fm-date"
                        value={frontmatter.date}
                        onChange={(e) =>
                          setFrontmatter({ ...frontmatter, date: e.target.value })
                        }
                        className="font-mono text-xs"
                      />
                    </Field>
                  </div>

                  <Field>
                    <FieldLabel htmlFor="fm-title">Title</FieldLabel>
                    <Input
                      id="fm-title"
                      value={frontmatter.title}
                      onChange={(e) =>
                        setFrontmatter({ ...frontmatter, title: e.target.value })
                      }
                    />
                  </Field>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="fm-seo-title">SEO Title</FieldLabel>
                      <Input
                        id="fm-seo-title"
                        value={frontmatter.seoTitle ?? ''}
                        onChange={(e) =>
                          setFrontmatter({
                            ...frontmatter,
                            seoTitle: e.target.value || undefined,
                          })
                        }
                      />
                      <FieldDescription>
                        {(frontmatter.seoTitle ?? '').length} / 80 characters
                      </FieldDescription>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="fm-read-time">Read time</FieldLabel>
                      <Input
                        id="fm-read-time"
                        value={frontmatter.readTime ?? ''}
                        onChange={(e) =>
                          setFrontmatter({
                            ...frontmatter,
                            readTime: e.target.value || undefined,
                          })
                        }
                      />
                    </Field>
                  </div>

                  <Field>
                    <FieldLabel htmlFor="fm-seo-desc">SEO Meta Description</FieldLabel>
                    <Textarea
                      id="fm-seo-desc"
                      rows={2}
                      value={frontmatter.seoDescription ?? ''}
                      onChange={(e) =>
                        setFrontmatter({
                          ...frontmatter,
                          seoDescription: e.target.value || undefined,
                        })
                      }
                    />
                    <FieldDescription>
                      {(frontmatter.seoDescription ?? '').length} / 200 characters
                    </FieldDescription>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="fm-summary">Card Summary</FieldLabel>
                    <Textarea
                      id="fm-summary"
                      rows={2}
                      value={frontmatter.summary}
                      onChange={(e) =>
                        setFrontmatter({ ...frontmatter, summary: e.target.value })
                      }
                    />
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Field>
                      <FieldLabel htmlFor="fm-kicker">Kicker</FieldLabel>
                      <Input
                        id="fm-kicker"
                        value={frontmatter.kicker}
                        onChange={(e) =>
                          setFrontmatter({ ...frontmatter, kicker: e.target.value })
                        }
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="fm-category">Category Label</FieldLabel>
                      <Input
                        id="fm-category"
                        value={frontmatter.categoryLabel}
                        onChange={(e) =>
                          setFrontmatter({
                            ...frontmatter,
                            categoryLabel: e.target.value,
                          })
                        }
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="fm-footer-tags">Footer Tags</FieldLabel>
                      <Input
                        id="fm-footer-tags"
                        value={frontmatter.footerTags}
                        onChange={(e) =>
                          setFrontmatter({ ...frontmatter, footerTags: e.target.value })
                        }
                      />
                    </Field>
                  </div>

                  <Field>
                    <FieldLabel htmlFor="fm-stack-tags">Stack Tags (comma-separated)</FieldLabel>
                    <Input
                      id="fm-stack-tags"
                      value={stackTagsText}
                      onChange={(e) => setStackTagsText(e.target.value)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Topics</FieldLabel>
                    <div className="flex flex-wrap gap-4 pt-1">
                      {TOPIC_VALUES.map((topicVal) => {
                        const checked = frontmatter.topics.includes(topicVal);
                        return (
                          <label
                            key={topicVal}
                            className="flex items-center gap-2 text-sm cursor-pointer"
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(v) =>
                                toggleTopicValue(topicVal, Boolean(v))
                              }
                            />
                            <span>{TOPIC_LABELS[topicVal]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center justify-between rounded-md border border-input px-3 py-2.5">
                      <div>
                        <p className="text-sm font-medium">Draft mode</p>
                        <p className="text-xs text-muted-foreground">
                          Hide from public listing until set to false
                        </p>
                      </div>
                      <Switch
                        checked={frontmatter.draft}
                        onCheckedChange={(checked) =>
                          setFrontmatter({ ...frontmatter, draft: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-md border border-input px-3 py-2.5">
                      <div>
                        <p className="text-sm font-medium">Featured article</p>
                        <p className="text-xs text-muted-foreground">
                          Highlight on the portfolio overview
                        </p>
                      </div>
                      <Switch
                        checked={frontmatter.featured}
                        onCheckedChange={(checked) =>
                          setFrontmatter({ ...frontmatter, featured: checked })
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Article Body (MDX)</CardTitle>
                  <CardDescription>
                    Edit sections, headings, or code samples before writing the file to disk.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={bodyContent}
                    onChange={(e) => setBodyContent(e.target.value)}
                    rows={18}
                    className="font-mono text-xs leading-relaxed"
                  />
                </CardContent>
              </Card>

              {suggestedImagePrompt && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Suggested Cover Image Prompt</CardTitle>
                    <CardDescription>
                      Carried over automatically when you open the separate image generator.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{suggestedImagePrompt}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="mdx" className="mt-4">
              <CodeBlock size="sm">
                <CodeBlockHeader>
                  <CodeBlockTitle>content/blogs/{slug}.mdx</CodeBlockTitle>
                  <CodeBlockActions>
                    <CodeBlockCopyButton value={liveMdxPreview} />
                  </CodeBlockActions>
                </CodeBlockHeader>
                <CodeBlockContent wrap className="max-h-[600px]">
                  {liveMdxPreview}
                </CodeBlockContent>
              </CodeBlock>
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button type="button" variant="outline" onClick={() => setStep('questions')}>
              Back to questions
            </Button>
            <Button type="button" onClick={handleSaveMdx} disabled={isSaving}>
              {isSaving ? <Spinner /> : <Save className="size-4" aria-hidden="true" />}
              <span>{isSaving ? 'Saving MDX...' : 'Save to content/blogs/'}</span>
            </Button>
          </div>
        </div>
      )}

      {step === 'saved' && savedSummary && (
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-muted border border-border flex items-center justify-center text-chart-2">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <CardTitle>Article saved locally</CardTitle>
                  <CardDescription>
                    Written to <code className="font-mono text-xs">{savedSummary.relativePath}</code> (
                    {savedSummary.bytes.toLocaleString()} bytes)
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={savedSummary.draft ? 'secondary' : 'default'}>
                  {savedSummary.draft ? 'Draft' : 'Published'}
                </Badge>
                <Badge variant="outline" className="font-mono text-xs">
                  {savedSummary.fileName}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground">
                Next step: generate a matching cover image in the separate Image Studio tool. It will
                save under <code className="font-mono text-xs">public/images/blogs/</code> and
                optionally attach <code className="font-mono text-xs">ogImage</code> right into this
                post’s frontmatter.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  type="button"
                  onClick={() =>
                    void navigate({
                      to: '/admin/generate-image',
                      search: {
                        slug: savedSummary.slug,
                        prompt: suggestedImagePrompt || undefined,
                      },
                    })
                  }
                >
                  <ImagePlus className="size-4" aria-hidden="true" />
                  <span>Generate cover image</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>

                {!savedSummary.draft && (
                  <Button asChild variant="outline">
                    <Link to="/blogs/$slug" params={{ slug: savedSummary.slug }}>
                      View live post
                    </Link>
                  </Button>
                )}

                <Button type="button" variant="ghost" onClick={resetWizard}>
                  Write another article
                </Button>
              </div>
            </CardContent>
          </Card>

          <CodeBlock size="sm">
            <CodeBlockHeader>
              <CodeBlockTitle>Saved file: {savedSummary.relativePath}</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={liveMdxPreview} />
              </CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent wrap className="max-h-[420px]">
              {liveMdxPreview}
            </CodeBlockContent>
          </CodeBlock>
        </div>
      )}
    </main>
  );
}
