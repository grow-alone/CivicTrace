import React from 'react';
import { cn } from '../utils/cn';

const STATUS_STYLES = {
  Baik: { bar: '#15803d', text: 'text-[#166534]' },
  Selesai: { bar: '#15803d', text: 'text-[#166534]' },
  'Rusak Ringan': { bar: '#d97706', text: 'text-[#92400e]' },
  Diverifikasi: { bar: '#d97706', text: 'text-[#92400e]' },
  'Dalam Penanganan': { bar: '#4f46e5', text: 'text-[#3730a3]' },
  'Dalam Proses': { bar: '#1d5fd6', text: 'text-[#0e2f5a]' },
  'Rusak Berat': { bar: '#dc2626', text: 'text-[#991b1b]' },
  Dilaporkan: { bar: '#1d5fd6', text: 'text-[#0e2f5a]' },
  Dihapus: { bar: '#dc2626', text: 'text-[#991b1b]' },
};

export const StatusIndicator = ({ status, className }) => {
  const style = STATUS_STYLES[status] ?? {
    bar: '#64748b',
    text: 'text-slate-700',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold tracking-[-0.01em]',
        style.text,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="h-3 w-[3px] shrink-0 rounded-full"
        style={{ backgroundColor: style.bar }}
      />
      <span>{status}</span>
    </span>
  );
};

export default StatusIndicator;
