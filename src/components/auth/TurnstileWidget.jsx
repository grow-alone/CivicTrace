import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { cn } from '../../utils/cn';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let turnstileScriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.turnstile), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Gagal memuat skrip Cloudflare Turnstile.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        reject(new Error('Objek Cloudflare Turnstile tidak tersedia setelah skrip dimuat.'));
      }
    };
    script.onerror = () => {
      turnstileScriptPromise = null;
      reject(new Error('Tidak dapat menghubungi layanan Cloudflare Turnstile.'));
    };
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

/**
 * Integrasi resmi Cloudflare Turnstile.
 * Jika VITE_TURNSTILE_SITE_KEY tidak tersedia, komponen menampilkan
 * placeholder integrasi yang jujur tanpa simulasi verifikasi palsu.
 */
export const TurnstileWidget = forwardRef(function TurnstileWidget(
  { onTokenChange, onStatusChange, errorMessage, className },
  ref,
) {
  const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim();
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const onStatusChangeRef = useRef(onStatusChange);

  const [widgetState, setWidgetState] = useState(siteKey ? 'loading' : 'unconfigured');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);

  useImperativeHandle(ref, () => ({
    reset() {
      onTokenChangeRef.current?.('');
      if (siteKey && window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.reset(widgetIdRef.current);
          setWidgetState('ready');
          onStatusChangeRef.current?.('ready');
        } catch {
          // Ignore reset error if widget already unmounted
        }
      }
    },
    isConfigured: Boolean(siteKey),
  }));

  useEffect(() => {
    if (!siteKey) {
      setWidgetState('unconfigured');
      onStatusChangeRef.current?.('unconfigured');
      onTokenChangeRef.current?.('');
      return undefined;
    }

    let cancelled = false;
    setWidgetState('loading');
    setLoadError('');
    onStatusChangeRef.current?.('loading');

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current || !turnstile) return;

        containerRef.current.innerHTML = '';
        const widgetId = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          language: 'id',
          size: 'flexible',
          callback: (token) => {
            if (cancelled) return;
            setWidgetState('verified');
            onStatusChangeRef.current?.('verified');
            onTokenChangeRef.current?.(token);
          },
          'expired-callback': () => {
            if (cancelled) return;
            setWidgetState('expired');
            onStatusChangeRef.current?.('expired');
            onTokenChangeRef.current?.('');
          },
          'error-callback': () => {
            if (cancelled) return;
            setWidgetState('error');
            setLoadError('Verifikasi keamanan gagal dimuat. Silakan muat ulang widget.');
            onStatusChangeRef.current?.('error');
            onTokenChangeRef.current?.('');
          },
        });

        widgetIdRef.current = widgetId;
        setWidgetState('ready');
        onStatusChangeRef.current?.('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setWidgetState('error');
        setLoadError(err?.message || 'Gagal menginisialisasi Cloudflare Turnstile.');
        onStatusChangeRef.current?.('error');
        onTokenChangeRef.current?.('');
      });

    return () => {
      cancelled = true;
      if (window.turnstile && widgetIdRef.current !== null) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  if (!siteKey) {
    return (
      <div
        className={cn(
          'w-full min-w-0 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-3',
          errorMessage && 'border-red-300 bg-red-50/50',
          className,
        )}
      >
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E2E8F0]/70 text-[#344054]">
            <ShieldAlert className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <p className="text-xs font-semibold text-[#101828]">
                Cloudflare Turnstile
              </p>
              <span className="rounded-md bg-[#E2E8F0] px-2 py-0.5 text-[10px] font-semibold text-[#344054]">
                Belum Dikonfigurasi
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#64748B]">
              Integrasi keamanan siap digunakan setelah{' '}
              <code className="rounded bg-white px-1 py-0.5 font-mono text-[10px] text-[#344054] ring-1 ring-[#E2E8F0]">
                VITE_TURNSTILE_SITE_KEY
              </code>{' '}
              diatur pada environment.
            </p>
          </div>
        </div>
        {errorMessage && (
          <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full min-w-0 space-y-1.5', className)}>
      <div
        className={cn(
          'w-full min-w-0 overflow-hidden rounded-xl border bg-[#F8FAFC] p-2 transition-colors',
          errorMessage ? 'border-red-300 bg-red-50/30' : 'border-[#E2E8F0]',
        )}
      >
        {widgetState === 'loading' && (
          <div className="flex h-[65px] items-center justify-center text-xs font-medium text-[#64748B]">
            Memuat verifikasi keamanan Cloudflare...
          </div>
        )}

        <div
          ref={containerRef}
          className={cn(
            'w-full min-w-0 max-w-full overflow-hidden [&_iframe]:!w-full [&_iframe]:!max-w-full',
            widgetState === 'loading' && 'hidden',
          )}
        />

        {widgetState === 'error' && loadError && (
          <p className="mt-1.5 flex items-center gap-1.5 px-1 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </p>
        )}
      </div>

      {widgetState === 'expired' && !errorMessage && (
        <p className="text-xs font-medium text-amber-700">
          Sesi verifikasi Turnstile kedaluwarsa. Silakan verifikasi ulang.
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
});
