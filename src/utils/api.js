// Contact backend (portfolio-backend/server.js). Local server while developing,
// Render in production.
export const API_URL = process.env.NODE_ENV === 'development'
  ? (process.env.REACT_APP_API_URL || 'http://localhost:5050') // portfolio-backend, run locally
  : 'https://portfolio-backend-613d.onrender.com';

/**
 * POST a form to /api/contact. Resolves on success, throws an Error with the
 * server's message otherwise.
 * payload: { firstName, lastName, email, phone?, option, message }
 */
export async function sendInquiry(payload) {
  const response = await fetch(`${API_URL}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Failed to send message');
  return data;
}

/**
 * Spam-check values sent with every form: the hidden <Honeypot /> input and
 * how long the form was open (bots submit instantly).
 */
export function spamFields(formEl, openedAt) {
  return {
    botField: formEl?.elements?.botField?.value || '',
    elapsedMs: openedAt ? Date.now() - openedAt : undefined,
  };
}

/**
 * Render's free plan sleeps when idle; the first request can take ~30s.
 * Call this early (e.g. when a form comes into view) so it's awake by the time
 * someone presses send.
 */
let warmed = false;
export function wakeBackend() {
  if (warmed || process.env.NODE_ENV === 'development') return;
  warmed = true;
  fetch(`${API_URL}/health`, { mode: 'cors' }).catch(() => {});
}
