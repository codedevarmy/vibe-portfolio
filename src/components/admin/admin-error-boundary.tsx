import { useState } from 'react';
import {
  Link,
  useNavigate,
  useRouter,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import {
  AlertTriangle,
  ChevronDown,
  Database,
  FileQuestion,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/src/components/ui/alert';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/src/components/ui/collapsible';
import { Separator } from '@/src/components/ui/separator';
import { Spinner } from '@/src/components/ui/spinner';
import { clearAuthCookiesFn } from '@/src/server/auth';

type AdminErrorCategory =
  | 'auth'
  | 'database'
  | 'ai'
  | 'not_found'
  | 'validation'
  | 'runtime';

interface ClassifiedAdminError {
  category: AdminErrorCategory;
  badge: string;
  title: string;
  description: string;
  hint: string;
  safeMessage: string;
}

function redactSensitiveText(text: string): string {
  return text
    .replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted-database-url]')
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [redacted]')
    .replace(/(api[_-]?key|secret|password|token)=[^\s&]+/gi, '$1=[redacted]')
    .replace(/sk-[A-Za-z0-9_-]{12,}/g, 'sk-[redacted]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, 'AIza[redacted]')
    .replace(/xai-[A-Za-z0-9_-]{12,}/g, 'xai-[redacted]');
}

function classifyAdminError(error: unknown): ClassifiedAdminError {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'An unexpected error occurred inside the admin workspace.';
  const safeMessage = redactSensitiveText(rawMessage).slice(0, 600);
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('unauthorized') ||
    lower.includes('session expired') ||
    lower.includes('invalid session') ||
    lower.includes('401') ||
    lower.includes('forbidden')
  ) {
    return {
      category: 'auth',
      badge: 'Session Error',
      title: 'Authentication session is invalid',
      description:
        'Your current session could not be verified. This often happens after switching databases or clearing server state.',
      hint: 'Clear the old session cookies and sign in again to create a fresh session.',
      safeMessage,
    };
  }

  if (
    lower.includes('prisma') ||
    lower.includes('database_url') ||
    lower.includes('econnrefused') ||
    lower.includes('p1001') ||
    lower.includes('p1002') ||
    lower.includes('p2021') ||
    lower.includes('p2022') ||
    lower.includes('does not exist') ||
    lower.includes('relation ') ||
    lower.includes('postgres') ||
    lower.includes('neon') ||
    lower.includes('connection terminated') ||
    lower.includes('connection refused')
  ) {
    return {
      category: 'database',
      badge: 'Database Error',
      title: 'Database connection or schema issue',
      description:
        'The admin workspace could not complete a query against the configured PostgreSQL database.',
      hint: 'Confirm the active DATABASE_URL is reachable and the Prisma schema matches the database tables. Clearing old cookies is also recommended after switching databases.',
      safeMessage,
    };
  }

  if (
    lower.includes('gemini_api_key') ||
    lower.includes('openai_api_key') ||
    lower.includes('xai_api_key') ||
    lower.includes('api key') ||
    lower.includes('rate limit') ||
    lower.includes('quota') ||
    lower.includes('429')
  ) {
    return {
      category: 'ai',
      badge: 'AI Provider Error',
      title: 'Content generation service unavailable',
      description:
        'The upstream AI provider rejected the request or is missing server-side configuration.',
      hint: 'Verify the required provider environment variable is configured and retry in a moment.',
      safeMessage,
    };
  }

  if (
    lower.includes('not found') ||
    lower.includes('enoent') ||
    lower.includes('404')
  ) {
    return {
      category: 'not_found',
      badge: 'Not Found',
      title: 'Requested resource could not be found',
      description:
        'The draft, interview transcript, voice profile, or asset referenced by this view does not exist.',
      hint: 'Return to the admin dashboard or verify the item has not been deleted.',
      safeMessage,
    };
  }

  if (
    lower.includes('zoderror') ||
    lower.includes('validation') ||
    lower.includes('frontmatter template')
  ) {
    return {
      category: 'validation',
      badge: 'Validation Error',
      title: 'Input or schema validation failed',
      description:
        'Data loaded or submitted in this view did not satisfy the expected Zod schema.',
      hint: 'Retry the view and double-check any template or form fields before saving.',
      safeMessage,
    };
  }

  return {
    category: 'runtime',
    badge: 'Workspace Error',
    title: 'Admin view encountered an error',
    description:
      'An unexpected error interrupted this admin route. The error has been isolated to the admin layout.',
    hint: 'Try reloading this view. If the issue persists after a database change, clear session cookies and sign in again.',
    safeMessage,
  };
}

function CategoryIcon({ category }: { category: AdminErrorCategory }) {
  switch (category) {
    case 'auth':
      return <ShieldAlert className="size-5 text-destructive" aria-hidden="true" />;
    case 'database':
      return <Database className="size-5 text-destructive" aria-hidden="true" />;
    case 'ai':
      return <Sparkles className="size-5 text-destructive" aria-hidden="true" />;
    case 'not_found':
      return <FileQuestion className="size-5 text-chart-2" aria-hidden="true" />;
    default:
      return <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />;
  }
}

export function AdminErrorBoundary({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [clearNotice, setClearNotice] = useState<string | null>(null);

  const info = classifyAdminError(error);
  const errorName = error instanceof Error ? error.name : 'Error';

  async function handleRetry() {
    setClearNotice(null);
    reset();
    await router.invalidate();
  }

  async function handleClearSession() {
    setIsClearing(true);
    setClearNotice(null);
    try {
      await clearAuthCookiesFn();
      await router.invalidate();
      await navigate({ to: '/sign-in' });
    } catch {
      setClearNotice('Could not clear session automatically. Try opening /sign-in directly.');
      setIsClearing(false);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-xl border-border">
        <CardHeader className="gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted">
                <CategoryIcon category={info.category} />
              </div>
              <Badge variant="outline" className="font-mono text-[11px] uppercase tracking-wider">
                {info.badge}
              </Badge>
            </div>
            <span className="font-mono text-xs text-muted-foreground truncate max-w-[200px]">
              {pathname}
            </span>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl tracking-tight">{info.title}</CardTitle>
            <CardDescription className="leading-relaxed">
              {info.description}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <Alert>
            <AlertTitle className="text-xs uppercase tracking-wider font-mono text-muted-foreground">
              Recommended action
            </AlertTitle>
            <AlertDescription className="text-sm">
              {info.hint}
            </AlertDescription>
          </Alert>

          {clearNotice ? (
            <Alert variant="destructive">
              <AlertTriangle aria-hidden="true" />
              <AlertDescription>{clearNotice}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-wrap gap-2.5">
            <Button onClick={handleRetry} disabled={isClearing}>
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>Retry view</span>
            </Button>

            <Button
              variant={info.category === 'auth' || info.category === 'database' ? 'destructive' : 'outline'}
              onClick={handleClearSession}
              disabled={isClearing}
            >
              {isClearing ? (
                <>
                  <Spinner />
                  <span>Clearing session...</span>
                </>
              ) : (
                <>
                  <LogOut className="size-4" aria-hidden="true" />
                  <span>Clear session &amp; sign in</span>
                </>
              )}
            </Button>

            <Button asChild variant="outline" disabled={isClearing}>
              <Link to="/admin/stats">
                <LayoutDashboard className="size-4" aria-hidden="true" />
                <span>Admin stats</span>
              </Link>
            </Button>
          </div>

          <Separator />

          <Collapsible open={detailsOpen} onOpenChange={setDetailsOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="px-0 text-xs text-muted-foreground hover:text-foreground"
              >
                <span>{detailsOpen ? 'Hide diagnostic details' : 'Show diagnostic details'}</span>
                <ChevronDown
                  className={`size-3.5 transition-transform ${detailsOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-2">
              <div className="rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs text-muted-foreground space-y-1">
                <p className="text-foreground font-medium">{errorName}</p>
                <p className="whitespace-pre-wrap break-words">{info.safeMessage}</p>
                {import.meta.env.DEV && error instanceof Error && error.stack ? (
                  <pre className="mt-2 border-t border-border pt-2 text-[11px] opacity-80 whitespace-pre-wrap break-words max-h-48 overflow-auto">
                    {redactSensitiveText(error.stack)}
                  </pre>
                ) : null}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>

        <CardFooter className="border-t border-border text-xs text-muted-foreground justify-between">
          <span>Admin layout error boundary</span>
          <span className="font-mono">route-scoped</span>
        </CardFooter>
      </Card>
    </main>
  );
}
