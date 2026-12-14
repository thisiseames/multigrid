// Builds localnow-channels.json: Local Now's US live channels, each with its direct HLS
// address and play-tested with CORS.
//   node tools/build-localnow.mjs
// Run by .github/workflows/channels.yml. If nothing passes, the last file stays.

import { writeFileSync } from 'node:fs';
import { parseLocalNowPlaylist } from '../src/channels.js';
import { mapLimit, plays } from './fast-check.mjs';

const OUT = new URL('../localnow-channels.json', import.meta.url);
const PLAYLIST = 'https://raw.githubusercontent.com/BuddyChewChew/localnow-playlist-generator/refs/heads/main/localnow.m3u';
const CONCURRENCY = 12;
const CATEGORY_ORDER = ['News', 'Sports', 'Entertainment', 'Movies', 'Kids', 'Documentary', 'Music', 'General'];

const response = await fetch(PLAYLIST, { cache: 'no-store', signal: AbortSignal.timeout(25000) });
if (!response.ok) throw new Error(`Local Now playlist answered ${response.status}.`);
const listed = parseLocalNowPlaylist(await response.text());
console.log(`${listed.length} Local Now channels listed; probing…`);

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
  console.error('No Local Now channels passed; localnow-channels.json was left as it was.');
  process.exit(0);
}
writeFileSync(OUT, JSON.stringify({ updated: Math.floor(Date.now() / 1000), channels }));
console.log(`localnow-channels.json: ${channels.length} working channels out of ${listed.length}.`);
for (const category of CATEGORY_ORDER) {
  const count = channels.filter((item) => item.category === category).length;
  if (count) console.log(`  ${category}: ${count}`);
}
