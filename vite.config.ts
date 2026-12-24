import { createRequire } from 'node:module';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { build as esbuild } from 'esbuild';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Puts the Welcome screen into index.html as plain HTML, from the same component the app uses.
 * It paints at once on slow phones, and Google and AI crawlers (which run no JavaScript) can read it.
 */
function prerenderWelcome(): Plugin {
  return {
    name: 'prerender-welcome',
    apply: 'build',
    async transformIndexHtml(html) {
      const out = await esbuild({
        stdin: {
          contents: `
            import { createElement } from 'react';
            import { renderToStaticMarkup } from 'react-dom/server';
            import Welcome from './src/components/WelcomeScreen';
            const no = () => {};
            export default renderToStaticMarkup(createElement(Welcome, {
              welcomeName: '', setWelcomeName: no, welcomeAddressAs: '', setWelcomeAddressAs: no,
              welcomeBabyName: '', setWelcomeBabyName: no, welcomeBabyBirth: '', setWelcomeBabyBirth: no,
              welcomeEmail: '', setWelcomeEmail: no, onGetStarted: no,
            }));`,
          resolveDir: process.cwd(),
          loader: 'tsx',
        },
        bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic', logLevel: 'error',
      });
      const mod = { exports: {} as { default?: string } };
      new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, createRequire(import.meta.url));
      return html.replace('<div id="root"></div>', () => `<div id="root">${mod.exports.default}</div>`);
    },
  };
}

/** One request instead of two before the first paint: styles go in the page, both fonts are asked for early. */
function inlineStyles(): Plugin {
  return {
    name: 'inline-styles',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const files = Object.values(bundle ?? {});
        const fonts = files.filter(f => f.fileName.endsWith('.woff2')).map(f => `<link rel="preload" as="font" type="font/woff2" href="/${f.fileName}" crossorigin />`);
        return html
          .replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/, (tag, name) => {
            const css = files.find(f => f.fileName === name);
            return css?.type === 'asset' ? `${fonts.join('')}<style>${css.source}</style>` : tag;
          })
          // The first screen is already in the page, so the app code can wait its turn.
          .replace('<script type="module"', '<script type="module" fetchpriority="low"');
      },
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    prerenderWelcome(),
    inlineStyles(),
    VitePWA({
      // autoUpdate: new SW takes over on next visit; no "update available" prompt required.
      // For a postpartum app used erratically, silent updates are the right default — we never
      // want to nag a 3am user to tap a refresh button.
      registerType: 'autoUpdate',
      // Precache everything in dist so first-offline-visit works, not just warm-cache reloads.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,png,webmanifest}'],
        // Marketing-only images (social card, install-dialog screenshots) don't belong in the
        // offline cache — they're never shown inside the app.
        globIgnores: ['**/og.png', '**/screenshot-*.png'],
        // Inject our custom push + notificationclick handlers into the generated SW.
        // Keeps the Workbox precache/runtime-caching intact while adding Web Push support.
        // push-sw.js is also precached (default glob) so importScripts succeeds even on an
        // offline SW restart.
        importScripts: ['/push-sw.js'],
        // Single-page app: any unknown route falls back to index.html (client routes /share/*, /report/print).
        navigateFallback: '/index.html',
        // Don't fall back for actual API misses — let them 404 naturally so the UI can handle it.
        navigateFallbackDenylist: [/^\/api\//],
        // 5MB precache ceiling — our build is ~1.2MB so plenty of headroom.
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Clean up caches from old SW versions automatically.
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // AI calls — never cache. Privacy (each response is personal) + freshness.
            urlPattern: /\/api\/gemini/,
            handler: 'NetworkOnly',
          },
          {
            // Share link creation + reads — never cache. Tokens are one-shot reads.
            urlPattern: /\/api\/share/,
            handler: 'NetworkOnly',
          },
          {
            // Admin dashboard — never cache. It lists names and emails, which must not be left
            // behind on a device after signing out.
            urlPattern: /\/api\/admin/,
            handler: 'NetworkOnly',
          },
        ],
      },
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'Sahej - Postpartum Wellness',
        short_name: 'Sahej',
        description: 'A gentle companion for postpartum wellness — mood tracking, journaling, EPDS screening, and AI support.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        // Prefer a real window on desktop installs; fall back to standalone.
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'portrait',
        background_color: '#EFF3EE',
        theme_color: '#EFF3EE',
        categories: ['health', 'medical', 'lifestyle'],
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
        // Rich install dialog on Android / desktop Chrome & Edge.
        screenshots: [
          { src: '/screenshot-narrow.png', sizes: '500x1083', type: 'image/png', form_factor: 'narrow', label: 'Sahej — gentle postpartum companion' },
          { src: '/screenshot-wide.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Sahej on desktop' },
        ],
        // Long-press the app icon (Android / Windows taskbar) → jump straight in.
        shortcuts: [
          { name: 'Talk to Asha', url: '/?tab=chat', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          { name: 'Baby care', url: '/?tab=baby', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          { name: 'Mood check-in', url: '/?tab=home', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
        ],
      },
    }),
  ],
  server: {
    port: 3002,
    host: '0.0.0.0',
  },
  build: {
    // Don't prefetch lazy chunks at initial load — they're only needed when
    // the user navigates to MoodTab (recharts), ChatTab (markdown), or falls
    // back to the Gemini client SDK (genai). Prefetching them inflates the
    // first-paint network bill for no gain.
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(d => !/\/(recharts|markdown)-/.test(d)),
    },
    rollupOptions: {
      output: {
        manualChunks: {
          recharts: ['recharts'],
          markdown: ['react-markdown'],
        },
      },
    },
  },
});
