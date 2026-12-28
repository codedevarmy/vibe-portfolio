import 'dotenv/config';
import crypto from 'node:crypto';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from '@better-auth/prisma-adapter';
import { tanstackStartCookies } from 'better-auth/tanstack-start';
import { prisma } from './prisma';

const baseURL =
  process.env.BETTER_AUTH_URL || process.env.APP_URL || 'http://localhost:3000';

const secret =
  process.env.BETTER_AUTH_SECRET || crypto.randomBytes(32).toString('hex');

// const isHttps = baseURL.startsWith('https://');

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      process.env.APP_URL,
      process.env.BETTER_AUTH_URL,
      'http://localhost:3000',
      'https://ais-dev-o5wjnpdqu4f4gfpevdpvgj-328047230762.asia-southeast1.run.app'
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
  // Temporarily commented out for embedded HTTPS preview iframe testing.
  // advanced: {
  //   useSecureCookies: isHttps,
  //   defaultCookieAttributes: isHttps
  //     ? {
  //         httpOnly: true,
  //         sameSite: 'none',
  //         secure: true,
  //         partitioned: true,
  //       }
  //     : {
  //         httpOnly: true,
  //         sameSite: 'lax',
  //       },
  // },
  // Must remain last so TanStack Start attaches Set-Cookie headers correctly.
  plugins: [tanstackStartCookies()],
});
