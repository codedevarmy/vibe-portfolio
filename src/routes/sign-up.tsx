import { useState, type FormEvent } from 'react';
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
  useRouter,
} from '@tanstack/react-router';
import { AlertCircle, ArrowRight, Eye, EyeOff, UserPlus } from 'lucide-react';
import { Alert, AlertDescription } from '@/src/components/ui/alert';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Spinner } from '@/src/components/ui/spinner';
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
      <Card className="w-full max-w-[440px] rounded-[20px]">
        <CardHeader className="gap-2">
          <div className="w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center text-chart-2 mb-1">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
            Restricted Access
          </span>
          <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight">
            Sign up
          </CardTitle>
          <CardDescription className="leading-relaxed">
            Create an account to continue.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="signup-name"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
              >
                Name
              </Label>
              <Input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isSubmitting}
                placeholder="Your name"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="signup-email"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
              >
                Email
              </Label>
              <Input
                id="signup-email"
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
                htmlFor="signup-password"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground"
              >
                Password
              </Label>
              <div className="relative">
                <Input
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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t border-border">
          <p className="text-xs text-muted-foreground">
            Already have an account?{' '}
            <Button asChild variant="link" size="xs" className="text-chart-2 px-0.5">
              <Link to="/sign-in">Sign in</Link>
            </Button>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}
