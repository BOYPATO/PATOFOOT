import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { FirebaseErrorBoundary } from './components/FirebaseErrorBoundary.tsx';
import { installGlobalErrorMonitoring } from './services/errorLoggerService.ts';
import { installHorizontalScrollEnhancer } from './utils/horizontalScrollEnhancer.ts';
import { notifyPwaUpdateAvailable } from './services/pwaUpdateService.ts';
import './index.css';

installGlobalErrorMonitoring();
installHorizontalScrollEnhancer();

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
  let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.href = canonicalUrl;

  let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  if (!ogUrlMeta) {
    ogUrlMeta = document.createElement('meta');
    ogUrlMeta.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrlMeta);
  }
  ogUrlMeta.content = canonicalUrl;

  // Guard against stale code-split chunks after a deploy without causing reload loops
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    try {
      const key = 'patofoot_chunk_reload_ts';
      const now = Date.now();
      const last = Number(sessionStorage.getItem(key) || '0');
      if (!Number.isFinite(last) || now - last > 60_000) {
        sessionStorage.setItem(key, String(now));
        window.location.reload();
      }
    } catch {
      // Ignore storage restrictions in sandboxed iframes
    }
  });

  // Register PWA Service Worker for offline caching and notify UI gracefully when a fresh build is ready
  try {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        notifyPwaUpdateAvailable(updateSW);
      },
      onRegisterError() {
        // Ignore service worker registration errors in restricted iframe sandboxes
      },
    });
  } catch {
    // Fallback cleanly if SW API is unavailable
  }
}

createRoot(document.getElementById('root')!).render(
  <FirebaseErrorBoundary>
    <App />
  </FirebaseErrorBoundary>
);
