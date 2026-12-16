import React from 'react';
import { cn } from '../utils/cn';

const STATUS_STYLES = {
  Baik: 'border-emerald-200/85 bg-[#F3FAF6] text-[#166534]',
  Selesai: 'border-emerald-200/85 bg-[#F3FAF6] text-[#166534]',
  'Rusak Ringan': 'border-amber-200/85 bg-[#FDFBF5] text-[#854D0E]',
  Diverifikasi: 'border-[#0E2F5A]/20 bg-[#F2F6FB] text-[#0E2F5A]',
  'Dalam Penanganan': 'border-[#0E2F5A]/30 bg-[#E8F0F8] text-[#0B1B31]',
  'Dalam Proses': 'border-[#0E2F5A]/30 bg-[#E8F0F8] text-[#0B1B31]',
  Dilaporkan: 'border-slate-200/95 bg-[#F8FAFC] text-slate-600',
  'Rusak Berat': 'border-slate-300 bg-slate-100 text-[#0B1B31]',
  Ditolak: 'border-slate-300 bg-slate-100 text-slate-700',
  Dihapus: 'border-slate-200 bg-slate-100 text-slate-600',
};

export const StatusIndicator = ({ status, className }) => {
  const toneClass =
    STATUS_STYLES[status] ?? 'border-slate-200 bg-slate-50 text-slate-600';

  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-[11.5px] font-medium leading-5 tracking-[-0.01em]',
        toneClass,
        className,
      )}
    >
      {status}
    </span>
  );
};

export default StatusIndicator;
