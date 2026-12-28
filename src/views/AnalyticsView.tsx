import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Award,
  GitCommitHorizontal,
  Network,
  Presentation,
  TerminalSquare,
  Volume2,
} from 'lucide-react';
import { BlueskyIcon, GitHubIcon, LinkedInIcon, XBrandIcon } from '../components/BrandIcons';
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
import { Progress } from '@/src/components/ui/progress';
import {
  ANALYTICS_KPIS,
  COMMIT_ACTIVITY,
  CONNECTED_APPS,
  POST_IMPRESSIONS,
  PROFILE,
} from '../data/portfolioData';

function renderKpiIcon(icon: (typeof ANALYTICS_KPIS)[number]['icon'], accentClass: string) {
  const cls = `w-6 h-6 shrink-0 ${accentClass}`;
  switch (icon) {
    case 'github':
      return <GitHubIcon className={cls} />;
    case 'commit':
      return <GitCommitHorizontal className={cls} aria-hidden="true" />;
    case 'linkedin':
      return <LinkedInIcon className={cls} />;
    case 'award':
    default:
      return <Award className={cls} aria-hidden="true" />;
  }
}

function renderAppIcon(icon: (typeof CONNECTED_APPS)[number]['icon'], accentClass: string) {
  const cls = `w-6 h-6 shrink-0 ${accentClass}`;
  switch (icon) {
    case 'terminal':
      return <TerminalSquare className={cls} aria-hidden="true" />;
    case 'presentation':
      return <Presentation className={cls} aria-hidden="true" />;
    case 'volume':
    default:
      return <Volume2 className={cls} aria-hidden="true" />;
  }
}

