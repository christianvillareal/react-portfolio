import React, { useState, useEffect, useCallback } from 'react';
import { CContainer } from '@coreui/react';
import SectionHeading from './ui/SectionHeading';
import styles from '../css/News.module.css';

// Import Swiper for slider functionality
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';

// Arrow icon for read more
const ArrowIcon = () => (
  <svg 
    width="16" 
    height="16" 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M7 17L17 7M17 7H8M17 7V16" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
  </svg>
);

// Loading Skeleton Component
const NewsSkeleton = () => (
  <div className={styles.skeletonCard}>
    <div className={styles.skeletonImage}></div>
    <div className={styles.skeletonContent}>
      <div className={styles.skeletonTitle}></div>
      <div className={styles.skeletonText}></div>
      <div className={styles.skeletonLink}></div>
    </div>
  </div>
);

// Array of different fallback images (Unsplash - tech & design related)
const fallbackImagePool = [
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=240&fit=crop',
  'https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?w=400&h=240&fit=crop',
];

// Get random fallback image (different for each news item)
const getRandomFallbackImage = (id) => {
  // Use id to get deterministic but different image for each news item
  const index = id % fallbackImagePool.length;
  return fallbackImagePool[index];
};

const getDemoNews = () => [
  {
    id: 1,
    title: 'The Role of Technology in Modern Business Transformation',
    description: 'We put your ideas and thus your wishes in the form of a unique web experience that drives results. Our innovative approach ensures your business stays ahead.',
    imageSrc: getRandomFallbackImage(1),
    imageAlt: 'Technology in Business',
    date: 'Dec 15, 2024',
    link: '#',
    source: 'Tech News',
  },
  {
    id: 2,
    title: 'Design Trends Shaping 2025',
    description: 'Innovative design approaches that are transforming how users interact with digital products.',
    imageSrc: getRandomFallbackImage(2),
    imageAlt: 'Design Trends',
    date: 'Dec 12, 2024',
    link: '#',
    source: 'Design Weekly',
  },
  {
    id: 3,
    title: 'AI Revolution in Web Development',
    description: 'How artificial intelligence is changing the landscape of modern web development and creating new possibilities.',
    imageSrc: getRandomFallbackImage(3),
    imageAlt: 'AI Development',
    date: 'Dec 10, 2024',
    link: '#',
    source: 'Dev Insider',
  },
  {
    id: 4,
    title: 'Sustainable Web Design Practices',
    description: 'Creating eco-friendly digital experiences that reduce carbon footprint.',
    imageSrc: getRandomFallbackImage(4),
    imageAlt: 'Sustainable Design',
    date: 'Dec 8, 2024',
    link: '#',
    source: 'Green Tech',
  },
  {
    id: 5,
    title: 'The Future of UX/UI Design',
    description: 'Emerging trends in user experience that prioritize accessibility and inclusivity for all users.',
    imageSrc: getRandomFallbackImage(5),
    imageAlt: 'UX/UI Future',
    date: 'Dec 5, 2024',
    link: '#',
    source: 'UX Collective',
  },
  {
    id: 6,
    title: 'Building Scalable React Applications',
    description: 'Best practices for creating maintainable and high-performance React apps.',
    imageSrc: getRandomFallbackImage(6),
    imageAlt: 'React Development',
    date: 'Dec 3, 2024',
    link: '#',
    source: 'React Universe',
  },
  {
    id: 7,
    title: 'Cybersecurity Trends',
    description: 'Latest developments in protecting digital assets and user privacy.',
    imageSrc: getRandomFallbackImage(7),
    imageAlt: 'Cybersecurity',
    date: 'Nov 28, 2024',
    link: '#',
    source: 'Security Today',
  },
  {
    id: 8,
    title: 'Cloud Computing Innovations',
    description: 'How cloud technology is enabling scalable and flexible business solutions for modern enterprises.',
    imageSrc: getRandomFallbackImage(8),
    imageAlt: 'Cloud Computing',
    date: 'Nov 25, 2024',
    link: '#',
    source: 'Cloud Weekly',
  },
  {
    id: 9,
    title: 'Mobile App Design Best Practices',
    description: 'Creating intuitive and engaging mobile experiences for modern users.',
    imageSrc: getRandomFallbackImage(9),
    imageAlt: 'Mobile Design',
    date: 'Nov 20, 2024',
    link: '#',
    source: 'App Design Hub',
  },
];

