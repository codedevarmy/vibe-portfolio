import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chat } from '@tanstack/ai';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_WRITER_MODELS,
  getGeminiTextAdapter,
  getProviderAvailability,
} from '../lib/ai-adapters';
import {
  DEFAULT_FRONTMATTER_TEMPLATE,
  blogFrontmatterSchema,
  blogSlugSchema,
  getTodayIsoDate,
  serializeMdxFile,
  slugifyTopic,
  validateFrontmatterTemplate,
} from '../lib/blog-schema';
import {
  PROMPTS,
  buildOpeningInterviewMessage,
  buildVoiceSystemPrompt,
  buildWriterSystemPrompt,
  formatTranscriptMarkdown,
  type StoredInterviewMessage,
} from '../lib/ghostwriter-prompts';
import {
  ALLOWED_LANGUAGE_CODES,
  ALLOWED_WRITING_STYLES,
  getLanguagePromptDirective,
} from '../lib/languages';
import { prisma } from '../lib/prisma';
import { authMiddleware } from '../middleware/auth';
import type { Prisma } from '../generated/prisma/client';

const BLOGS_ROOT = path.resolve(process.cwd(), 'content', 'blogs');
const VOICES_ROOT = path.resolve(process.cwd(), 'public', 'voices');

const allowedGeminiIds = GEMINI_WRITER_MODELS.map((m) => m.id) as [string, ...string[]];
const voiceFileNameSchema = z
  .string()
  .trim()
  .min(4)
  .max(120)
  .regex(/^[a-z0-9][a-z0-9-]*\.md$/, 'Voice filename must be lowercase letters, numbers, hyphens, and end with .md');

function resolveConfinedPath(baseDir: string, fileName: string): string {
  const safeBase = path.resolve(baseDir);
  const resolved = path.resolve(safeBase, fileName);
  if (!resolved.startsWith(safeBase + path.sep)) {
    throw new Error('Invalid file path.');
  }
  return resolved;
}

function resolveGeminiModel(requested?: string) {
  return allowedGeminiIds.includes(requested ?? '')
    ? (requested as (typeof GEMINI_WRITER_MODELS)[number]['id'])
    : DEFAULT_GEMINI_MODEL;
}

function parseStoredMessages(raw: Prisma.JsonValue): StoredInterviewMessage[] {
  if (!Array.isArray(raw)) return [];
  const items: StoredInterviewMessage[] = [];
  for (const entry of raw) {
    if (
      entry &&
      typeof entry === 'object' &&
      !Array.isArray(entry) &&
      (entry.role === 'assistant' || entry.role === 'user') &&
      typeof entry.content === 'string'
    ) {
      items.push({
        role: entry.role,
        content: entry.content,
        timestamp: typeof entry.timestamp === 'string' ? entry.timestamp : '',
      });
    }
  }
  return items;
}

export interface DraftRevision {
  id: string;
  prompt: string;
  content: string;
  createdAt: string;
}

function parseStoredRevisions(raw: Prisma.JsonValue): DraftRevision[] {
  if (!Array.isArray(raw)) return [];
  const items: DraftRevision[] = [];
  for (const entry of raw) {
    if (
      entry &&
      typeof entry === 'object' &&
      !Array.isArray(entry) &&
      typeof entry.id === 'string' &&
      typeof entry.content === 'string'
    ) {
      items.push({
        id: entry.id,
        prompt: typeof entry.prompt === 'string' ? entry.prompt : 'Initial draft',
        content: entry.content,
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
      });
    }
  }
  return items;
}

export interface SerializedInterview {
  id: string;
  topic: string;
  contentType: string | null;
  status: string;
  model: string;
  messages: StoredInterviewMessage[];
  transcriptMd: string;
  createdAt: string;
  updatedAt: string;
}

