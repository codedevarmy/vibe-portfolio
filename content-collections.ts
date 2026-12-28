import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMDX } from '@content-collections/mdx';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { blogCollectionSchema } from './src/lib/blog-schema';

const execFileAsync = promisify(execFile);

const BLOGS_DIR = 'content/blogs';
const blogSchema = blogCollectionSchema;

function estimateReadingTime(content: string): { wordCount: number; readTime: string } {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>~-]/g, ' ')
    .trim();
  const wordCount = plain ? plain.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return { wordCount, readTime: `${minutes} min read` };
}

function formatDisplayDate(isoDate: string): string {
  const datePart = isoDate.slice(0, 10);
  const parsed = new Date(`${datePart}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

const blogs = defineCollection({
  name: 'blogs',
  directory: BLOGS_DIR,
  include: '**/*.mdx',
  schema: blogSchema,
  transform: async (document, context) => {
    if (document.draft) {
      return context.skip('document is a draft');
    }

    const mdx = await compileMDX(context, document, {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [rehypeSlug],
    });

    const lastModified = await context.cache(document._meta.filePath, async (relFilePath) => {
      try {
        const repoFilePath = path.join(BLOGS_DIR, relFilePath);
        const { stdout } = await execFileAsync('git', [
          'log',
          '-1',
          '--format=%ai',
          '--',
          repoFilePath,
        ]);
        const committed = stdout.trim();
        if (committed) {
          return new Date(committed).toISOString();
        }
      } catch {
        // Fallback when git history is unavailable or file is untracked
      }
      return new Date(`${document.date}T00:00:00.000Z`).toISOString();
    });

    const slug = document._meta.path;
    const { wordCount, readTime: computedReadTime } = estimateReadingTime(document.content);
    const seoTitle = document.seoTitle ?? `${document.title} — ${document.author}`;
    const seoDescription = document.seoDescription ?? document.summary;

    return {
      ...document,
      slug,
      mdx,
      wordCount,
      readTime: document.readTime ?? computedReadTime,
      formattedDate: formatDisplayDate(document.date),
      lastModified,
      lastModifiedFormatted: formatDisplayDate(lastModified),
      canonicalPath: `/blogs/${slug}`,
      seoTitle,
      seoDescription,
    };
  },
});

export default defineConfig({
  content: [blogs],
});
