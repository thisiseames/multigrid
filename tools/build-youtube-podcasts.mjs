// Makes youtube-podcasts.json for the podcast directory: YouTube's public Popular podcasts page
// for Canada (100 ranked shows) and each show's latest 15 episodes from its playlist RSS feed.
// No key or account. The page and feeds have no CORS headers, so this hourly job caches them.
//   node tools/build-youtube-podcasts.mjs

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseYouTubePlaylistFeed, parseYouTubePopularPodcasts } from '../src/podcasts.js';

const PAGE_URL = 'https://www.youtube.com/podcasts/popularshows?gl=CA&hl=en';
const OUT = new URL('../youtube-podcasts.json', import.meta.url);
const BROWSER = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const clean = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

async function getText(url, tries = 2) {
  let last;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': BROWSER, 'Accept-Language': 'en-US,en;q=0.9' },
        redirect: 'follow',
        signal: AbortSignal.timeout(45000),
      });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return await response.text();
    } catch (error) {
      last = error;
      if (attempt < tries) await pause(1200);
    }
  }
  throw last;
}

const previous = (() => {
  try {
    const data = JSON.parse(readFileSync(OUT, 'utf8'));
    return data && Array.isArray(data.shows) ? data : null;
  } catch {
    return null;
  }
})();
const previousEpisodes = new Map();
for (const show of previous?.shows ?? []) {
  if (show?.id && Array.isArray(show.episodes) && show.episodes.length) previousEpisodes.set(show.id, show.episodes);
}

let shows = [];
try {
  const html = await getText(PAGE_URL);
  shows = parseYouTubePopularPodcasts(html);
} catch (error) {
  console.error(`YouTube popular podcasts page failed: ${error.message}`);
}
if (!shows.length) {
  console.error('YouTube sent no Popular podcasts; youtube-podcasts.json was left as it was.');
  process.exit(0);
}

const episodes = new Map();
let next = 0;
let failed = 0;
const worker = async () => {
  while (next < shows.length) {
    const show = shows[next++];
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(show.id)}`;
    const list = await getText(feedUrl).then(parseYouTubePlaylistFeed).catch(() => []);
    if (list.length) episodes.set(show.id, list);
    else {
      failed += 1;
      if (previousEpisodes.has(show.id)) episodes.set(show.id, previousEpisodes.get(show.id));
    }
  }
};
await Promise.all(Array.from({ length: Math.min(4, shows.length) }, worker));

const updated = Date.now();
const result = {
  updated,
  region: 'ca',
  shows: shows.map((show, index) => ({
    ...show,
    rank: index + 1,
    channel: clean(show.channel),
    updatedLabel: clean(show.updatedLabel),
    episodes: episodes.get(show.id) || [],
  })),
};
const same = previous
  && previous.region === result.region
  && JSON.stringify(previous.shows) === JSON.stringify(result.shows);
if (same) {
  console.log(`youtube-podcasts.json is unchanged (${result.shows.length} shows).`);
  process.exit(0);
}
writeFileSync(OUT, `${JSON.stringify(result, null, 2)}\n`);
const episodeTotal = result.shows.reduce((sum, show) => sum + show.episodes.length, 0);
console.log(`youtube-podcasts.json: ${result.shows.length} shows, ${episodeTotal} episodes${failed ? ` (${failed} feeds kept previous/empty)` : ''}.`);
for (const show of result.shows.slice(0, 5)) {
  console.log(`  ${show.rank}. ${show.name} — ${show.channel} — ${show.updatedLabel} — ${show.episodeCount} episodes — ${show.episodes.length} recent`);
}
