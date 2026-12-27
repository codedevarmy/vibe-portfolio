import {
  ArrowUpRight,
  Atom,
  BadgeCheck,
  BarChart3,
  Box,
  Braces,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  GitPullRequest,
  GraduationCap,
  HardDrive,
  Hexagon,
  Languages,
  Layers,
  Mail,
  MapPin,
  Network,
  NotebookPen,
  Rocket,
  Server,
  Store,
  Triangle,
  Wind,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { BlueskyIcon, GitHubIcon, LinkedInIcon, XBrandIcon } from '../components/BrandIcons';
import { SmartWealthPreview } from '../components/SmartWealthPreview';
import { EXPERIENCE, PROFILE, REPOS, SERVICES, TECH_STACK } from '../data/portfolioData';
import type { RouteView } from '../components/Header';

interface OverviewViewProps {
  onNavigate: (view: RouteView, slug?: string) => void;
}

function renderTechIcon(iconKey: string, accentClass: string) {
  const cls = `w-3.5 h-3.5 shrink-0 ${accentClass}`;
  switch (iconKey) {
    case 'file-code':
      return <FileCode2 className={cls} aria-hidden="true" />;
    case 'braces':
      return <Braces className={cls} aria-hidden="true" />;
    case 'atom':
      return <Atom className={cls} aria-hidden="true" />;
    case 'triangle':
      return <Triangle className={cls} aria-hidden="true" />;
    case 'hexagon':
      return <Hexagon className={cls} aria-hidden="true" />;
    case 'server':
      return <Server className={cls} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} aria-hidden="true" />;
    case 'database':
      return <Database className={cls} aria-hidden="true" />;
    case 'hard-drive':
      return <HardDrive className={cls} aria-hidden="true" />;
    case 'zap':
      return <Zap className={cls} aria-hidden="true" />;
    case 'box':
      return <Box className={cls} aria-hidden="true" />;
    case 'wind':
      return <Wind className={cls} aria-hidden="true" />;
    case 'network':
      return <Network className={cls} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'workflow':
    default:
      return <Workflow className={cls} aria-hidden="true" />;
  }
}

