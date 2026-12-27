import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { SmartWealthPreview } from './SmartWealthPreview';

interface CalloutProps {
  title?: string;
  children: ReactNode;
}

function Callout({ title, children }: CalloutProps) {
  return (
    <aside className="not-prose rounded-xl border theme-border theme-card-elevated p-4 my-5 flex flex-col gap-1.5">
      {title && (
        <p className="font-mono text-xs font-medium theme-primary-text">{title}</p>
      )}
      <div className="font-body text-sm leading-6 theme-muted [&>p]:m-0">{children}</div>
    </aside>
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
