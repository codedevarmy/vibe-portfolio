import { z } from 'zod';

export const TOPIC_VALUES = ['genai', 'nextjs', 'a11y', 'backend'] as const;
export type TopicValue = (typeof TOPIC_VALUES)[number];

export const blogSlugSchema = z
  .string()
  .trim()
  .min(3, 'Slug must be at least 3 characters')
  .max(100, 'Slug must be 100 characters or fewer')
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug may only contain lowercase letters, numbers, and single hyphens'
  );

/**
 * Shared Zod frontmatter schema enforced across every .mdx blog post.
 * Used as the single source of truth by content-collections.ts and the
 * admin AI article writer.
 */
export const blogFrontmatterSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  seoTitle: z.string().min(5).max(80).optional(),
  seoDescription: z.string().min(15).max(200).optional(),
  summary: z.string().min(15, 'Summary must be at least 15 characters'),
  kicker: z.string().min(2),
  categoryLabel: z.string().min(2),
  topics: z.array(z.enum(TOPIC_VALUES)).min(1, 'At least one topic is required'),
  keywords: z.array(z.string().min(1)).min(1, 'At least one keyword is required'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format for SEO consistency'),
  draft: z.boolean().default(false),
  readTime: z.string().optional(),
  views: z.number().int().nonnegative().default(0),
  featured: z.boolean().default(false),
  stackTags: z.array(z.string().min(1)).min(1),
  footerTags: z.string().min(1),
  author: z.string().default('Abhijit Karmakar'),
  repoUrl: z.string().url().optional(),
  repoLabel: z.string().optional(),
  cover: z.string().optional(),
  ogImage: z.string().optional(),
  hasSmartWealthPreview: z.boolean().default(false),
  nextSlug: z.string().optional(),
});

export type BlogFrontmatter = z.infer<typeof blogFrontmatterSchema>;

export const blogCollectionSchema = blogFrontmatterSchema.extend({
  content: z.string(),
});

export const clarifyingQuestionSchema = z.object({
  id: z.string().describe('Short snake_case identifier for the question, e.g. target_audience'),
  question: z.string().describe('Concise, specific question that unlocks concrete detail for the article'),
  description: z.string().describe('Brief helper hint explaining why this context helps the article'),
  type: z.enum(['single', 'multiple', 'text']).describe('Use single for radio, multiple for checkboxes, text for open input'),
  options: z
    .array(
      z.object({
        value: z.string().describe('Short lowercase hyphenated option value'),
        label: z.string().describe('Short readable choice label'),
        description: z.string().describe('Optional concise clarification for the choice'),
      })
    )
    .describe('Provide 3 to 4 concrete choices for single/multiple questions, or an empty array for text questions'),
  placeholder: z.string().describe('Short placeholder hint for text questions, or empty string otherwise'),
});

export const clarifyingQuestionsResponseSchema = z.object({
  introMessage: z
    .string()
    .describe('One friendly, concise sentence confirming the topic and introducing the questions'),
  suggestedAngle: z
    .string()
    .describe('A crisp 1-sentence editorial thesis or angle suggestion for this topic'),
  questions: z
    .array(clarifyingQuestionSchema)
    .min(4)
    .max(6)
    .describe('5 tailored questions to gather audience, depth, real-world examples, and technical takeaways'),
});

export type ClarifyingQuestion = z.infer<typeof clarifyingQuestionSchema>;
export type ClarifyingQuestionsResponse = z.infer<typeof clarifyingQuestionsResponseSchema>;

/**
 * Structured output schema sent to Gemini via TanStack AI `outputSchema`.
 * Mirrors `blogFrontmatterSchema` so generated posts pass Content Collections
 * validation directly without manual schema rewriting.
 */
