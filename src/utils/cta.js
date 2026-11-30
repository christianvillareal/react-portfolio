// Shared call-to-action helpers so every "Hire me" / "View work" button behaves the same.

export const PREFILL_EVENT = 'portfolio:prefill-contact';

/**
 * Resolve with the element once it exists. Sections below the hero load as a
 * separate chunk, so a very early click may arrive before they are mounted.
 */
export function whenElement(id, timeout = 4000) {
  return new Promise((resolve) => {
    const found = document.getElementById(id);
    if (found) { resolve(found); return; }
    const observer = new MutationObserver(() => {
      const el = document.getElementById(id);
      if (el) { observer.disconnect(); clearTimeout(timer); resolve(el); }
    });
    const timer = setTimeout(() => { observer.disconnect(); resolve(null); }, timeout);
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

export function scrollToSection(id) {
  return whenElement(id).then((el) => {
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return el;
  });
}

export function openResume() {
  window.open(`${process.env.PUBLIC_URL}/resume.pdf`, '_blank', 'noopener');
}

/**
 * Jump to the contact form and pre-fill it.
 * @param {string} [service] one of the contact form option values
 *   ('web-design' | 'web-development' | 'branding' | 'ui-ux' | 'other')
 * @param {string} [message] starter message (only used if the visitor hasn't typed one)
 */
export function hireMe(service, message) {
  const send = () => window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: { service, message } }));
  if (document.getElementById('contact')) {
    send();
    scrollToSection('contact');
    return;
  }
  // contact section still loading: wait for it, then give its effects a moment to attach the listener
  scrollToSection('contact').then((el) => { if (el) setTimeout(send, 150); });
}

/**
 * "Book a call": opens the booking page from src/data/clientInfo.js, or —
 * until one is set — falls back to the contact form with a call request.
 */
export function bookCall(bookingUrl) {
  if (bookingUrl) {
    window.open(bookingUrl, '_blank', 'noopener');
    return;
  }
  hireMe('other', "Hi Christian, I'd like to book a quick call about my project. A good time for me is: ");
}
