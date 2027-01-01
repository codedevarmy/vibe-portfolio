import type { CSSProperties } from 'react';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { AdminErrorBoundary } from '@/src/components/admin/admin-error-boundary';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminRootPending,
} from '@/src/components/admin/admin-pending';
import { AppSidebar } from '@/src/components/admin/app-sidebar';
import { SiteHeader } from '@/src/components/admin/site-header';
import { SidebarInset, SidebarProvider } from '@/src/components/ui/sidebar';
import { BrowserAIProvider } from '@/src/context/BrowserAIContext';
import { getAdminAuthStatusFn } from '../server/auth';

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    try {
      const authStatus = await getAdminAuthStatusFn();
      return { authStatus };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.toLowerCase().includes('unauthorized')) {
        throw redirect({ to: '/sign-in' });
      }
      throw error;
    }
  },
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  }),
  pendingComponent: AdminRootPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: AdminLayout,
  errorComponent: AdminErrorBoundary,
});

function AdminLayout() {
  const { authStatus } = Route.useRouteContext();

  return (
    <BrowserAIProvider>
      <SidebarProvider
        style={
          {
            '--sidebar-width': 'calc(var(--spacing) * 72)',
            '--header-height': 'calc(var(--spacing) * 12)',
          } as CSSProperties
        }
      >
        <AppSidebar
          variant="inset"
          user={{
            name: authStatus.user.name,
            email: authStatus.user.email,
            avatar: authStatus.user.image,
          }}
        />
        <SidebarInset>
          <SiteHeader />
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
    </BrowserAIProvider>
  );
}
