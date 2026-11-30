import React from 'react';
import { ArrowUpRightIcon, ArrowDownTrayIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import CustomButton from '../CustomButton';
import styles from '../../css/CtaBand.module.css';

const ICONS = { hire: ArrowUpRightIcon, download: ArrowDownTrayIcon, next: ArrowRightIcon };

/**
 * A compact call-to-action strip that closes a section.
 *  <CtaBand eyebrow="…" title="…" text="…"
 *           primary={{ label, onClick, icon: 'hire' }}
 *           secondary={{ label, onClick, icon: 'download' }} />
 */
function CtaBand({ eyebrow, title, text, primary, secondary, compact = false }) {
  return (
    <div className={`reveal ${styles.band} ${compact ? styles.compact : ''}`} data-delay="1">
      <span className={styles.glow} aria-hidden="true" />
      <div className={styles.copy}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <p className={styles.title}>{title}</p>
        {text && <p className={styles.text}>{text}</p>}
      </div>
      <div className={styles.actions}>
        {primary && (
          <CustomButton text={primary.label} Icon={ICONS[primary.icon || 'hire']} onClick={primary.onClick} />
        )}
        {secondary && (
          <CustomButton text={secondary.label} Icon={ICONS[secondary.icon || 'next']} onClick={secondary.onClick} variant="ghost" />
        )}
      </div>
    </div>
  );
}

export default CtaBand;
