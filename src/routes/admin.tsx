import type { CSSProperties } from 'react';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { AppSidebar } from '@/src/components/admin/app-sidebar';
import { SiteHeader } from '@/src/components/admin/site-header';
import { SidebarInset, SidebarProvider } from '@/src/components/ui/sidebar';
import { getAdminAuthStatusFn } from '../server/auth';

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    try {
      const authStatus = await getAdminAuthStatusFn();
      return { authStatus };
    } catch {
      throw redirect({ to: '/sign-in' });
    }
  },
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { authStatus } = Route.useRouteContext();

  return (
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
  );
}
