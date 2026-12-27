import { createFileRoute } from '@tanstack/react-router';
import { OverviewView } from '../views/OverviewView';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Abhijit Karmakar — Full-Stack Developer Bento Portfolio' },
    ],
  }),
  component: OverviewView,
});
