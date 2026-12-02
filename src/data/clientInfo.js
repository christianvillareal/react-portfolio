/*
 * ============================================================
 *  CLIENT-FACING INFO — edit this file, the site updates itself
 * ============================================================
 * Anything left empty ('' / null / []) is simply not shown, so the
 * page never displays placeholder or made-up content.
 */

const clientInfo = {
  // Hero status pill + "I reply within…" lines across the page.
  // The number of hours here also drives the hero "Reply time" stat card.
  availability: 'Booking new projects',
  replyTime: 'I reply within 24 hours',

  // Booking link (Calendly, Cal.com, Google Calendar…). Shows "Book a call" buttons.
  // e.g. 'https://cal.com/your-name/15min'
  bookingUrl: '',

  // Profiles shown in Contact + Footer. Leave '' to hide one.
  socials: {
    linkedin: 'https://www.linkedin.com/in/christianvillareal1998',
    github: 'https://github.com/christianvillareal',
    upwork: '',    // e.g. 'https://www.upwork.com/freelancers/~your-id'
    behance: 'https://www.behance.net/christianvillareal',
    dribbble: '',
    facebook: 'https://www.facebook.com/Chanix.Lee/',
  },

  /*
   * Brands / companies you've worked for. Shows a "Trusted by" strip under
   * the projects. Put logo files in /public/images/brands/ (white or light SVG/PNG).
   *   { name: 'Acme Co.', logo: '/images/brands/acme.svg', url: 'https://acme.com' }
   */
  brands: [],

  /*
   * REAL client testimonials. The Testimonials section (and its menu link)
   * stays hidden until at least one is added here.
   *   {
   *     name: 'Maria Santos',
   *     role: 'Owner',
   *     company: 'Santos Bakery',
   *     quote: 'Christian rebuilt our site in two weeks — orders doubled.',
   *     photo: '/images/clients/maria.webp',   // optional
   *     url: 'https://www.linkedin.com/…',      // optional: link to the source (LinkedIn/Upwork review)
   *   }
   */
  testimonials: [],

  /*
   * "Free website review" offer — a section after Services with a short form.
   * Requests arrive in your inbox like contact messages (subject "Free website review").
   * Set enabled: false to hide the section.
   */
  freeReview: {
    enabled: true,
    turnaround: 'within 3 business days',
    checks: ['First impression & design', 'Mobile experience', 'Loading speed', 'SEO basics', 'Calls-to-action & conversions'],
  },

  // How a project runs — shown under Services.
  process: [
    { title: 'Discovery', text: 'A short call to understand your goals, audience and deadline. You get a clear scope and quote.' },
    { title: 'Design', text: 'Wireframes, then polished UI in Figma. We refine it together until it feels right.' },
    { title: 'Build', text: 'I turn the design into a fast, responsive, SEO-ready site you can preview at every step.' },
    { title: 'Launch & support', text: 'I handle the launch, test it across devices and stay around for fixes and updates.' },
  ],

  /*
   * FAQ — shown above Contact. Review these answers so they match how you
   * actually work (timelines, payments, revisions).
   */
  faq: [
    {
      q: 'How long does a project take?',
      a: 'It depends on the scope. A landing page is usually quicker than a full multi-page website or a web app. After our first call you get a timeline with clear milestones.',
    },
    {
      q: 'How much does a website cost?',
      a: 'Every project is quoted on its scope, so you only pay for what you need. Tell me about your project and I will send a fixed quote, no surprises.',
    },
    {
      q: 'How do payments work?',
      a: 'Usually a deposit to book the project and the balance at launch. Larger projects can be split into milestones.',
    },
    {
      q: 'Can I make changes after we start?',
      a: 'Yes. Revision rounds are built into the design and build stages, and we agree on anything outside the original scope before I do it.',
    },
    {
      q: 'Do you work with clients outside the Philippines?',
      a: 'Yes. I work remotely with clients in different time zones and keep you updated with regular previews and messages.',
    },
    {
      q: 'Will I be able to update the site myself?',
      a: 'Yes. I can build on WordPress or a headless CMS like Contentful so you can edit text and images without touching code.',
    },
  ],
};

export default clientInfo;
