// Builds plex-channels.json: Plex TV's 465 Canadian channels, each with its tokenised
// stream address and a browser-equivalent play test.
//   node tools/build-plex.mjs
// Run by .github/workflows/channels.yml. If nothing passes, the last file stays.

import { writeFileSync } from 'node:fs';
import { parsePlexPlaylist } from '../src/channels.js';
import { mapLimit, plays } from './fast-check.mjs';

const OUT = new URL('../plex-channels.json', import.meta.url);
const PLAYLIST = 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/plex_ca.m3u';
const CONCURRENCY = 4;
const TOKEN_BATCH = 30;
const CATEGORY_ORDER = ['News', 'Sports', 'Entertainment', 'Movies', 'Kids', 'Documentary', 'Music', 'General'];

/** Plex rate-limits a token after a burst; a fresh anonymous token per batch avoids it. */
async function plexToken() {
  try {
    const clientId = crypto.randomUUID().replaceAll('-', '');
    const headers = {
      Accept: 'application/json',
      'User-Agent': 'Mozilla/5.0',
      'X-Plex-Product': 'Plex Web',
      'X-Plex-Version': '4.150.0',
      'X-Plex-Client-Identifier': clientId,
      'X-Plex-Platform': 'Web',
    };
    const params = new URLSearchParams({ 'X-Plex-Product': 'Plex Web', 'X-Plex-Client-Identifier': clientId });
    const response = await fetch(`https://clients.plex.tv/api/v2/users/anonymous?${params}`, {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return '';
    return (await response.json())?.authToken || '';
  } catch {
    return '';
  }
}

const response = await fetch(PLAYLIST, { cache: 'no-store', signal: AbortSignal.timeout(25000) });
if (!response.ok) throw new Error(`Plex playlist answered ${response.status}.`);
const listed = parsePlexPlaylist(await response.text());
console.log(`${listed.length} Plex channels listed; getting tokens and probing…`);

const tokens = [];
for (let index = 0; index < listed.length; index += TOKEN_BATCH) {
  tokens.push(await plexToken());
}
console.log(`  ${tokens.filter(Boolean).length}/${tokens.length} anonymous tokens ready`);

let done = 0;
const checked = await mapLimit(listed, CONCURRENCY, async (item, index) => {
  const token = tokens[Math.floor(index / TOKEN_BATCH)] || '';
  let url = item.url;
  if (token) {
    const next = new URL(item.url);
    next.searchParams.set('X-Plex-Token', token);
    url = next.href;
  }
  const ok = await plays(url);
  done += 1;
  if (done % 25 === 0) console.log(`  ${done}/${listed.length}`);
  return ok ? { ...item, url } : null;
});

const seen = new Set();
const channels = checked.filter(Boolean).filter((item) => {
  if (seen.has(item.channelId)) return false;
  seen.add(item.channelId);
  return true;
}).sort((a, b) => (CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category))
  || a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));

if (!channels.length) {
  console.error('No Plex channels passed; plex-channels.json was left as it was.');
  process.exit(0);
}
writeFileSync(OUT, JSON.stringify({ updated: Math.floor(Date.now() / 1000), channels }));
console.log(`plex-channels.json: ${channels.length} working channels out of ${listed.length}.`);
for (const category of CATEGORY_ORDER) {
  const count = channels.filter((item) => item.category === category).length;
  if (count) console.log(`  ${category}: ${count}`);
}
