import { createFileRoute } from '@tanstack/react-router';
import { AnalyticsView } from '../views/AnalyticsView';

export const Route = createFileRoute('/analytics')({
  head: () => ({
    meta: [{ title: 'Activity & Analytics — Abhijit Karmakar' }],
  }),
  component: AnalyticsView,
});
