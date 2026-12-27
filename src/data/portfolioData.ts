export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  codeSnippet?: {
    label: string;
    code: string;
  };
}

export type TopicKey = 'all' | 'genai' | 'nextjs' | 'a11y' | 'backend';

export interface Article {
  slug: string;
  title: string;
  kicker: string;
  categoryLabel: string;
  topics: Exclude<TopicKey, 'all'>[];
  summary: string;
  readTime: string;
  views: number;
  date: string;
  featured?: boolean;
  stackTags: string[];
  footerTags: string;
  repoUrl?: string;
  repoLabel?: string;
  hasSmartWealthPreview?: boolean;
  sections: ArticleSection[];
  nextSlug: string;
}

export const AVATAR_SRC = '/src/assets/images/avatar_abhijit_1798360397109.jpg';

export const PROFILE = {
  name: 'Abhijit Karmakar',
  handle: 'abhijit.dev',
  role: 'Full-Stack Developer',
  location: 'Bengaluru, Karnataka · Hybrid',
  timezone: 'UTC +05:30',
  email: 'akarmakar846@gmail.com',
  status: 'Open to Work',
  bio: 'Driven by a constant thirst for knowledge and the versatility of JavaScript. Building production MERN, PERN, and Next.js applications, n8n automations, and CI/CD pipelines.',
  languages: 'English (Official) · Hindi · Bengali (Native)',
  githubHandle: '@Abhijit47',
  githubUrl: 'https://github.com/Abhijit47',
  linkedinUrl: 'https://www.linkedin.com/in/abhijit-karmakar/',
  twitterUrl: 'https://twitter.com/Abhijit8213',
  blueskyUrl: 'https://abhijit47.bsky.social/',
  smartwealthRepoUrl: 'https://lnkd.in/gME-6QfF',
  credentialUrl: 'https://certificate.hack2skill.com/verify/2026H2S04PWVCHL1-A00561',
  metrics: [
    { value: '3+ yrs', label: 'Experience' },
    { value: '1,241', label: 'GH Contribs' },
    { value: '654', label: 'Followers' },
  ],
};

export interface TechItem {
  label: string;
  accent: 'primary' | 'secondary' | 'muted';
  iconKey: string;
}

export const TECH_STACK: TechItem[] = [
  { label: 'TypeScript', accent: 'secondary', iconKey: 'file-code' },
  { label: 'JavaScript', accent: 'primary', iconKey: 'braces' },
  { label: 'React', accent: 'secondary', iconKey: 'atom' },
  { label: 'Next.js', accent: 'primary', iconKey: 'triangle' },
  { label: 'Node.js', accent: 'primary', iconKey: 'hexagon' },
  { label: 'Express · Hono', accent: 'muted', iconKey: 'server' },
  { label: 'Prisma · Drizzle', accent: 'secondary', iconKey: 'layers' },
  { label: 'PostgreSQL', accent: 'secondary', iconKey: 'database' },
  { label: 'MongoDB', accent: 'primary', iconKey: 'hard-drive' },
  { label: 'Supabase', accent: 'primary', iconKey: 'zap' },
  { label: 'Docker', accent: 'secondary', iconKey: 'box' },
  { label: 'Tailwind', accent: 'secondary', iconKey: 'wind' },
  { label: 'GraphQL', accent: 'primary', iconKey: 'network' },
  { label: 'Gemini · Claude', accent: 'primary', iconKey: 'cpu' },
  { label: 'n8n · CI/CD', accent: 'secondary', iconKey: 'workflow' },
];