function serializeInterview(row: {
  id: string;
  topic: string;
  contentType: string | null;
  status: string;
  model: string;
  messages: Prisma.JsonValue;
  transcriptMd: string;
  createdAt: Date;
  updatedAt: Date;
}): SerializedInterview {
  return {
    id: row.id,
    topic: row.topic,
    contentType: row.contentType,
    status: row.status,
    model: row.model,
    messages: parseStoredMessages(row.messages),
    transcriptMd: row.transcriptMd,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export interface SerializedDraft {
  id: string;
  interviewId: string | null;
  writerAgentId: string | null;
  title: string;
  slug: string | null;
  voiceFile: string | null;
  style: string;
  includeHeadings: boolean;
  seoEnabled: boolean;
  language: string;
  targetKeywords: string | null;
  frontmatterTemplate: string | null;
  content: string;
  revisions: DraftRevision[];
  status: string;
  exportedPath: string | null;
  createdAt: string;
  updatedAt: string;
}

function serializeDraft(row: {
  id: string;
  interviewId: string | null;
  writerAgentId: string | null;
  title: string;
  slug: string | null;
  voiceFile: string | null;
  style: string;
  includeHeadings: boolean;
  seoEnabled: boolean;
  language: string;
  targetKeywords: string | null;
  frontmatterTemplate: string | null;
  content: string;
  revisions: Prisma.JsonValue;
  status: string;
  exportedPath: string | null;
  createdAt: Date;
  updatedAt: Date;
}): SerializedDraft {
  return {
    id: row.id,
    interviewId: row.interviewId,
    writerAgentId: row.writerAgentId,
    title: row.title,
    slug: row.slug,
    voiceFile: row.voiceFile,
    style: row.style,
    includeHeadings: row.includeHeadings,
    seoEnabled: row.seoEnabled,
    language: row.language,
    targetKeywords: row.targetKeywords,
    frontmatterTemplate: row.frontmatterTemplate,
    content: row.content,
    revisions: parseStoredRevisions(row.revisions),
    status: row.status,
    exportedPath: row.exportedPath,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export interface VoiceProfileEntry {
  fileName: string;
  relativePath: string;
  publicUrl: string;
  content: string;
  bytes: number;
  updatedAt: string;
}

async function runGeminiText(options: {
  model: string;
  systemPrompts: string[];
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  threadId: string;
}): Promise<string> {
  const adapter = getGeminiTextAdapter(resolveGeminiModel(options.model));
  const result = await chat({
    adapter,
    systemPrompts: options.systemPrompts,
    messages: options.messages,
    threadId: options.threadId,
    stream: false,
  });

  return result.text.trim();
}

export const getContentMakerMetaFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async () => {
    await fs.mkdir(BLOGS_ROOT, { recursive: true });
    const blogEntries = await fs.readdir(BLOGS_ROOT, { withFileTypes: true });
    const blogCount = blogEntries.filter((e) => e.isFile() && e.name.endsWith('.mdx')).length;

    return {
      providers: getProviderAvailability(),
      geminiModels: GEMINI_WRITER_MODELS,
      defaultModel: DEFAULT_GEMINI_MODEL,
      blogSampleCount: blogCount,
    };
  });

/* ============================================================================
 * 1. GET INTERVIEWED (DB-backed Ghostwriter Interviewer)
 * ============================================================================ */

export const listInterviewsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<SerializedInterview[]> => {
    const rows = await prisma.interview.findMany({
      where: { userId: context.user.id },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map(serializeInterview);
  });

const idInputSchema = z.object({ id: z.string().trim().min(1) });

export const getInterviewFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedInterview | null> => {
    const row = await prisma.interview.findFirst({
      where: { id: data.id, userId: context.user.id },
    });
    return row ? serializeInterview(row) : null;
  });

const createInterviewInputSchema = z.object({
  topic: z.string().trim().min(3, 'Enter a topic of at least 3 characters').max(250),
  contentType: z.string().trim().max(80).optional(),
  model: z.string().optional(),
});

export const createInterviewFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => createInterviewInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedInterview> => {
    const model = resolveGeminiModel(data.model);
    const nowIso = new Date().toISOString();
    const messages: StoredInterviewMessage[] = [
      {
        role: 'assistant',
        content: buildOpeningInterviewMessage(data.topic),
        timestamp: nowIso,
      },
    ];

    const transcriptMd = formatTranscriptMarkdown({
      topic: data.topic,
      contentType: data.contentType ?? null,
      status: 'in_progress',
      messages,
    });

    const created = await prisma.interview.create({
      data: {
        userId: context.user.id,
        topic: data.topic,
        contentType: data.contentType ?? null,
        status: 'in_progress',
        model,
        messages: messages as unknown as Prisma.InputJsonValue,
        transcriptMd,
      },
    });

    return serializeInterview(created);
  });

const sendMessageInputSchema = z.object({
  interviewId: z.string().trim().min(1),
  message: z.string().trim().min(1, 'Type your answer before sending').max(8000),
  model: z.string().optional(),
});

function inferContentTypeFromText(text: string): string | null {
  const lower = text.toLowerCase();
  if (lower.includes('technical') || lower.includes('tutorial')) return 'Technical/Tutorial';
  if (lower.includes('narrative') || lower.includes('general')) return 'General/Narrative';
  if (lower.includes('educational') || lower.includes('explainer')) return 'Educational/Explainer';
  if (lower.includes('review') || lower.includes('analysis')) return 'Review/Analysis';
  return null;
}

export const sendInterviewMessageFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => sendMessageInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedInterview> => {
    const existing = await prisma.interview.findFirst({
      where: { id: data.interviewId, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Interview session not found.');
    }

    const currentMessages = parseStoredMessages(existing.messages);
    const detectedType =
      existing.contentType ??
      (currentMessages.length <= 2 ? inferContentTypeFromText(data.message) : null);

    const userMsg: StoredInterviewMessage = {
      role: 'user',
      content: data.message,
      timestamp: new Date().toISOString(),
    };
    const nextWithUser = [...currentMessages, userMsg];

    const lowerMsg = data.message.trim().toLowerCase();
    const userRequestedStop = ['stop', 'done', 'finish', 'end interview'].includes(lowerMsg);

    const selectedModel = resolveGeminiModel(data.model || existing.model);

    let replyText: string;
    if (userRequestedStop) {
      replyText =
        'Thank you for sharing those details! Your interview transcript has been saved and is ready for article generation. **INTERVIEW COMPLETED**';
    } else {
      replyText = await runGeminiText({
        model: selectedModel,
        systemPrompts: [
          PROMPTS.INTERVIEWER,
          `Interview Topic: ${existing.topic}${detectedType ? `\nContent Type: ${detectedType}` : ''}`,
        ],
        messages: nextWithUser.map((m) => ({ role: m.role, content: m.content })),
        threadId: `interview-${existing.id}`,
      });
    }

    const assistantMsg: StoredInterviewMessage = {
      role: 'assistant',
      content: replyText,
      timestamp: new Date().toISOString(),
    };
    const updatedMessages = [...nextWithUser, assistantMsg];

    const isCompleted =
      userRequestedStop ||
      existing.status === 'completed' ||
      /INTERVIEW COMPLETED/i.test(replyText);

    const nextStatus = isCompleted ? 'completed' : 'in_progress';
    const transcriptMd = formatTranscriptMarkdown({
      topic: existing.topic,
      contentType: detectedType,
      status: nextStatus,
      messages: updatedMessages,
    });

    const updated = await prisma.interview.update({
      where: { id: existing.id },
      data: {
        contentType: detectedType,
        status: nextStatus,
        model: selectedModel,
        messages: updatedMessages as unknown as Prisma.InputJsonValue,
        transcriptMd,
      },
    });

    return serializeInterview(updated);
  });

export const completeInterviewFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedInterview> => {
    const existing = await prisma.interview.findFirst({
      where: { id: data.id, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Interview session not found.');
    }

    const messages = parseStoredMessages(existing.messages);
    const transcriptMd = formatTranscriptMarkdown({
      topic: existing.topic,
      contentType: existing.contentType,
      status: 'completed',
      messages,
    });

    const updated = await prisma.interview.update({
      where: { id: existing.id },
      data: { status: 'completed', transcriptMd },
    });

    return serializeInterview(updated);
  });

export const deleteInterviewFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ context, data }) => {
    const existing = await prisma.interview.findFirst({
      where: { id: data.id, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Interview session not found.');
    }
    await prisma.interview.delete({ where: { id: existing.id } });
    return { deletedId: existing.id };
  });

/* ============================================================================
 * 2. GENERATE VOICE (Saved under public/voices/*.md)
 * ============================================================================ */

export const listVoiceProfilesFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async (): Promise<VoiceProfileEntry[]> => {
    await fs.mkdir(VOICES_ROOT, { recursive: true });
    const entries = await fs.readdir(VOICES_ROOT, { withFileTypes: true });
    const mdFiles = entries.filter((e) => e.isFile() && e.name.endsWith('.md'));

    const profiles: VoiceProfileEntry[] = [];
    for (const file of mdFiles) {
      const fullPath = resolveConfinedPath(VOICES_ROOT, file.name);
      const [content, stat] = await Promise.all([
        fs.readFile(fullPath, 'utf8'),
        fs.stat(fullPath),
      ]);
      profiles.push({
        fileName: file.name,
        relativePath: `public/voices/${file.name}`,
        publicUrl: `/voices/${file.name}`,
        content,
        bytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
      });
    }

    return profiles.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  });

const generateVoiceInputSchema = z.object({
  profileName: z.string().trim().max(80).optional(),
  extraSamples: z.string().trim().max(15000).optional(),
  useLocalBlogs: z.boolean().default(true),
  model: z.string().optional(),
});

export const generateVoiceProfileFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => generateVoiceInputSchema.parse(input))
  .handler(async ({ data }): Promise<VoiceProfileEntry & { sampleCount: number }> => {
    const samples: string[] = [];

    if (data.useLocalBlogs) {
      await fs.mkdir(BLOGS_ROOT, { recursive: true });
      const entries = await fs.readdir(BLOGS_ROOT, { withFileTypes: true });
      const mdxFiles = entries
        .filter((e) => e.isFile() && /\.(mdx|md)$/.test(e.name))
        .slice(0, 20);

      for (const file of mdxFiles) {
        const filePath = resolveConfinedPath(BLOGS_ROOT, file.name);
        const raw = await fs.readFile(filePath, 'utf8');
        samples.push(`--- SAMPLE: ${file.name} ---\n${raw.slice(0, 3000)}`);
      }
    }

    if (data.extraSamples?.trim()) {
      samples.push(`--- AUTHOR PASTED SAMPLES ---\n${data.extraSamples.trim()}`);
    }

    if (samples.length === 0) {
      throw new Error(
        'No writing samples found. Enable local blog scanning or paste 2–3 writing samples first.'
      );
    }

    const selectedModel = resolveGeminiModel(data.model);
    const voiceMarkdown = await runGeminiText({
      model: selectedModel,
      systemPrompts: [buildVoiceSystemPrompt('content/blogs')],
      messages: [
        {
          role: 'user',
          content: [
            `Analyze the following ${samples.length} writing sample(s) and generate a reusable voice & style profile in Markdown following the required 5-section format:`,
            '',
            samples.join('\n\n'),
          ].join('\n'),
        },
      ],
      threadId: `voice-${randomUUID()}`,
    });

    await fs.mkdir(VOICES_ROOT, { recursive: true });
    const baseSlug = data.profileName?.trim()
      ? slugifyTopic(data.profileName.trim())
      : `voice-${getTodayIsoDate()}`;
    const fileName = baseSlug.endsWith('.md') ? baseSlug : `${baseSlug}.md`;
    const safeFileName = voiceFileNameSchema.parse(fileName);
    const targetPath = resolveConfinedPath(VOICES_ROOT, safeFileName);
    await fs.writeFile(targetPath, voiceMarkdown + '\n', 'utf8');

    const stat = await fs.stat(targetPath);

    return {
      fileName: safeFileName,
      relativePath: `public/voices/${safeFileName}`,
      publicUrl: `/voices/${safeFileName}`,
      content: voiceMarkdown,
      bytes: stat.size,
      updatedAt: stat.mtime.toISOString(),
      sampleCount: samples.length,
    };
  });

const deleteVoiceInputSchema = z.object({
  fileName: voiceFileNameSchema,
});

export const deleteVoiceProfileFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => deleteVoiceInputSchema.parse(input))
  .handler(async ({ data }) => {
    const targetPath = resolveConfinedPath(VOICES_ROOT, data.fileName);
    await fs.unlink(targetPath);
    return { deletedFileName: data.fileName };
  });

