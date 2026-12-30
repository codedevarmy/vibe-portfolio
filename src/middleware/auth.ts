import { createMiddleware } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import { auth } from '../lib/auth';
import { clearStaleAuthCookies } from '../lib/auth-cookies';
import { ensureDatabaseSchema } from '../lib/db-bootstrap';

export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    await ensureDatabaseSchema();
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    if (!session) {
      clearStaleAuthCookies();
      throw new Error('Unauthorized');
    }

    return next({
      context: {
        session: session.session,
        user: session.user,
      },
    });
  }
);
