import * as React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive' | 'success';
  title?: string;
}

export function Alert({
  className,
  variant = 'default',
  title,
  children,
  ...props
}: AlertProps) {
  const Icon =
    variant === 'destructive' ? AlertCircle : variant === 'success' ? CheckCircle2 : Info;

  return (
    <div
      role={variant === 'destructive' ? 'alert' : 'status'}
      className={cn(
        'relative flex w-full items-start gap-3 rounded-xl border p-4 text-sm',
        variant === 'destructive' &&
          'border-danger-border bg-danger-bg text-danger-text',
        variant === 'success' && 'border-success-border bg-success-bg text-success-text',
        variant === 'default' && 'border-border-subtle bg-surface text-text-primary',
        className
      )}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <div className="space-y-1">
        {title ? (
          <p className="font-semibold leading-snug tracking-[-0.01em]">{title}</p>
        ) : null}
        <div className="text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

