// Shared service data — used by the Services grid and the laptop showcase.
// `contact` = which option to pre-select in the contact form when the card is clicked
// (must match an option value in Contact.jsx).
// `price` = starting price shown on the card, e.g. 'From $300'. Leave '' to hide it.
const services = [
  {
    icon: 'branding',
    title: 'Branding Designs',
    text: 'Creative, professional branding — logos, identity systems and visual language that help your business stand out.',
    contact: 'branding',
    price: '',
  },
  {
    icon: 'uxui',
    title: 'UX/UI Designs',
    text: 'Intuitive, visually appealing user experiences. I design interfaces that feel effortless and delight users.',
    contact: 'ui-ux',
    price: '',
  },
  {
    icon: 'web',
    title: 'Web Designs',
    text: 'User-friendly, responsive and visually captivating websites that engage visitors and lift your online presence.',
    contact: 'web-design',
    price: '',
  },
  {
    icon: 'app',
    title: 'App Designs',
    text: 'Innovative, user-friendly mobile app designs that serve both your business goals and your users’ needs.',
    contact: 'ui-ux',
    price: '',
  },
  {
    icon: 'code',
    title: 'Web Development',
    text: 'Robust, scalable and responsive websites built with modern tooling and tailored to your exact requirements.',
    contact: 'web-development',
    price: '',
  },
  {
    icon: 'marketing',
    title: 'Digital Marketing',
    text: 'SEO, social media, content and online advertising to increase your visibility and reach the right audience.',
    contact: 'other',
    price: '',
  },
  {
    icon: 'strategy',
    title: 'Brand Strategy',
    text: 'Positioning, messaging and identity strategy so your brand speaks clearly and consistently everywhere.',
    contact: 'branding',
    price: '',
  },
  {
    icon: 'appdev',
    title: 'App Development',
    text: 'End-to-end mobile app development that brings your ideas to life on iOS and Android platforms.',
    contact: 'other',
    price: '',
  },
];

export default services;
