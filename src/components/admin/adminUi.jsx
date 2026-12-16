import React from 'react';
export {
  CATEGORY_OPTIONS,
  Modal,
  PROGRESS_STAGES,
  REPORT_STATUSES,
  ReportDetailModal,
  ReportProgressStepper,
  ReportStatusBadge,
  ReportTimeline,
  formatDateId,
  formatDateTimeId,
  formatResolutionDuration,
  getReportHistory,
  statusTone,
} from '../shared/reportUi';

const VALUE_TONE_CLASS = {
  blue: 'text-[#0E2F5A]',
  green: 'text-[#166534]',
  amber: 'text-[#92400E]',
  red: 'text-[#991B1B]',
  slate: 'text-[#0B1B31]',
};

export function ActionTooltip({ label, side = 'top', align = 'center', children }) {
  const alignClass =
    align === 'right'
      ? 'right-0'
      : align === 'left'
        ? 'left-0'
        : 'left-1/2 -translate-x-1/2';

  const sideClass =
    side === 'bottom'
      ? 'top-full mt-2 -translate-y-1 group-hover/tip:translate-y-0 group-focus-within/tip:translate-y-0'
      : 'bottom-full mb-2 translate-y-1 group-hover/tip:translate-y-0 group-focus-within/tip:translate-y-0';

  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-30 whitespace-nowrap rounded-md bg-[#0B1B31] px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-sm transition-all duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 ${sideClass} ${alignClass}`}
      >
        {label}
      </span>
    </span>
  );
}

export function AdminStatCard({ label, value, note, icon: Icon, tone = 'slate', onClick }) {
  const valueClass = VALUE_TONE_CLASS[tone] || VALUE_TONE_CLASS.slate;

  const content = (
    <>
      <div className="flex w-full items-center justify-between gap-2">
        <p className="truncate text-xs font-medium text-slate-500">{label}</p>
        {Icon && <Icon className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.85} />}
      </div>
      <p className={`mt-2.5 text-[28px] font-bold leading-none tracking-[-0.03em] tabular-nums ${valueClass}`}>
        {value}
      </p>
      {note && <p className="mt-2 text-xs leading-snug text-slate-400">{note}</p>}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex h-full w-full flex-col items-start justify-start rounded-2xl border border-slate-200/85 bg-white p-4 text-left transition-colors hover:border-slate-300 hover:bg-slate-50/50 sm:p-5"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-start justify-start rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-5">
      {content}
    </div>
  );
}
