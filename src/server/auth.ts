import { createServerFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import { auth } from '../lib/auth';
import {
  clearStaleAuthCookies,
  hasBetterAuthCookies,
} from '../lib/auth-cookies';
import { ensureDatabaseSchema } from '../lib/db-bootstrap';
import { authMiddleware } from '../middleware/auth';

export interface AuthSessionSummary {
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    createdAt: string;
  };
  session: {
    id: string;
    expiresAt: string;
    createdAt: string;
  };
}

export const getSessionFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AuthSessionSummary | null> => {
    const headers = getRequestHeaders();
    const hadAuthCookie = hasBetterAuthCookies();

    try {
      await ensureDatabaseSchema();
      const result = await auth.api.getSession({ headers });

      if (!result) {
        if (hadAuthCookie) {
          clearStaleAuthCookies();
        }
        return null;
      }

      return {
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          emailVerified: result.user.emailVerified,
          image: result.user.image ?? null,
          createdAt: new Date(result.user.createdAt).toISOString(),
        },
        session: {
          id: result.session.id,
          expiresAt: new Date(result.session.expiresAt).toISOString(),
          createdAt: new Date(result.session.createdAt).toISOString(),
        },
      };
    } catch {
      if (hadAuthCookie) {
        clearStaleAuthCookies();
      }
      return null;
    }
  }
);

export const clearAuthCookiesFn = createServerFn({ method: 'POST' }).handler(
  async () => {
    const headers = getRequestHeaders();
    try {
      await auth.api.signOut({ headers });
    } catch {
      // Ignore sign-out failures if the database or session no longer exists.
    }
    const cleared = clearStaleAuthCookies();
    return { clearedCount: cleared.length };
  }
);

export const getAdminAuthStatusFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AuthSessionSummary> => {
    return {
      user: {
        id: context.user.id,
        name: context.user.name,
        email: context.user.email,
        emailVerified: context.user.emailVerified,
        image: context.user.image ?? null,
        createdAt: new Date(context.user.createdAt).toISOString(),
      },
      session: {
        id: context.session.id,
        expiresAt: new Date(context.session.expiresAt).toISOString(),
        createdAt: new Date(context.session.createdAt).toISOString(),
      },
    };
  });
