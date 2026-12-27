import { useState, type FormEvent } from 'react';
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
  useRouter,
} from '@tanstack/react-router';
import { ArrowRight, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { authClient } from '../lib/auth-client';
import { getSessionFn } from '../server/auth';

export const Route = createFileRoute('/sign-up')({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session) {
      throw redirect({ to: '/admin' });
    }
  },
  head: () => ({
    meta: [
      { title: 'Sign Up — Private Access' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password) {
      setError('Fill in your name, email address, and password.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      if (signUpError) {
        setError(signUpError.message || 'Unable to create account. Please try again.');
        setIsSubmitting(false);
        return;
      }

      await router.invalidate();
      await navigate({ to: '/admin' });
    } catch {
      setError('Unable to complete your request right now. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-20 flex items-center justify-center">
      <section className="w-full max-w-[440px] theme-card border theme-border rounded-[20px] p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="w-10 h-10 rounded-xl theme-card-elevated border theme-border flex items-center justify-center theme-primary-text mb-1">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] theme-primary-text">
            Restricted Access
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Sign up
          </h1>
          <p className="font-body text-sm theme-muted leading-relaxed">
            Create an account to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="signup-name"
              className="font-label text-xs font-semibold uppercase tracking-[0.08em] theme-muted"
            >
              Name
            </label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={isSubmitting}
              placeholder="Your name"
              className="w-full px-3.5 py-2.5 rounded-lg theme-surface border theme-border font-body text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/60 focus:border-[var(--primary)] focus:outline-none transition-colors disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="signup-email"
              className="font-label text-xs font-semibold uppercase tracking-[0.08em] theme-muted"
            >
              Email
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isSubmitting}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg theme-surface border theme-border font-body text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/60 focus:border-[var(--primary)] focus:outline-none transition-colors disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="signup-password"
              className="font-label text-xs font-semibold uppercase tracking-[0.08em] theme-muted"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
                placeholder="At least 8 characters"
                className="w-full pl-3.5 pr-11 py-2.5 rounded-lg theme-surface border theme-border font-body text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/60 focus:border-[var(--primary)] focus:outline-none transition-colors disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md theme-muted hover:text-[var(--foreground)] transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 font-body text-sm text-red-400"
            >
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg theme-primary-bg font-label text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create account</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <p className="font-body text-xs theme-muted text-center">
          Already have an account?{' '}
          <Link
            to="/sign-in"
            className="theme-primary-text font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