/* ============================================================================
 * 2.5. WRITER AGENTS & WRITER CONFIG (DB-backed)
 * ============================================================================ */

export interface SerializedWriterAgent {
  id: string;
  name: string;
  description: string | null;
  systemPrompt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedWriterConfig {
  selectedAgentId: string | null;
  model: string;
  writingStyle: string;
  includeHeadings: boolean;
  seoEnabled: boolean;
  language: string;
  targetKeywords: string;
  frontmatterTemplate: string;
}

export const listWriterAgentsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<SerializedWriterAgent[]> => {
    const rows = await prisma.writerAgent.findMany({
      where: { userId: context.user.id },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      systemPrompt: row.systemPrompt,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  });

const createWriterAgentSchema = z.object({
  name: z.string().trim().min(2, 'Agent name must be at least 2 characters').max(80),
  description: z.string().trim().max(240).optional(),
  systemPrompt: z.string().trim().max(8000).default(''),
});

export const createWriterAgentFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => createWriterAgentSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedWriterAgent> => {
    const existing = await prisma.writerAgent.findFirst({
      where: { userId: context.user.id, name: data.name },
    });
    if (existing) {
      throw new Error(`A writer agent named "${data.name}" already exists.`);
    }

    const row = await prisma.writerAgent.create({
      data: {
        userId: context.user.id,
        name: data.name,
        description: data.description || null,
        systemPrompt:
          data.systemPrompt ||
          `You are "${data.name}", a specialized technical writer. Prioritize clarity, authentic engineering insight, and crisp structure.`,
      },
    });
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      systemPrompt: row.systemPrompt,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  });

const updateWriterAgentSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(240).optional(),
  systemPrompt: z.string().trim().max(8000),
});

