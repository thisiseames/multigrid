// Builds roku-channels.json: The Roku Channel's 255 channels, each resolved from its
// jmp2.uk short link to the direct HLS stream and play-tested with CORS.
//   node tools/build-roku.mjs
// Run by .github/workflows/channels.yml. If nothing passes, the last file stays.

import { writeFileSync } from 'node:fs';
import { parseRokuPlaylist } from '../src/channels.js';
import { finalUrl, mapLimit, plays } from './fast-check.mjs';

const OUT = new URL('../roku-channels.json', import.meta.url);
const PLAYLIST = 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/roku_all.m3u';
const CONCURRENCY = 12;
const CATEGORY_ORDER = ['News', 'Sports', 'Entertainment', 'Movies', 'Kids', 'Documentary', 'Music', 'General'];

const response = await fetch(PLAYLIST, { cache: 'no-store', signal: AbortSignal.timeout(25000) });
if (!response.ok) throw new Error(`Roku playlist answered ${response.status}.`);
const listed = parseRokuPlaylist(await response.text());
console.log(`${listed.length} Roku channels listed; resolving and probing…`);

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
  if (seen.has(item.channelId)) return false;
  seen.add(item.channelId);
  return true;
}).sort((a, b) => (CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category))
  || a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));

if (!channels.length) {
  console.error('No Roku channels passed; roku-channels.json was left as it was.');
  process.exit(0);
}
writeFileSync(OUT, JSON.stringify({ updated: Math.floor(Date.now() / 1000), channels }));
console.log(`roku-channels.json: ${channels.length} working channels out of ${listed.length}.`);
for (const category of CATEGORY_ORDER) {
  const count = channels.filter((item) => item.category === category).length;
  if (count) console.log(`  ${category}: ${count}`);
}
