// Small helpers for turning Contentful data into share/SEO-friendly values.
// generate-share-pages.js (Node) has its own copy of these two functions.

/** Contentful Rich Text (or a plain string) -> plain text. */
export function richTextToPlain(doc) {
  if (!doc) return '';
  if (typeof doc === 'string') return doc;
  const walk = (node) => {
    if (!node) return '';
    if (node.nodeType === 'text') return node.value || '';
    const inner = (node.content || []).map(walk).join('');
    // keep paragraphs/headings/list items apart
    return /^(paragraph|heading|list-item|blockquote)/.test(node.nodeType || '') ? `${inner} ` : inner;
  };
  return walk(doc).replace(/\s+/g, ' ').trim();
}

/** Trim to `max` characters on a word boundary. */
export function excerpt(text, max = 160) {
  if (!text || text.length <= max) return text || '';
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/** Contentful image URL cropped to a 1200x630 link-preview card. */
export function shareImage(url) {
  if (!url) return '';
  const abs = url.startsWith('//') ? `https:${url}` : url;
  return /images\.ctfassets\.net/.test(abs) ? `${abs.split('?')[0]}?w=1200&h=630&fit=fill&f=top&fm=jpg&q=80` : abs;
}
