import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Icon shown inside the field, before the text. */
  icon?: ReactNode;
  /** Wrapper class (the <input> itself fills the wrapper). */
  wrapperClassName?: string;
}

/** Text field. Pass `aria-label` or wrap with a <label>; placeholder alone is not a label. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon, className, wrapperClassName, ...rest },
  ref,
) {
  return (
    <div
      className={cn(
        'flex h-10 min-w-0 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm',
        'text-foreground focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        'focus-within:ring-offset-background',
        wrapperClassName,
      )}
    >
      {icon && <span className="shrink-0 text-muted-foreground">{icon}</span>}
      <input
        ref={ref}
        className={cn(
          'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground',
          className,
        )}
        {...rest}
      />
    </div>
  );
});
