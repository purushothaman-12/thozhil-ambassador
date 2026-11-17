import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'accent'
    | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  pulse?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      dot = false,
      pulse = false,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center font-medium rounded-full transition-colors select-none';

    const variantStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
      default: 'bg-slate-100 text-slate-800 border border-slate-200',
      primary: 'bg-[#E6F4FB] text-[#0A5C8F] border border-[#1A9BD7]/30',
      secondary: 'bg-[#0B3C5D] text-white border border-[#0B3C5D]',
      success: 'bg-emerald-50 text-[#1B7F4B] border border-emerald-200',
      warning: 'bg-amber-50 text-[#B26A00] border border-amber-200',
      danger: 'bg-red-50 text-[#B42318] border border-red-200',
      accent: 'bg-[#F5B700]/15 text-[#916500] border border-[#F5B700]/40 font-semibold',
      outline: 'bg-transparent text-slate-700 border border-slate-300',
    };

    const dotColorStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
      default: 'bg-slate-500',
      primary: 'bg-[#1A9BD7]',
      secondary: 'bg-sky-300',
      success: 'bg-[#1B7F4B]',
      warning: 'bg-[#B26A00]',
      danger: 'bg-[#B42318]',
      accent: 'bg-[#F5B700]',
      outline: 'bg-slate-400',
    };

    const sizeStyles: Record<NonNullable<BadgeProps['size']>, string> = {
      sm: 'text-[11px] px-2 py-0.5 gap-1',
      md: 'text-xs px-2.5 py-0.5 gap-1.5',
      lg: 'text-sm px-3.5 py-1 gap-2',
    };

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full shrink-0',
              dotColorStyles[variant],
              pulse && 'animate-ping'
            )}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
