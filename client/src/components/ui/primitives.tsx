import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'gradient' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants: Record<string, string> = {
      primary:
        'bg-navy text-white hover:bg-navy-600 shadow-soft active:scale-[0.98]',
      secondary:
        'bg-mint text-navy hover:bg-teal-100 border border-teal-200/70 active:scale-[0.98]',
      gradient:
        'gradient-teal text-white hover:opacity-95 shadow-glow active:scale-[0.98]',
      outline:
        'bg-white text-navy border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40',
      ghost: 'text-navy hover:bg-slate-100',
      danger: 'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.98]',
    };
    const sizes: Record<string, string> = {
      sm: 'h-9 px-3.5 text-xs rounded-xl gap-1.5',
      md: 'h-11 px-5 text-sm rounded-2xl gap-2',
      lg: 'h-12 px-7 text-base rounded-2xl gap-2.5',
    };
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 disabled:opacity-55 disabled:pointer-events-none select-none whitespace-nowrap',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export const Card = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'bg-white rounded-3xl border border-slate-100 shadow-card transition-all duration-200',
      className
    )}
    {...props}
  />
);

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-navy placeholder:text-slate-400 transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy placeholder:text-slate-400 transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none resize-y',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-navy transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none',
      className
    )}
    {...props}
  />
));
Select.displayName = 'Select';

export const Badge = ({
  children,
  variant = 'teal',
  className,
}: {
  children: React.ReactNode;
  variant?: 'teal' | 'blue' | 'navy' | 'amber' | 'rose' | 'slate';
  className?: string;
}) => {
  const styles: Record<string, string> = {
    teal: 'bg-mint text-teal-800 border-teal-200',
    blue: 'bg-skysoft text-blue-800 border-blue-200',
    navy: 'bg-navy-50 text-navy border-navy-100',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    rose: 'bg-rose-50 text-rose-800 border-rose-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

export const Alert = ({
  variant = 'info',
  title,
  children,
  className,
}: {
  variant?: 'info' | 'warning' | 'danger' | 'success';
  title?: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const styles: Record<string, string> = {
    info: 'bg-skysoft/70 border-blue-200 text-navy',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    danger: 'bg-rose-50 border-rose-200 text-rose-900',
    success: 'bg-mint/70 border-teal-200 text-teal-900',
  };
  return (
    <div className={cn('rounded-2xl border p-4 text-sm', styles[variant], className)} role="alert">
      {title && <p className="font-bold mb-1">{title}</p>}
      <div className="leading-relaxed opacity-95">{children}</div>
    </div>
  );
};
