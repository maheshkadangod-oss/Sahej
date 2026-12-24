import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { inject } from '@vercel/analytics';
import { registerSW } from 'virtual:pwa-register';
import { ErrorBoundary } from './components/ErrorBoundary';
import { trackVisit } from './services/adminApi';
import App from './App.tsx';

// Privacy-friendly analytics (no cookies, no personal data)
inject({
  // A share link's address is the key to someone's mood summary. Never send it to analytics.
  beforeSend: (event) => ({ ...event, url: event.url.replace(/\/share\/[^/?#]+/, '/share/[private]') }),
});

// Count this visit (once/day/device, random id, no PII) for the admin analytics view.
trackVisit();

// Register the service worker for offline support.
// `immediate: true` means we attempt registration on load without waiting for idle — we want
// offline cached assets populated as quickly as possible on first visit. `autoUpdate` mode
// (set in vite.config.ts) makes the new SW take over on next page load with no user action.
registerSW({ immediate: true });

// One-time migration cleanup: earlier builds shipped a hand-rolled service worker that stored a
// Cache Storage entry named "sakthi-v1". The new Workbox SW replaces that worker but its
// cleanupOutdatedCaches() only purges Workbox's own precaches, so the legacy entry would linger
// as dead storage for returning users. Remove it explicitly. No-op for new users / once cleared.
if ('caches' in window) {
  caches.delete('sakthi-v1').catch(() => { /* ignore — best-effort cleanup */ });
  // Earlier builds kept a day-old copy of the admin dashboard (names, emails) on the device.
  caches.delete('admin-api').catch(() => { /* ignore */ });
}

// A quiet hello for the curious — discoverable, never in the way.
if (import.meta.env.PROD) {
  console.log(
    '%cSahej 💛%c\nFor every mama doing her best at 3 a.m. — you are enough.\nIf you build things that care, come say hi.',
    'font-family:Georgia,serif;font-size:20px;color:#1F5B4E;font-weight:600',
    'font-family:system-ui;font-size:12px;color:#4A6159',
  );
}

document.documentElement.classList.remove('app-loading');
// She may have started typing before the app was ready. useAppData keeps the words, this keeps her place.
const typingIn = document.activeElement?.id;
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
if (typingIn) setTimeout(() => document.getElementById(typingIn)?.focus(), 150);