export const REPOS = [
  {
    name: 'sunrisers-digital-hub-v3',
    url: 'https://github.com/Abhijit47/sunrisers-digital-hub-v3',
    description: 'Active full-stack hub iteration with 17 commits in Dec 2026.',
    meta: '17 commits · Dec 2026',
    accent: 'primary' as const,
  },
  {
    name: 'zui-revamped',
    url: 'https://github.com/Abhijit47/zui-revamped',
    description: 'Revamped UI component architecture & socio-mate companion.',
    meta: '14 commits · Dec 2026',
    accent: 'secondary' as const,
  },
  {
    name: 'express-ts-prisma / drizzle',
    url: 'https://github.com/Abhijit47/express-typescript-prisma-boilerplate',
    description: 'Production TypeScript + Express boilerplates with Prisma & Drizzle ORM.',
    meta: 'TypeScript · Backend',
    accent: 'primary' as const,
  },
];

export const EXPERIENCE = [
  {
    role: 'Full-stack Developer',
    company: 'Leanitech',
    highlight: true,
    details: 'Bengaluru, India · Full-time · TypeScript, Tailwind CSS & +14 skills',
    period: 'Feb 2023 – Present',
  },
  {
    role: 'MERN Stack Developer',
    company: 'Stackkaroo',
    highlight: false,
    details: 'Odisha, India · Internship · Remote',
    period: 'Dec 2022 – Mar 2023',
  },
  {
    role: 'Frontend Web Developer',
    company: 'TrueSkills',
    highlight: false,
    details: 'Siliguri, India · Apprenticeship · Remote',
    period: 'Aug 2022 – Nov 2022',
  },
];

export const SERVICES = [
  'Web Development',
  'Web Design',
  'Database Development',
  'Custom Software',
  'Application Development',
];

export const TOPIC_FILTERS: Array<{ key: TopicKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'genai', label: 'Generative AI' },
  { key: 'nextjs', label: 'Next.js & UI' },
  { key: 'a11y', label: 'Accessibility' },
  { key: 'backend', label: 'Backend & Media' },
];

