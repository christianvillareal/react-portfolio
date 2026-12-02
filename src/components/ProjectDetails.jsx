// ProjectDetails.jsx - With Proper Rich Text Rendering
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CContainer, CRow, CCol } from '@coreui/react';
import { useParams, useNavigate } from 'react-router-dom';
import { createClient } from 'contentful';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS, MARKS, INLINES } from '@contentful/rich-text-types';
import styles from '../css/ProjectDetails.module.css';

import SEO from './SEO';
import CtaBand from './ui/CtaBand';
import { hireMe, scrollToSection } from '../utils/cta';
import { richTextToPlain, excerpt, shareImage } from '../utils/contentText';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';

// Contentful client setup
const client = createClient({
  space: '7wddt967mgfr',
  accessToken: 'HDc3S_flilPqMp3DMm0LTOMpUWIhlDnLdjeTn8nyekY',
});

const particleOptions = {
  fullScreen: false,
  background: {
    color: {
      value: 'transparent',
    },
  },
  fpsLimit: 60,
  particles: {
    color: {
      value: '#22d3ee',
    },
    links: {
      color: '#22d3ee',
      distance: 150,
      enable: true,
      opacity: 0.2,
      width: 1,
    },
    move: {
      enable: true,
      speed: 1,
      direction: 'none',
      random: false,
      straight: false,
      outModes: {
        default: 'bounce',
      },
    },
    number: {
      density: {
        enable: true,
      },
      value: 60,
    },
    opacity: {
      value: 0.5,
    },
    shape: {
      type: 'circle',
    },
    size: {
      value: { min: 1, max: 3 },
    },
  },
  detectRetina: true,
};

let particleEngine;
let nextParticleId = 0;

function Particles({ options }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    const id = 'project-particles-' + nextParticleId++;
    let disposed = false;
    let animation;

    particleEngine ??= Promise.all([import('@tsparticles/engine'), import('@tsparticles/slim')])
      .then(async ([{ tsParticles }, { loadSlim }]) => {
        await loadSlim(tsParticles);
        return tsParticles;
      });

    particleEngine.then(async engine => {
      if (disposed) return;
      animation = await engine.load({ id, element, options });
      if (disposed) animation?.destroy();
    }).catch(error => console.error('Unable to start project particles.', error));

    return () => {
      disposed = true;
      animation?.destroy();
    };
  }, [options]);

  return <div ref={ref} className={styles.particlesWrapper} aria-hidden="true" />;
}

