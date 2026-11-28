// Builds similar.json: up to five "More like this" rows for every Series favourite, and for every film
// MULTIGRID shows (the Multigrid Ten catalogue, the Top 10s, the IMDb/RT lists, Today's movies), from
// JustWatch's public GraphQL API (servers only: it refuses browsers). Runs in guide.yml; each title is
// checked about weekly.
// Free, no key. Job-owned output; never hand-edit it.
// Usage: node tools/build-similar.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { titleKey } from '../src/for-you.js';
import { parseSimilar } from '../src/similar.js';

const OUT = 'similar.json';
const WEEK = 7 * 24 * 3600 * 1000;
const PER_RUN = Number(process.env.SIMILAR_PER_RUN || 48);
const FILMS_PER_RUN = Number(process.env.SIMILAR_FILMS_PER_RUN || 60);
const UA = 'MULTIGRID-similar/1.0 (personal TV app; github.com/thisiseames/multigrid)';
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const read = (file) => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; } };

const QUERY = `query($country: Country!, $language: Language!, $query: String!) {
  searchTitles(source: "multigrid", country: $country, first: 1, filter: { searchQuery: $query, objectTypes: [TYPES] }) {
    edges { node { ... on MovieOrShow {
      content(country: $country, language: $language) { title originalReleaseYear genres { shortName } }
      similarTitles(country: $country, limit: 10) {
        objectType
        content(country: $country, language: $language) {
          title
          originalReleaseYear
          shortDescription
          backdrops { backdropUrl }
          genres { shortName }
          scoring { imdbScore imdbVotes tomatoMeter certifiedFresh }
        }
      }
    } } }
  }
}`;

async function justWatch(name, kind = 'show', year = 0) {
  const response = await fetch('https://apis.justwatch.com/graphql', {
    method: 'POST',
    headers: { 'User-Agent': UA, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY.replace('TYPES', kind === 'film' ? 'MOVIE' : 'SHOW'), variables: { country: 'CA', language: 'en', query: name } }),
    signal: AbortSignal.timeout?.(20000),
  });
  if (!response.ok) throw new Error(`JustWatch answered ${response.status}`);
  const data = await response.json();
  const node = data?.data?.searchTitles?.edges?.[0]?.node;
  if (!node) return null;
  // A film of the same name from another year is a different film.
  if (kind === 'film' && year && node.content?.originalReleaseYear && Math.abs(node.content.originalReleaseYear - year) > 1) return null;
  const genres = (node.content?.genres ?? []).map((genre) => genre?.shortName).filter(Boolean);
  const items = parseSimilar(node.similarTitles, { title: name, kind, seedGenres: genres, limit: 5 });
  return { name: node.content?.title || name, items };
}

const favorites = () => (read('notes/setup-data.json')?.favorites ?? [])
  .filter((item) => String(item.folder || '').toUpperCase() === 'SERIES' && /atlantic\.bz\/watch/.test(item.link || ''))
  .map((item) => ({ name: String(item.name || '').trim(), input: item.link }))
  .filter((item) => item.name);

/** Every film MULTIGRID shows anywhere: { name, year }. */
function films() {
  const list = [];
  const add = (name, year) => { if (name && !list.some((item) => titleKey(item.name) === titleKey(name))) list.push({ name: String(name).trim(), year: Number(year) || 0 }); };
  for (const item of read('catalog.json')?.titles ?? []) if (item.kind === 'film') add(item.title, item.year);
  for (const chart of read('top10.json')?.charts ?? []) for (const entry of chart.entries ?? []) if (/movie|film/.test(entry.kind || '')) add(entry.title, entry.year);
  for (const group of read('lists.json')?.lists ?? []) for (const entry of group.entries ?? []) if (entry.kind === 'film') add(entry.title, entry.year);
  for (const item of read('movies.json')?.items ?? []) add(item.title, String(item.date || '').slice(0, 4));
  return list;
}

const now = Date.now();
const stopAt = now + 8 * 60 * 1000;
const before = read(OUT) ?? {};

/** Looks up the titles that are due (never checked, or over a week ago), oldest first. */
async function refresh(wanted, old, kind, perRun) {
  const out = { ...old };
  const due = wanted
    .filter((item) => { const known = old[titleKey(item.name)]; return !known || now - (Number(known.checked) || 0) > WEEK; })
    .sort((a, b) => (Number(old[titleKey(a.name)]?.checked) || 0) - (Number(old[titleKey(b.name)]?.checked) || 0))
    .slice(0, perRun);
  let checked = 0;
  let found = 0;
  for (const item of due) {
    if (Date.now() > stopAt) break;
    try {
      const answer = await justWatch(item.name, kind, item.year);
      if (!answer) { console.log(`similar: no JustWatch match for ${item.name}; next run`); continue; }
      out[titleKey(item.name)] = { name: answer.name, checked: now, items: answer.items };
      checked += 1;
      if (answer.items.length) found += 1;
    } catch (error) {
      console.log(`similar: ${item.name} failed (${String(error?.message || error).slice(0, 80)}); keeping the old entry`);
    }
    await sleep(250);
  }
  console.log(`similar: ${wanted.length} ${kind === 'film' ? 'films' : 'series'}, checked ${checked}, ${found} with rows`);
  return out;
}

const shows = await refresh(favorites(), before.shows ?? {}, 'show', PER_RUN);
const filmsOut = await refresh(films(), before.films ?? {}, 'film', FILMS_PER_RUN);
const next = { updated: Math.floor(now / 1000), shows, films: filmsOut };
const changed = JSON.stringify({ ...next, updated: 0 }) !== JSON.stringify({ ...before, updated: 0 }) || !existsSync(OUT);
if (changed) writeFileSync(OUT, `${JSON.stringify(next)}\n`);
console.log(`similar: ${changed ? 'saved' : 'no change'}`);
