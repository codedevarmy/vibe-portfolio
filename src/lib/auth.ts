import 'dotenv/config';
import crypto from 'node:crypto';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from '@better-auth/prisma-adapter';
import { tanstackStartCookies } from 'better-auth/tanstack-start';
import { prisma } from './prisma';

const envAppUrl = process.env.APP_URL?.trim() || undefined;
const envAuthUrl = process.env.BETTER_AUTH_URL?.trim() || undefined;
const isLocalAuthUrl =
  Boolean(envAuthUrl) &&
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(envAuthUrl!);

// Prefer the runtime HTTPS APP_URL over a localhost BETTER_AUTH_URL so cookies
// use Secure + SameSite=None + Partitioned inside the embedded HTTPS preview iframe.
const baseURL =
  envAuthUrl && !isLocalAuthUrl
    ? envAuthUrl
    : envAppUrl || envAuthUrl || 'http://localhost:3000';

const secret =
  process.env.BETTER_AUTH_SECRET || crypto.randomBytes(32).toString('hex');

const isHttps = baseURL.startsWith('https://');

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      envAppUrl,
      envAuthUrl,
      'http://localhost:3000',
      'https://ais-dev-o5wjnpdqu4f4gfpevdpvgj-328047230762.asia-southeast1.run.app',
    ].filter((origin): origin is string => Boolean(origin))
  )
);

export const auth = betterAuth({
  baseURL,
  secret,
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  trustedOrigins,
  advanced: {
    trustedProxyHeaders: true,
    useSecureCookies: isHttps,
    defaultCookieAttributes: isHttps
      ? {
          httpOnly: true,
          sameSite: 'none',
          secure: true,
          partitioned: true,
        }
      : {
          httpOnly: true,
          sameSite: 'lax',
        },
  },
  // Must remain last so TanStack Start attaches Set-Cookie headers correctly.
  plugins: [tanstackStartCookies()],
});
