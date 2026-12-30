import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { chat, generateImage } from '@tanstack/ai';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_WRITER_MODELS,
  GROK_IMAGE_MODEL_OPTIONS,
  GROK_IMAGE_QUALITIES,
  GROK_IMAGE_SIZES,
  OPENAI_IMAGE_MODEL_OPTIONS,
  OPENAI_IMAGE_QUALITIES,
  OPENAI_IMAGE_SIZES,
  getGeminiTextAdapter,
  getGrokImageAdapter,
  getOpenAIImageAdapter,
  getProviderAvailability,
} from '../lib/ai-adapters';
import {
  blogFrontmatterSchema,
  blogSlugSchema,
  clarifyingQuestionsResponseSchema,
  generatedArticleSchema,
  getTodayIsoDate,
  serializeMdxFile,
  slugifyTopic,
  upsertFrontmatterString,
} from '../lib/blog-schema';
import { authMiddleware } from '../middleware/auth';

const BLOGS_ROOT = path.resolve(process.cwd(), 'content', 'blogs');
const PUBLIC_IMAGES_ROOT = path.resolve(process.cwd(), 'public', 'images', 'blogs');

const allowedGeminiIds = GEMINI_WRITER_MODELS.map((m) => m.id) as [string, ...string[]];
const allowedGrokIds = GROK_IMAGE_MODEL_OPTIONS.map((m) => m.id) as [string, ...string[]];
const allowedOpenAIIds = OPENAI_IMAGE_MODEL_OPTIONS.map((m) => m.id) as [string, ...string[]];

function resolveConfinedPath(baseDir: string, fileName: string): string {
  const safeBase = path.resolve(baseDir);
  const resolved = path.resolve(safeBase, fileName);
  if (!resolved.startsWith(safeBase + path.sep)) {
    throw new Error('Invalid file path.');
  }
  return resolved;
}

function unquoteYamlScalar(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    try {
      if (trimmed.startsWith('"')) {
        return JSON.parse(trimmed) as string;
      }
      return trimmed.slice(1, -1).replace(/''/g, "'");
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

function parseBasicFrontmatter(rawMdx: string): Record<string, string | boolean | string[]> {
  const match = rawMdx.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    return {};
  }
  const result: Record<string, string | boolean | string[]> = {};
  const lines = match[1].split(/\r?\n/);
  let currentListKey: string | null = null;

  for (const line of lines) {
    if (/^\s+-\s+/.test(line) && currentListKey) {
      const item = unquoteYamlScalar(line.replace(/^\s+-\s+/, ''));
      const existing = result[currentListKey];
      if (Array.isArray(existing)) {
        existing.push(item);
      } else {
        result[currentListKey] = [item];
      }
      continue;
    }

    const kv = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!kv) {
      continue;
    }
    const [, key, rawValue] = kv;
    if (!rawValue.trim()) {
      currentListKey = key;
      result[key] = [];
      continue;
    }
    currentListKey = null;
    const val = rawValue.trim();
    if (val === 'true') {
      result[key] = true;
    } else if (val === 'false') {
      result[key] = false;
    } else {
      result[key] = unquoteYamlScalar(val);
    }
  }
  return result;
}

function detectImageExtension(buffer: Buffer): { ext: 'png' | 'jpg' | 'webp'; mimeType: string } {
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: 'png', mimeType: 'image/png' };
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mimeType: 'image/jpeg' };
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mimeType: 'image/webp' };
  }
  return { ext: 'png', mimeType: 'image/png' };
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower.endsWith('.local') || lower.endsWith('.internal')) {
    return true;
  }
  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) {
    const [a, b] = lower.split('.').map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  if (ipVersion === 6) {
    if (lower === '::1' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:')) {
      return true;
    }
  }
  return false;
}

const ALLOWED_IMAGE_HOST_SUFFIXES = [
  '.x.ai',
  'imgen.x.ai',
  '.openai.com',
  '.oaiusercontent.com',
  '.blob.core.windows.net',
];

