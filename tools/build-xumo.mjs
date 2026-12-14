// Builds xumo-channels.json: Xumo Play's US live channels, each with its direct HLS
// address and play-tested with CORS.
//   node tools/build-xumo.mjs
// Run by .github/workflows/channels.yml. If nothing passes, the last file stays.

import { writeFileSync } from 'node:fs';
import { parseXumoPlaylist } from '../src/channels.js';
import { mapLimit, plays } from './fast-check.mjs';

const OUT = new URL('../xumo-channels.json', import.meta.url);
const PLAYLIST = 'https://raw.githubusercontent.com/BuddyChewChew/xumo-playlist-generator/refs/heads/main/playlists/xumo_playlist.m3u';
const CONCURRENCY = 12;
const CATEGORY_ORDER = ['News', 'Sports', 'Entertainment', 'Movies', 'Kids', 'Documentary', 'Music', 'General'];

const response = await fetch(PLAYLIST, { cache: 'no-store', signal: AbortSignal.timeout(25000) });
if (!response.ok) throw new Error(`Xumo playlist answered ${response.status}.`);
const listed = parseXumoPlaylist(await response.text());
console.log(`${listed.length} Xumo channels listed; probing…`);

let done = 0;
const checked = await mapLimit(listed, CONCURRENCY, async (item) => {
  const ok = await plays(item.url);
  done += 1;
  if (done % 50 === 0) console.log(`  ${done}/${listed.length}`);
  return ok ? item : null;
});

const seen = new Set();
const channels = checked.filter(Boolean).filter((item) => {
  if (seen.has(item.channelId)) return false;
  seen.add(item.channelId);
  return true;
}).sort((a, b) => (CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category))
  || a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));

if (!channels.length) {
  console.error('No Xumo channels passed; xumo-channels.json was left as it was.');
  process.exit(0);
}
writeFileSync(OUT, JSON.stringify({ updated: Math.floor(Date.now() / 1000), channels }));
console.log(`xumo-channels.json: ${channels.length} working channels out of ${listed.length}.`);
for (const category of CATEGORY_ORDER) {
  const count = channels.filter((item) => item.category === category).length;
  if (count) console.log(`  ${category}: ${count}`);
}
