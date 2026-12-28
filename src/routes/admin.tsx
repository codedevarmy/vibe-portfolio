import { useState } from 'react';
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
  useRouter,
} from '@tanstack/react-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { Spinner } from '@/src/components/ui/spinner';
import { authClient } from '../lib/auth-client';
import { getAdminAuthStatusFn } from '../server/auth';

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    try {
      const authStatus = await getAdminAuthStatusFn();
      return { authStatus };
    } catch {
      throw redirect({ to: '/sign-in' });
    }
  },
  head: () => ({
    meta: [
      { title: 'Admin Check — Private Workspace' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AdminAuthCheckPage,
});

const UTC_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatTimestamp(iso: string) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) {
      return iso;
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${UTC_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
  } catch {
    return iso;
  }
}

function AdminAuthCheckPage() {
  const { authStatus } = Route.useRouteContext();
  const navigate = useNavigate();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      await router.invalidate();
      await navigate({ to: '/sign-in' });
    } finally {
      setIsSigningOut(false);
    }
  }

  const { user, session } = authStatus;

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
            Session Verification
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            Admin access confirmed
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button asChild variant="outline" className="font-semibold">
            <Link to="/">
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Link>
          </Button>
          <Button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="font-semibold"
          >
            {isSigningOut ? <Spinner /> : <LogOut className="size-4" aria-hidden="true" />}
            <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="rounded-[20px]">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center text-chart-2">
                <User className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold">Account</CardTitle>
                <CardDescription className="text-xs">
                  Verified through server middleware
                </CardDescription>
              </div>
            </div>
            <CardAction>
              <CheckCircle2 className="w-5 h-5 text-chart-2 shrink-0" aria-hidden="true" />
            </CardAction>
          </CardHeader>

          <CardContent>
            <dl className="grid grid-cols-1 gap-3 text-sm">
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Name</dt>
                <dd className="font-medium text-right">{user.name}</dd>
              </div>
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Email</span>
                </dt>
                <dd className="font-mono text-xs sm:text-sm text-right break-all">
                  {user.email}
                </dd>
              </div>
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">User ID</dt>
                <dd className="font-mono text-xs text-muted-foreground text-right break-all">
                  {user.id}
                </dd>
              </div>
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Email verified</dt>
                <dd>
                  <Badge
                    variant={user.emailVerified ? 'default' : 'secondary'}
                    className="font-mono uppercase tracking-wider"
                  >
                    {user.emailVerified ? 'Verified' : 'Unverified'}
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="rounded-[20px]">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center text-muted-foreground">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold">Session</CardTitle>
                <CardDescription className="text-xs">
                  Active database-backed session
                </CardDescription>
              </div>
            </div>
            <CardAction>
              <Badge variant="outline" className="font-mono uppercase tracking-[0.1em] text-chart-2">
                Active
              </Badge>
            </CardAction>
          </CardHeader>

          <CardContent>
            <dl className="grid grid-cols-1 gap-3 text-sm">
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Session ID</dt>
                <dd className="font-mono text-xs text-muted-foreground text-right break-all">
                  {session.id}
                </dd>
              </div>
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Started</span>
                </dt>
                <dd className="font-mono text-xs text-right">
                  {formatTimestamp(session.createdAt)}
                </dd>
              </div>
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Expires</dt>
                <dd className="font-mono text-xs text-right">
                  {formatTimestamp(session.expiresAt)}
                </dd>
              </div>
              <div className="rounded-xl bg-background border border-border px-4 py-3 flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="font-mono text-xs text-right">
                  {formatTimestamp(user.createdAt)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