export const generatedArticleSchema = z.object({
  slug: z
    .string()
    .describe('URL-safe lowercase hyphenated slug, 3 to 8 words, e.g. building-resilient-webhooks-node'),
  title: z.string().min(5).describe('Compelling, clear technical article title'),
  seoTitle: z
    .string()
    .min(5)
    .max(80)
    .describe('SEO <title> tag under 80 characters including author suffix "— Abhijit Karmakar"'),
  seoDescription: z
    .string()
    .min(15)
    .max(200)
    .describe('Concise meta description between 110 and 160 characters summarizing reader value'),
  summary: z
    .string()
    .min(15)
    .describe('One-sentence card summary for the blog listing page'),
  kicker: z
    .string()
    .min(2)
    .describe('Short uppercase editorial kicker label (1-3 words), e.g. "ENGINEERING NOTE" or "DEEP DIVE"'),
  categoryLabel: z
    .string()
    .min(2)
    .describe('Short uppercase category label (1-3 words), e.g. "AI & AGENTS" or "BACKEND & API"'),
  topics: z
    .array(z.enum(TOPIC_VALUES))
    .min(1)
    .max(3)
    .describe('1 to 3 matching topic slugs strictly from: genai, nextjs, a11y, backend'),
  keywords: z
    .array(z.string().min(1))
    .min(3)
    .max(10)
    .describe('3 to 8 concise SEO keywords and search phrases for the article <meta name="keywords"> tag'),
  readTime: z
    .string()
    .describe('Estimated reading time formatted like "6 min read"'),
  stackTags: z
    .array(z.string().min(1))
    .min(2)
    .max(6)
    .describe('2 to 6 key technologies or concepts covered in the article'),
  footerTags: z
    .string()
    .min(1)
    .describe('Compact footer tag string separated by middle dot, e.g. "TypeScript · TanStack"'),
  content: z
    .string()
    .min(200)
    .describe('Complete technical article body in clean MDX/Markdown starting with ## headings. Do NOT include YAML frontmatter or a duplicate # H1 title.'),
  suggestedImagePrompt: z
    .string()
    .min(20)
    .describe('A crisp, editorial cover-image prompt (16:9, no embedded text or letters) tailored to the article for the separate image generator tool'),
});

export type GeneratedArticle = z.infer<typeof generatedArticleSchema>;

export function slugifyTopic(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
  return cleaned.length >= 3 ? cleaned : 'engineering-article';
}

/**
 * Safely serializes frontmatter + MDX body into a valid Content Collections file.
 * All strings are JSON-encoded so colons, quotes, and special characters stay valid YAML.
 */
export function serializeMdxFile(frontmatter: BlogFrontmatter, content: string): string {
  const lines: string[] = ['---'];

  lines.push(`title: ${JSON.stringify(frontmatter.title)}`);
  if (frontmatter.seoTitle) {
    lines.push(`seoTitle: ${JSON.stringify(frontmatter.seoTitle)}`);
  }
  if (frontmatter.seoDescription) {
    lines.push(`seoDescription: ${JSON.stringify(frontmatter.seoDescription)}`);
  }
  lines.push(`summary: ${JSON.stringify(frontmatter.summary)}`);
  lines.push(`kicker: ${JSON.stringify(frontmatter.kicker)}`);
  lines.push(`categoryLabel: ${JSON.stringify(frontmatter.categoryLabel)}`);
  lines.push('topics:');
  for (const topic of frontmatter.topics) {
    lines.push(`  - ${topic}`);
  }
  lines.push('keywords:');
  for (const keyword of frontmatter.keywords) {
    lines.push(`  - ${JSON.stringify(keyword)}`);
  }
  lines.push(`date: ${JSON.stringify(frontmatter.date)}`);
  lines.push(`draft: ${frontmatter.draft ? 'true' : 'false'}`);
  if (frontmatter.readTime) {
    lines.push(`readTime: ${JSON.stringify(frontmatter.readTime)}`);
  }
  lines.push(`views: ${frontmatter.views}`);
  lines.push(`featured: ${frontmatter.featured ? 'true' : 'false'}`);
  lines.push('stackTags:');
  for (const tag of frontmatter.stackTags) {
    lines.push(`  - ${JSON.stringify(tag)}`);
  }
  lines.push(`footerTags: ${JSON.stringify(frontmatter.footerTags)}`);
  lines.push(`author: ${JSON.stringify(frontmatter.author)}`);
  if (frontmatter.repoUrl) {
    lines.push(`repoUrl: ${JSON.stringify(frontmatter.repoUrl)}`);
  }
  if (frontmatter.repoLabel) {
    lines.push(`repoLabel: ${JSON.stringify(frontmatter.repoLabel)}`);
  }
  if (frontmatter.cover) {
    lines.push(`cover: ${JSON.stringify(frontmatter.cover)}`);
  }
  if (frontmatter.ogImage) {
    lines.push(`ogImage: ${JSON.stringify(frontmatter.ogImage)}`);
  }
  lines.push(`hasSmartWealthPreview: ${frontmatter.hasSmartWealthPreview ? 'true' : 'false'}`);
  if (frontmatter.nextSlug) {
    lines.push(`nextSlug: ${JSON.stringify(frontmatter.nextSlug)}`);
  }
  lines.push('---');
  lines.push('');
  lines.push(content.trim());
  lines.push('');

  return lines.join('\n');
}

/**
 * Updates or inserts a string frontmatter key in an existing MDX file while
 * preserving all other frontmatter keys and the MDX body verbatim.
 */
