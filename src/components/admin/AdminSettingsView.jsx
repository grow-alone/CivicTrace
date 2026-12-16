import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { formatDateId } from './adminUi';

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-200/95 bg-white px-3.5 py-2.5 text-sm text-[#0B1B31] placeholder:text-slate-400 transition-colors focus:border-[#0E2F5A] focus:outline-none focus:ring-2 focus:ring-[#0E2F5A]/10';

export const AdminSettingsView = () => {
  const { authUser, updateProfileName, changePassword, logoutUser, totalReports } = useCivic();

  const [profileName, setProfileName] = useState(authUser?.name || '');
  const [profileFeedback, setProfileFeedback] = useState(null);

  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  const handleProfileSubmit = (event) => {
    event.preventDefault();
    const result = updateProfileName(profileName);
    if (!result.ok) {
      setProfileFeedback({ type: 'error', message: result.error });
      return;
    }
    setProfileFeedback({ type: 'success', message: 'Profil administrator berhasil diperbarui.' });
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordFeedback({ type: 'error', message: 'Konfirmasi password baru tidak sesuai.' });
      return;
    }
    const result = changePassword({
      currentPassword: passwordForm.current,
      newPassword: passwordForm.next,
    });
    if (!result.ok) {
      setPasswordFeedback({ type: 'error', message: result.error });
      return;
    }
    setPasswordForm({ current: '', next: '', confirm: '' });
    setPasswordFeedback({
      type: 'success',
      message: 'Password akun berhasil diubah. Gunakan password baru saat masuk berikutnya.',
    });
  };

  const FeedbackBanner = ({ feedback }) => {
    if (!feedback) return null;
    const isError = feedback.type === 'error';
    const Icon = isError ? AlertCircle : CheckCircle2;
    return (
      <div
        role={isError ? 'alert' : 'status'}
        className={
          isError
            ? 'flex items-center gap-2 rounded-lg border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-700'
            : 'flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-medium text-emerald-800'
        }
      >
        <Icon className={isError ? 'h-4 w-4 shrink-0 text-red-600' : 'h-4 w-4 shrink-0 text-emerald-600'} />
        <span>{feedback.message}</span>
      </div>
    );
  };

  return (
    <div className="w-full space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80">
        {/* Band 1: Account Summary Bar */}
        <section className="flex flex-col gap-4 bg-[#FAFBFD] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0E2F5A] text-sm font-semibold text-white">
              {(authUser?.name || 'A').slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-[#0B1B31]">
                {authUser?.name || 'Administrator'}
              </p>
              <p className="truncate text-xs text-slate-500">
                {authUser?.identifier || '-'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-slate-200/70 pt-3.5 lg:border-t-0 lg:pt-0">
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Peran</span>
              <span className="text-xs font-semibold text-[#0E2F5A]">Administrator</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Aduan dikelola</span>
              <span className="text-xs font-semibold tabular-nums text-[#0B1B31]">{totalReports}</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Masuk terakhir</span>
              <span className="text-xs font-semibold tabular-nums text-[#0B1B31]">
                {authUser?.signedInAt ? formatDateId(authUser.signedInAt) : '-'}
              </span>
            </div>

            <button
              type="button"
              onClick={logoutUser}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 lg:ml-2"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </section>

        {/* Band 2: Profil Administrator */}
        <section className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B31]">
              Profil administrator
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
              Nama ini ditampilkan pada riwayat verifikasi dan catatan tindak lanjut laporan.
            </p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4 lg:col-span-8">
            <FeedbackBanner feedback={profileFeedback} />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="admin-profile-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Nama tampilan
                </label>
                <input
                  id="admin-profile-name"
                  type="text"
                  value={profileName}
                  onChange={(event) => {
                    setProfileName(event.target.value);
                    setProfileFeedback(null);
                  }}
                  className={INPUT_CLASS}
                  placeholder="Nama administrator"
                />
              </div>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0E2F5A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#092140]"
              >
                Simpan profil
              </button>
            </div>
          </form>
        </section>

        {/* Band 3: Keamanan & Password */}
        <section className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B31]">
              Keamanan &amp; password
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
              Gunakan password minimal 6 karakter. Password baru berlaku untuk sesi masuk berikutnya.
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4 lg:col-span-8">
            <FeedbackBanner feedback={passwordFeedback} />

            <div>
              <label
                htmlFor="admin-current-password"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Password saat ini
              </label>
              <input
                id="admin-current-password"
                type="password"
                value={passwordForm.current}
                onChange={(event) => {
                  setPasswordForm((prev) => ({ ...prev, current: event.target.value }));
                  setPasswordFeedback(null);
                }}
                placeholder="Masukkan password saat ini"
                className={INPUT_CLASS}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="admin-new-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Password baru
                </label>
                <input
                  id="admin-new-password"
                  type="password"
                  value={passwordForm.next}
                  onChange={(event) => {
                    setPasswordForm((prev) => ({ ...prev, next: event.target.value }));
                    setPasswordFeedback(null);
                  }}
                  placeholder="Minimal 6 karakter"
                  className={INPUT_CLASS}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Konfirmasi password baru
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  value={passwordForm.confirm}
                  onChange={(event) => {
                    setPasswordForm((prev) => ({ ...prev, confirm: event.target.value }));
                    setPasswordFeedback(null);
                  }}
                  placeholder="Ulangi password baru"
                  className={INPUT_CLASS}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-[#0E2F5A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#092140]"
              >
                Ubah password
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

export default AdminSettingsView;
