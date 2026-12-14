import React from 'react';
import { cn } from '../utils/cn';

export const Container = ({ className, children }) => (
  <div className={cn('ct-container', className)}>{children}</div>
);

export const Eyebrow = ({ children, className, tone = 'blue' }) => (
  <span
    className={cn(
      'ct-eyebrow',
      tone === 'light' && 'text-sky-200/90',
      tone === 'muted' && 'text-slate-500',
      className,
    )}
  >
    {children}
  </span>
);

export const Card = ({ as: Tag = 'div', className, pad = false, children, ...rest }) => (
  <Tag className={cn('ct-card', pad && 'ct-card-pad', className)} {...rest}>
    {children}
  </Tag>
);

export const PageHeader = ({ eyebrow, title, description, actions, className }) => (
  <div
    className={cn(
      'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
      className,
    )}
  >
    <div className="min-w-0">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className="mt-2.5 text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#0d1b2e] sm:text-[30px]">
        {title}
      </h1>
      {description && (
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export const SectionHeading = ({ title, description, action, className }) => (
  <div className={cn('flex items-start justify-between gap-3', className)}>
    <div className="min-w-0">
      <h2 className="text-base font-bold tracking-[-0.01em] text-[#0d1b2e]">{title}</h2>
      {description && <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action, className }) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center',
      className,
    )}
  >
    {Icon && (
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
    )}
    <p className="text-sm font-semibold text-[#0d1b2e]">{title}</p>
    {description && (
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Badge = ({ children, tone = 'neutral', className }) => {
  const tones = {
    neutral: 'bg-slate-100 text-slate-600',
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    dark: 'bg-[#0b1b31] text-white',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold',
        tones[tone] ?? tones.neutral,
        className,
      )}
    >
      {children}
    </span>
  );
};

export const IconTile = ({ icon: Icon, tone = 'blue', className }) => {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    slate: 'bg-slate-100 text-slate-600',
    dark: 'bg-[#0b1b31] text-white',
  };
  return (
    <span
      className={cn(
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
        tones[tone] ?? tones.blue,
        className,
      )}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
    </span>
  );
};

export const ProgressBar = ({ value, tone = 'blue', className }) => {
  const tones = {
    blue: 'bg-blue-600',
    green: 'bg-emerald-600',
    amber: 'bg-amber-500',
    red: 'bg-red-600',
  };
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-500', tones[tone] ?? tones.blue)}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
};
