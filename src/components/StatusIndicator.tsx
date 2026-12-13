import React from 'react';
import type { ConditionStatus, ResolutionStatus } from '../types/civic';
import { cn } from '../utils/cn';

export interface StatusIndicatorProps {
  status: ConditionStatus | ResolutionStatus;
  subtle?: boolean;
  className?: string;
}

const DOT_COLOR_MAP: Record<ConditionStatus | ResolutionStatus, string> = {
  Baik: '#16A34A',
  Selesai: '#16A34A',
  'Rusak Ringan': '#D97706',
  Diverifikasi: '#D97706',
  'Dalam Penanganan': '#2563EB',
  'Rusak Berat': '#DC2626',
  Dilaporkan: '#64748B',
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  subtle = false,
  className,
}) => {
  const dotColor = DOT_COLOR_MAP[status] ?? '#64748B';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 whitespace-nowrap',
        !subtle && 'rounded-md bg-slate-100/80 px-2 py-0.5',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: dotColor }}
      />
      <span>{status}</span>
    </span>
  );
};

export default StatusIndicator;
