import { useState, type FormEvent } from 'react';
import { createFileRoute, redirect, useNavigate, useRouter } from '@tanstack/react-router';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Spinner } from '@/src/components/ui/spinner';
import { authClient } from '../lib/auth-client';
import { getSessionFn } from '../server/auth';

export const Route = createFileRoute('/sign-in')({
  beforeLoad: async () => {
    const session = await getSessionFn();
    if (session) {
      throw redirect({ to: '/admin' });
    }
  },
  head: () => ({
    meta: [
      { title: 'Sign In — Private Access' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error: signInError } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        setError('Invalid email or password. Please try again.');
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
      <Card className="w-full max-w-[440px] rounded-[20px]">
        <CardHeader className="gap-2">
          <div className="w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center text-chart-2 mb-1">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
            Restricted Access
          </span>
          <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight">
            Sign in
          </CardTitle>
          <CardDescription className="leading-relaxed">
            Enter your credentials to continue.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="signin-email"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
              >
                Email
              </Label>
              <Input
                id="signin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
                placeholder="name@example.com"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="signin-password"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="signin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isSubmitting}
                  placeholder="••••••••"
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>

            {error ? (
              <Alert variant="destructive">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 w-full h-10 font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Spinner />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
