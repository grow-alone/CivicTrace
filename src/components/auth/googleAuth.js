const GOOGLE_GSI_SRC = 'https://accounts.google.com/gsi/client';

let googleScriptPromise = null;

export function getGoogleClientId() {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
}

export function isGoogleOAuthConfigured() {
  return Boolean(getGoogleClientId());
}

function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window tidak tersedia.'));
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(window.google);
  }
  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GOOGLE_GSI_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google), { once: true });
      existing.addEventListener(
        'error',
        () => {
          googleScriptPromise = null;
          reject(new Error('Gagal memuat layanan Google Identity Services.'));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GOOGLE_GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.oauth2) {
        resolve(window.google);
      } else {
        googleScriptPromise = null;
        reject(new Error('Objek Google OAuth tidak tersedia setelah skrip dimuat.'));
      }
    };
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error('Tidak dapat menghubungi layanan Google OAuth.'));
    };
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

/**
 * Menjalankan autentikasi Google OAuth 2.0 resmi menggunakan Google Identity Services.
 * Membutuhkan VITE_GOOGLE_CLIENT_ID pada environment.
 */
export async function signInWithGoogleOAuth() {
  const clientId = getGoogleClientId();
  if (!clientId) {
    const err = new Error(
      'Google OAuth belum dikonfigurasi. Atur VITE_GOOGLE_CLIENT_ID pada environment untuk mengaktifkan masuk dengan Google.',
    );
    err.code = 'unconfigured';
    throw err;
  }

  const google = await loadGoogleIdentityScript();

  const accessToken = await new Promise((resolve, reject) => {
    try {
      const tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: (response) => {
          if (response?.error) {
            const err = new Error(
              response.error_description || 'Proses masuk dengan Google dibatalkan atau ditolak.',
            );
            err.code = response.error;
            reject(err);
            return;
          }
          if (!response?.access_token) {
            reject(new Error('Token akses Google tidak diterima.'));
            return;
          }
          resolve(response.access_token);
        },
        error_callback: (errResponse) => {
          const code = errResponse?.type || 'oauth_error';
          const err = new Error(
            code === 'popup_closed'
              ? 'Jendela masuk Google ditutup sebelum verifikasi selesai.'
              : 'Gagal membuka jendela otorisasi Google. Pastikan pop-up tidak diblokir.',
          );
          err.code = code;
          reject(err);
        },
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (error) {
      reject(error instanceof Error ? error : new Error('Gagal menginisialisasi Google OAuth.'));
    }
  });

  const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!userInfoRes.ok) {
    throw new Error('Gagal mengambil profil akun Google.');
  }

  const profile = await userInfoRes.json();
  const email = profile?.email || '';
  const name = profile?.name || (email ? email.split('@')[0] : 'Pengguna Google');

  return {
    name,
    identifier: email || name,
    avatarUrl: profile?.picture || '',
    provider: 'google',
  };
}
