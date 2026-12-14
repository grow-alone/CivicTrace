import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useCivic } from '../../context/CivicContext';
import { CivicLogo } from '../CivicLogo';
import { cn } from '../../utils/cn';
import { LoginBrandingPanel } from './LoginBrandingPanel';
import { TurnstileWidget } from './TurnstileWidget';
import { isGoogleOAuthConfigured, signInWithGoogleOAuth } from './googleAuth';

function GoogleOfficialIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function AuthInputField({
  id,
  name,
  label,
  type = 'text',
  autoComplete,
  value,
  onChange,
  placeholder,
  icon: Icon,
  error,
  showPasswordToggle = false,
  isPasswordVisible = false,
  onTogglePassword,
  passwordToggleLabel,
}) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13px] font-semibold text-[#344054]"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#64748B]"
          strokeWidth={1.85}
          aria-hidden="true"
        />
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={cn(
            'h-12 w-full rounded-xl border bg-white pl-10 text-sm text-[#101828] transition-all placeholder:text-[#94A3B8] focus:outline-none focus:ring-4',
            showPasswordToggle ? 'pr-11' : 'pr-3.5',
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
              : 'border-[#E2E8F0] focus:border-[#3B82F6] focus:ring-[#3B82F6]/15',
          )}
        />
        {showPasswordToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={passwordToggleLabel}
            aria-pressed={isPasswordVisible}
            className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#101828]"
          >
            {isPasswordVisible ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export const LoginPage = () => {
  const {
    navigateToLanding,
    authenticateCredentials,
    registerUser,
    loginUser,
  } = useCivic();
  const prefersReducedMotion = useReducedMotion();
  const turnstileRef = useRef(null);

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileStatus, setTurnstileStatus] = useState('unconfigured');

  const [fieldErrors, setFieldErrors] = useState({});
  const [turnstileError, setTurnstileError] = useState('');
  const [formBanner, setFormBanner] = useState(null); // { type: 'error' | 'info', message: string }

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const clearFieldError = useCallback((key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const handleTurnstileTokenChange = useCallback((token) => {
    setTurnstileToken(token || '');
    if (token) {
      setTurnstileError('');
    }
  }, []);

  const handleTurnstileStatusChange = useCallback((status) => {
    setTurnstileStatus(status);
  }, []);

  const handleSwitchMode = (nextMode) => {
    setAuthMode(nextMode);
    setFieldErrors({});
    setTurnstileError('');
    setFormBanner(null);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    turnstileRef.current?.reset();
  };

  const validateLoginForm = () => {
    const errors = {};
    const cleanIdentifier = identifier.trim();

    if (!cleanIdentifier) {
      errors.identifier = 'Email atau username wajib diisi.';
    } else if (cleanIdentifier.length < 3) {
      errors.identifier = 'Masukkan minimal 3 karakter.';
    }

    if (!password) {
      errors.password = 'Password wajib diisi.';
    } else if (password.length < 6) {
      errors.password = 'Password minimal 6 karakter.';
    }

    let nextTurnstileError = '';
    const turnstileConfigured = Boolean(turnstileRef.current?.isConfigured);
    if (turnstileConfigured && !turnstileToken) {
      nextTurnstileError =
        turnstileStatus === 'expired'
          ? 'Sesi Cloudflare Turnstile kedaluwarsa. Silakan verifikasi ulang.'
          : 'Selesaikan verifikasi keamanan Cloudflare Turnstile terlebih dahulu.';
    }

    setFieldErrors(errors);
    setTurnstileError(nextTurnstileError);

    return Object.keys(errors).length === 0 && !nextTurnstileError;
  };

  const validateRegisterForm = () => {
    const errors = {};
    const cleanName = fullName.trim();
    const cleanIdentifier = identifier.trim();

    if (!cleanName) {
      errors.fullName = 'Nama lengkap wajib diisi.';
    } else if (cleanName.length < 2) {
      errors.fullName = 'Nama minimal 2 karakter.';
    }

    if (!cleanIdentifier) {
      errors.identifier = 'Email atau username wajib diisi.';
    } else if (cleanIdentifier.length < 3) {
      errors.identifier = 'Masukkan minimal 3 karakter.';
    }

    if (!password) {
      errors.password = 'Password wajib diisi.';
    } else if (password.length < 6) {
      errors.password = 'Password minimal 6 karakter.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Konfirmasi password wajib diisi.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Konfirmasi password tidak cocok.';
    }

    let nextTurnstileError = '';
    const turnstileConfigured = Boolean(turnstileRef.current?.isConfigured);
    if (turnstileConfigured && !turnstileToken) {
      nextTurnstileError = 'Selesaikan verifikasi Cloudflare Turnstile sebelum mendaftar.';
    }

    setFieldErrors(errors);
    setTurnstileError(nextTurnstileError);

    return Object.keys(errors).length === 0 && !nextTurnstileError;
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || isGoogleLoading) return;

    setFormBanner(null);
    if (!validateLoginForm()) return;

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 280));
      const result = authenticateCredentials({
        identifier,
        password,
      });

      if (!result.ok) {
        setFormBanner({
          type: 'error',
          message: result.error || 'Gagal masuk. Periksa kembali kredensial Anda.',
        });
        turnstileRef.current?.reset();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || isGoogleLoading) return;

    setFormBanner(null);
    if (!validateRegisterForm()) return;

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 280));
      const result = registerUser({
        name: fullName,
        identifier,
        password,
      });

      if (!result.ok) {
        setFormBanner({
          type: 'error',
          message: result.error || 'Pendaftaran gagal. Silakan periksa kembali data Anda.',
        });
        turnstileRef.current?.reset();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isSubmitting || isGoogleLoading) return;
    setFormBanner(null);

    if (!isGoogleOAuthConfigured()) {
      setFormBanner({
        type: 'info',
        message:
          'Google OAuth belum dikonfigurasi pada environment lokal. Atur variabel VITE_GOOGLE_CLIENT_ID untuk mengaktifkan fitur Masuk dengan Google.',
      });
      return;
    }

    setIsGoogleLoading(true);
    try {
      const googleUser = await signInWithGoogleOAuth();
      loginUser(googleUser);
    } catch (error) {
      if (error?.code !== 'popup_closed') {
        setFormBanner({
          type: 'error',
          message: error?.message || 'Gagal masuk dengan Google. Silakan coba kembali.',
        });
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const isRegister = authMode === 'register';

  const cardMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <div className="font-inter grid min-h-screen w-full overflow-x-hidden bg-[#F8FAFC] text-[#101828] md:grid-cols-[42fr_58fr] lg:grid-cols-[45fr_55fr]">
      {/* Left Section (45% Desktop): Cityscape Visual & CivicTrace Branding */}
      <LoginBrandingPanel onBackToHome={navigateToLanding} />

      {/* Right Section (55% Desktop): Centered Auth Card + Footer */}
      <main className="relative flex min-w-0 flex-col items-center justify-between overflow-hidden bg-[#F8FAFC] px-3.5 py-6 sm:px-8 sm:py-10 lg:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#3B82F6]/6 blur-3xl"
        />
        <div className="hidden md:block" aria-hidden="true" />

        <div className="relative my-auto flex w-full max-w-[460px] flex-col items-center py-2">
          <div className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,24,40,0.16)] sm:p-7 lg:p-9">
            {/* Card Header */}
            <div className="mb-6">
              <CivicLogo variant="light" size="md" />
              <h2 className="mt-5 text-[26px] font-bold leading-tight tracking-[-0.03em] text-[#101828] sm:text-[28px] lg:text-[30px]">
                {isRegister ? 'Buat Akun CivicTrace' : 'Selamat Datang Kembali!'}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                {isRegister
                  ? 'Lengkapi data di bawah untuk mengakses dashboard.'
                  : 'Masuk untuk melanjutkan ke dashboard.'}
              </p>
            </div>

            {formBanner && (
              <div
                role={formBanner.type === 'error' ? 'alert' : 'status'}
                className={cn(
                  'mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed',
                  formBanner.type === 'error'
                    ? 'border-red-200 bg-red-50/70 text-red-700'
                    : 'border-[#93C5FD]/60 bg-[#EFF6FF] text-[#1D2939]',
                )}
              >
                {formBanner.type === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                )}
                <span>{formBanner.message}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {!isRegister ? (
                <motion.div key="auth-login-form" {...cardMotion}>
                  <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                    {/* 1. Email atau Username */}
                    <AuthInputField
                      id="login-identifier"
                      name="identifier"
                      label="Email atau Username"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        clearFieldError('identifier');
                      }}
                      placeholder="Masukkan email atau username"
                      icon={Mail}
                      error={fieldErrors.identifier}
                    />

                    {/* 2. Password */}
                    <AuthInputField
                      id="login-password"
                      name="password"
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder="Masukkan password"
                      icon={Lock}
                      error={fieldErrors.password}
                      showPasswordToggle
                      isPasswordVisible={showPassword}
                      onTogglePassword={() => setShowPassword((prev) => !prev)}
                      passwordToggleLabel={
                        showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                      }
                    />

                    {/* 3. Cloudflare Turnstile (WAJIB TEPAT DI BAWAH PASSWORD) */}
                    <div className="pt-0.5">
                      <TurnstileWidget
                        ref={turnstileRef}
                        onTokenChange={handleTurnstileTokenChange}
                        onStatusChange={handleTurnstileStatusChange}
                        errorMessage={turnstileError}
                      />
                    </div>

                    {/* 4. Tombol Masuk */}
                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitting || isGoogleLoading}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#101828] px-4 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#1D2939] hover:shadow-md active:translate-y-[0.5px] disabled:opacity-70"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Memproses...</span>
                          </>
                        ) : (
                          <>
                            <span>Masuk</span>
                            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {/* 5. Divider "atau" + Masuk dengan Google */}
                  <div className="my-5 flex items-center gap-3" role="separator">
                    <div className="h-px flex-1 bg-[#E2E8F0]" />
                    <span className="text-xs font-medium text-[#64748B]">atau</span>
                    <div className="h-px flex-1 bg-[#E2E8F0]" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isSubmitting || isGoogleLoading}
                    className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#344054] shadow-2xs transition-all duration-150 hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#101828] disabled:opacity-70"
                  >
                    {isGoogleLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#64748B]" aria-hidden="true" />
                        <span>Menghubungkan ke Google...</span>
                      </>
                    ) : (
                      <>
                        <GoogleOfficialIcon />
                        <span>Masuk dengan Google</span>
                      </>
                    )}
                  </button>

                  {/* 6. Link Daftar Sekarang */}
                  <p className="mt-6 text-center text-sm text-[#64748B]">
                    Belum punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('register')}
                      className="font-semibold text-[#3B82F6] transition-colors hover:text-[#2563EB] hover:underline"
                    >
                      Daftar Sekarang
                    </button>
                  </p>
                </motion.div>
              ) : (
                <motion.div key="auth-register-form" {...cardMotion}>
                  <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
                    <AuthInputField
                      id="register-name"
                      name="fullName"
                      label="Nama Lengkap"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearFieldError('fullName');
                      }}
                      placeholder="Masukkan nama lengkap"
                      icon={User}
                      error={fieldErrors.fullName}
                    />

                    <AuthInputField
                      id="register-identifier"
                      name="identifier"
                      label="Email atau Username"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        clearFieldError('identifier');
                      }}
                      placeholder="Masukkan email atau username"
                      icon={Mail}
                      error={fieldErrors.identifier}
                    />

                    <AuthInputField
                      id="register-password"
                      name="password"
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder="Buat password (min. 6 karakter)"
                      icon={Lock}
                      error={fieldErrors.password}
                      showPasswordToggle
                      isPasswordVisible={showPassword}
                      onTogglePassword={() => setShowPassword((prev) => !prev)}
                      passwordToggleLabel={
                        showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                      }
                    />

                    <AuthInputField
                      id="register-confirm-password"
                      name="confirmPassword"
                      label="Konfirmasi Password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearFieldError('confirmPassword');
                      }}
                      placeholder="Ulangi password Anda"
                      icon={Lock}
                      error={fieldErrors.confirmPassword}
                      showPasswordToggle
                      isPasswordVisible={showConfirmPassword}
                      onTogglePassword={() => setShowConfirmPassword((prev) => !prev)}
                      passwordToggleLabel={
                        showConfirmPassword
                          ? 'Sembunyikan konfirmasi password'
                          : 'Tampilkan konfirmasi password'
                      }
                    />

                    {/* Cloudflare Turnstile */}
                    <div className="pt-0.5">
                      <TurnstileWidget
                        ref={turnstileRef}
                        onTokenChange={handleTurnstileTokenChange}
                        onStatusChange={handleTurnstileStatusChange}
                        errorMessage={turnstileError}
                      />
                    </div>

                    {/* Submit Daftar */}
                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#101828] px-4 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#1D2939] hover:shadow-md active:translate-y-[0.5px] disabled:opacity-70"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>Mendaftarkan akun...</span>
                          </>
                        ) : (
                          <>
                            <span>Daftar Sekarang</span>
                            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  <p className="mt-6 text-center text-sm text-[#64748B]">
                    Sudah punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('login')}
                      className="font-semibold text-[#3B82F6] transition-colors hover:text-[#2563EB] hover:underline"
                    >
                      Masuk
                    </button>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </main>
    </div>
  );
};

export default LoginPage;