function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [nextProject, setNextProject] = useState(null);
  const swiperRef = useRef(null);
  
  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const imageCount = project?.images?.length || 0;


  // Custom rich text renderer options
  const richTextOptions = {
    renderMark: {
      [MARKS.BOLD]: (text) => <strong className={styles.boldText}>{text}</strong>,
      [MARKS.ITALIC]: (text) => <em className={styles.italicText}>{text}</em>,
      [MARKS.UNDERLINE]: (text) => <u className={styles.underlineText}>{text}</u>,
    },
    renderNode: {
      [BLOCKS.HEADING_1]: (node, children) => <h1 className={styles.heading1}>{children}</h1>,
      [BLOCKS.HEADING_2]: (node, children) => <h2 className={styles.heading2}>{children}</h2>,
      [BLOCKS.HEADING_3]: (node, children) => <h3 className={styles.heading3}>{children}</h3>,
      [BLOCKS.HEADING_4]: (node, children) => <h4 className={styles.heading4}>{children}</h4>,
      [BLOCKS.HEADING_5]: (node, children) => <h5 className={styles.heading5}>{children}</h5>,
      [BLOCKS.HEADING_6]: (node, children) => <h6 className={styles.heading6}>{children}</h6>,
      [BLOCKS.PARAGRAPH]: (node, children) => <p className={styles.paragraph}>{children}</p>,
      [BLOCKS.QUOTE]: (node, children) => <blockquote className={styles.blockquote}>{children}</blockquote>,
      [BLOCKS.UL_LIST]: (node, children) => <ul className={styles.unorderedList}>{children}</ul>,
      [BLOCKS.OL_LIST]: (node, children) => <ol className={styles.orderedList}>{children}</ol>,
      [BLOCKS.LIST_ITEM]: (node, children) => <li className={styles.listItem}>{children}</li>,
      [BLOCKS.HR]: () => <hr className={styles.horizontalRule} />,
      [INLINES.HYPERLINK]: (node, children) => (
        <a href={node.data.uri} className={styles.hyperlink} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ),
    },
  };

  // Open lightbox with selected image
  const openLightbox = (index) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  // Close lightbox
  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    document.body.style.overflow = 'unset';
  }, []);

  // Navigate to previous image
  const prevImage = useCallback(() => {
    if (!imageCount) return;

    setCurrentImageIndex((prev) => 
      prev === 0 ? imageCount - 1 : prev - 1
    );
  }, [imageCount]);

  // Navigate to next image
  const nextImage = useCallback(() => {
    if (!imageCount) return;

    setCurrentImageIndex((prev) => 
      prev === imageCount - 1 ? 0 : prev + 1
    );
  }, [imageCount]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!lightboxOpen) return;
      
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        prevImage();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeLightbox, lightboxOpen, nextImage, prevImage]);

  // Fetch project data
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsLoading(true);

    client.getEntries({ content_type: 'cvProjects', 'sys.id': id })
      .then((response) => {
        if (response.items.length > 0) {
          const item = response.items[0];
          
          const images = item.fields.image?.map(img => `https:${img.fields.file.url}`) || [];
          const categories = Array.isArray(item.fields.categories) 
            ? item.fields.categories 
            : item.fields.categories ? [item.fields.categories] : [];
          
          setProject({
            id: item.sys.id,
            title: item.fields.title || 'Untitled',
            description: item.fields.description, // Keep as rich text object
            categories,
            images,
            date: item.fields.date || '',
            // optional case-study fields on the cvProjects content type
            // (each one is hidden on the page until it's filled in)
            client: item.fields.client || '',
            liveUrl: item.fields.liveUrl || '',
            duration: item.fields.duration || '',
            challenge: item.fields.challenge || null, // Long text or Rich text
            results: Array.isArray(item.fields.results) ? item.fields.results.filter(Boolean) : [],
            outcome: item.fields.outcome || '',
          });
        }
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching project:', error);
        setIsLoading(false);
      });
  }, [id]);

  // "Next project" link at the bottom (same order as the projects grid)
  useEffect(() => {
    let cancelled = false;
    setNextProject(null);
    client.getEntries({
      content_type: 'cvProjects',
      order: '-sys.createdAt,sys.id',
      select: 'sys.id,fields.title,fields.image,fields.categories',
      limit: 200,
    }).then(({ items }) => {
      if (cancelled || items.length < 2) return;
      const i = items.findIndex((p) => p.sys.id === id);
      const next = items[(i + 1) % items.length];
      const cover = next.fields.image?.[0]?.fields?.file?.url;
      setNextProject({
        id: next.sys.id,
        title: next.fields.title || 'Next project',
        category: [].concat(next.fields.categories || [])[0] || '',
        image: cover ? `https:${cover}?w=640&fm=webp&q=70` : '',
      });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [id]);

  const startSimilar = () => {
    navigate('/');
    hireMe('web-development', `Hi Christian, I saw "${project?.title}" in your portfolio and I'd like something similar for my business. `);
  };
  const freeReview = () => {
    navigate('/');
    scrollToSection('review');
  };

  if (isLoading) {
    return (
      <>
      <SEO 
          title="Loading Project | Christian Villareal"
          description="Loading project details..."
          url={`/project/${id}`}
        />
      <div className={styles.loadingContainer}>
        <div className={styles.loader}>
          <div className={styles.spinner}></div>
          <p>Loading project...</p>
        </div>
      </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
       <SEO 
          title="Project Not Found | Christian Villareal"
          description="The project you're looking for could not be found."
          url={`/project/${id}`}
        />
      <div className={styles.errorContainer}>
        <div className={styles.errorContent}>
          <div className={styles.errorIcon}>🔍</div>
          <h2>Project Not Found</h2>
          <p>Sorry, we couldn't find the project you're looking for.</p>
          <button onClick={() => navigate('/')} className={styles.backHomeBtn}>
            Back to Home
          </button>
        </div>
      </div>
      </>
    );
  }

  const plainDescription = richTextToPlain(project.description);
  const challengeText = project.challenge && typeof project.challenge === 'object'
    ? documentToReactComponents(project.challenge, richTextOptions)
    : project.challenge;
  const isCaseStudy = Boolean(project.challenge || project.results.length || project.outcome);
  const year = project.date ? new Date(project.date).getFullYear() : '';
  const facts = [
    project.client && { label: 'Client', value: project.client },
    project.categories.length > 0 && { label: 'Services', value: project.categories.join(' · ') },
    project.duration && { label: 'Timeline', value: project.duration },
    year && { label: 'Year', value: year },
  ].filter(Boolean);

  // numbered blocks: Challenge → What I did → Result (empty ones are skipped)
  const blocks = [
    project.challenge && { key: 'challenge', label: 'The challenge', body: <div className={styles.projectDescription}>{typeof challengeText === 'string' ? <p className={styles.paragraph}>{challengeText}</p> : challengeText}</div> },
    { key: 'work', label: isCaseStudy ? 'What I did' : 'Project overview', body: <div className={styles.projectDescription}>{documentToReactComponents(project.description, richTextOptions)}</div> },
    (project.results.length > 0 || project.outcome) && {
      key: 'result',
      label: 'The result',
      body: (
        <>
          {project.results.length > 0 && (
            <ul className={styles.results} aria-label="Results">
              {project.results.map((r) => <li key={r}>{r}</li>)}
            </ul>
          )}
          {project.outcome && <p className={`${styles.paragraph} ${styles.outcome}`}>{project.outcome}</p>}
        </>
      ),
    },
  ].filter(Boolean);

  return (
    <>
    <SEO
        title={`${project.title} | Christian Villareal`}
        description={excerpt(plainDescription, 160)
          || `${project.title} — ${project.categories.join(', ') || 'a project'} by Christian Villareal, web designer & developer.`}
        keywords={`${project.categories?.join(', ') || 'project'}, portfolio, web design, web development`}
        image={shareImage(project.images?.[0]) || '/og-image.jpg'}
        imageAlt={project.title}
        url={`/project/${id}`}
        type="article"
      />
      
    <div className={styles.projectDetails}>
      {/* Hero Section with Particles - ONLY in header */}
      <div className={styles.heroSection}>
        <Particles options={particleOptions} />
        
        <div className={styles.heroOverlay}>
          <CContainer>
            <button onClick={() => navigate(-1)} className={styles.backButton}>
              ← Back to Projects
            </button>
            <div className={`reveal ${styles.heroContent}`} data-delay="1">
              <span className={styles.heroCategory}>
                {project.categories[0]}
              </span>
              <h1 className={styles.heroTitle}>{project.title}</h1>
              {project.date && (
                <div className={styles.heroDate}>
                  {new Date(project.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              )}
              {project.liveUrl && (
                <div className={styles.heroExtras}>
                  {(
                    <a className={styles.liveLink} href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      Visit live site
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M7 17L17 7M17 7H8M17 7V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  )}
                </div>
              )}
            </div>
          </CContainer>
        </div>
      </div>

      {/* Rest of the content - NO particles */}
      <CContainer>
        <div className={`reveal ${styles.imageSliderSection}`} data-anim="zoom">
          <Swiper
            ref={swiperRef}
            modules={[Navigation]}
            spaceBetween={24}
            slidesPerView={1}
            navigation={false}
            breakpoints={{
              640: {
                slidesPerView: 2,
                spaceBetween: 20,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 24,
              },
            }}
            className={styles.imageSwiper}
          >
            {project.images.map((img, idx) => (
              <SwiperSlide key={idx}>
                <div 
                  className={styles.slideItem}
                  onClick={() => openLightbox(idx)}
                >
                  <img src={img} alt={`${project.title} - ${idx + 1}`} />
                  <div className={styles.imageOverlay}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M15 3h6v6M14 10L21 3M10 21H4v-6M3 3L10 10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                      <circle cx="9" cy="15" r="4" stroke="white" strokeWidth="2"/>
                    </svg>
                    <span>Click to enlarge</span>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          
          {project.images.length > 3 && (
            <div className={styles.navigationArrows}>
              <button 
                className={styles.navArrow}
                onClick={() => swiperRef.current?.swiper?.slidePrev()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <button 
                className={styles.navArrow}
                onClick={() => swiperRef.current?.swiper?.slideNext()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          )}
        </div>

        <div className={styles.descriptionSection}>
          <CRow className="justify-content-center">
            <CCol lg={10}>
              {facts.length > 0 && (
                <dl className={`reveal ${styles.facts}`} aria-label="Project at a glance">
                  {facts.map((f) => (
                    <div key={f.label} className={styles.fact}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                  {project.liveUrl && (
                    <div className={styles.fact}>
                      <dt>Live site</dt>
                      <dd><a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={styles.hyperlink}>{project.liveUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a></dd>
                    </div>
                  )}
                </dl>
              )}

              <div className={styles.caseStudy}>
                {blocks.map((b, i) => (
                  <section key={b.key} className={`reveal ${styles.descriptionCard} ${styles.block}`} aria-labelledby={`cs-${b.key}`}>
                    <div className={styles.descriptionHeader}>
                      <span className={styles.descriptionIcon}>{blocks.length > 1 ? `0${i + 1}` : '// overview'}</span>
                      <h2 id={`cs-${b.key}`}>{b.label}</h2>
                    </div>
                    {b.body}
                  </section>
                ))}
              </div>

              <CtaBand
                eyebrow="Like what you see?"
                title="Want a website that works this hard for your business?"
                text="Tell me about your project and you'll get a clear plan and a fixed quote."
                primary={{ label: 'Start a similar project', onClick: startSimilar, icon: 'hire' }}
                secondary={{ label: 'Get a free website review', onClick: freeReview, icon: 'next' }}
              />

              {nextProject && (
                <button type="button" className={`reveal ${styles.nextProject}`} onClick={() => navigate(`/project/${nextProject.id}`)}>
                  {nextProject.image && <img src={nextProject.image} alt="" loading="lazy" />}
                  <span className={styles.nextText}>
                    <span className={styles.nextLabel}>Next project{nextProject.category ? ` · ${nextProject.category}` : ''}</span>
                    <span className={styles.nextTitle}>{nextProject.title}</span>
                  </span>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.nextArrow}>
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}
            </CCol>
          </CRow>
        </div>
      </CContainer>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className={styles.lightbox} onClick={closeLightbox}>
          <button className={styles.lightboxClose} onClick={closeLightbox}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          
          <button 
            className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          
          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <img 
              src={project.images[currentImageIndex]} 
              alt={`${project.title} - ${currentImageIndex + 1}`}
              className={styles.lightboxImage}
            />
            <div className={styles.lightboxInfo}>
              <span className={styles.lightboxCounter}>
                {currentImageIndex + 1} / {project.images.length}
              </span>
              <span className={styles.lightboxTitle}>{project.title}</span>
            </div>
          </div>
          
          <button 
            className={`${styles.lightboxNav} ${styles.lightboxNext}`}
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      )}
    </div>
    </>
  );
}

export default ProjectDetails;