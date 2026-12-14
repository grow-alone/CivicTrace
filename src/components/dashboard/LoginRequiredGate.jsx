import React from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { useCivic } from '../../context/CivicContext';

export function LoginRequiredGate({ feature = 'report' }) {
  const { navigateToLogin, setActiveTab } = useCivic();

  const description =
    feature === 'my-reports'
      ? 'Untuk melihat status laporan yang telah Anda kirim, silakan login ke akun CivicTrace terlebih dahulu.'
      : 'Untuk melaporkan kerusakan infrastruktur, silakan login ke akun CivicTrace terlebih dahulu.';

  return (
    <div className="mx-auto max-w-md py-12 sm:py-16">
      <div className="rounded-xl border border-slate-200 bg-white p-7 text-center shadow-[0_1px_3px_rgba(13,27,46,0.04)]">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#0E2642]">
          <Lock className="h-5 w-5" strokeWidth={1.85} />
        </span>

        <h1 className="mt-4 text-xl font-bold tracking-tight text-[#0E2642]">
          Silakan login terlebih dahulu
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={navigateToLogin}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0E2642] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#19355F]"
          >
            <span>Login Sekarang</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('proof')}
            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0E2642]"
          >
            Lihat Bukti Penanganan
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginRequiredGate;