export function AnalyticsView() {
  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
      {/* Top Title Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-medium text-chart-2">
            GITHUB &amp; LINKEDIN METRICS
          </span>
          <h1 className="font-heading text-[32px] leading-[40px] font-bold tracking-[-0.25px] text-balance">
            Activity &amp; Analytics
          </h1>
        </div>
        <Badge variant="outline" className="font-mono tabular-nums">
          Snapshot · Dec 2026
        </Badge>
      </div>

      {/* Top KPI Bento Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {ANALYTICS_KPIS.map((kpi) => (
          <Card key={kpi.label} className="rounded-[20px] justify-between">
            <CardHeader>
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {kpi.label}
              </span>
              <CardAction>
                {renderKpiIcon(
                  kpi.icon,
                  kpi.accent === 'primary' ? 'text-chart-2' : 'text-muted-foreground'
                )}
              </CardAction>
            </CardHeader>
            <CardContent className="gap-1.5">
              <p className="font-heading text-[44px] leading-[52px] font-bold tracking-[-0.5px] tabular-nums">
                {kpi.value}
              </p>
              <span className="font-mono text-xs text-muted-foreground">{kpi.sublabel}</span>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Main Analytics Bento Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column (7 cols): GitHub Commits + LinkedIn Post Impressions */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <Card className="rounded-[20px]">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <GitHubIcon className="w-6 h-6 text-chart-2 shrink-0" />
                <CardTitle className="text-[22px] leading-[28px] font-semibold">
                  December 2026 Commit Activity
                </CardTitle>
              </div>
              <CardAction>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  66 commits · 9 repos
                </span>
              </CardAction>
            </CardHeader>

            <CardContent className="gap-4">
              {COMMIT_ACTIVITY.map((repo) => (
                <div key={repo.label} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    {repo.url ? (
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline truncate"
                      >
                        {repo.label}
                      </a>
                    ) : (
                      <span className="truncate">{repo.label}</span>
                    )}
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        repo.highlight ? 'text-chart-2' : 'text-muted-foreground'
                      }`}
                    >
                      {repo.count}
                    </span>
                  </div>
                  <Progress value={repo.pct} className="h-2.5" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-[20px]">
            <CardHeader>
              <CardTitle className="text-[22px] leading-[28px] font-semibold">
                Post Impressions by Topic
              </CardTitle>
              <CardAction>
                <span className="font-mono text-xs text-muted-foreground">Last 12 months</span>
              </CardAction>
            </CardHeader>

            <CardContent className="gap-4">
              {POST_IMPRESSIONS.map((post) => (
                <Link
                  key={post.label}
                  to="/blogs/$slug"
                  params={{ slug: post.slug }}
                  className="flex flex-col gap-1.5 group"
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="group-hover:underline truncate">{post.label}</span>
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        post.highlight ? 'text-chart-2' : 'text-muted-foreground'
                      }`}
                    >
                      {post.count}
                    </span>
                  </div>
                  <Progress value={post.pct} className="h-2.5" />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (5 cols): GitHub & Socials, Connected Apps, Recent Milestone */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <Card className="rounded-[20px]">
            <CardHeader>
              <CardTitle className="text-[22px] leading-[28px] font-semibold">
                GitHub &amp; Social Presence
              </CardTitle>
              <CardDescription className="font-mono text-xs">
                34 followers · 254 following · {PROFILE.timezone}
              </CardDescription>
              <CardAction>
                <Badge variant="outline" className="font-mono text-chart-2">
                  Pro
                </Badge>
              </CardAction>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-2 gap-2.5">
                <Button asChild variant="outline" className="justify-start font-mono text-xs h-11">
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <GitHubIcon className="size-4 text-chart-2 shrink-0" />
                    <span className="truncate">Abhijit47</span>
                  </a>
                </Button>
                <Button asChild variant="outline" className="justify-start font-mono text-xs h-11">
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LinkedInIcon className="size-4 text-muted-foreground shrink-0" />
                    <span className="truncate">abhijit-karmakar</span>
                  </a>
                </Button>
                <Button asChild variant="outline" className="justify-start font-mono text-xs h-11">
                  <a
                    href={PROFILE.twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <XBrandIcon className="size-4 shrink-0" />
                    <span className="truncate">@Abhijit8213</span>
                  </a>
                </Button>
                <Button asChild variant="outline" className="justify-start font-mono text-xs h-11">
                  <a
                    href={PROFILE.blueskyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <BlueskyIcon className="size-4 text-muted-foreground shrink-0" />
                    <span className="truncate">abhijit47.bsky</span>
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[20px]">
            <CardHeader>
              <CardTitle className="text-[22px] leading-[28px] font-semibold">
                Connected Workflow Apps
              </CardTitle>
              <CardAction>
                <Network className="w-5 h-5 text-chart-2 shrink-0" aria-hidden="true" />
              </CardAction>
            </CardHeader>
            <CardContent className="gap-2.5">
              {CONNECTED_APPS.map((app) => (
                <div
                  key={app.name}
                  className="p-4 rounded-xl bg-muted/50 border border-border flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderAppIcon(
                      app.icon,
                      app.accent === 'primary'
                        ? 'text-chart-2'
                        : 'text-muted-foreground'
                    )}
                    <div className="min-w-0">
                      <p className="font-heading text-lg font-semibold leading-6 truncate">
                        {app.name}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">{app.description}</p>
                    </div>
                  </div>
                  <Badge
                    variant={app.status === 'Active' ? 'default' : 'secondary'}
                    className="font-mono shrink-0"
                  >
                    {app.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-[20px]">
            <CardHeader>
              <span className="font-mono text-xs font-medium text-muted-foreground">
                RECENT MILESTONE
              </span>
              <CardTitle className="text-lg font-semibold leading-6">
                PromptWars Virtual Challenge 1
              </CardTitle>
              <CardDescription className="leading-[21px] text-pretty">
                Submitted verified Generative AI solution for Hack2Skill (4 months ago).
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="link" size="sm" className="text-chart-2 font-semibold px-0">
                <Link
                  to="/blogs/$slug"
                  params={{ slug: 'smartwealth-assistant-gemini' }}
                >
                  <span>Read Case Study</span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>
    </main>
  );
}
