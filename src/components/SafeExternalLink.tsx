import React from 'react';
import { ExternalLink } from 'lucide-react';
import { isSafeExternalUrl } from '../lib/careerEngine';

interface SafeExternalLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  showIcon?: boolean;
}

export function SafeExternalLink({
  href,
  children,
  className = '',
  showIcon = true,
}: SafeExternalLinkProps) {
  if (!isSafeExternalUrl(href)) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
        {children} (Official HTTPS URL pending verification)
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <span>{children}</span>
      {showIcon && <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
    </a>
  );
}
