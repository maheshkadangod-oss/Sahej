import './index.css';

// A new visitor already has the whole Welcome screen in the page (see vite.config.ts), so the app
// starts just after that has painted. Anyone signed up, or on another address, gets it at once.
const start = () => { void import('./start'); };

let waiting = false;
try { waiting = location.pathname === '/' && !localStorage.getItem('sahej_user_profile'); } catch { /* storage blocked: start now */ }

if (waiting && document.readyState !== 'complete') window.addEventListener('load', () => setTimeout(start, 50), { once: true });
else start();