export const ARTICLES: Article[] = [
  {
    slug: 'smartwealth-assistant-gemini',
    title: 'Intent-Driven Development: Building SmartWealth Assistant with Gemini 1.5',
    kicker: 'PROMPTWARS HACKATHON',
    categoryLabel: 'FEATURED · GENERATIVE AI',
    topics: ['genai', 'nextjs'],
    summary:
      'How I transitioned to Next.js API Routes for server-side key security and built a real-time conversational budget dashboard using Tailwind v4 and shadcn/ui.',
    readTime: '5 min read',
    views: 128,
    date: 'Aug 2026',
    featured: true,
    stackTags: ['Next.js App Router', 'Gemini 1.5 Flash', 'Tailwind CSS v4', 'shadcn/ui'],
    footerTags: 'Next.js · Gemini 1.5 Flash · shadcn/ui',
    repoUrl: 'https://lnkd.in/gME-6QfF',
    repoLabel: 'View GitHub',
    hasSmartWealthPreview: true,
    nextSlug: 'web-accessibility-day-one',
    sections: [
      {
        heading: 'Why conversational budgeting?',
        paragraphs: [
          'Instead of forcing users through manual spreadsheet forms, I built SmartWealth Assistant for the PromptWars Virtual Hackathon by Hack2Skill to turn natural conversation into an actionable visual budget in real time.',
          'Users describe their monthly income, fixed obligations, recurring subscriptions, and savings goals in plain English. The assistant translates that intent directly into categorized allocations, runway estimates, and visual trend lines.',
        ],
      },
      {
        heading: 'Tech Stack & Server-Side Security',
        paragraphs: [
          'The application runs on Next.js (App Router) with Google Gemini API (gemini-1.5-flash) as the core reasoning engine. To ensure API keys are never exposed to the client, I transitioned the entire LLM pipeline into Next.js server-side API Routes.',
          'On the frontend, Tailwind CSS v4 paired with shadcn/ui gave me a consistent, accessible design system where changing semantic tokens updates every chart card and form control uniformly.',
        ],
        codeSnippet: {
          label: 'app/api/budget/route.ts',
          code: `export async function POST(req: Request) {
  const { income, expenses, goal } = await req.json();
  const plan = await generateStructuredBudget({
    model: 'gemini-1.5-flash',
    income,
    expenses,
    goal,
  });
  return Response.json(plan);
}`,
        },
      },
      {
        heading: 'Key Takeaways',
        paragraphs: [
          'Pairing strict JSON output schemas with accessible UI components cut iteration time sharply during the hackathon while eliminating brittle string parsing on the client.',
        ],
        bullets: [
          'Keep all provider credentials exclusively inside server-side API routes.',
          'Validate every model-generated numeric field before rendering charts or totals.',
          'Centralize semantic color tokens so light/dark and palette themes stay legible.',
        ],
      },
    ],
  },
  {
    slug: 'web-accessibility-day-one',
    title: 'Making Accessibility Part of Your Workflow from Day One',
    kicker: 'GAAD 2026 & A11Y',
    categoryLabel: 'ACCESSIBILITY',
    topics: ['a11y'],
    summary:
      'Notes from Global Accessibility Awareness Day (GAAD) and integrating A11yInspect Pro into frontend QA.',
    readTime: '4 min read',
    views: 79,
    date: 'May 2026',
    stackTags: ['WCAG 2.2 AA', 'ARIA Patterns', 'A11yInspect Pro', 'Keyboard Nav'],
    footerTags: 'WCAG · a11y',
    nextSlug: 'promptwars-challenge-1',
    sections: [
      {
        heading: 'Shifting Left on Accessibility',
        paragraphs: [
          'Treating accessibility as a pre-launch checklist almost always leads to rushed workarounds. After reviewing audit results with A11yInspect Pro during Global Accessibility Awareness Day (GAAD), I moved contrast, focus order, and semantic landmark checks directly into every pull request.',
        ],
      },
      {
        heading: 'Three Habits That Catch 80% of Issues',
        paragraphs: [
          'Most regressions across modern React applications come from a handful of recurring gaps rather than exotic edge cases.',
        ],
        bullets: [
          'Navigate every new flow using only Tab, Shift+Tab, Enter, Space, and Escape before opening a PR.',
          'Ensure icon-only controls carry clear aria-label attributes and maintain at least 4.5:1 text contrast in both dark and light modes.',
          'Respect prefers-reduced-motion globally so transitions stay calm for motion-sensitive users.',
        ],
      },
    ],
  },
  {
    slug: 'promptwars-challenge-1',
    title: 'PromptWars Challenge 1: Shipping a Verified GenAI Solution',
    kicker: 'HACK2SKILL VERIFIED',
    categoryLabel: 'GENERATIVE AI',
    topics: ['genai'],
    summary:
      'Lessons on prompt engineering, structured outputs, and rapid prototyping for Hack2Skill.',
    readTime: '4 min read',
    views: 40,
    date: 'Aug 2026',
    stackTags: ['Gemini API', 'Structured JSON', 'Hack2Skill', 'TypeScript'],
    footerTags: 'Hack2Skill · AI',
    repoUrl: 'https://certificate.hack2skill.com/verify/2026H2S04PWVCHL1-A00561',
    repoLabel: 'Verify Credential',
    nextSlug: 'node-congress-2025',
    sections: [
      {
        heading: 'Designing Reliable Prompts Under Time Constraints',
        paragraphs: [
          'During PromptWars Virtual Challenge 1 (recognized by Hack2Skill & Google for Developers), the biggest quality leap came from replacing long, vague instructions with concise role definitions, explicit constraints, and typed output schemas.',
        ],
      },
      {
        heading: 'Evaluating Output Quality',
        paragraphs: [
          'Rather than manually testing a single happy path, I built a small fixture set of edge-case prompts covering missing inputs, conflicting constraints, and unusual formatting so every prompt tweak stayed grounded in reproducible results.',
        ],
      },
    ],
  },
  {
    slug: 'node-congress-2025',
    title: 'Node Congress 2025: Modern JS Backends & Runtimes',
    kicker: 'NODE CONGRESS 2025',
    categoryLabel: 'BACKEND',
    topics: ['backend'],
    summary:
      'Key takeaways on Node.js, Deno, Cloudflare Workers, and AWS Cloud backend scaling.',
    readTime: '6 min read',
    views: 268,
    date: 'Apr 2025',
    stackTags: ['Node.js', 'Hono', 'Deno', 'Cloudflare Workers'],
    footerTags: 'Node.js · Deno',
    nextSlug: 'cloudinary-fundamentals',
    sections: [
      {
        heading: 'Choosing the Right Runtime for the Workload',
        paragraphs: [
          'The standout theme at Node Congress 2025 was pragmatic runtime diversity. Traditional long-running Node.js services still excel for heavy database pooling and background workers, while edge runtimes with Hono shine for ultra-low-latency API gateways.',
        ],
      },
      {
        heading: 'TypeScript-First API Architecture',
        paragraphs: [
          'Across my own Express + TypeScript boilerplates using Prisma and Drizzle ORM, strict request validation and thin route handlers have proven far more maintainable than coupling business rules directly to framework middleware.',
        ],
      },
    ],
  },
  {
    slug: 'cloudinary-fundamentals',
    title: 'Media Optimization at Scale: Cloudinary Fundamentals',
    kicker: 'CERTIFIED DEVELOPER',
    categoryLabel: 'MEDIA & UI',
    topics: ['backend', 'nextjs'],
    summary:
      'Automated responsive image delivery, asset transformations, and Core Web Vitals wins.',
    readTime: '5 min read',
    views: 275,
    date: 'Feb 2026',
    stackTags: ['Cloudinary', 'Next.js Image', 'WebP / AVIF', 'Core Web Vitals'],
    footerTags: 'Cloudinary · Web',
    nextSlug: 'js-mastery-survey-2026',
    sections: [
      {
        heading: 'Automating Format & Quality Negotiation',
        paragraphs: [
          'Serving raw unoptimized imagery is still one of the fastest ways to regress Largest Contentful Paint (LCP). Combining automatic format selection (AVIF/WebP) with responsive width breakpoints delivers major payload reductions with zero manual batch processing.',
        ],
      },
      {
        heading: 'Practical Gains in E-Commerce Storefronts',
        paragraphs: [
          'When building product-heavy storefronts like Chokhaa Store, pairing lazy loading below the fold with eager priority hints on the hero media stabilized layout shift and kept mobile browsing snappy on slower connections.',
        ],
      },
    ],
  },
  {
    slug: 'js-mastery-survey-2026',
    title: 'JS Mastery 25/26 Developer Survey: Key Stack Shifts',
    kicker: 'ECOSYSTEM NOTES',
    categoryLabel: 'NEXT.JS & UI',
    topics: ['nextjs', 'backend'],
    summary:
      'Reflections on TypeScript adoption, Drizzle vs. Prisma, React Server Components, and workflow automation with n8n.',
    readTime: '4 min read',
    views: 146,
    date: 'Jan 2026',
    stackTags: ['TypeScript', 'React', 'Drizzle ORM', 'n8n'],
    footerTags: 'TypeScript · Full-Stack',
    nextSlug: 'smartwealth-assistant-gemini',
    sections: [
      {
        heading: 'What Actually Stuck in Production',
        paragraphs: [
          'Beyond yearly hype cycles, the survey highlighted a clear consolidation around end-to-end TypeScript safety: React and Next.js on the client, lean Node or Hono services on the backend, and type-safe SQL layers via Prisma or Drizzle.',
        ],
      },
      {
        heading: 'Automation as a Multiplier',
        paragraphs: [
          'Pairing CI/CD pipelines with n8n automations lets small teams ship repetitive integrations, alerts, and reporting flows in hours rather than maintaining brittle one-off cron scripts.',
        ],
      },
    ],
  },
];