async function fetchGeneratedImageUrl(imageUrl: string): Promise<Buffer> {
  const parsed = new URL(imageUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('Generated image URL must use HTTPS.');
  }
  if (isPrivateOrLocalHostname(parsed.hostname)) {
    throw new Error('Blocked unsafe image host.');
  }
  const host = parsed.hostname.toLowerCase();
  const isAllowed = ALLOWED_IMAGE_HOST_SUFFIXES.some(
    (suffix) => host === suffix || host.endsWith(suffix)
  );
  if (!isAllowed) {
    throw new Error(`Unexpected image host returned by provider: ${host}`);
  }
  const res = await fetch(parsed.toString(), { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) {
    throw new Error(`Failed to download generated image (HTTP ${res.status}).`);
  }
  const arrayBuf = await res.arrayBuffer();
  if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > 20 * 1024 * 1024) {
    throw new Error('Generated image payload size is invalid.');
  }
  return Buffer.from(arrayBuf);
}

export interface LocalBlogEntry {
  slug: string;
  fileName: string;
  title: string;
  summary: string;
  categoryLabel: string;
  kicker: string;
  date: string;
  draft: boolean;
  ogImage: string | null;
  topics: string[];
  hasLocalCoverFile: boolean;
}

export const getStudioStatusFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async () => {
    return {
      providers: getProviderAvailability(),
      geminiModels: GEMINI_WRITER_MODELS,
      grokModels: GROK_IMAGE_MODEL_OPTIONS,
      grokSizes: GROK_IMAGE_SIZES,
      grokQualities: GROK_IMAGE_QUALITIES,
      openaiModels: OPENAI_IMAGE_MODEL_OPTIONS,
      openaiSizes: OPENAI_IMAGE_SIZES,
      openaiQualities: OPENAI_IMAGE_QUALITIES,
    };
  });

const generateQuestionsInputSchema = z.object({
  topic: z.string().trim().min(3, 'Enter a topic with at least 3 characters').max(400),
  notes: z.string().trim().max(1500).optional(),
  model: z.string().optional(),
});

export const generateClarifyingQuestionsFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => generateQuestionsInputSchema.parse(input))
  .handler(async ({ data }) => {
    const selectedModel = allowedGeminiIds.includes(data.model ?? '')
      ? (data.model as (typeof GEMINI_WRITER_MODELS)[number]['id'])
      : DEFAULT_GEMINI_MODEL;

    const adapter = getGeminiTextAdapter(selectedModel);

    const prompt = [
      `The author wants to write a technical engineering blog article for their full-stack developer portfolio.`,
      `Topic: ${data.topic}`,
      data.notes ? `Initial author notes: ${data.notes}` : null,
      '',
      'Generate exactly 5 crisp, high-leverage clarifying questions that will give you rich context before drafting the article.',
      '- Mix question types thoughtfully: use "single" for clear editorial choices (e.g. target audience, depth level), "multiple" for topics/sections to include, and 1 "text" question for a concrete personal example, metric, or war story.',
      '- Keep option labels concise and specific to the user topic.',
      '- For "text" questions, return options: [] and provide a helpful placeholder.',
      '- Avoid generic filler questions.',
    ]
      .filter(Boolean)
      .join('\n');

    const result = await chat({
      adapter,
      messages: [{ role: 'user', content: prompt }],
      systemPrompts: [
        'You are a senior technical editor interviewing a full-stack engineer (Abhijit Karmakar) to gather authentic, practical context before writing an MDX engineering blog post.',
      ],
      threadId: `article-questions-${randomUUID()}`,
      outputSchema: clarifyingQuestionsResponseSchema,
    });

    return {
      ...result,
      modelUsed: selectedModel,
    };
  });

const generateArticleInputSchema = z.object({
  topic: z.string().trim().min(3).max(400),
  initialNotes: z.string().trim().max(1500).optional(),
  answers: z
    .array(
      z.object({
        question: z.string().trim().min(1),
        answer: z.string().trim(),
      })
    )
    .max(12),
  additionalNotes: z.string().trim().max(2000).optional(),
  draftByDefault: z.boolean().default(true),
  model: z.string().optional(),
});

