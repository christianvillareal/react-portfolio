/*
 * Prerender: save the finished HTML of every page into the build.
 *
 * The site is a React app, so build/index.html is an empty <div id="root">
 * until JavaScript runs. Search engines other than Google, AI crawlers and
 * people without JavaScript see nothing. This opens each page in headless
 * Chrome after the build, waits for it to finish loading (Contentful data
 * included), and writes the result back to disk:
 *
 *   build/index.html                 the home page
 *   build/project/<id>/index.html    each project (written by generate-share-pages.js)
 *
 * Visitors with JavaScript still get the normal app: the saved copy stays
 * hidden until React has drawn the page, so the entrance animations play as
 * before. If anything goes wrong a page is left as it was; the build never fails.
 *
 * Runs automatically after `npm run build` (the "postbuild" script).
 * Set SKIP_PRERENDER=1 to skip it, CHROME_PATH to pick the browser.
 */
const { execFile } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const BASE = '/react-portfolio'; // package.json "homepage" path
const CONCURRENCY = Math.max(1, Math.min(6, os.cpus().length - 1));
const TIMEOUT_MS = 60000;

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.pdf': 'application/pdf',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml',
};

/* Tags that hide the saved copy from JS visitors until React takes over (see src/App.js),
   and show scroll-reveal content to visitors without JS. */
const HEAD_SNIPPET = [
  '<script>document.documentElement.classList.add("js")</script>',
  // the 4s fallback shows the saved copy if the app's script never loads
  '<style>html.js #root[data-prerendered]{visibility:hidden;animation:pr-show 0s 4s forwards}@keyframes pr-show{to{visibility:visible}}</style>',
  '<noscript><style>.reveal,.w{opacity:1!important;transform:none!important;filter:none!important}</style></noscript>',
].join('');

/** Serve build/ at /react-portfolio/, like GitHub Pages does. Pages are always served
 *  from the untouched copies in `originals`, never from files already prerendered. */
function startServer(originals) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    if (!urlPath.startsWith(BASE)) { res.writeHead(404); res.end(); return; }
    let rel = urlPath.slice(BASE.length).replace(/^\/+/, '');
    let file = path.join(BUILD_DIR, rel);
    if (!file.startsWith(BUILD_DIR)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      rel = path.join(rel, 'index.html');
      file = path.join(file, 'index.html');
    }
    const key = path.normalize(rel || 'index.html');
    if (originals.has(key)) {
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      res.end(originals.get(key));
      return;
    }
    if (!fs.existsSync(file)) { // client-side route
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      res.end(originals.get('index.html'));
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

function dumpDom(browser, url) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'prerender-'));
  return new Promise((resolve, reject) => {
    execFile(browser, [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--mute-audio',
      `--user-data-dir=${profile}`,
      '--window-size=1366,900',
      // counters and the typing headline skip their animations, so the saved copy has final values
      '--force-prefers-reduced-motion',
      '--virtual-time-budget=15000', // lets lazy sections, Contentful and idle timers finish
      '--dump-dom',
      url,
    ], { timeout: TIMEOUT_MS, maxBuffer: 64 * 1024 * 1024, windowsHide: true }, (error, stdout) => {
      fs.rm(profile, { recursive: true, force: true }, () => {});
      if (error) reject(error); else resolve(stdout);
    });
  });
}

/** Clean up what the browser left in the page so the saved copy is a good starting point. */
function finish(dom) {
  let html = dom.trim();
  if (!/^<!doctype/i.test(html)) html = `<!DOCTYPE html>${html}`;

  // runtime state that shouldn't be baked in
  html = html.replace(/<html([^>]*?)\sstyle="[^"]*"/i, '<html$1');
  // webpack adds <script> tags for lazy chunks; the app loads those itself
  html = html.replace(/<script[^>]*\bdata-webpack="[^"]*"[^>]*><\/script>/gi, '');

  // static fallback meta tags (no data-rh) next to Helmet's real ones: keep only Helmet's
  const helmetKeys = new Set();
  html.replace(/<(meta|link)\b[^>]*\bdata-rh="true"[^>]*>/gi, (tag) => {
    const k = tag.match(/\b(?:name|property|rel)="([^"]+)"/i);
    if (k) helmetKeys.add(k[1].toLowerCase());
    return tag;
  });
  html = html.replace(/<(meta|link)\b(?![^>]*\bdata-rh=)[^>]*>/gi, (tag) => {
    const k = tag.match(/\b(?:name|property|rel)="([^"]+)"/i);
    return k && helmetKeys.has(k[1].toLowerCase()) && !/rel="(icon|apple-touch-icon|manifest|stylesheet|preconnect|preload)"/i.test(tag) ? '' : tag;
  });

  html = html.replace(/<div id="root"/i, '<div id="root" data-prerendered=""');
  html = html.replace('</head>', `${HEAD_SNIPPET}</head>`);
  return html;
}

/** A page only counts as rendered if the app drew real content into #root. */
function looksRendered(html) {
  const root = html.split(/<div id="root"[^>]*>/i)[1] || '';
  return /<main\b/i.test(root) && root.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().length > 300;
}

async function main() {
  if (process.env.SKIP_PRERENDER) { console.log('[prerender] SKIP_PRERENDER set, skipping.'); return; }
  const browser = BROWSERS.find((p) => fs.existsSync(p));
  if (!browser) {
    console.warn('[prerender] No Chrome/Edge found (set CHROME_PATH). Skipping; the site still works.');
    return;
  }
  if (!fs.existsSync(path.join(BUILD_DIR, 'index.html'))) {
    console.warn('[prerender] build/index.html not found, skipping.');
    return;
  }

  const pages = ['index.html'];
  const projectDir = path.join(BUILD_DIR, 'project');
  if (fs.existsSync(projectDir)) {
    fs.readdirSync(projectDir).forEach((id) => {
      if (fs.existsSync(path.join(projectDir, id, 'index.html'))) pages.push(path.join('project', id, 'index.html'));
    });
  }

  const originals = new Map(pages.map((p) => [path.normalize(p), fs.readFileSync(path.join(BUILD_DIR, p), 'utf8')]));
  const server = await startServer(originals);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const started = Date.now();
  console.log(`[prerender] Rendering ${pages.length} page(s) with ${CONCURRENCY} browser(s)…`);

  let done = 0;
  const failed = [];
  const queue = [...pages];
  const worker = async () => {
    while (queue.length) {
      const page = queue.shift();
      const route = page.replace(/\\/g, '/').replace(/index\.html$/, '');
      try {
        // eslint-disable-next-line no-await-in-loop
        const html = finish(await dumpDom(browser, `${origin}${BASE}/${route}`));
        if (!looksRendered(html)) throw new Error('page came out empty');
        fs.writeFileSync(path.join(BUILD_DIR, page), html, 'utf8');
      } catch (error) {
        failed.push(`${route || '/'} (${error.message.split('\n')[0]})`);
      }
      done += 1;
      if (done % 10 === 0 || done === pages.length) console.log(`[prerender] ${done}/${pages.length}`);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  server.close();

  const secs = Math.round((Date.now() - started) / 1000);
  console.log(`[prerender] Saved ${pages.length - failed.length}/${pages.length} page(s) in ${secs}s.`);
  if (failed.length) console.warn(`[prerender] Left as-is (still work, just not prerendered):\n  ${failed.join('\n  ')}`);
}

main().catch((error) => {
  console.warn(`[prerender] Skipped: ${error.message}`);
});
