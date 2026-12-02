/*
 * Link previews for project pages.
 *
 * LinkedIn, Facebook, Messenger, Slack, X… don't run JavaScript, so they only
 * ever see the meta tags in build/index.html (the homepage card). After every
 * build this writes build/project/<id>/index.html: the same app, but with that
 * project's title, description and cover image in the meta tags. GitHub Pages
 * serves it for /project/<id>, the React app boots as usual, and shared links
 * show a proper preview card.
 *
 * Runs automatically after `npm run build` (the "postbuild" script). If
 * Contentful can't be reached it skips quietly; the site still works.
 */
const { createClient } = require('contentful');
const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://christianvillareal.github.io/react-portfolio';
const BUILD_DIR = path.join(__dirname, 'build');
const INDEX = path.join(BUILD_DIR, 'index.html');

const client = createClient({
  space: '7wddt967mgfr',
  accessToken: 'HDc3S_flilPqMp3DMm0LTOMpUWIhlDnLdjeTn8nyekY',
});

// --- same logic as src/utils/contentText.js -------------------------------
function richTextToPlain(doc) {
  if (!doc) return '';
  if (typeof doc === 'string') return doc;
  const walk = (node) => {
    if (!node) return '';
    if (node.nodeType === 'text') return node.value || '';
    const inner = (node.content || []).map(walk).join('');
    return /^(paragraph|heading|list-item|blockquote)/.test(node.nodeType || '') ? `${inner} ` : inner;
  };
  return walk(doc).replace(/\s+/g, ' ').trim();
}

function excerpt(text, max = 160) {
  if (!text || text.length <= max) return text || '';
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

function shareImage(url) {
  if (!url) return '';
  const abs = url.startsWith('//') ? `https:${url}` : url;
  return /images\.ctfassets\.net/.test(abs) ? `${abs.split('?')[0]}?w=1200&h=630&fit=fill&f=top&fm=jpg&q=80` : abs;
}
// ---------------------------------------------------------------------------

const escapeAttr = (v = '') => String(v)
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replace the content of an existing tag, or add it before </head>. */
function setMeta(html, attr, key, value) {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`, 'i');
  const tag = `<meta ${attr}="${key}" content="${escapeAttr(value)}"/>`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `${tag}</head>`);
}

function pageFor(template, project) {
  const { id } = project.sys;
  const f = project.fields || {};
  const title = `${f.title || 'Project'} | Christian Villareal`;
  const categories = [].concat(f.categories || []).filter(Boolean);
  const text = richTextToPlain(f.description);
  const description = excerpt(
    text || `${f.title} — ${categories.join(', ') || 'a project'} by Christian Villareal, web designer & developer.`,
    180,
  );
  const cover = f.image?.[0]?.fields?.file?.url;
  const image = cover ? shareImage(cover) : `${SITE_URL}/og-image.jpg`;
  const url = `${SITE_URL}/project/${id}`;

  let html = template.replace(/<title>[^<]*<\/title>/i, `<title>${escapeAttr(title)}</title>`);
  html = setMeta(html, 'name', 'description', description);
  html = setMeta(html, 'property', 'og:type', 'article');
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', description);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'property', 'og:image:alt', f.title || 'Project preview');
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', description);
  html = setMeta(html, 'name', 'twitter:image', image);
  html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${url}"/>`);
  return html;
}

async function fetchProjects() {
  const items = [];
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const res = await client.getEntries({
      content_type: 'cvProjects',
      select: 'sys.id,fields.title,fields.description,fields.categories,fields.image',
      limit: 100,
      skip: items.length,
    });
    items.push(...res.items);
    if (items.length >= res.total || !res.items.length) return items;
  }
}

async function main() {
  if (!fs.existsSync(INDEX)) {
    console.warn('[share-pages] build/index.html not found, skipping.');
    return;
  }
  const template = fs.readFileSync(INDEX, 'utf8');

  let projects;
  try {
    projects = await fetchProjects();
  } catch (error) {
    console.warn(`[share-pages] Could not reach Contentful (${error.message}). Project link previews will use the homepage card.`);
    return;
  }

  projects.forEach((project) => {
    const dir = path.join(BUILD_DIR, 'project', project.sys.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), pageFor(template, project), 'utf8');
  });
  console.log(`[share-pages] Wrote link-preview pages for ${projects.length} project(s).`);
}

main();