export const ANALYTICS_KPIS = [
  {
    label: 'GH CONTRIBUTIONS',
    value: '1,241',
    sublabel: 'Last 12 months · @Abhijit47',
    icon: 'github' as const,
    accent: 'primary' as const,
  },
  {
    label: 'DEC 2026 COMMITS',
    value: '66',
    sublabel: 'Across 9 repositories',
    icon: 'commit' as const,
    accent: 'secondary' as const,
  },
  {
    label: 'FOLLOWERS',
    value: '654',
    sublabel: '936 post impressions',
    icon: 'linkedin' as const,
    accent: 'primary' as const,
  },
  {
    label: 'ACHIEVEMENTS',
    value: '60+',
    sublabel: 'Certs · Pull Shark ×3 · Pro',
    icon: 'award' as const,
    accent: 'secondary' as const,
  },
];

export const COMMIT_ACTIVITY = [
  {
    label: 'Abhijit47/sunrisers-digital-hub-v3',
    url: 'https://github.com/Abhijit47/sunrisers-digital-hub-v3',
    count: 17,
    pct: 100,
    highlight: true,
  },
  {
    label: 'Abhijit47/sunrisers-digital-hub-v2',
    url: 'https://github.com/Abhijit47/sunrisers-digital-hub-v2',
    count: 15,
    pct: 88,
    highlight: true,
  },
  {
    label: 'Abhijit47/zui-revamped',
    url: 'https://github.com/Abhijit47/zui-revamped',
    count: 14,
    pct: 82,
    highlight: true,
  },
  {
    label: 'Abhijit47/socio-mate',
    url: 'https://github.com/Abhijit47/socio-mate',
    count: 8,
    pct: 47,
    highlight: false,
  },
  {
    label: 'Abhijit47/express-js-typescript-boilerplate',
    url: 'https://github.com/Abhijit47/express-js-typescript-boilerplate',
    count: 4,
    pct: 24,
    highlight: false,
  },
  {
    label: 'Prisma · Drizzle · zaanyan-ui-revamped',
    url: undefined,
    count: 8,
    pct: 47,
    highlight: false,
  },
];