export const updateWriterAgentFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => updateWriterAgentSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedWriterAgent> => {
    const existing = await prisma.writerAgent.findFirst({
      where: { id: data.id, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Writer agent not found.');
    }

    const row = await prisma.writerAgent.update({
      where: { id: existing.id },
      data: {
        name: data.name,
        description: data.description || null,
        systemPrompt: data.systemPrompt,
      },
    });
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      systemPrompt: row.systemPrompt,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  });

export const deleteWriterAgentFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ context, data }) => {
    const existing = await prisma.writerAgent.findFirst({
      where: { id: data.id, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Writer agent not found.');
    }
    await prisma.writerAgent.delete({ where: { id: existing.id } });
    // Clear selectedAgentId if this agent was active in WriterConfig
    await prisma.writerConfig.updateMany({
      where: { userId: context.user.id, selectedAgentId: existing.id },
      data: { selectedAgentId: null },
    });
    return { deletedId: existing.id };
  });

export const getWriterConfigFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<SerializedWriterConfig> => {
    const row = await prisma.writerConfig.findUnique({
      where: { userId: context.user.id },
    });
    if (!row) {
      return {
        selectedAgentId: null,
        model: DEFAULT_GEMINI_MODEL,
        writingStyle: 'conversational',
        includeHeadings: true,
        seoEnabled: true,
        language: 'en',
        targetKeywords: '',
        frontmatterTemplate: DEFAULT_FRONTMATTER_TEMPLATE,
      };
    }
    return {
      selectedAgentId: row.selectedAgentId,
      model: row.model,
      writingStyle: row.writingStyle,
      includeHeadings: row.includeHeadings,
      seoEnabled: row.seoEnabled,
      language: row.language,
      targetKeywords: row.targetKeywords ?? '',
      frontmatterTemplate: row.frontmatterTemplate ?? DEFAULT_FRONTMATTER_TEMPLATE,
    };
  });

