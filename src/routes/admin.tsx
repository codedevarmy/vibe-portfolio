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
  Loader2,
} from 'lucide-react';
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

function formatTimestamp(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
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
          <span className="font-mono text-xs uppercase tracking-[0.14em] theme-primary-text">
            Session Verification
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Admin access confirmed
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg theme-card border theme-border font-label text-sm font-semibold theme-interactive"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg theme-primary-bg font-label text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
          >
            {isSigningOut ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl theme-card-elevated border theme-border flex items-center justify-center theme-primary-text">
                <User className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">Account</h2>
                <p className="font-body text-xs theme-muted">
                  Verified through server middleware
                </p>
              </div>
            </div>
            <CheckCircle2
              className="w-5 h-5 theme-primary-text shrink-0"
              aria-hidden="true"
            />
          </div>

          <dl className="grid grid-cols-1 gap-3 font-body text-sm">
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted">Name</dt>
              <dd className="font-medium text-right">{user.name}</dd>
            </div>
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Email</span>
              </dt>
              <dd className="font-mono text-xs sm:text-sm text-right break-all">
                {user.email}
              </dd>
            </div>
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted">User ID</dt>
              <dd className="font-mono text-xs theme-muted text-right break-all">
                {user.id}
              </dd>
            </div>
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted">Email verified</dt>
              <dd className="font-mono text-xs uppercase tracking-wider theme-primary-text">
                {user.emailVerified ? 'Verified' : 'Unverified'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="theme-card border theme-border rounded-[20px] p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl theme-card-elevated border theme-border flex items-center justify-center theme-secondary-text">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">Session</h2>
                <p className="font-body text-xs theme-muted">
                  Active database-backed session
                </p>
              </div>
            </div>
            <span className="font-mono text-xs uppercase tracking-[0.1em] theme-primary-text">
              Active
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-3 font-body text-sm">
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted">Session ID</dt>
              <dd className="font-mono text-xs theme-muted text-right break-all">
                {session.id}
              </dd>
            </div>
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Started</span>
              </dt>
              <dd className="font-mono text-xs text-right">
                {formatTimestamp(session.createdAt)}
              </dd>
            </div>
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted">Expires</dt>
              <dd className="font-mono text-xs text-right">
                {formatTimestamp(session.expiresAt)}
              </dd>
            </div>
            <div className="rounded-xl theme-surface border theme-border px-4 py-3 flex items-center justify-between gap-3">
              <dt className="theme-muted">Created</dt>
              <dd className="font-mono text-xs text-right">
                {formatTimestamp(user.createdAt)}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
