import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

function SEO({ 
  title = "Christian Villareal | Web Designer & Developer",
  description = "I design and build fast, good-looking websites, landing pages and web apps that turn visitors into customers.",
  keywords = "developer, frontend portfolio, web developer, UI/UX designer, JavaScript, Philippines",
  image = '/og-image.jpg', // path inside the site, or a full URL
  imageAlt = '',
  url = "https://christianvillareal.github.io/react-portfolio",
  type = "website",
  canonical = "",
  author = "Christian Villareal"
}) {
  const siteUrl = "https://christianvillareal.github.io/react-portfolio"; // CHANGE THIS TO YOUR URL
  const fullUrl = canonical || `${siteUrl}${url}`;
  const fullImage = image.startsWith('http') ? image : `${siteUrl}${image.startsWith('/') ? image : `/${image}`}`;

  // public/index.html ships static fallback tags for crawlers that don't run JS.
  // Once the app runs, drop them so they don't sit next to (and win over) these.
  useEffect(() => {
    document.head
      .querySelectorAll('meta[property^="og:"]:not([data-rh]), meta[name^="twitter:"]:not([data-rh]), meta[name="description"]:not([data-rh]), meta[name="keywords"]:not([data-rh]), link[rel="canonical"]:not([data-rh])')
      .forEach((el) => el.remove());
  }, []);

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />
      <link rel="canonical" href={fullUrl} />
      
      {/* Open Graph (Facebook, LinkedIn) */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:site_name" content="Christian Villareal Portfolio" />
      <meta property="og:image:alt" content={imageAlt || title} />

      {/* X / Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImage} />

      {/* Additional */}
      <meta name="robots" content="index, follow" />
      <meta name="language" content="English" />
      <meta name="revisit-after" content="7 days" />
      
      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {`
          {
            "@context": "https://schema.org",
            "@type": "Person",
            "name": "Christian Villareal",
            "url": "${siteUrl}",
            "jobTitle": "Web Designer & Developer",
            "description": "${description}",
            "image": "${fullImage}",
            "sameAs": [
              "https://github.com/christianvillareal",
              "https://www.linkedin.com/in/christianvillareal1998",
              "https://www.behance.net/christianvillareal",
              "https://www.facebook.com/Chanix.Lee/"
            ],
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Cebu City",
              "addressCountry": "Philippines"
            },
            "knowsAbout": ["React", "JavaScript", "UI/UX Design", "Web Development", "Frontend"]
          }
        `}
      </script>
    </Helmet>
  );
}

export default SEO;