import { Spinner } from '@/src/components/ui/spinner';

export const ADMIN_PENDING_MS = 150;
export const ADMIN_PENDING_MIN_MS = 250;

/**
 * Full-viewport pending state for the /admin layout route while session verification runs.
 */
export function AdminRootPending() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background text-foreground">
      <Spinner className="size-6 text-primary" />
    </main>
  );
}

/**
 * Content-area pending state for routes under /admin/* so the sidebar and header remain anchored.
 */
export function AdminPending() {
  return (
    <div className="flex flex-1 min-h-[50vh] w-full items-center justify-center">
      <Spinner className="size-6 text-primary" />
    </div>
  );
}
