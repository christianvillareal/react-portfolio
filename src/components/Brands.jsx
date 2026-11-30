import React from 'react';
import { CContainer } from '@coreui/react';
import clientInfo from '../data/clientInfo';
import styles from '../css/Brands.module.css';

const withBase = (src) => (src && src.startsWith('/') ? `${process.env.PUBLIC_URL}${src}` : src);

/* "Trusted by" logo strip — only rendered when brands are listed in src/data/clientInfo.js */
function Brands() {
  if (!clientInfo.brands.length) return null;
  return (
    <CContainer>
      <div className={`reveal ${styles.wrap}`}>
        <p className={styles.label}>Trusted by teams and businesses like</p>
        <ul className={styles.list}>
          {clientInfo.brands.map((b) => {
            const logo = b.logo
              ? <img src={withBase(b.logo)} alt={b.name} loading="lazy" decoding="async" />
              : <span>{b.name}</span>;
            return (
              <li key={b.name} className={styles.item}>
                {b.url ? <a href={b.url} target="_blank" rel="noopener noreferrer">{logo}</a> : logo}
              </li>
            );
          })}
        </ul>
      </div>
    </CContainer>
  );
}

export default Brands;
