import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GOOGLE_CLIENT_ID } from '../../services/config';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              width?: number;
              logo_alignment?: 'left' | 'center';
            }
          ) => void;
        };
      };
    };
  }
}

let gsiScriptPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Identity')), {
        once: true
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity'));
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

interface GoogleSignInButtonProps {
  mode?: 'login' | 'register';
  onCredential: (credential: string) => void;
  onError?: (message: string) => void;
  onFallbackClick?: () => void;
}

const GoogleSvgIcon: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  mode = 'login',
  onCredential,
  onError,
  onFallbackClick
}) => {
  const { t } = useTranslation();
  const btnContainerRef = useRef<HTMLDivElement | null>(null);
  const [gsiReady, setGsiReady] = useState<boolean>(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    let cancelled = false;
    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !btnContainerRef.current) return;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (response?.credential) {
              onCredential(response.credential);
            } else if (onError) {
              onError(t('googleAuth.tokenError'));
            }
          }
        });
        btnContainerRef.current.innerHTML = '';
        const targetWidth = Math.min(Math.max(btnContainerRef.current.offsetWidth || 320, 240), 400);
        window.google.accounts.id.renderButton(btnContainerRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: mode === 'register' ? 'signup_with' : 'signin_with',
          width: targetWidth,
          logo_alignment: 'center'
        });
        setGsiReady(true);
      })
      .catch(() => {
        if (!cancelled) setGsiReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, onCredential, onError, t]);

  if (GOOGLE_CLIENT_ID) {
    return (
      <div className="space-y-2">
        <div
          ref={btnContainerRef}
          className="w-full flex justify-center min-h-[44px]"
        />
        {!gsiReady && (
          <div className="text-[11px] text-center text-stone-400">
            {t('googleAuth.loadingGoogleBtn')}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onFallbackClick}
        className="cursor-pointer w-full py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-bold text-xs sm:text-sm shadow-2xs transition flex items-center justify-center gap-2.5 active:scale-99"
      >
        <GoogleSvgIcon />
        <span>
          {mode === 'register' ? t('googleAuth.registerWithGoogleBtn') : t('googleAuth.loginWithGoogleBtn')}
        </span>
      </button>
      <p className="text-[11px] text-center text-stone-400">
        {t('googleAuth.oauthConfigNote')}
      </p>
    </div>
  );
};
