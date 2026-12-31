import { createFileRoute } from '@tanstack/react-router';
import {
  ADMIN_PENDING_MIN_MS,
  ADMIN_PENDING_MS,
  AdminPending,
} from '@/src/components/admin/admin-pending';
import { ChartAreaInteractive } from '@/src/components/admin/chart-area-interactive';
import { DataTable } from '@/src/components/admin/data-table';
import { SectionCards } from '@/src/components/admin/section-cards';
import data from '@/src/components/admin/data.json';

export const Route = createFileRoute('/admin/')({
  head: () => ({
    meta: [
      { title: 'Dashboard — Private Workspace' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  pendingComponent: AdminPending,
  pendingMs: ADMIN_PENDING_MS,
  pendingMinMs: ADMIN_PENDING_MIN_MS,
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />
          <div className="px-4 lg:px-6">
            <ChartAreaInteractive />
          </div>
          <DataTable data={data} />
        </div>
      </div>
    </div>
  );
}
