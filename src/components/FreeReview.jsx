import React, { useEffect, useRef, useState } from 'react';
import { CContainer, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react';
import clientInfo from '../data/clientInfo';
import { sendInquiry, spamFields, wakeBackend } from '../utils/api';
import Honeypot from './ui/Honeypot';
import formStyles from '../css/Contact.module.css';
import styles from '../css/FreeReview.module.css';

const GOALS = [
  { value: '', label: 'What should your site do better?' },
  { value: 'More leads or sales', label: 'Bring in more leads or sales' },
  { value: 'A more modern look', label: 'Look more modern and trustworthy' },
  { value: 'Faster loading', label: 'Load faster' },
  { value: 'Better Google ranking', label: 'Rank better on Google' },
  { value: 'Not sure yet', label: "I'm not sure yet" },
];

const EMPTY = { website: '', name: '', email: '', goal: '', notes: '' };

/** Accepts "example.com" or a full URL; returns a normalized https URL or ''. */
function normalizeUrl(value) {
  const v = value.trim();
  if (!v) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return url.hostname.includes('.') ? url.href : '';
  } catch {
    return '';
  }
}

function FreeReview() {
  const { freeReview } = clientInfo;
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [sending, setSending] = useState(false);
  const [slow, setSlow] = useState(false);
  const slowTimer = useRef(null);
  const openedAt = useRef(Date.now());

  useEffect(() => {
    wakeBackend();
    return () => clearTimeout(slowTimer.current);
  }, []);

  if (!freeReview?.enabled) return null;

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (status.message) setStatus({ type: '', message: '' });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const website = normalizeUrl(form.website);
    if (!website) {
      setStatus({ type: 'error', message: 'Please enter your website address, e.g. yourbusiness.com' });
      return;
    }
    if (!form.name.trim() || !form.email.includes('@')) {
      setStatus({ type: 'error', message: 'Please add your name and a valid email so I can send the review.' });
      return;
    }

    const [firstName, ...rest] = form.name.trim().split(/\s+/);
    const formEl = e.currentTarget;
    setSending(true);
    setStatus({ type: '', message: '' });
    slowTimer.current = setTimeout(() => setSlow(true), 4000);

    try {
      await sendInquiry({
        firstName,
        lastName: rest.join(' ') || '-',
        email: form.email.trim(),
        option: 'website-review',
        message: [
          'FREE WEBSITE REVIEW REQUEST',
          `Website: ${website}`,
          `Main goal: ${form.goal || 'Not specified'}`,
          form.notes.trim() && `Notes: ${form.notes.trim()}`,
        ].filter(Boolean).join('\n'),
        ...spamFields(formEl, openedAt.current),
      });
      setForm(EMPTY);
      setStatus({
        type: 'success',
        message: `Got it! I'll review your site and email you ${freeReview.turnaround}.`,
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: `Sorry, that didn't go through (${error.message}). Please try again, or email me directly.`,
      });
    } finally {
      clearTimeout(slowTimer.current);
      setSlow(false);
      setSending(false);
    }
  };

  return (
    <CContainer>
      <div className={styles.card}>
        <div className="grid-bg" aria-hidden="true" />
        <span className={styles.glow} aria-hidden="true" />

        <div className={styles.copy}>
          <p className={`reveal ${styles.eyebrow}`}>Free website review</p>
          <h2 className={`reveal ${styles.title}`} data-delay="1">
            Not sure what your website needs? <span className="gradient-text">Get a free review.</span>
          </h2>
          <p className={`reveal ${styles.text}`} data-delay="2">
            Send me your link and I&apos;ll go through it like a new customer would. You get a short, honest
            review with the top fixes that will make the biggest difference, {freeReview.turnaround}.
            No strings attached.
          </p>

          <ul className={`reveal ${styles.checks}`} data-delay="3" aria-label="What I check">
            {freeReview.checks.map((c) => (
              <li key={c}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {c}
              </li>
            ))}
          </ul>
        </div>

        <form className={`reveal ${styles.form}`} data-anim="right" data-delay="2" onSubmit={onSubmit} noValidate>
          <Honeypot />
          {status.message && (
            <div className={`${formStyles.statusMessage} ${formStyles[status.type]}`} role="status">
              {status.message}
            </div>
          )}

          <div className={formStyles.formGroup}>
            <label className={formStyles.formLabel} htmlFor="r-website">Your website *</label>
            <CFormInput id="r-website" name="website" type="text" inputMode="url" autoComplete="url" value={form.website} onChange={onChange} placeholder="yourbusiness.com" className={formStyles.formInput} disabled={sending} />
          </div>

          <div className={formStyles.row}>
            <div className={formStyles.formGroup}>
              <label className={formStyles.formLabel} htmlFor="r-name">Name *</label>
              <CFormInput id="r-name" name="name" type="text" autoComplete="name" value={form.name} onChange={onChange} placeholder="Juan Dela Cruz" className={formStyles.formInput} disabled={sending} />
            </div>
            <div className={formStyles.formGroup}>
              <label className={formStyles.formLabel} htmlFor="r-email">Email *</label>
              <CFormInput id="r-email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} placeholder="you@company.com" className={formStyles.formInput} disabled={sending} />
            </div>
          </div>

          <div className={formStyles.formGroup}>
            <label className={formStyles.formLabel} htmlFor="r-goal">Main goal</label>
            <CFormSelect id="r-goal" name="goal" value={form.goal} onChange={onChange} options={GOALS} className={formStyles.formInput} disabled={sending} />
          </div>

          <div className={formStyles.formGroup}>
            <label className={formStyles.formLabel} htmlFor="r-notes">Anything I should know?</label>
            <CFormTextarea id="r-notes" name="notes" rows={3} value={form.notes} onChange={onChange} placeholder="Optional: who your customers are, what's not working…" className={formStyles.formInput} disabled={sending} />
          </div>

          <button type="submit" className={formStyles.sendButton} disabled={sending}>
            <span>{sending ? 'Sending…' : 'Get my free review'}</span>
            {sending ? (
              <span className={formStyles.spinner} aria-hidden="true" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 17L17 7M17 7H8M17 7V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <p className={styles.fine} aria-live="polite">
            {slow ? 'Still sending, this can take a few seconds the first time…' : 'Free, no obligation. I only use your email to send the review.'}
          </p>
        </form>
      </div>
    </CContainer>
  );
}

export default FreeReview;