export const POST_IMPRESSIONS = [
  {
    label: 'Cloudinary Fundamentals Certification',
    slug: 'cloudinary-fundamentals',
    count: 275,
    pct: 100,
    highlight: true,
  },
  {
    label: 'Node Congress 2025 Speaker Badge',
    slug: 'node-congress-2025',
    count: 268,
    pct: 97,
    highlight: true,
  },
  {
    label: 'JS Mastery 25/26 Developer Survey',
    slug: 'js-mastery-survey-2026',
    count: 146,
    pct: 53,
    highlight: false,
  },
  {
    label: 'SmartWealth Assistant (PromptWars)',
    slug: 'smartwealth-assistant-gemini',
    count: 128,
    pct: 46,
    highlight: false,
  },
  {
    label: 'A11yInspect Pro & GAAD 2026',
    slug: 'web-accessibility-day-one',
    count: 79,
    pct: 29,
    highlight: false,
  },
  {
    label: 'PromptWars Challenge 1 Verified',
    slug: 'promptwars-challenge-1',
    count: 40,
    pct: 15,
    highlight: false,
  },
];

export const CONNECTED_APPS = [
  {
    name: 'GitHub Copilot',
    description: 'Software Development Agents',
    status: 'Active',
    accent: 'primary' as const,
    icon: 'terminal' as const,
  },
  {
    name: 'Gamma',
    description: 'Presentation & Docs',
    status: 'Active',
    accent: 'secondary' as const,
    icon: 'presentation' as const,
  },
  {
    name: 'ElevenLabs',
    description: 'Voice & Engagement',
    status: 'Connected',
    accent: 'muted' as const,
    icon: 'volume' as const,
  },
];
