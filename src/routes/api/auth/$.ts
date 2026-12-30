import { createFileRoute } from '@tanstack/react-router';
import { auth } from '../../../lib/auth';
import { ensureDatabaseSchema } from '../../../lib/db-bootstrap';

export const Route = createFileRoute('/api/auth/$')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        await ensureDatabaseSchema();
        return auth.handler(request);
      },
      POST: async ({ request }) => {
        await ensureDatabaseSchema();
        return auth.handler(request);
      },
    },
  },
});