const saveWriterConfigSchema = z.object({
  selectedAgentId: z.string().trim().nullable().optional(),
  model: z.string().optional(),
  writingStyle: z.enum(ALLOWED_WRITING_STYLES).default('conversational'),
  includeHeadings: z.boolean().default(true),
  seoEnabled: z.boolean().default(true),
  language: z.enum(ALLOWED_LANGUAGE_CODES).default('en'),
  targetKeywords: z.string().trim().max(400).optional(),
  frontmatterTemplate: z.string().max(4000).optional(),
});

export const saveWriterConfigFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => saveWriterConfigSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedWriterConfig> => {
    if (data.frontmatterTemplate && data.frontmatterTemplate.trim()) {
      const check = validateFrontmatterTemplate(data.frontmatterTemplate);
      if (!check.valid) {
        throw new Error(
          `Frontmatter template validation failed: ${check.errors
            .map((e) => `${e.field}: ${e.message}`)
            .join('; ')}`
        );
      }
    }

    let safeAgentId: string | null = null;
    if (data.selectedAgentId) {
      const agent = await prisma.writerAgent.findFirst({
        where: { id: data.selectedAgentId, userId: context.user.id },
      });
      safeAgentId = agent ? agent.id : null;
    }

    const row = await prisma.writerConfig.upsert({
      where: { userId: context.user.id },
      create: {
        userId: context.user.id,
        selectedAgentId: safeAgentId,
        model: resolveGeminiModel(data.model),
        writingStyle: data.writingStyle,
        includeHeadings: data.includeHeadings,
        seoEnabled: data.seoEnabled,
        language: data.language,
        targetKeywords: data.targetKeywords || null,
        frontmatterTemplate: data.frontmatterTemplate?.trim() || null,
      },
      update: {
        selectedAgentId: safeAgentId,
        model: resolveGeminiModel(data.model),
        writingStyle: data.writingStyle,
        includeHeadings: data.includeHeadings,
        seoEnabled: data.seoEnabled,
        language: data.language,
        targetKeywords: data.targetKeywords || null,
        frontmatterTemplate: data.frontmatterTemplate?.trim() || null,
      },
    });

    return {
      selectedAgentId: row.selectedAgentId,
      model: row.model,
      writingStyle: row.writingStyle,
      includeHeadings: row.includeHeadings,
      seoEnabled: row.seoEnabled,
      language: row.language,
      targetKeywords: row.targetKeywords ?? '',
      frontmatterTemplate: row.frontmatterTemplate ?? '',
    };
  });

/* ============================================================================
 * 3. WRITE ARTICLE (Takes interview from DB + optional voice from public/voices)
 * ============================================================================ */

const suggestSeoKeywordsInputSchema = z.object({
  interviewId: z.string().trim().min(1, 'Select an interview transcript first'),
  model: z.string().optional(),
  language: z.enum(ALLOWED_LANGUAGE_CODES).default('en'),
  existingKeywords: z.string().trim().max(400).optional(),
});

const seoKeywordsResponseSchema = z.object({
  keywords: z
    .array(z.string().trim().min(2).max(60))
    .min(5)
    .max(10)
    .describe(
      '6 to 8 concise, high-intent SEO keywords and short search phrases grounded directly in the interview transcript'
    ),
});

export const suggestSeoKeywordsFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => suggestSeoKeywordsInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<{ keywords: string[] }> => {
    const interview = await prisma.interview.findFirst({
      where: { id: data.interviewId, userId: context.user.id },
      select: {
        id: true,
        topic: true,
        contentType: true,
        transcriptMd: true,
        model: true,
      },
    });
    if (!interview) {
      throw new Error('Selected interview transcript was not found.');
    }

    const transcript = interview.transcriptMd.trim();
    if (!transcript) {
      throw new Error('The selected interview has no transcript content yet.');
    }

    const selectedModel = resolveGeminiModel(data.model || interview.model);
    const adapter = getGeminiTextAdapter(selectedModel);
    const languageDirective = getLanguagePromptDirective(data.language);

    const prompt = [
      `Interview Topic: ${interview.topic}`,
      interview.contentType ? `Content Type: ${interview.contentType}` : null,
      data.existingKeywords
        ? `Already entered keywords (avoid exact duplicates, suggest complementary ones): ${data.existingKeywords}`
        : null,
      '',
      'Extract 6 to 8 concise, high-intent SEO keywords and short keyphrases (1 to 4 words each) directly grounded in this interview transcript.',
      '- Favor concrete technologies, workflows, problems, and concepts actually discussed.',
      '- Avoid generic filler terms like "blog post", "article", "guide", or "tutorial" unless paired with a specific topic.',
      '- No hashtags or quotes.',
      '',
      'Transcript:',
      transcript.slice(0, 12000),
    ]
      .filter(Boolean)
      .join('\n');

    const result = await chat({
      adapter,
      systemPrompts: [
        'You are an SEO strategist for a technical engineering blog. Return strictly grounded, concise search keywords.',
        languageDirective,
      ],
      messages: [{ role: 'user', content: prompt }],
      threadId: `seo-keywords-${interview.id}-${randomUUID()}`,
      outputSchema: seoKeywordsResponseSchema,
    });

    const seen = new Set<string>();
    const deduped: string[] = [];
    for (const raw of result.keywords) {
      const cleaned = raw.trim().replace(/^#+/, '').trim();
      const key = cleaned.toLowerCase();
      if (cleaned.length >= 2 && !seen.has(key)) {
        seen.add(key);
        deduped.push(cleaned);
      }
    }

    return { keywords: deduped };
  });