export function upsertFrontmatterString(
  rawMdx: string,
  key: string,
  value: string
): string {
  const match = rawMdx.match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n[\s\S]*)?$/);
  if (!match) {
    throw new Error('Selected MDX file does not contain valid YAML frontmatter.');
  }
  const frontmatterBlock = match[1];
  const rest = match[2] ?? '\n';
  const encodedLine = `${key}: ${JSON.stringify(value)}`;
  const keyRegex = new RegExp(`^${key}:.*$`, 'm');

  const updatedBlock = keyRegex.test(frontmatterBlock)
    ? frontmatterBlock.replace(keyRegex, encodedLine)
    : `${frontmatterBlock}\n${encodedLine}`;

  return `---\n${updatedBlock}\n---${rest}`;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Default reusable YAML frontmatter template aligned strictly with
 * `blogFrontmatterSchema` / `content-collections.ts`.
 */
export const DEFAULT_FRONTMATTER_TEMPLATE = `---
title: ""
seoTitle: ""
seoDescription: ""
summary: ""
kicker: "ENGINEERING NOTE"
categoryLabel: "ENGINEERING"
topics:
  - genai
keywords:
  - TypeScript
  - Web Development
date: ""
draft: true
readTime: ""
views: 0
featured: false
stackTags:
  - TypeScript
footerTags: "TypeScript · Web"
author: "Abhijit Karmakar"
cover: ""
hasSmartWealthPreview: false
---`;

const KNOWN_FRONTMATTER_KEYS = new Set(Object.keys(blogFrontmatterSchema.shape));

export interface FrontmatterValidationResult {
  valid: boolean;
  parsed: Record<string, unknown>;
  errors: Array<{ field: string; message: string }>;
  warnings: string[];
}

function parseTemplateScalar(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+$/.test(trimmed)) return Number.parseInt(trimmed, 10);
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((item) => parseTemplateScalar(item));
  }
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    try {
      if (trimmed.startsWith('"')) {
        return JSON.parse(trimmed);
      }
      return trimmed.slice(1, -1).replace(/''/g, "'");
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

/**
 * Parses a YAML frontmatter block and validates non-empty typed fields directly
 * against `blogFrontmatterSchema` (single source of truth with content-collections.ts).
 * Empty string placeholders (e.g. `title: ""`, `date: ""`) are allowed in reusable templates.
 */
export function validateFrontmatterTemplate(raw: string): FrontmatterValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, parsed: {}, errors: [], warnings: [] };
  }

  const fenceMatch = trimmed.match(/^---\r?\n([\s\S]*?)\r?\n---$/);
  const body = fenceMatch ? fenceMatch[1] : trimmed;
  const warnings: string[] = [];
  const errors: Array<{ field: string; message: string }> = [];

  if (!fenceMatch) {
    warnings.push('Wrap template lines in leading and trailing "---" YAML fences.');
  }

  const parsed: Record<string, unknown> = {};
  const lines = body.split(/\r?\n/);
  let currentListKey: string | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      continue;
    }

    if (/^\s+-\s+/.test(line) && currentListKey) {
      const value = parseTemplateScalar(line.replace(/^\s+-\s+/, ''));
      const list = Array.isArray(parsed[currentListKey])
        ? (parsed[currentListKey] as unknown[])
        : [];
      list.push(value);
      parsed[currentListKey] = list;
      continue;
    }

    const kv = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!kv) {
      errors.push({
        field: `line ${i + 1}`,
        message: `Could not parse YAML line: "${line.trim()}"`,
      });
      continue;
    }

    const [, key, rawVal] = kv;
    if (!KNOWN_FRONTMATTER_KEYS.has(key)) {
      warnings.push(
        `Unknown field "${key}" is not part of content-collections.ts blogSchema.`
      );
    }

    if (!rawVal.trim()) {
      currentListKey = key;
      parsed[key] = [];
    } else {
      currentListKey = null;
      parsed[key] = parseTemplateScalar(rawVal);
    }
  }

  // Strip empty placeholder values so reusable templates like `title: ""` remain valid
  const partialInput: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(parsed)) {
    if (!KNOWN_FRONTMATTER_KEYS.has(key)) continue;
    if (val === '' || (Array.isArray(val) && val.length === 0)) {
      continue;
    }
    partialInput[key] = val;
  }

  const zodResult = blogFrontmatterSchema.partial().safeParse(partialInput);
  if (!zodResult.success) {
    for (const issue of zodResult.error.issues) {
      errors.push({
        field: issue.path.join('.') || 'frontmatter',
        message: issue.message,
      });
    }
  }

  return {
    valid: errors.length === 0,
    parsed,
    errors,
    warnings,
  };
}

