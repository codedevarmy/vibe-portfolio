export type TopicKey = 'all' | 'genai' | 'nextjs' | 'a11y' | 'backend';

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