const writeArticleInputSchema = z.object({
  interviewId: z.string().trim().min(1, 'Select an interview transcript'),
  writerAgentId: z.string().trim().nullable().optional(),
  voiceFile: z.string().trim().optional(),
  style: z.enum(ALLOWED_WRITING_STYLES).default('conversational'),
  includeHeadings: z.boolean().default(true),
  seoEnabled: z.boolean().default(true),
  language: z.enum(ALLOWED_LANGUAGE_CODES).default('en'),
  targetKeywords: z.string().trim().max(400).optional(),
  frontmatterTemplate: z.string().max(4000).optional(),
  customHint: z.string().trim().max(2000).optional(),
  model: z.string().optional(),
});

export const generateFromTranscriptFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => writeArticleInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedDraft> => {
    const interview = await prisma.interview.findFirst({
      where: { id: data.interviewId, userId: context.user.id },
    });
    if (!interview) {
      throw new Error('Selected interview transcript was not found.');
    }

    if (data.frontmatterTemplate && data.frontmatterTemplate.trim()) {
      const check = validateFrontmatterTemplate(data.frontmatterTemplate);
      if (!check.valid) {
        throw new Error(
          `Frontmatter template invalid: ${check.errors
            .map((e) => `${e.field}: ${e.message}`)
            .join('; ')}`
        );
      }
    }

    let customAgentPrompt: string | null = null;
    let savedAgentId: string | null = null;
    if (data.writerAgentId) {
      const agent = await prisma.writerAgent.findFirst({
        where: { id: data.writerAgentId, userId: context.user.id },
      });
      if (agent) {
        customAgentPrompt = agent.systemPrompt;
        savedAgentId = agent.id;
      }
    }

    let voiceGuide: string | null = null;
    let savedVoiceFile: string | null = null;
    if (data.voiceFile && data.voiceFile !== 'none') {
      const safeVoiceName = voiceFileNameSchema.parse(data.voiceFile);
      const voicePath = resolveConfinedPath(VOICES_ROOT, safeVoiceName);
      try {
        voiceGuide = await fs.readFile(voicePath, 'utf8');
        savedVoiceFile = safeVoiceName;
      } catch {
        voiceGuide = null;
      }
    }

    const selectedModel = resolveGeminiModel(data.model || interview.model);
    const systemPrompt = buildWriterSystemPrompt({
      voiceGuide,
      customAgentPrompt,
      style: data.style,
      includeHeadings: data.includeHeadings,
      seoEnabled: data.seoEnabled,
      languageDirective: getLanguagePromptDirective(data.language),
      targetKeywords: data.targetKeywords,
      frontmatterTemplate: data.frontmatterTemplate,
      contentType: interview.contentType,
    });

    const userPrompt = [
      `Write a complete, polished markdown article from the following interview transcript.`,
      data.customHint ? `Author hint / emphasis: ${data.customHint}` : null,
      '',
      interview.transcriptMd,
    ]
      .filter(Boolean)
      .join('\n');

    const articleMarkdown = await runGeminiText({
      model: selectedModel,
      systemPrompts: [systemPrompt],
      messages: [{ role: 'user', content: userPrompt }],
      threadId: `writer-${interview.id}-${randomUUID()}`,
    });

    // Persist the author's active writer configuration in DB
    await prisma.writerConfig.upsert({
      where: { userId: context.user.id },
      create: {
        userId: context.user.id,
        selectedAgentId: savedAgentId,
        model: selectedModel,
        writingStyle: data.style,
        includeHeadings: data.includeHeadings,
        seoEnabled: data.seoEnabled,
        language: data.language,
        targetKeywords: data.targetKeywords || null,
        frontmatterTemplate: data.frontmatterTemplate?.trim() || null,
      },
      update: {
        selectedAgentId: savedAgentId,
        model: selectedModel,
        writingStyle: data.style,
        includeHeadings: data.includeHeadings,
        seoEnabled: data.seoEnabled,
        language: data.language,
        targetKeywords: data.targetKeywords || null,
        frontmatterTemplate: data.frontmatterTemplate?.trim() || null,
      },
    });

    const initialRevision: DraftRevision = {
      id: randomUUID(),
      prompt: data.customHint
        ? `Initial draft from interview (${data.customHint})`
        : 'Initial draft generated from interview transcript',
      content: articleMarkdown,
      createdAt: new Date().toISOString(),
    };

    const draft = await prisma.draft.create({
      data: {
        userId: context.user.id,
        interviewId: interview.id,
        title: interview.topic,
        slug: slugifyTopic(interview.topic),
        voiceFile: savedVoiceFile,
        writerAgentId: savedAgentId,
        style: data.style,
        includeHeadings: data.includeHeadings,
        seoEnabled: data.seoEnabled,
        language: data.language,
        targetKeywords: data.targetKeywords || null,
        frontmatterTemplate: data.frontmatterTemplate?.trim() || null,
        content: articleMarkdown,
        revisions: [initialRevision] as unknown as Prisma.InputJsonValue,
        status: 'draft',
      },
    });

    return serializeDraft(draft);
  });

