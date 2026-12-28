import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Info } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/src/components/ui/alert';
import { SmartWealthPreview } from './SmartWealthPreview';

interface CalloutProps {
  title?: string;
  children: ReactNode;
}

function Callout({ title, children }: CalloutProps) {
  return (
    <Alert className="not-prose my-5 bg-muted/50 border-border">
      <Info aria-hidden="true" />
      {title && <AlertTitle className="font-mono text-xs">{title}</AlertTitle>}
      <AlertDescription className="[&>p]:m-0">{children}</AlertDescription>
    </Alert>
  );
}

export const mdxComponents = {
  a: ({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const isExternal = href ? /^https?:\/\//.test(href) : false;
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        {...props}
      />
    );
  },
  Callout,
  SmartWealthPreview,
};
