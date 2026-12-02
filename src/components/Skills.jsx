import React from 'react';
import { CContainer } from '@coreui/react';
import SectionHeading from './ui/SectionHeading';
import ServiceIcon from './ui/ServiceIcon';
import CtaBand from './ui/CtaBand';
import { hireMe, scrollToSection } from '../utils/cta';
import styles from '../css/Skills.module.css';

const skillList = [
  {
    id: 'web',
    icon: 'html',
    name: 'HTML / CSS / JS',
    use: 'Every project',
    description: 'Strong expertise in front-end web development using HTML, CSS and JavaScript — semantic markup, responsive layouts and interactive UI.',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    featured: true,
  },
  {
    id: 'wp',
    icon: 'cms',
    name: 'WordPress',
    use: 'Client websites',
    tags: ['Custom themes', 'Plugins', 'Easy editing'],
    description: 'Developing, customising and managing websites with WordPress.',
  },
  {
    id: 'cc',
    icon: 'creative',
    name: 'Creative Cloud',
    use: 'Design & branding',
    tags: ['Photoshop', 'Illustrator', 'Brand assets'],
    description: 'Producing high-quality design work with Adobe Creative Cloud apps.',
  },
  {
    id: 'mvc',
    icon: 'mvc',
    name: 'MVC.NET',
    use: 'Business web apps',
    tags: ['C#', 'Razor', 'SQL'],
    description: 'Building robust web applications with the MVC.NET pattern.',
  },
  {
    id: 'react',
    icon: 'react',
    name: 'React & Next.js',
    use: 'Web apps',
    tags: ['Components', 'Hooks', 'Headless CMS'],
    description: 'Building dynamic, high-performance web apps with React and Next.js.',
  },
];

function Skills() {
  return (
    <CContainer>
      <SectionHeading
        index="03"
        eyebrow="The toolkit"
        title="Tools behind"
        highlight="the work"
        subtitle="What I build with, and what I use it for — sharpened through years of real client work."
      />

      <div className={styles.bento}>
        {skillList.map((skill, i) => {
          if (skill.featured) {
            return (
              <article
                key={skill.id}
                className={`reveal card-glass spot ${styles.card} ${styles.featured}`}
                data-delay="1"
              >
                <div className={styles.featuredBg} aria-hidden="true" />
                <div className={styles.cardTop}>
                  <span className={styles.iconTile}>
                    <ServiceIcon name={skill.icon} size={34} />
                  </span>
                  <span className={styles.use}>{skill.use}</span>
                </div>

                <div className={styles.featuredBody}>
                  <div>
                    <h3 className={styles.featuredName}>{skill.name}</h3>
                    <p className={styles.description}>{skill.description}</p>
                    <ul className={styles.tags}>
                      {skill.tags.map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  </div>
                </div>

                <pre className={styles.snippet} aria-hidden="true">
                  <span><i>&lt;</i>section <b>class</b>=<em>"hero"</em><i>&gt;</i></span>
                  <span>  .grid {'{'} <b>display</b>: grid; {'}'}</span>
                  <span>  <b>const</b> ship = () =&gt; <em>deploy</em>();</span>
                </pre>
              </article>
            );
          }

          return (
            <article
              key={skill.id}
              className={`reveal card-glass spot ${styles.card} ${styles[`area${i}`]}`}
              data-delay={(i % 4) + 1}
            >
              <div className={styles.cardTop}>
                <span className={styles.iconTile}>
                  <ServiceIcon name={skill.icon} size={30} />
                </span>
                <span className={styles.use}>{skill.use}</span>
              </div>
              <h3 className={styles.name}>{skill.name}</h3>
              <p className={styles.description}>{skill.description}</p>
              <ul className={`${styles.tags} ${styles.tagsSm}`}>
                {skill.tags.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </article>
          );
        })}
      </div>

      <CtaBand
        compact
        title="See these skills in action."
        primary={{ label: 'View my work', icon: 'next', onClick: () => scrollToSection('projects') }}
        secondary={{ label: 'Hire me', icon: 'hire', onClick: () => hireMe() }}
      />
    </CContainer>
  );
}

export default Skills;
