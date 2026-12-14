import type { HTMLAttributes } from 'react';
import { CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { BuildTier } from '@/types/plugin';
import { cn } from '@/lib/cn';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

// Tinted fill + readable text. Text colours are the AA-checked `*-fg` tokens.
const variants: Record<BadgeVariant, string> = {
  neutral: 'border-border bg-muted text-muted-foreground',
  info: 'border-primary/30 bg-primary/10 text-link',
  success: 'border-success/40 bg-success/15 text-success-fg',
  warning: 'border-warning/50 bg-warning/15 text-warning-fg',
  danger: 'border-danger/40 bg-danger/10 text-danger-fg',
};

export function Badge({ variant = 'neutral', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium leading-5',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

/** Build-tier badge. Renders nothing when the tier is unknown. */
export function StatusBadge({ status }: { status: BuildTier | null }) {
  if (status === 'verified') {
    return (
      <Badge variant="success">
        <CheckCircle2 size={12} aria-hidden="true" />
        Verified build
      </Badge>
    );
  }
  if (status === 'attested') {
    return (
      <Badge variant="info">
        <ShieldCheck size={12} aria-hidden="true" />
        Attested build
      </Badge>
    );
  }
  if (status === 'unverified') {
    return (
      <Badge variant="warning">
        <AlertTriangle size={12} aria-hidden="true" />
        Unverified
      </Badge>
    );
  }
  return null;
}