export const generateArticleDraftFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => generateArticleInputSchema.parse(input))
  .handler(async ({ data }) => {
    const selectedModel = allowedGeminiIds.includes(data.model ?? '')
      ? (data.model as (typeof GEMINI_WRITER_MODELS)[number]['id'])
      : DEFAULT_GEMINI_MODEL;

    const adapter = getGeminiTextAdapter(selectedModel);

    const answeredBlock = data.answers
      .filter((a) => a.answer.trim().length > 0)
      .map((a, idx) => `${idx + 1}. Q: ${a.question}\n   A: ${a.answer}`)
      .join('\n');

    const prompt = [
      `Write a complete, publication-ready technical engineering blog post in MDX format.`,
      `Topic: ${data.topic}`,
      data.initialNotes ? `Initial Notes: ${data.initialNotes}` : null,
      answeredBlock ? `\nInterview Context from the Author:\n${answeredBlock}` : null,
      data.additionalNotes ? `\nAdditional Instructions:\n${data.additionalNotes}` : null,
      '',
      'Strict Requirements:',
      '- Follow the structured output schema completely.',
      '- `topics` must ONLY use values from: genai, nextjs, a11y, backend.',
      '- `seoTitle` must be <= 80 characters and end with " — Abhijit Karmakar".',
      '- `seoDescription` must be 110-160 characters, compelling and SEO-friendly.',
      '- `content` must be well-structured Markdown/MDX starting with `## ` section headings (NO frontmatter fences, NO duplicate `# ` H1 title).',
      '- Include practical takeaways, bullet lists, and fenced code blocks where helpful.',
      '- Avoid generic AI fluff or buzzword filler; write in a crisp, grounded engineer-to-engineer voice.',
      '- `suggestedImagePrompt` should describe a tasteful editorial 16:9 cover graphic with NO text, letters, or words inside the image.',
    ]
      .filter(Boolean)
      .join('\n');

    const generated = await chat({
      adapter,
      messages: [{ role: 'user', content: prompt }],
      systemPrompts: [
        'You are a senior full-stack software engineer and technical writer authoring MDX blog posts for Abhijit Karmakar’s portfolio site.',
      ],
      threadId: `article-draft-${randomUUID()}`,
      outputSchema: generatedArticleSchema,
    });

    const sanitizedSlug = slugifyTopic(generated.slug || generated.title || data.topic);
    const cleanedBody = generated.content
      .replace(/^---[\s\S]*?---\s*/, '')
      .replace(/^#\s+[^\n]+\n+/, '')
      .trim();

    const frontmatter = blogFrontmatterSchema.parse({
      title: generated.title.trim(),
      seoTitle: generated.seoTitle.trim().slice(0, 80),
      seoDescription: generated.seoDescription.trim().slice(0, 200),
      summary: generated.summary.trim(),
      kicker: generated.kicker.trim().toUpperCase(),
      categoryLabel: generated.categoryLabel.trim().toUpperCase(),
      topics: generated.topics,
      keywords:
        generated.keywords.map((k) => k.trim()).filter(Boolean).length > 0
          ? generated.keywords.map((k) => k.trim()).filter(Boolean)
          : generated.stackTags.map((t) => t.trim()).filter(Boolean),
      date: getTodayIsoDate(),
      draft: data.draftByDefault,
      readTime: generated.readTime.trim() || undefined,
      views: 0,
      featured: false,
      stackTags: generated.stackTags.map((t) => t.trim()).filter(Boolean),
      footerTags: generated.footerTags.trim(),
      author: 'Abhijit Karmakar',
      hasSmartWealthPreview: false,
    });

    return {
      slug: sanitizedSlug,
      frontmatter,
      content: cleanedBody,
      suggestedImagePrompt: generated.suggestedImagePrompt.trim(),
      mdxPreview: serializeMdxFile(frontmatter, cleanedBody),
      modelUsed: selectedModel,
    };
  });

const saveArticleInputSchema = z.object({
  slug: blogSlugSchema,
  frontmatter: blogFrontmatterSchema,
  content: z.string().trim().min(50, 'Article content must be at least 50 characters'),
  overwrite: z.boolean().default(false),
});

export const saveArticleMdxFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => saveArticleInputSchema.parse(input))
  .handler(async ({ data }) => {
    await fs.mkdir(BLOGS_ROOT, { recursive: true });
    const fileName = `${data.slug}.mdx`;
    const targetPath = resolveConfinedPath(BLOGS_ROOT, fileName);

    if (!data.overwrite) {
      try {
        await fs.access(targetPath);
        throw new Error(
          `An article named "content/blogs/${fileName}" already exists. Change the slug or enable overwrite to replace it.`
        );
      } catch (err) {
        if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
          throw err;
        }
      }
    }

    const mdxContent = serializeMdxFile(data.frontmatter, data.content);
    await fs.writeFile(targetPath, mdxContent, 'utf8');

    return {
      slug: data.slug,
      fileName,
      relativePath: `content/blogs/${fileName}`,
      bytes: Buffer.byteLength(mdxContent, 'utf8'),
      draft: data.frontmatter.draft,
      savedAt: new Date().toISOString(),
    };
  });

