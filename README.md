# Sahej

A calm companion for new mothers: mood check-ins, a journal, baby care logs, the EPDS wellbeing screen, helplines, and Asha, an AI companion to talk to. Live at https://sahej.vercel.app

Sahej is a wellness app, not a medical device. It does not diagnose and does not replace a doctor.

## How it is built

- **App:** React, Vite and Tailwind, installable as a PWA. Code is in `src/`.
- **Server:** Vercel functions in `api/`. Files starting with `_` are shared helpers, not endpoints.
- **Storage:** what she writes is saved in the browser. Upstash Redis holds only sign-ups, feedback, share links, reminders and visit counts.
- **AI:** Google Gemini, called only through `api/gemini.ts` so the key stays on the server.

## Run it locally

Needs Node.js 22.

```
npm install
npm run dev
```

This starts the app only, at http://localhost:3002. The `api/` functions do not run, so Asha shows her pre-written replies. To run both, use `npx vercel dev`.

Settings are listed in `.env.example`. Copy it to `.env` for local work and never commit `.env`. For the live site they are set in Vercel. Without `ADMIN_EMAILS` and `ADMIN_PASSWORD`, admin login stays closed.

## Check before you ship

```
npm test
npm run typecheck
npm run build
```

Tests use a pretend database and never touch real data.

## Rules that must not break

1. Crisis detection runs on the device, before any AI call, and works offline. Never put a network call in front of it.
2. Check helpline numbers in `src/data/helplines.ts` against each organisation's own site.
3. The privacy page (`src/components/PrivacyView.tsx`) must match what the code does. Change them together.
4. No emails, keys or passwords in the code.
