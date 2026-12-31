import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  ImagePlus,
  PencilLine,
  RefreshCw,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { Spinner } from '@/src/components/ui/spinner';
import { Switch } from '@/src/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { Textarea } from '@/src/components/ui/textarea';
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/src/components/ui/trace';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import {
  generateBlogImageFn,
  getStudioStatusFn,
  listLocalBlogsFn,
  type LocalBlogEntry,
} from '@/src/server/studio';

const searchSchema = z.object({
  slug: z.string().optional(),
  prompt: z.string().max(2000).optional(),
});

export const Route = createFileRoute('/admin/generate-image')({
  validateSearch: (search) => searchSchema.parse(search),
  loader: async () => {
    const [studio, blogs] = await Promise.all([getStudioStatusFn(), listLocalBlogsFn()]);
    return { studio, blogs };
  },
  head: () => ({
    meta: [
      { title: 'Generate Image — Private Workspace' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: GenerateImagePage,
});

const STYLE_PRESETS = [
  {
    label: 'Minimal geometric',
    suffix:
      'Minimalist editorial geometric illustration, clean lines, balanced negative space, no text or letters, 16:9 composition.',
  },
  {
    label: 'Dark technical',
    suffix:
      'Dark matte editorial tech aesthetic, subtle emerald and slate lighting accents, crisp depth of field, no text or words.',
  },
  {
    label: 'Isometric architecture',
    suffix:
      'Clean isometric architectural diagram illustration, soft studio lighting, muted neutral palette with one accent color, no labels or text.',
  },
  {
    label: 'Abstract glass',
    suffix:
      'Abstract layered translucent glass forms suggesting speed and precision, soft studio gradients, modern blog cover art, no text.',
  },
];

function buildDefaultPrompt(blog: LocalBlogEntry): string {
  const context = blog.summary ? ` ${blog.summary}` : '';
  return `Editorial widescreen cover illustration for a software engineering article titled "${blog.title}".${context} Clean modern aesthetic, subtle depth and lighting, strictly no text, no letters, no watermarks.`;
}

interface GeneratedResultState {
  slug: string;
  provider: 'grok' | 'openai';
  modelUsed: string;
  publicUrl: string;
  relativePath: string;
  bytes: number;
  mimeType: string;
  frontmatterUpdated: boolean;
  dataUrlPreview: string;
  savedAt: string;
}

function GenerateImagePage() {
  const { studio, blogs: initialBlogs } = Route.useLoaderData();
  const search = Route.useSearch();

  const [blogs, setBlogs] = useState<LocalBlogEntry[]>(initialBlogs);
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    if (search.slug && initialBlogs.some((b) => b.slug === search.slug)) {
      return search.slug;
    }
    return initialBlogs[0]?.slug ?? '';
  });

  const [provider, setProvider] = useState<'grok' | 'openai'>(() => {
    if (studio.providers.grok) return 'grok';
    if (studio.providers.openai) return 'openai';
    return 'grok';
  });

  const [grokModel, setGrokModel] = useState<string>(
    studio.grokModels[0]?.id ?? 'grok-imagine-image-2.0'
  );
  const [grokSize, setGrokSize] = useState<string>(studio.grokSizes[0] ?? '16:9_2k');
  const [grokQuality, setGrokQuality] = useState<string>('medium');

  const [openaiModel, setOpenaiModel] = useState<string>(
    studio.openaiModels[0]?.id ?? 'gpt-image-2.5-flare'
  );
  const [openaiSize, setOpenaiSize] = useState<string>(studio.openaiSizes[0] ?? '1536x1024');
  const [openaiQuality, setOpenaiQuality] = useState<string>('auto');

  const selectedBlog = useMemo(
    () => blogs.find((b) => b.slug === selectedSlug) ?? null,
    [blogs, selectedSlug]
  );

  const [prompt, setPrompt] = useState<string>(() => {
    if (search.prompt) return search.prompt;
    const match =
      (search.slug && initialBlogs.find((b) => b.slug === search.slug)) ||
      initialBlogs[0];
    return match ? buildDefaultPrompt(match) : '';
  });
  const [updateFrontmatter, setUpdateFrontmatter] = useState(true);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generated, setGenerated] = useState<GeneratedResultState | null>(null);

  useEffect(() => {
    if (search.slug && blogs.some((b) => b.slug === search.slug)) {
      setSelectedSlug(search.slug);
      if (search.prompt) {
        setPrompt(search.prompt);
      }
    }
  }, [search.slug, search.prompt, blogs]);

  function handleSelectBlog(nextSlug: string) {
    setSelectedSlug(nextSlug);
    setErrorMessage(null);
    const nextBlog = blogs.find((b) => b.slug === nextSlug);
    if (nextBlog) {
      setPrompt(buildDefaultPrompt(nextBlog));
    }
  }

  async function handleRefreshBlogs() {
    setIsRefreshing(true);
    setErrorMessage(null);
    try {
      const updated = await listLocalBlogsFn();
      setBlogs(updated);
      if (!updated.some((b) => b.slug === selectedSlug) && updated[0]) {
        setSelectedSlug(updated[0].slug);
        setPrompt(buildDefaultPrompt(updated[0]));
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to refresh local blog list.'
      );
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleGenerateImage(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedSlug) {
      setErrorMessage('Please choose an article from the dropdown first.');
      return;
    }
    if (prompt.trim().length < 10) {
      setErrorMessage('Please provide a descriptive prompt (at least 10 characters).');
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);
    try {
      const result = await generateBlogImageFn({
        data: {
          slug: selectedSlug,
          provider,
          model: provider === 'grok' ? grokModel : openaiModel,
          prompt: prompt.trim(),
          size: provider === 'grok' ? grokSize : openaiSize,
          quality: provider === 'grok' ? grokQuality : openaiQuality,
          updateFrontmatter,
        },
      });
      setGenerated(result);
      const refreshed = await listLocalBlogsFn();
      setBlogs(refreshed);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Failed to generate image. Check provider configuration and prompt.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  const activeProviderReady =
    provider === 'grok' ? studio.providers.grok : studio.providers.openai;
  const activeKeyName = provider === 'grok' ? 'XAI_API_KEY' : 'OPENAI_API_KEY';

  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-6xl w-full mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
              Local Asset Studio
            </span>
            <Badge
              variant={studio.providers.grok ? 'outline' : 'secondary'}
              className="font-mono text-[10px] uppercase tracking-wider"
            >
              {studio.providers.grok ? 'Grok ready' : 'XAI_API_KEY unset'}
            </Badge>
            <Badge
              variant={studio.providers.openai ? 'outline' : 'secondary'}
              className="font-mono text-[10px] uppercase tracking-wider"
            >
              {studio.providers.openai ? 'OpenAI ready' : 'OPENAI_API_KEY unset'}
            </Badge>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            Generate Blog Cover Image
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Pick any local article from{' '}
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
              content/blogs/
            </code>
            , choose either the xAI Grok or OpenAI TanStack AI adapter, and save the cover image to{' '}
            <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
              public/images/blogs/
            </code>
            .
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link to="/admin/article-writer">
            <PencilLine className="size-4" aria-hidden="true" />
            <span>Article Writer</span>
          </Link>
        </Button>
      </div>

      {!activeProviderReady && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>{activeKeyName} is not configured</AlertTitle>
          <AlertDescription>
            Add <code className="font-mono text-xs">{activeKeyName}</code> to your local{' '}
            <code className="font-mono text-xs">.env</code> file (or switch to another configured
            adapter tab) before generating cover art.
          </AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Image generation error</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Article & Adapter Setup</CardTitle>
            <CardDescription>
              Select the target MDX post and configure your preferred image generation adapter.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerateImage} className="flex flex-col gap-6">
              <FieldGroup>
                <Field>
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel htmlFor="blog-select">Target blog post</FieldLabel>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={handleRefreshBlogs}
                      disabled={isRefreshing}
                    >
                      <RefreshCw
                        className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>Refresh list</span>
                    </Button>
                  </div>

                  <Select value={selectedSlug} onValueChange={handleSelectBlog}>
                    <SelectTrigger id="blog-select" className="w-full">
                      <SelectValue placeholder="Choose a local blog post" />
                    </SelectTrigger>
                    <SelectContent>
                      {blogs.map((blog) => (
                        <SelectItem key={blog.slug} value={blog.slug}>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate">{blog.title}</span>
                            {blog.draft && (
                              <Badge variant="secondary" className="text-[10px] shrink-0">
                                Draft
                              </Badge>
                            )}
                            {blog.ogImage && (
                              <Badge variant="outline" className="text-[10px] shrink-0">
                                Has cover
                              </Badge>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {selectedBlog && (
                    <FieldDescription>
                      File: <code className="font-mono text-xs">content/blogs/{selectedBlog.fileName}</code>
                      {selectedBlog.date ? ` · ${selectedBlog.date}` : ''}
                    </FieldDescription>
                  )}
                </Field>

                <Field>
                  <FieldLabel>Image adapter</FieldLabel>
                  <Tabs
                    value={provider}
                    onValueChange={(val) => setProvider(val as 'grok' | 'openai')}
                    className="w-full"
                  >
                    <TabsList className="grid grid-cols-2 w-full">
                      <TabsTrigger value="grok">xAI Grok (@tanstack/ai-grok)</TabsTrigger>
                      <TabsTrigger value="openai">OpenAI (@tanstack/ai-openai)</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </Field>

                {provider === 'grok' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Field className="sm:col-span-1">
                      <FieldLabel htmlFor="grok-model">Model</FieldLabel>
                      <Select value={grokModel} onValueChange={setGrokModel}>
                        <SelectTrigger id="grok-model" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {studio.grokModels.map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="grok-size">Size / Ratio</FieldLabel>
                      <Select value={grokSize} onValueChange={setGrokSize}>
                        <SelectTrigger id="grok-size" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {studio.grokSizes.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="grok-quality">Quality</FieldLabel>
                      <Select value={grokQuality} onValueChange={setGrokQuality}>
                        <SelectTrigger id="grok-quality" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {studio.grokQualities.map((q) => (
                            <SelectItem key={q} value={q}>
                              {q}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Field className="sm:col-span-1">
                      <FieldLabel htmlFor="openai-model">Model</FieldLabel>
                      <Select value={openaiModel} onValueChange={setOpenaiModel}>
                        <SelectTrigger id="openai-model" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {studio.openaiModels.map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="openai-size">Size</FieldLabel>
                      <Select value={openaiSize} onValueChange={setOpenaiSize}>
                        <SelectTrigger id="openai-size" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {studio.openaiSizes.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="openai-quality">Quality</FieldLabel>
                      <Select value={openaiQuality} onValueChange={setOpenaiQuality}>
                        <SelectTrigger id="openai-quality" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {studio.openaiQualities.map((q) => (
                            <SelectItem key={q} value={q}>
                              {q}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                )}

                <Field>
                  <FieldLabel htmlFor="image-prompt">Visual prompt</FieldLabel>
                  <Textarea
                    id="image-prompt"
                    rows={4}
                    placeholder="Describe the editorial cover art you want generated..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    required
                  />
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    {STYLE_PRESETS.map((preset) => (
                      <Button
                        key={preset.label}
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() =>
                          setPrompt((prev) => {
                            const base = prev.trim();
                            return base ? `${base} ${preset.suffix}` : preset.suffix;
                          })
                        }
                      >
                        <Sparkles className="size-3" aria-hidden="true" />
                        <span>{preset.label}</span>
                      </Button>
                    ))}
                  </div>
                </Field>

                <div className="flex items-center justify-between rounded-md border border-input px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium">Auto-update MDX frontmatter</p>
                    <p className="text-xs text-muted-foreground">
                      Writes <code className="font-mono text-xs">ogImage</code> directly into{' '}
                      <code className="font-mono text-xs">{selectedSlug || '<slug>'}.mdx</code>
                    </p>
                  </div>
                  <Switch
                    checked={updateFrontmatter}
                    onCheckedChange={setUpdateFrontmatter}
                  />
                </div>
              </FieldGroup>

              <Button
                type="submit"
                disabled={isGenerating || !selectedSlug || prompt.trim().length < 10}
                className="w-full sm:w-auto self-end"
              >
                {isGenerating ? (
                  <Spinner />
                ) : (
                  <ImagePlus className="size-4" aria-hidden="true" />
                )}
                <span>
                  {isGenerating
                    ? `Generating with ${provider === 'grok' ? 'Grok' : 'OpenAI'}...`
                    : `Generate & save cover`}
                </span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileImage className="size-4 text-chart-2" />
                <span>Output Preview</span>
              </CardTitle>
              <CardDescription>
                Images are saved under <code className="font-mono text-xs">public/images/blogs/</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Trace>
                <TraceLine status={isGenerating ? 'running' : undefined}>
                  <TraceIcon>
                    {generated ? (
                      <CheckCircle2 className="size-4 text-chart-2" />
                    ) : (
                      <Sparkles className="size-4 text-muted-foreground" />
                    )}
                  </TraceIcon>
                  <TraceTitle>
                    {isGenerating
                      ? `Calling ${provider === 'grok' ? 'grokImage' : 'openaiImage'}...`
                      : generated
                        ? `Saved ${generated.relativePath}`
                        : 'Waiting for generation'}
                  </TraceTitle>
                  {generated && (
                    <TraceDescription>{Math.round(generated.bytes / 1024)} KB</TraceDescription>
                  )}
                </TraceLine>
              </Trace>

              {generated ? (
                <div className="flex flex-col gap-3">
                  <div className="overflow-hidden rounded-lg border border-border bg-muted aspect-[16/10]">
                    <img
                      src={generated.dataUrlPreview}
                      alt={`Generated cover for ${generated.slug}`}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant="outline" className="font-mono">
                      {generated.provider} · {generated.modelUsed}
                    </Badge>
                    {generated.frontmatterUpdated && (
                      <Badge variant="default">ogImage updated</Badge>
                    )}
                  </div>
                  <CodeBlock size="sm">
                    <CodeBlockHeader>
                      <CodeBlockTitle>Frontmatter reference</CodeBlockTitle>
                      <CodeBlockActions>
                        <CodeBlockCopyButton
                          value={`ogImage: "${generated.publicUrl}"`}
                        />
                      </CodeBlockActions>
                    </CodeBlockHeader>
                    <CodeBlockContent>{`ogImage: "${generated.publicUrl}"`}</CodeBlockContent>
                  </CodeBlock>
                </div>
              ) : selectedBlog?.ogImage && selectedBlog.hasLocalCoverFile ? (
                <div className="flex flex-col gap-2">
                  <p className="text-xs text-muted-foreground">Current saved cover:</p>
                  <div className="overflow-hidden rounded-lg border border-border bg-muted aspect-[16/10]">
                    <img
                      src={selectedBlog.ogImage}
                      alt={`Current cover for ${selectedBlog.title}`}
                      className="size-full object-cover"
                    />
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">
                    {selectedBlog.ogImage}
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-muted/40 aspect-[16/10] flex flex-col items-center justify-center gap-2 text-center p-6">
                  <FileImage className="size-8 text-muted-foreground/60" aria-hidden="true" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No cover image generated yet
                  </p>
                  <p className="text-xs text-muted-foreground/80">
                    Choose an adapter and prompt on the left to generate a cover for this article.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Local Workflow</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground flex flex-col gap-2">
              <p>
                1. Write and save an article in{' '}
                <code className="font-mono text-foreground">/admin/article-writer</code>.
              </p>
              <p>
                2. Generate and attach its cover image here (saved in{' '}
                <code className="font-mono text-foreground">public/images/blogs/</code>).
              </p>
              <p>
                3. Commit both files and push — Content Collections picks up the post and image
                automatically.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
