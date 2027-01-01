import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { BrowserAIToolbar } from '@/src/components/admin/browser-ai-toolbar';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/src/components/ui/empty';

interface BrowserAIPlaceholderProps {
  title: string;
  description: string;
  icon: ReactNode;
  comingSoon?: boolean;
  recommendedModels?: string;
}

export function BrowserAIPlaceholder({
  title,
  description,
  icon,
  comingSoon = false,
  recommendedModels,
}: BrowserAIPlaceholderProps) {
  return (
    <main className="flex-1 px-4 py-6 lg:px-6 flex flex-col gap-6 max-w-5xl w-full mx-auto">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-chart-2">
            Browser AI
          </span>
          <Badge
            variant={comingSoon ? 'secondary' : 'outline'}
            className="font-mono text-[10px] uppercase tracking-wider"
          >
            {comingSoon ? 'Coming Soon' : 'Ready for Experiment'}
          </Badge>
        </div>
        <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
          {title}
        </h2>
      </div>

      {/* Shared Model Selector, Global Progress Tracker & Mapped Error Alert */}
      <BrowserAIToolbar />

      <Card>
        <CardContent className="p-0">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">{icon}</EmptyMedia>
              <EmptyTitle>
                {comingSoon ? `${title} is coming soon` : `${title} sandbox`}
              </EmptyTitle>
              <EmptyDescription className="max-w-md">
                {description}
                {recommendedModels ? ` Planned models: ${recommendedModels}.` : ''}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild variant="outline" size="sm">
                <Link to="/admin/browser-ai">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  <span>Back to Browser AI Overview</span>
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        </CardContent>
      </Card>
    </main>
  );
}