export const listLocalBlogsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async (): Promise<LocalBlogEntry[]> => {
    await fs.mkdir(BLOGS_ROOT, { recursive: true });
    const entries = await fs.readdir(BLOGS_ROOT, { withFileTypes: true });
    const mdxFiles = entries
      .filter((e) => e.isFile() && e.name.endsWith('.mdx'))
      .map((e) => e.name);

    const results: LocalBlogEntry[] = [];

    for (const fileName of mdxFiles) {
      const slug = fileName.replace(/\.mdx$/, '');
      const fullPath = resolveConfinedPath(BLOGS_ROOT, fileName);
      const raw = await fs.readFile(fullPath, 'utf8');
      const fm = parseBasicFrontmatter(raw);

      const ogImage = typeof fm.ogImage === 'string' && fm.ogImage.trim() ? fm.ogImage.trim() : null;
      let hasLocalCoverFile = false;
      if (ogImage && ogImage.startsWith('/images/blogs/')) {
        const imageFileName = ogImage.replace('/images/blogs/', '');
        if (!imageFileName.includes('..') && !imageFileName.includes('/')) {
          try {
            const imgPath = resolveConfinedPath(PUBLIC_IMAGES_ROOT, imageFileName);
            await fs.access(imgPath);
            hasLocalCoverFile = true;
          } catch {
            hasLocalCoverFile = false;
          }
        }
      }

      results.push({
        slug,
        fileName,
        title: typeof fm.title === 'string' ? fm.title : slug,
        summary: typeof fm.summary === 'string' ? fm.summary : '',
        categoryLabel: typeof fm.categoryLabel === 'string' ? fm.categoryLabel : 'ARTICLE',
        kicker: typeof fm.kicker === 'string' ? fm.kicker : 'POST',
        date: typeof fm.date === 'string' ? fm.date : '',
        draft: fm.draft === true,
        ogImage,
        topics: Array.isArray(fm.topics) ? fm.topics : [],
        hasLocalCoverFile,
      });
    }

    return results.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.title.localeCompare(b.title));
  });

const generateBlogImageInputSchema = z.object({
  slug: blogSlugSchema,
  provider: z.enum(['grok', 'openai']),
  model: z.string().optional(),
  prompt: z.string().trim().min(10, 'Prompt must be at least 10 characters').max(2000),
  size: z.string().optional(),
  quality: z.string().optional(),
  updateFrontmatter: z.boolean().default(true),
});

