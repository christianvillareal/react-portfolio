// Total number of published projects in Contentful.
// Uses a plain `limit=0` request (returns only the total) so the hero doesn't
// pull in the Contentful SDK. The last value is cached for instant repeat visits.
const SPACE = '7wddt967mgfr';
const TOKEN = 'HDc3S_flilPqMp3DMm0LTOMpUWIhlDnLdjeTn8nyekY';
const URL = `https://cdn.contentful.com/spaces/${SPACE}/environments/master/entries?content_type=cvProjects&limit=0&access_token=${TOKEN}`;
const CACHE_KEY = 'cv:projectCount';

export function cachedProjectCount() {
  try {
    const n = parseInt(localStorage.getItem(CACHE_KEY), 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export async function fetchProjectCount() {
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`Contentful ${res.status}`);
  const { total } = await res.json();
  if (typeof total !== 'number') throw new Error('Contentful returned no total');
  try { localStorage.setItem(CACHE_KEY, String(total)); } catch { /* storage blocked */ }
  return total;
}
