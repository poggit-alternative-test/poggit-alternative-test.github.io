import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Border darkens on hover — for cards that are (or contain) a link. */
  hover?: boolean;
  padding?: CardPadding;
}

const paddings: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

/** Flat surface with a border. No shadow, no blur. */
export function Card({ hover = false, padding = 'md', className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border bg-card text-foreground',
        paddings[padding],
        hover && 'transition-colors hover:border-muted-foreground/50',
        className,
      )}
      {...rest}
    />
  );
}
