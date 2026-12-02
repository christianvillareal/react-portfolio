import React from 'react';
import { CContainer } from '@coreui/react';
import SectionHeading from './ui/SectionHeading';
import clientInfo from '../data/clientInfo';
import styles from '../css/Faq.module.css';

/* Native <details> accordion: keyboard + screen-reader friendly, no JS needed. */
function Faq() {
  if (!clientInfo.faq.length) return null;

  return (
    <CContainer>
      <div className={styles.layout}>
        <SectionHeading
          index={clientInfo.testimonials.length ? '07' : '06'}
          eyebrow="FAQ"
          title="Questions clients"
          highlight="usually ask"
          subtitle={`Something else on your mind? Ask me directly. ${clientInfo.replyTime}.`}
        />

        <div className={styles.list}>
          {clientInfo.faq.map((item, i) => (
            <details key={item.q} className={`reveal ${styles.item}`} data-delay={(i % 4) + 1} open={i === 0}>
              <summary className={styles.q}>
                <span>{item.q}</span>
                <span className={styles.icon} aria-hidden="true" />
              </summary>
              <p className={styles.a}>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </CContainer>
  );
}

export default Faq;
