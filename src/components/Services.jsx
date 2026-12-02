import { CContainer } from '@coreui/react';
import SectionHeading from './ui/SectionHeading';
import ServiceIcon from './ui/ServiceIcon';
import CtaBand from './ui/CtaBand';
import services from '../data/services';
import clientInfo from '../data/clientInfo';
import { bookCall, hireMe, scrollToSection } from '../utils/cta';
import styles from '../css/Services.module.css';

const startWith = (service) =>
  hireMe(service.contact, `Hi Christian, I'm interested in ${service.title.replace(/s$/, '')}. Here's a bit about my project: `);

function Services() {
  return (
    <CContainer>
      <SectionHeading
        index="05"
        eyebrow="How I can help"
        title="Ways we can"
        highlight="work together"
        subtitle="Whether you need a brand, a website or a mobile app — pick a service and we'll start the conversation."
      />

      <div className={styles.grid}>
        {services.map((service, index) => (
          <button
            type="button"
            key={service.title}
            className={`reveal card-glass spot ${styles.card}`}
            data-delay={(index % 4) + 1}
            onClick={() => startWith(service)}
            aria-label={`${service.title} — start a project`}
          >
            <div className={styles.cardTop}>
              <div className={styles.iconWrapper}>
                <ServiceIcon name={service.icon} size={36} />
              </div>
              <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
            </div>
            <h3 className={styles.cardTitle}>{service.title}</h3>
            <p className={styles.cardBody}>{service.text}</p>
            {service.price && <p className={styles.price}>{service.price}</p>}
            <span className={styles.cardCta} aria-hidden="true">
              Start a project
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M7 17L17 7M17 7H8M17 7V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        ))}
      </div>

      {/* how a project runs */}
      <div className={styles.process}>
        <p className={`reveal ${styles.processTitle}`}>How we'll work together</p>
        <ol className={styles.steps}>
          {clientInfo.process.map((step, i) => (
            <li key={step.title} className={`reveal ${styles.step}`} data-delay={i + 1}>
              <span className={styles.stepNum}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <CtaBand
        eyebrow="Not sure where to start?"
        title="Tell me about your idea — I'll help shape it."
        text={`A quick chat is free. ${clientInfo.replyTime}.`}
        primary={{ label: 'Book a free call', onClick: () => bookCall(clientInfo.bookingUrl) }}
        secondary={{ label: 'View my work', icon: 'next', onClick: () => scrollToSection('projects') }}
      />
    </CContainer>
  );
}

export default Services;