function News() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  // phone controls under the slider
  const [swiper, setSwiper] = useState(null);
  const [slide, setSlide] = useState({ index: 0, start: true, end: false });
  const syncSlide = (sw) => setSlide({ index: sw.activeIndex, start: sw.isBeginning, end: sw.isEnd });

  const fetchNewsFromAPI = useCallback(async () => {
    setLoading(true);
    try {
      const techFeeds = [
        { url: 'https://api.rss2json.com/v1/api.json?rss_url=https://techcrunch.com/feed/', source: 'TechCrunch' },
        { url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.wired.com/feed/rss', source: 'Wired' },
        { url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.smashingmagazine.com/feed/', source: 'Smashing Magazine' }
      ];
      
      const responses = await Promise.all(
        techFeeds.map(async (feed) => {
          try {
            const res = await fetch(feed.url);
            const data = await res.json();
            return { data, source: feed.source };
          } catch (err) {
            console.error(`Error fetching ${feed.source}:`, err);
            return { data: null, source: feed.source };
          }
        })
      );
      
      let allArticles = [];
      let articleIndex = 0;
      
      responses.forEach(({ data, source }) => {
        if (data && data.items) {
          const articles = data.items.slice(0, 3).map((item) => {
            articleIndex++;
            let imageUrl = '';
            
            if (item.thumbnail) {
              imageUrl = item.thumbnail;
            }
            else if (item.enclosure && item.enclosure.link) {
              imageUrl = item.enclosure.link;
            }
            else if (item.description) {
              const imgMatch = item.description.match(/<img[^>]+src="([^">]+)"/);
              if (imgMatch && imgMatch[1]) {
                imageUrl = imgMatch[1];
              }
            }
            
            // Use different fallback image for each article
            if (!imageUrl || imageUrl === '') {
              imageUrl = getRandomFallbackImage(articleIndex);
            }
            
            return {
              id: `${source}-${item.pubDate}`,
              title: item.title?.length > 70 ? item.title.substring(0, 70) + '...' : item.title,
              description: item.description ? 
                (item.description.replace(/<[^>]*>/g, '').substring(0, 130) + '...') : 
                'We put your ideas and thus your wishes in the form of a unique web experience that drives results.',
              imageSrc: imageUrl,
              imageAlt: item.title,
              date: new Date(item.pubDate).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric' 
              }),
              link: item.link,
              source: source
            };
          });
          allArticles = [...allArticles, ...articles];
        }
      });
      
      if (allArticles.length === 0) {
        throw new Error('No articles fetched');
      }
      
      setNews(allArticles.slice(0, 9));
    } catch (err) {
      console.error('Error fetching news:', err);
      setNews(getDemoNews());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNewsFromAPI();
  }, [fetchNewsFromAPI]);

  return (
    <CContainer>
      <SectionHeading
        index="04"
        eyebrow="Always learning"
        title="What I'm"
        highlight="reading"
        subtitle="The web moves fast. These are the articles keeping me sharp on new tools, trends and ideas."
      >
        <div className={styles.navigation}>
          <button type="button" className={`news-prev ${styles.navBtn}`} aria-label="Previous articles">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className={`news-next ${styles.navBtn}`} aria-label="Next articles">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </SectionHeading>

      {loading ? (
        <div className={styles.skeletonGrid}>
          {[1, 2, 3].map((item) => (
            <NewsSkeleton key={item} />
          ))}
        </div>
      ) : (
        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={16}
          slidesPerView={1.1}
          navigation={{ nextEl: '.news-next', prevEl: '.news-prev' }}
          autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 16 },
            992: { slidesPerView: 3, spaceBetween: 20 },
          }}
          className={styles.slider}
          onSwiper={(sw) => { setSwiper(sw); syncSlide(sw); }}
          onSlideChange={syncSlide}
          onResize={syncSlide}
        >
          {news.map((item, index) => (
            <SwiperSlide key={item.id} className={styles.slide}>
              <a
                href={item.link}
                className={`reveal card-glass spot ${styles.card}`}
                data-delay={(index % 3) + 1}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className={styles.imageWrapper}>
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    className={styles.image}
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = getRandomFallbackImage(index + 100);
                    }}
                  />
                  {item.source && <span className={styles.source}>{item.source}</span>}
                </div>
                <div className={styles.content}>
                  <span className={styles.date}>{item.date}</span>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.description}>{item.description}</p>
                  <span className={styles.readMore}>
                    Read article
                    <ArrowIcon />
                  </span>
                </div>
              </a>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      {/* phones: arrows + position right under the slider (the heading ones are hidden there) */}
      {!loading && news.length > 1 && (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => swiper?.slidePrev()}
            disabled={slide.start}
            aria-label="Previous article"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <span className={styles.counter} aria-live="polite">
            <b>{String(slide.index + 1).padStart(2, '0')}</b> / {String(news.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => swiper?.slideNext()}
            disabled={slide.end}
            aria-label="Next article"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )}
    </CContainer>
  );
}

export default News;
