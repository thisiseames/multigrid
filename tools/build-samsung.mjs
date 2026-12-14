// Builds samsung-channels.json: Samsung TV Plus Canada's 293 channels, each resolved
// from its jmp2.uk short link to the direct HLS stream and play-tested with CORS.
//   node tools/build-samsung.mjs
// Run by .github/workflows/channels.yml. If nothing passes, the last file stays.

import { writeFileSync } from 'node:fs';
import { parseSamsungPlaylist, SAMSUNG_PLAYLIST } from '../src/samsung.js';

const OUT = new URL('../samsung-channels.json', import.meta.url);
const CONCURRENCY = 12;
const TIMEOUT = 12000;
const CATEGORY_ORDER = ['News', 'Sports', 'Entertainment', 'Movies', 'Kids', 'Documentary', 'Music', 'General'];

const abs = (base, value) => { try { return new URL(value, base).href; } catch { return ''; } };

/** The short link's final manifest, with Samsung's required ad parameters. */
async function finalUrl(url) {
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.apple.mpegurl,*/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT),
    });
    return response.url || url;
  } catch {
    return url;
  }
}

/** The manifest, its first variant and first segment must answer and allow CORS. */
async function plays(url) {
  try {
    const headers = { Origin: 'https://multigrid.club', Accept: 'application/vnd.apple.mpegurl,*/*' };
    const first = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT) });
    if (!first.ok || !first.headers.get('access-control-allow-origin')) return false;
    let text = await first.text();
    if (!text.includes('#EXTM3U')) return false;
    let base = first.url || url;
    if (text.includes('#EXT-X-STREAM-INF')) {
      const variant = text.split(/\r?\n/).find((line) => line && !line.startsWith('#'));
      if (!variant) return false;
      const next = await fetch(abs(base, variant.trim()), { headers, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT) });
      if (!next.ok || !next.headers.get('access-control-allow-origin')) return false;
      text = await next.text();
      base = next.url || base;
    }
    const segment = text.split(/\r?\n/).find((line) => line && !line.startsWith('#'));
    if (!segment) return false;
    const media = await fetch(abs(base, segment.trim()), {
      headers: { Origin: 'https://multigrid.club', Range: 'bytes=0-1' },
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT),
    });
    return media.ok && Boolean(media.headers.get('access-control-allow-origin'));
  } catch {
    return false;
  }
}

async function mapLimit(items, limit, work) {
  const out = new Array(items.length);
  let at = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (at < items.length) {
      const index = at++;
      out[index] = await work(items[index], index);
    }
  });
  await Promise.all(workers);
  return out;
}

const response = await fetch(SAMSUNG_PLAYLIST, { cache: 'no-store', signal: AbortSignal.timeout(25000) });
if (!response.ok) throw new Error(`Samsung playlist answered ${response.status}.`);
const listed = parseSamsungPlaylist(await response.text());
console.log(`${listed.length} Samsung channels listed; resolving and probing…`);

let done = 0;
const checked = await mapLimit(listed, CONCURRENCY, async (item) => {
  const url = await finalUrl(item.url);
  const ok = await plays(url);
  done += 1;
  if (done % 25 === 0) console.log(`  ${done}/${listed.length}`);
  return ok ? { ...item, url } : null;
});

const seen = new Set();
const channels = checked.filter(Boolean).filter((item) => {
  if (seen.has(item.url)) return false;
  seen.add(item.url);
  return true;
}).sort((a, b) => (CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category))
  || a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));

if (!channels.length) {
  console.error('No Samsung channels passed; samsung-channels.json was left as it was.');
  process.exit(0);
}
writeFileSync(OUT, JSON.stringify({ updated: Math.floor(Date.now() / 1000), channels }));
console.log(`samsung-channels.json: ${channels.length} working channels out of ${listed.length}.`);
for (const category of CATEGORY_ORDER) {
  const count = channels.filter((item) => item.category === category).length;
  if (count) console.log(`  ${category}: ${count}`);
}