export const generateBlogImageFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => generateBlogImageInputSchema.parse(input))
  .handler(async ({ data }) => {
    const mdxPath = resolveConfinedPath(BLOGS_ROOT, `${data.slug}.mdx`);
    try {
      await fs.access(mdxPath);
    } catch {
      throw new Error(`Blog file "content/blogs/${data.slug}.mdx" was not found.`);
    }

    let modelUsed = '';
    let result;

    if (data.provider === 'grok') {
      const selectedModel = allowedGrokIds.includes(data.model ?? '')
        ? (data.model as (typeof GROK_IMAGE_MODEL_OPTIONS)[number]['id'])
        : 'grok-imagine-image-2.0';
      const selectedSize = (GROK_IMAGE_SIZES as readonly string[]).includes(data.size ?? '')
        ? (data.size as (typeof GROK_IMAGE_SIZES)[number])
        : '16:9_2k';
      const selectedQuality = (GROK_IMAGE_QUALITIES as readonly string[]).includes(data.quality ?? '')
        ? (data.quality as (typeof GROK_IMAGE_QUALITIES)[number])
        : 'medium';

      modelUsed = selectedModel;
      const adapter = getGrokImageAdapter(selectedModel);
      result = await generateImage({
        adapter,
        prompt: data.prompt,
        threadId: `blog-image-grok-${randomUUID()}`,
        numberOfImages: 1,
        size: selectedSize,
        ...(selectedModel === 'grok-imagine-image-2.0'
          ? { modelOptions: { quality: selectedQuality } }
          : {}),
      });
    } else {
      const selectedModel = allowedOpenAIIds.includes(data.model ?? '')
        ? (data.model as (typeof OPENAI_IMAGE_MODEL_OPTIONS)[number]['id'])
        : 'gpt-image-2.5-flare';
      const selectedSize = (OPENAI_IMAGE_SIZES as readonly string[]).includes(data.size ?? '')
        ? (data.size as (typeof OPENAI_IMAGE_SIZES)[number])
        : '1536x1024';
      const selectedQuality = (OPENAI_IMAGE_QUALITIES as readonly string[]).includes(data.quality ?? '')
        ? (data.quality as (typeof OPENAI_IMAGE_QUALITIES)[number])
        : 'auto';

      modelUsed = selectedModel;
      const adapter = getOpenAIImageAdapter(selectedModel);
      result = await generateImage({
        adapter,
        prompt: data.prompt,
        threadId: `blog-image-openai-${randomUUID()}`,
        numberOfImages: 1,
        size: selectedSize,
        modelOptions: { quality: selectedQuality },
      });
    }

    const firstImage = result.images?.[0];
    if (!firstImage) {
      throw new Error('Provider returned no image data. Please try a refined prompt.');
    }

    let imageBuffer: Buffer;
    if (firstImage.b64Json) {
      imageBuffer = Buffer.from(firstImage.b64Json, 'base64');
    } else if (firstImage.url) {
      imageBuffer = await fetchGeneratedImageUrl(firstImage.url);
    } else {
      throw new Error('Provider returned an unsupported image payload.');
    }

    const { ext, mimeType } = detectImageExtension(imageBuffer);
    await fs.mkdir(PUBLIC_IMAGES_ROOT, { recursive: true });
    const fileName = `${data.slug}.${ext}`;
    const imageTargetPath = resolveConfinedPath(PUBLIC_IMAGES_ROOT, fileName);
    await fs.writeFile(imageTargetPath, imageBuffer);

    const publicUrl = `/images/blogs/${fileName}`;
    const relativePath = `public/images/blogs/${fileName}`;
    let frontmatterUpdated = false;

    if (data.updateFrontmatter) {
      const currentMdx = await fs.readFile(mdxPath, 'utf8');
      const updatedMdx = upsertFrontmatterString(currentMdx, 'ogImage', publicUrl);
      await fs.writeFile(mdxPath, updatedMdx, 'utf8');
      frontmatterUpdated = true;
    }

    return {
      slug: data.slug,
      provider: data.provider,
      modelUsed,
      publicUrl,
      relativePath,
      fileName,
      bytes: imageBuffer.byteLength,
      mimeType,
      frontmatterUpdated,
      dataUrlPreview: `data:${mimeType};base64,${imageBuffer.toString('base64')}`,
      savedAt: new Date().toISOString(),
    };
  });