/* ============================================================================
 * 4. MY DRAFT (DB-backed Draft Library & Conversational Refinement)
 * ============================================================================ */

export const listDraftsFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<SerializedDraft[]> => {
    const rows = await prisma.draft.findMany({
      where: { userId: context.user.id },
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map(serializeDraft);
  });

export const getDraftFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedDraft | null> => {
    const row = await prisma.draft.findFirst({
      where: { id: data.id, userId: context.user.id },
    });
    return row ? serializeDraft(row) : null;
  });

const saveDraftContentSchema = z.object({
  draftId: z.string().trim().min(1),
  title: z.string().trim().min(2).max(200),
  content: z.string().trim().min(1),
  saveAsRevision: z.boolean().default(false),
  revisionLabel: z.string().trim().max(200).optional(),
});

export const saveDraftContentFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => saveDraftContentSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedDraft> => {
    const existing = await prisma.draft.findFirst({
      where: { id: data.draftId, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Draft not found.');
    }

    const currentRevisions = parseStoredRevisions(existing.revisions);
    const nextRevisions = data.saveAsRevision
      ? [
          ...currentRevisions,
          {
            id: randomUUID(),
            prompt: data.revisionLabel || 'Manual edit saved',
            content: data.content,
            createdAt: new Date().toISOString(),
          },
        ]
      : currentRevisions;

    const updated = await prisma.draft.update({
      where: { id: existing.id },
      data: {
        title: data.title,
        content: data.content,
        revisions: nextRevisions as unknown as Prisma.InputJsonValue,
      },
    });

    return serializeDraft(updated);
  });

const refineDraftInputSchema = z.object({
  draftId: z.string().trim().min(1),
  instruction: z.string().trim().min(3, 'Enter a refinement instruction').max(2000),
  model: z.string().optional(),
});

export const refineDraftFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => refineDraftInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<SerializedDraft> => {
    const existing = await prisma.draft.findFirst({
      where: { id: data.draftId, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Draft not found.');
    }

    let voiceGuide: string | null = null;
    if (existing.voiceFile) {
      try {
        const voicePath = resolveConfinedPath(VOICES_ROOT, existing.voiceFile);
        voiceGuide = await fs.readFile(voicePath, 'utf8');
      } catch {
        voiceGuide = null;
      }
    }

    let customAgentPrompt: string | null = null;
    if (existing.writerAgentId) {
      const agent = await prisma.writerAgent.findFirst({
        where: { id: existing.writerAgentId, userId: context.user.id },
      });
      if (agent) {
        customAgentPrompt = agent.systemPrompt;
      }
    }

    const selectedModel = resolveGeminiModel(data.model);
    const refined = await runGeminiText({
      model: selectedModel,
      systemPrompts: [
        buildWriterSystemPrompt({
          voiceGuide,
          customAgentPrompt,
          style: existing.style,
          includeHeadings: existing.includeHeadings,
          seoEnabled: existing.seoEnabled,
          languageDirective: getLanguagePromptDirective(existing.language),
          targetKeywords: existing.targetKeywords,
          frontmatterTemplate: existing.frontmatterTemplate,
        }),
        'You are refining an existing markdown draft. Apply the author instruction cleanly while preserving accurate details, code snippets, and links. Return ONLY the full updated markdown article.',
      ],
      messages: [
        {
          role: 'user',
          content: `Current Draft:\n\n${existing.content}\n\n---\n\nRefinement Instruction:\n${data.instruction}`,
        },
      ],
      threadId: `draft-refine-${existing.id}-${randomUUID()}`,
    });

    const currentRevisions = parseStoredRevisions(existing.revisions);
    const newRevision: DraftRevision = {
      id: randomUUID(),
      prompt: data.instruction,
      content: refined,
      createdAt: new Date().toISOString(),
    };

    const updated = await prisma.draft.update({
      where: { id: existing.id },
      data: {
        content: refined,
        revisions: [...currentRevisions, newRevision] as unknown as Prisma.InputJsonValue,
      },
    });

    return serializeDraft(updated);
  });

export const deleteDraftFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => idInputSchema.parse(input))
  .handler(async ({ context, data }) => {
    const existing = await prisma.draft.findFirst({
      where: { id: data.id, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Draft not found.');
    }
    await prisma.draft.delete({ where: { id: existing.id } });
    return { deletedId: existing.id };
  });

const generateSeoSummaryInputSchema = z.object({
  draftId: z.string().trim().min(1),
  titleOverride: z.string().trim().max(200).optional(),
  contentOverride: z.string().trim().max(40000).optional(),
  model: z.string().optional(),
});

const seoSummaryResponseSchema = z.object({
  seoSummary: z
    .string()
    .trim()
    .min(50)
    .max(200)
    .describe(
      'One concise, compelling SEO meta description strictly between 120 and 155 characters. No quotes, no hashtags, no markdown.'
    ),
});

function trimToSeoLimit(text: string, maxChars = 160): string {
  const cleaned = text
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxChars) return cleaned;
  const sliced = cleaned.slice(0, maxChars - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[,:;.\s-]+$/, '')}.`;
}

export const generateSeoSummaryFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => generateSeoSummaryInputSchema.parse(input))
  .handler(async ({ context, data }): Promise<{ seoSummary: string; charCount: number }> => {
    const existing = await prisma.draft.findFirst({
      where: { id: data.draftId, userId: context.user.id },
      select: {
        id: true,
        title: true,
        content: true,
        language: true,
        targetKeywords: true,
      },
    });
    if (!existing) {
      throw new Error('Draft not found.');
    }

    const title = data.titleOverride || existing.title;
    const content = (data.contentOverride || existing.content).trim();
    if (!content) {
      throw new Error('The draft has no content to summarize yet.');
    }

    const selectedModel = resolveGeminiModel(data.model);
    const adapter = getGeminiTextAdapter(selectedModel);
    const languageDirective = getLanguagePromptDirective(existing.language);

    const prompt = [
      `Article Title: ${title}`,
      existing.targetKeywords
        ? `Target SEO Keywords (weave 1–2 naturally if they fit): ${existing.targetKeywords}`
        : null,
      '',
      'Write one concise, high-click-through SEO meta description and card summary for this article.',
      '- Strictly between 120 and 155 characters (hard max: 160 characters).',
      '- Lead with concrete reader value and key technical topics from the draft.',
      '- Plain text only: no quotes, no markdown, no emojis, no hashtags.',
      '',
      'Draft Content:',
      content.slice(0, 12000),
    ]
      .filter(Boolean)
      .join('\n');

    const result = await chat({
      adapter,
      systemPrompts: [
        'You are a senior technical SEO editor writing Google SERP meta descriptions under 160 characters.',
        languageDirective,
      ],
      messages: [{ role: 'user', content: prompt }],
      threadId: `seo-summary-${existing.id}-${randomUUID()}`,
      outputSchema: seoSummaryResponseSchema,
    });

    const seoSummary = trimToSeoLimit(result.seoSummary, 160);
    return { seoSummary, charCount: seoSummary.length };
  });

const exportDraftInputSchema = z.object({
  draftId: z.string().trim().min(1),
  slug: blogSlugSchema,
  summary: z.string().trim().min(15).max(300),
  kicker: z.string().trim().min(2).max(40).default('ENGINEERING NOTE'),
  categoryLabel: z.string().trim().min(2).max(40).default('ENGINEERING'),
  topics: z.array(z.enum(['genai', 'nextjs', 'a11y', 'backend'])).min(1).default(['genai']),
  stackTags: z.array(z.string().min(1)).min(1).default(['TypeScript']),
  draftMode: z.boolean().default(true),
  overwrite: z.boolean().default(false),
});

export const exportDraftToMdxFn = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((input: unknown) => exportDraftInputSchema.parse(input))
  .handler(async ({ context, data }) => {
    const existing = await prisma.draft.findFirst({
      where: { id: data.draftId, userId: context.user.id },
    });
    if (!existing) {
      throw new Error('Draft not found.');
    }

    await fs.mkdir(BLOGS_ROOT, { recursive: true });
    const fileName = `${data.slug}.mdx`;
    const targetPath = resolveConfinedPath(BLOGS_ROOT, fileName);

    if (!data.overwrite) {
      try {
        await fs.access(targetPath);
        throw new Error(
          `File "content/blogs/${fileName}" already exists. Choose another slug or enable overwrite.`
        );
      } catch (err) {
        if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
          throw err;
        }
      }
    }

    const derivedKeywords = existing.targetKeywords
      ? existing.targetKeywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      : [];

    const frontmatter = blogFrontmatterSchema.parse({
      title: existing.title,
      seoTitle: `${existing.title} — Abhijit Karmakar`.slice(0, 80),
      seoDescription: data.summary.slice(0, 200),
      summary: data.summary,
      kicker: data.kicker.toUpperCase(),
      categoryLabel: data.categoryLabel.toUpperCase(),
      topics: data.topics,
      keywords: derivedKeywords.length > 0 ? derivedKeywords : data.stackTags,
      date: getTodayIsoDate(),
      draft: data.draftMode,
      views: 0,
      featured: false,
      stackTags: data.stackTags,
      footerTags: data.stackTags.slice(0, 2).join(' · '),
      author: 'Abhijit Karmakar',
      hasSmartWealthPreview: false,
    });

    const mdxContent = serializeMdxFile(frontmatter, existing.content);
    await fs.writeFile(targetPath, mdxContent, 'utf8');

    const relativePath = `content/blogs/${fileName}`;
    await prisma.draft.update({
      where: { id: existing.id },
      data: {
        slug: data.slug,
        status: 'exported',
        exportedPath: relativePath,
      },
    });

    return {
      slug: data.slug,
      relativePath,
      bytes: Buffer.byteLength(mdxContent, 'utf8'),
    };
  });
