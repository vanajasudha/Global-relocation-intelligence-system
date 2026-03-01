import React from 'react';
import { cn } from '@/utils/cn';

export const Badge = ({ className, children, variant = 'default', ...props }) => {
  const base =
    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors';

  const variants = {
    default:
      'border-slate-700 bg-slate-900/80 text-slate-200',
    success:
      'border-emerald-500/70 bg-emerald-500/10 text-emerald-300',
    warning:
      'border-amber-500/70 bg-amber-500/10 text-amber-300',
    danger:
      'border-red-500/70 bg-red-500/10 text-red-300',
    info:
      'border-blue-500/70 bg-blue-500/10 text-blue-300',
  };

  return (
    <span
      className={cn(base, variants[variant] ?? variants.default, className)}
      {...props}
    >
      {children}
    </span>
  );
};

