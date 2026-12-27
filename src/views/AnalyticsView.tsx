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
import {
  ANALYTICS_KPIS,
  COMMIT_ACTIVITY,
  CONNECTED_APPS,
  POST_IMPRESSIONS,
  PROFILE,
} from '../data/portfolioData';
import type { RouteView } from '../components/Header';

interface AnalyticsViewProps {
  onNavigate: (view: RouteView, slug?: string) => void;
}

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

export function AnalyticsView({ onNavigate }: AnalyticsViewProps) {
  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
      {/* Top Title Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-medium theme-primary-text">
            GITHUB &amp; LINKEDIN METRICS
          </span>
          <h1 className="font-display text-[32px] leading-[40px] font-bold tracking-[-0.25px] text-balance">
            Activity &amp; Analytics
          </h1>
        </div>
        <span className="font-mono text-xs theme-muted tabular-nums">Snapshot · Dec 2026</span>
      </div>

      {/* Top KPI Bento Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {ANALYTICS_KPIS.map((kpi) => (
          <article
            key={kpi.label}
            className="theme-card border theme-border rounded-[20px] p-6 flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium theme-muted">{kpi.label}</span>
              {renderKpiIcon(
                kpi.icon,
                kpi.accent === 'primary' ? 'theme-primary-text' : 'theme-secondary-text'
              )}
            </div>
            <p className="font-display text-[44px] leading-[52px] font-bold tracking-[-0.5px] tabular-nums">
              {kpi.value}
            </p>
            <span className="font-mono text-xs theme-muted">{kpi.sublabel}</span>
          </article>
        ))}
      </section>

      {/* Main Analytics Bento Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column (7 cols): GitHub Commits + LinkedIn Post Impressions */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <article className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <GitHubIcon className="w-6 h-6 theme-primary-text shrink-0" />
                <h2 className="font-display text-[22px] leading-[28px] font-semibold">
                  December 2026 Commit Activity
                </h2>
              </div>
              <span className="font-mono text-xs theme-muted tabular-nums">
                66 commits · 9 repos
              </span>
            </div>

            <div className="flex flex-col gap-4">
              {COMMIT_ACTIVITY.map((repo) => (
                <div key={repo.label} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 font-body text-sm">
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
                        repo.highlight ? 'theme-primary-text' : 'theme-muted'
                      }`}
                    >
                      {repo.count}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full theme-card-elevated overflow-hidden">
                    <div
                      className="h-full rounded-full theme-primary-bg"
                      style={{ width: `${repo.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[22px] leading-[28px] font-semibold">
                Post Impressions by Topic
              </h2>
              <span className="font-mono text-xs theme-muted">Last 12 months</span>
            </div>

            <div className="flex flex-col gap-4">
              {POST_IMPRESSIONS.map((post) => (
                <button
                  key={post.label}
                  type="button"
                  onClick={() => onNavigate('detail', post.slug)}
                  className="text-left flex flex-col gap-1.5 group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 font-body text-sm">
                    <span className="group-hover:underline truncate">{post.label}</span>
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        post.highlight ? 'theme-primary-text' : 'theme-muted'
                      }`}
                    >
                      {post.count}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full theme-card-elevated overflow-hidden">
                    <div
                      className="h-full rounded-full theme-primary-bg"
                      style={{ width: `${post.pct}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </article>
        </div>

        {/* Right Column (5 cols): GitHub & Socials, Connected Apps, Recent Milestone */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <article className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[22px] leading-[28px] font-semibold">
                  GitHub &amp; Social Presence
                </h2>
                <p className="font-mono text-xs theme-muted">
                  34 followers · 254 following · {PROFILE.timezone}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full theme-card-elevated border theme-border font-mono text-xs theme-primary-text shrink-0">
                Pro
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl theme-card-elevated border theme-border flex items-center gap-2 hover:border-[var(--primary)] transition-colors"
              >
                <GitHubIcon className="w-4 h-4 theme-primary-text shrink-0" />
                <span className="font-mono text-xs truncate">Abhijit47</span>
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl theme-card-elevated border theme-border flex items-center gap-2 hover:border-[var(--primary)] transition-colors"
              >
                <LinkedInIcon className="w-4 h-4 theme-secondary-text shrink-0" />
                <span className="font-mono text-xs truncate">abhijit-karmakar</span>
              </a>
              <a
                href={PROFILE.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl theme-card-elevated border theme-border flex items-center gap-2 hover:border-[var(--primary)] transition-colors"
              >
                <XBrandIcon className="w-4 h-4 shrink-0" />
                <span className="font-mono text-xs truncate">@Abhijit8213</span>
              </a>
              <a
                href={PROFILE.blueskyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl theme-card-elevated border theme-border flex items-center gap-2 hover:border-[var(--primary)] transition-colors"
              >
                <BlueskyIcon className="w-4 h-4 theme-secondary-text shrink-0" />
                <span className="font-mono text-xs truncate">abhijit47.bsky</span>
              </a>
            </div>
          </article>

          <article className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[22px] leading-[28px] font-semibold">
                Connected Workflow Apps
              </h2>
              <Network className="w-5 h-5 theme-primary-text shrink-0" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-2.5">
              {CONNECTED_APPS.map((app) => (
                <div
                  key={app.name}
                  className="p-4 rounded-xl theme-card-elevated border theme-border flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderAppIcon(
                      app.icon,
                      app.accent === 'primary'
                        ? 'theme-primary-text'
                        : app.accent === 'secondary'
                        ? 'theme-secondary-text'
                        : 'theme-muted'
                    )}
                    <div className="min-w-0">
                      <p className="font-display text-lg font-semibold leading-6 truncate">
                        {app.name}
                      </p>
                      <p className="font-body text-sm theme-muted truncate">{app.description}</p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs shrink-0 ${
                      app.status === 'Active' ? 'theme-primary-text' : 'theme-muted'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-2.5">
            <span className="font-mono text-xs font-medium theme-secondary-text">
              RECENT MILESTONE
            </span>
            <h3 className="font-display text-lg font-semibold leading-6">
              PromptWars Virtual Challenge 1
            </h3>
            <p className="font-body text-sm leading-[21px] theme-muted text-pretty">
              Submitted verified Generative AI solution for Hack2Skill (4 months ago).
            </p>
            <button
              type="button"
              onClick={() => onNavigate('detail', 'smartwealth-assistant-gemini')}
              className="inline-flex items-center gap-1.5 font-label text-sm font-semibold theme-primary-text hover:underline pt-1 w-fit cursor-pointer"
            >
              <span>Read Case Study</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </article>
        </div>
      </section>
    </main>
  );
}