export function OverviewView({ onNavigate }: OverviewViewProps) {
  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT SIDEBAR: Profile Identity & Quick Stats */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-4">
          <article className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-6">
            <div className="flex items-start justify-between gap-4">
              <Avatar
                className="w-20 h-20 rounded-[20px]"
                alt="Portrait of Abhijit Karmakar"
              />
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full theme-card-elevated border theme-border font-mono text-xs font-medium theme-primary-text whitespace-nowrap">
                <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{PROFILE.status}</span>
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h1 className="font-display text-[32px] leading-[40px] font-bold tracking-[-0.25px] text-balance">
                {PROFILE.name}
              </h1>
              <p className="font-display text-lg font-semibold theme-primary-text">
                {PROFILE.role}
              </p>
              <p className="font-mono text-xs theme-muted flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{PROFILE.location}</span>
              </p>
            </div>

            <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
              {PROFILE.bio}
            </p>

            {/* Key Metrics Row */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t theme-border">
              {PROFILE.metrics.map((metric) => (
                <div key={metric.label} className="flex flex-col">
                  <span className="font-display text-[22px] leading-[28px] font-semibold tabular-nums">
                    {metric.value}
                  </span>
                  <span className="font-mono text-xs theme-muted">{metric.label}</span>
                </div>
              ))}
            </div>

            {/* Primary & Secondary Sidebar Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[180px] h-10 inline-flex items-center justify-center gap-2 px-4 rounded-md theme-primary-bg font-label text-sm font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
              >
                <LinkedInIcon className="w-4 h-4 shrink-0" />
                <span>Connect on LinkedIn</span>
              </a>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile Abhijit47"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md theme-card-elevated border theme-border hover:border-[var(--primary)] transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
              </a>
              <a
                href={PROFILE.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X Twitter profile @Abhijit8213"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md theme-card-elevated border theme-border hover:border-[var(--primary)] transition-colors"
              >
                <XBrandIcon className="w-4 h-4" />
              </a>
              <a
                href={PROFILE.blueskyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bluesky profile @abhijit47.bsky.social"
                className="inline-flex items-center justify-center w-10 h-10 rounded-md theme-card-elevated border theme-border hover:border-[var(--primary)] transition-colors"
              >
                <BlueskyIcon className="w-4 h-4" />
              </a>
            </div>

            {/* GitHub Badges Micro-Row */}
            <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t theme-border">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs theme-primary-text whitespace-nowrap">
                <GitHubIcon className="w-3.5 h-3.5 shrink-0" />
                <span>@Abhijit47 · Pro</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs theme-secondary-text whitespace-nowrap">
                <GitPullRequest className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Pull Shark ×3</span>
              </span>
            </div>
          </article>

          {/* Languages Tile */}
          <article className="theme-card border theme-border rounded-[20px] p-6 flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs font-medium theme-muted tracking-wider">
                LANGUAGES
              </span>
              <span className="font-body text-sm">{PROFILE.languages}</span>
            </div>
            <Languages className="w-5 h-5 theme-secondary-text shrink-0" aria-hidden="true" />
          </article>
        </aside>

        {/* RIGHT BENTO CANVAS: 3-Column Modular Grid */}
        <section className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* ROW 1: Role & Stack Summary Header */}
          <div className="md:col-span-3 theme-card border theme-border rounded-[20px] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Rocket className="w-5 h-5 theme-primary-text shrink-0" aria-hidden="true" />
              <h2 className="font-display text-[22px] leading-[28px] font-semibold">
                Featured Work
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full theme-card-elevated border theme-border font-mono text-xs whitespace-nowrap">
                <span className="w-2 h-2 rounded-full theme-primary-bg inline-block shrink-0" aria-hidden="true" />
                <span>Full-Stack · MERN / PERN / Next.js · Open to Roles</span>
              </span>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md theme-card-elevated border theme-border font-label text-sm font-semibold whitespace-nowrap hover:border-[var(--primary)] transition-colors"
              >
                <Mail className="w-4 h-4 theme-primary-text shrink-0" aria-hidden="true" />
                <span>Email Me</span>
              </a>
            </div>
          </div>

          {/* ROW 2: Hero Project - SmartWealth Assistant */}
          <article className="md:col-span-2 theme-card theme-interactive border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-medium theme-secondary-text">
                    PROMPTWARS HACKATHON · HACK2SKILL
                  </span>
                  <h3 className="font-display text-[22px] leading-[28px] font-semibold mt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('detail', 'smartwealth-assistant-gemini')}
                      className="text-left hover:underline cursor-pointer"
                    >
                      SmartWealth Assistant
                    </button>
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs theme-primary-text whitespace-nowrap shrink-0">
                  Gemini 1.5
                </span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('detail', 'smartwealth-assistant-gemini')}
                className="w-full text-left cursor-pointer rounded-md focus-visible:outline-2"
                aria-label="Open SmartWealth Assistant case study"
              >
                <SmartWealthPreview />
              </button>

              <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
                Dynamic AI-powered financial advisor analyzing income, expenses, and goals into
                real-time visual budgets. Built with Next.js App Router, secure server-side API
                routes, Tailwind CSS v4, and shadcn/ui.
              </p>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t theme-border">
              <div className="flex flex-wrap gap-1.5">
                {['Next.js', 'shadcn/ui', 'Gemini API'].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full theme-card-elevated font-mono text-xs whitespace-nowrap"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('detail', 'smartwealth-assistant-gemini')}
                  className="font-label text-sm font-semibold theme-secondary-text hover:underline whitespace-nowrap cursor-pointer"
                >
                  Case Study
                </button>
                <a
                  href={PROFILE.smartwealthRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-sm font-semibold theme-primary-text hover:underline whitespace-nowrap"
                >
                  <span>GitHub Repo</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </footer>
          </article>

          {/* ROW 2: Verified GenAI Achievement */}
          <article className="md:col-span-1 theme-card theme-interactive border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <BadgeCheck className="w-7 h-7 theme-primary-text shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs theme-muted tabular-nums">2026</span>
              </div>
              <h3 className="font-display text-lg font-semibold leading-6">
                PromptWars Virtual Challenge 1
              </h3>
              <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
                Verified Generative AI solution recognized by Hack2Skill &amp; Google for
                Developers.
              </p>
            </div>
            <a
              href={PROFILE.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-label text-sm font-semibold theme-primary-text hover:underline pt-3 border-t theme-border"
            >
              <span>Verify Credential</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </article>

          {/* ROW 3: Influtial Content Writing */}
          <article className="md:col-span-1 theme-card theme-interactive border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium theme-muted tabular-nums">
                  JAN 2025
                </span>
                <NotebookPen className="w-5 h-5 theme-secondary-text shrink-0" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold leading-6">
                Influtial Content Writing
              </h3>
              <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
                Brand-focused web platform crafted at Leanitech to drive engagement and content
                conversions.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-3 border-t theme-border">
              <span className="px-2.5 py-1 rounded-full theme-card-elevated font-mono text-xs whitespace-nowrap">
                React.js
              </span>
              <span className="px-2.5 py-1 rounded-full theme-card-elevated font-mono text-xs whitespace-nowrap">
                Tailwind CSS
              </span>
            </div>
          </article>

          {/* ROW 3: Chokhaa Store */}
          <article className="md:col-span-1 theme-card theme-interactive border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium theme-muted tabular-nums">
                  SEP–DEC 2024
                </span>
                <Store className="w-5 h-5 theme-primary-text shrink-0" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold leading-6">Chokhaa Store</h3>
              <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
                Customised footwear e-commerce storefront engineered at Leanitech for comfort and
                speed.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-3 border-t theme-border">
              <span className="px-2.5 py-1 rounded-full theme-card-elevated font-mono text-xs whitespace-nowrap">
                Shopify
              </span>
              <span className="px-2.5 py-1 rounded-full theme-card-elevated font-mono text-xs whitespace-nowrap">
                HTML5
              </span>
            </div>
          </article>

          {/* ROW 3: Core Tech Stack Tile */}
          <article className="md:col-span-1 theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Tech Stack</h3>
              <Code2 className="w-5 h-5 theme-primary-text shrink-0" aria-hidden="true" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TECH_STACK.map((item) => {
                const accentClass =
                  item.accent === 'primary'
                    ? 'theme-primary-text'
                    : item.accent === 'secondary'
                    ? 'theme-secondary-text'
                    : 'theme-muted';
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs whitespace-nowrap"
                  >
                    {renderTechIcon(item.iconKey, accentClass)}
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </div>
          </article>

          {/* ROW 3B: Open Source & GitHub Activity */}
          <article className="md:col-span-3 theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <GitHubIcon className="w-6 h-6 theme-primary-text shrink-0" />
                <div>
                  <h3 className="font-display text-[22px] leading-[28px] font-semibold">
                    Open Source &amp; Recent Repositories
                  </h3>
                  <p className="font-mono text-xs theme-muted tabular-nums">
                    1,241 contributions in the last year · 66 commits across 9 repos in Dec 2026
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  className="inline-flex items-center gap-1.5 font-label text-sm font-semibold theme-secondary-text hover:underline whitespace-nowrap cursor-pointer"
                >
                  <span>Commit Analytics</span>
                  <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-sm font-semibold theme-primary-text hover:underline whitespace-nowrap"
                >
                  <span>{PROFILE.githubHandle}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {REPOS.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl theme-card-elevated border theme-border flex flex-col justify-between gap-2.5 hover:border-[var(--primary)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-medium truncate ${
                        repo.accent === 'primary' ? 'theme-primary-text' : 'theme-secondary-text'
                      }`}
                    >
                      {repo.name}
                    </span>
                    <GitBranch className="w-3.5 h-3.5 theme-muted shrink-0" aria-hidden="true" />
                  </div>
                  <p className="font-body text-sm leading-[21px] theme-muted">{repo.description}</p>
                  <span className="font-mono text-xs theme-muted tabular-nums">{repo.meta}</span>
                </a>
              ))}
            </div>
          </article>

          {/* ROW 4: Experience Timeline */}
          <article className="md:col-span-2 theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[22px] leading-[28px] font-semibold">Experience</h3>
              <span className="font-mono text-xs theme-muted tabular-nums">2022 — Present</span>
            </div>

            <div className="flex flex-col gap-4">
              {EXPERIENCE.map((exp, idx) => (
                <div
                  key={exp.company}
                  className={`flex flex-wrap items-center justify-between gap-2 ${
                    idx < EXPERIENCE.length - 1 ? 'pb-4 border-b theme-border' : ''
                  }`}
                >
                  <div>
                    <p className="font-display text-lg font-semibold leading-6">
                      {exp.role} ·{' '}
                      <span className={exp.highlight ? 'theme-primary-text' : ''}>
                        {exp.company}
                      </span>
                    </p>
                    <p className="font-body text-sm theme-muted mt-0.5">{exp.details}</p>
                  </div>
                  <span className="font-mono text-xs theme-muted tabular-nums whitespace-nowrap">
                    {exp.period}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* ROW 4: Services Offered */}
          <article className="md:col-span-1 theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Services</h3>
              <Wrench className="w-5 h-5 theme-secondary-text shrink-0" aria-hidden="true" />
            </div>
            <ul className="flex flex-col gap-2.5 font-body text-sm theme-muted">
              {SERVICES.map((service) => (
                <li key={service} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 theme-primary-text shrink-0" aria-hidden="true" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* ROW 5: Education & Honors */}
          <article className="md:col-span-2 theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[22px] leading-[28px] font-semibold">
                Education &amp; Honors
              </h3>
              <GraduationCap className="w-5 h-5 theme-primary-text shrink-0" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl theme-card-elevated border theme-border flex flex-col gap-1">
                <span className="font-mono text-xs theme-primary-text tabular-nums">
                  2020 – 2023 · GRADE A+
                </span>
                <p className="font-display text-lg font-semibold leading-6">BCA — MAKAUT (WBUT)</p>
                <p className="font-body text-sm theme-muted">
                  Computer Programming &amp; Specific Applications
                </p>
              </div>
              <div className="p-4 rounded-xl theme-card-elevated border theme-border flex flex-col gap-1">
                <span className="font-mono text-xs theme-secondary-text tabular-nums">
                  HONORS &amp; CERTS
                </span>
                <p className="font-display text-lg font-semibold leading-6">
                  Postman Student Expert
                </p>
                <p className="font-body text-sm theme-muted">
                  API Fundamentals + Cloudinary Developer Certified
                </p>
              </div>
            </div>
          </article>

          {/* ROW 5: Contact / Let's Build CTA */}
          <article className="md:col-span-1 theme-card border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs font-medium theme-primary-text">
                AVAILABLE FOR PROJECTS
              </span>
              <h3 className="font-display text-[22px] leading-[28px] font-semibold">
                Let&apos;s build together
              </h3>
              <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
                Need a full-stack Next.js app or n8n workflow?
              </p>
            </div>
            <footer>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md theme-primary-bg font-label text-sm font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
              >
                <span>Message on LinkedIn</span>
              </a>
            </footer>
          </article>
        </section>
      </div>
    </main>
  );
}
