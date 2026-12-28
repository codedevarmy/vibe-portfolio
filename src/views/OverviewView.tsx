import { Link } from '@tanstack/react-router';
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
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { Separator } from '@/src/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/src/components/ui/tooltip';
import { EXPERIENCE, PROFILE, REPOS, SERVICES, TECH_STACK } from '../data/portfolioData';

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

export function OverviewView() {
  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT SIDEBAR: Profile Identity & Quick Stats */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-4">
          <Card className="rounded-[20px]">
            <CardHeader className="gap-4">
              <div className="flex items-start justify-between gap-4">
                <Avatar
                  className="w-20 h-20 rounded-[20px]"
                  alt="Portrait of Abhijit Karmakar"
                />
                <Badge variant="outline" className="h-auto px-3 py-1 font-mono text-chart-2">
                  <Zap className="size-3.5" aria-hidden="true" />
                  <span>{PROFILE.status}</span>
                </Badge>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="font-heading text-[32px] leading-[40px] font-bold tracking-[-0.25px] text-balance">
                  {PROFILE.name}
                </h1>
                <p className="font-heading text-lg font-semibold text-chart-2">
                  {PROFILE.role}
                </p>
                <p className="font-mono text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{PROFILE.location}</span>
                </p>
              </div>
            </CardHeader>

            <CardContent className="gap-5">
              <p className="text-sm leading-[21px] text-muted-foreground text-pretty">
                {PROFILE.bio}
              </p>

              <Separator />

              {/* Key Metrics Row */}
              <div className="grid grid-cols-3 gap-2">
                {PROFILE.metrics.map((metric) => (
                  <div key={metric.label} className="flex flex-col">
                    <span className="font-heading text-[22px] leading-[28px] font-semibold tabular-nums">
                      {metric.value}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">{metric.label}</span>
                  </div>
                ))}
              </div>

              {/* Primary & Secondary Sidebar Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild className="flex-1 min-w-[180px] h-10 font-semibold">
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LinkedInIcon className="size-4 shrink-0" />
                    <span>Connect on LinkedIn</span>
                  </a>
                </Button>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button asChild variant="outline" size="icon-lg">
                      <a
                        href={PROFILE.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub profile Abhijit47"
                      >
                        <GitHubIcon className="size-4" />
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>GitHub</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button asChild variant="outline" size="icon-lg">
                      <a
                        href={PROFILE.twitterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="X Twitter profile @Abhijit8213"
                      >
                        <XBrandIcon className="size-4" />
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>X / Twitter</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button asChild variant="outline" size="icon-lg">
                      <a
                        href={PROFILE.blueskyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Bluesky profile @abhijit47.bsky.social"
                      >
                        <BlueskyIcon className="size-4" />
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Bluesky</TooltipContent>
                </Tooltip>
              </div>
            </CardContent>

            <CardFooter className="border-t border-border flex-wrap gap-1.5">
              <Badge variant="secondary" className="h-auto px-2.5 py-1 font-mono text-chart-2">
                <GitHubIcon className="size-3.5 shrink-0" />
                <span>@Abhijit47 · Pro</span>
              </Badge>
              <Badge variant="outline" className="h-auto px-2.5 py-1 font-mono">
                <GitPullRequest className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Pull Shark ×3</span>
              </Badge>
            </CardFooter>
          </Card>

          {/* Languages Tile */}
          <Card className="rounded-[20px]">
            <CardContent className="flex-row items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs font-medium text-muted-foreground tracking-wider">
                  LANGUAGES
                </span>
                <span className="text-sm">{PROFILE.languages}</span>
              </div>
              <Languages className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden="true" />
            </CardContent>
          </Card>
        </aside>

        {/* RIGHT BENTO CANVAS: 3-Column Modular Grid */}
        <section className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* ROW 1: Role & Stack Summary Header */}
          <Card size="sm" className="md:col-span-3 rounded-[20px]">
            <CardContent className="flex-row flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Rocket className="w-5 h-5 text-chart-2 shrink-0" aria-hidden="true" />
                <h2 className="font-heading text-[22px] leading-[28px] font-semibold">
                  Featured Work
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="h-auto px-3 py-1.5 font-mono gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary inline-block shrink-0" aria-hidden="true" />
                  <span>Full-Stack · MERN / PERN / Next.js · Open to Roles</span>
                </Badge>
                <Button asChild variant="outline" size="sm" className="font-semibold">
                  <a href={`mailto:${PROFILE.email}`}>
                    <Mail className="size-4 text-chart-2 shrink-0" aria-hidden="true" />
                    <span>Email Me</span>
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* ROW 2: Hero Project - SmartWealth Assistant */}
          <Card className="md:col-span-2 rounded-[20px] theme-interactive hover:ring-primary/50">
            <CardHeader>
              <span className="font-mono text-xs font-medium text-muted-foreground">
                PROMPTWARS HACKATHON · HACK2SKILL
              </span>
              <CardTitle className="text-[22px] leading-[28px] font-semibold mt-1">
                <Link
                  to="/blogs/$slug"
                  params={{ slug: 'smartwealth-assistant-gemini' }}
                  className="hover:underline"
                >
                  SmartWealth Assistant
                </Link>
              </CardTitle>
              <CardAction>
                <Badge variant="outline" className="h-auto px-2.5 py-1 font-mono text-chart-2">
                  Gemini 1.5
                </Badge>
              </CardAction>
            </CardHeader>

            <CardContent className="gap-4 flex-1">
              <Link
                to="/blogs/$slug"
                params={{ slug: 'smartwealth-assistant-gemini' }}
                className="block w-full rounded-lg focus-visible:outline-2"
                aria-label="Open SmartWealth Assistant case study"
              >
                <SmartWealthPreview />
              </Link>

              <p className="text-sm leading-[21px] text-muted-foreground text-pretty">
                Dynamic AI-powered financial advisor analyzing income, expenses, and goals into
                real-time visual budgets. Built with Next.js App Router, secure server-side API
                routes, Tailwind CSS v4, and shadcn/ui.
              </p>
            </CardContent>

            <CardFooter className="border-t border-border flex-wrap justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {['Next.js', 'shadcn/ui', 'Gemini API'].map((tag) => (
                  <Badge key={tag} variant="secondary" className="font-mono">
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="font-semibold">
                  <Link
                    to="/blogs/$slug"
                    params={{ slug: 'smartwealth-assistant-gemini' }}
                  >
                    Case Study
                  </Link>
                </Button>
                <Button asChild variant="link" size="sm" className="text-chart-2 font-semibold px-1">
                  <a
                    href={PROFILE.smartwealthRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>GitHub Repo</span>
                    <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </CardFooter>
          </Card>

          {/* ROW 2: Verified GenAI Achievement */}
          <Card className="md:col-span-1 rounded-[20px] theme-interactive hover:ring-primary/50 justify-between">
            <CardHeader>
              <div className="flex items-center justify-between w-full mb-1">
                <BadgeCheck className="w-7 h-7 text-chart-2 shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs text-muted-foreground tabular-nums">2026</span>
              </div>
              <CardTitle className="text-lg font-semibold leading-6">
                PromptWars Virtual Challenge 1
              </CardTitle>
              <CardDescription className="leading-[21px] text-pretty">
                Verified Generative AI solution recognized by Hack2Skill &amp; Google for
                Developers.
              </CardDescription>
            </CardHeader>
            <CardFooter className="border-t border-border">
              <Button asChild variant="link" size="sm" className="text-chart-2 font-semibold px-0">
                <a
                  href={PROFILE.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Verify Credential</span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </a>
              </Button>
            </CardFooter>
          </Card>

          {/* ROW 3: Influtial Content Writing */}
          <Card className="md:col-span-1 rounded-[20px] theme-interactive hover:ring-primary/50 justify-between">
            <CardHeader>
              <div className="flex items-center justify-between w-full mb-1">
                <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                  JAN 2025
                </span>
                <NotebookPen className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden="true" />
              </div>
              <CardTitle className="text-lg font-semibold leading-6">
                Influtial Content Writing
              </CardTitle>
              <CardDescription className="leading-[21px] text-pretty">
                Brand-focused web platform crafted at Leanitech to drive engagement and content
                conversions.
              </CardDescription>
            </CardHeader>
            <CardFooter className="border-t border-border flex-wrap gap-1.5">
              <Badge variant="secondary" className="font-mono">React.js</Badge>
              <Badge variant="secondary" className="font-mono">Tailwind CSS</Badge>
            </CardFooter>
          </Card>

          {/* ROW 3: Chokhaa Store */}
          <Card className="md:col-span-1 rounded-[20px] theme-interactive hover:ring-primary/50 justify-between">
            <CardHeader>
              <div className="flex items-center justify-between w-full mb-1">
                <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                  SEP–DEC 2024
                </span>
                <Store className="w-5 h-5 text-chart-2 shrink-0" aria-hidden="true" />
              </div>
              <CardTitle className="text-lg font-semibold leading-6">Chokhaa Store</CardTitle>
              <CardDescription className="leading-[21px] text-pretty">
                Customised footwear e-commerce storefront engineered at Leanitech for comfort and
                speed.
              </CardDescription>
            </CardHeader>
            <CardFooter className="border-t border-border flex-wrap gap-1.5">
              <Badge variant="secondary" className="font-mono">Shopify</Badge>
              <Badge variant="secondary" className="font-mono">HTML5</Badge>
            </CardFooter>
          </Card>

          {/* ROW 3: Core Tech Stack Tile */}
          <Card className="md:col-span-1 rounded-[20px]">
            <CardHeader>
              <div className="flex items-center justify-between w-full">
                <CardTitle className="text-lg font-semibold">Tech Stack</CardTitle>
                <Code2 className="w-5 h-5 text-chart-2 shrink-0" aria-hidden="true" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {TECH_STACK.map((item) => {
                  const accentClass =
                    item.accent === 'primary'
                      ? 'text-chart-2'
                      : 'text-muted-foreground';
                  return (
                    <Badge
                      key={item.label}
                      variant="outline"
                      className="h-auto px-2.5 py-1 font-mono bg-muted/40"
                    >
                      {renderTechIcon(item.iconKey, accentClass)}
                      <span>{item.label}</span>
                    </Badge>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* ROW 3B: Open Source & GitHub Activity */}
          <Card className="md:col-span-3 rounded-[20px]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GitHubIcon className="w-6 h-6 text-chart-2 shrink-0" />
                  <div>
                    <CardTitle className="text-[22px] leading-[28px] font-semibold">
                      Open Source &amp; Recent Repositories
                    </CardTitle>
                    <CardDescription className="font-mono text-xs tabular-nums mt-0.5">
                      1,241 contributions in the last year · 66 commits across 9 repos in Dec 2026
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild variant="ghost" size="sm" className="font-semibold">
                    <Link to="/analytics">
                      <span>Commit Analytics</span>
                      <BarChart3 className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="link" size="sm" className="text-chart-2 font-semibold px-1">
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{PROFILE.githubHandle}</span>
                      <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {REPOS.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-muted/50 border border-border flex flex-col justify-between gap-2.5 hover:border-primary transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs font-medium truncate ${
                          repo.accent === 'primary' ? 'text-chart-2' : 'text-foreground'
                        }`}
                      >
                        {repo.name}
                      </span>
                      <GitBranch className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                    </div>
                    <p className="text-sm leading-[21px] text-muted-foreground">{repo.description}</p>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">{repo.meta}</span>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* ROW 4: Experience Timeline */}
          <Card className="md:col-span-2 rounded-[20px]">
            <CardHeader>
              <CardTitle className="text-[22px] leading-[28px] font-semibold">Experience</CardTitle>
              <CardAction>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  2022 — Present
                </span>
              </CardAction>
            </CardHeader>

            <CardContent className="gap-4">
              {EXPERIENCE.map((exp, idx) => (
                <div key={exp.company} className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-heading text-lg font-semibold leading-6">
                        {exp.role} ·{' '}
                        <span className={exp.highlight ? 'text-chart-2' : ''}>
                          {exp.company}
                        </span>
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5">{exp.details}</p>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {exp.period}
                    </span>
                  </div>
                  {idx < EXPERIENCE.length - 1 && <Separator />}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* ROW 4: Services Offered */}
          <Card className="md:col-span-1 rounded-[20px]">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Services</CardTitle>
              <CardAction>
                <Wrench className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden="true" />
              </CardAction>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                {SERVICES.map((service) => (
                  <li key={service} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-chart-2 shrink-0" aria-hidden="true" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* ROW 5: Education & Honors */}
          <Card className="md:col-span-2 rounded-[20px]">
            <CardHeader>
              <CardTitle className="text-[22px] leading-[28px] font-semibold">
                Education &amp; Honors
              </CardTitle>
              <CardAction>
                <GraduationCap className="w-5 h-5 text-chart-2 shrink-0" aria-hidden="true" />
              </CardAction>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-muted/50 border border-border flex flex-col gap-1">
                  <span className="font-mono text-xs text-chart-2 tabular-nums">
                    2020 – 2023 · GRADE A+
                  </span>
                  <p className="font-heading text-lg font-semibold leading-6">BCA — MAKAUT (WBUT)</p>
                  <p className="text-sm text-muted-foreground">
                    Computer Programming &amp; Specific Applications
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-muted/50 border border-border flex flex-col gap-1">
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    HONORS &amp; CERTS
                  </span>
                  <p className="font-heading text-lg font-semibold leading-6">
                    Postman Student Expert
                  </p>
                  <p className="text-sm text-muted-foreground">
                    API Fundamentals + Cloudinary Developer Certified
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ROW 5: Contact / Let's Build CTA */}
          <Card className="md:col-span-1 rounded-[20px] justify-between">
            <CardHeader>
              <span className="font-mono text-xs font-medium text-chart-2">
                AVAILABLE FOR PROJECTS
              </span>
              <CardTitle className="text-[22px] leading-[28px] font-semibold mt-0.5">
                Let&apos;s build together
              </CardTitle>
              <CardDescription className="leading-[21px] text-pretty">
                Need a full-stack Next.js app or n8n workflow?
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button asChild className="w-full font-semibold">
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Message on LinkedIn
                </a>
              </Button>
            </CardFooter>
          </Card>
        </section>
      </div>
    </main>
  );
}
