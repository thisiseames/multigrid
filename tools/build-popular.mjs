// Makes popular.json for the Home "Popular on [service]" row: JustWatch's most popular
// Movies and Shows in the US for Netflix, Prime Video, Disney+, Max, Hulu, Apple TV+ and
// Paramount+. No key; JustWatch is unofficial, so if it stops answering the old lists stay.
// Run daily by .github/workflows/catalog.yml.   node tools/build-popular.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { POPULAR_QUERIES, POPULAR_SERVICES, parsePopularAnswer, popularIcon } from './popular-rows.mjs';

const FILE = new URL('../popular.json', import.meta.url);
const JUSTWATCH = 'https://apis.justwatch.com/graphql';
const UA = 'MULTIGRID-popular/1.0 (personal TV app; github.com/thisiseames/multigrid)';
const COUNTRY = 'US';
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

const question = (type) => `query($country: Country!, $language: Language!) {
  popularTitles(country: $country, first: 20, filter: { packages: ["__PACKAGE__"], objectTypes: [${type}] }) {
    edges { node {
      objectType
      ... on MovieOrShow {
        content(country: $country, language: $language) {
          title
          originalReleaseYear
          shortDescription
          posterUrl
          backdrops { backdropUrl }
          scoring { imdbScore imdbVotes tomatoMeter certifiedFresh }
        }
      }
    } }
  }
}`;

async function ask(pkg, type) {
  const query = question(type).replace('__PACKAGE__', pkg);
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(JUSTWATCH, {
        method: 'POST',
        headers: { 'User-Agent': UA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: { country: COUNTRY, language: 'en' } }),
        signal: AbortSignal.timeout(30000),
      });
      if (response.ok) return response.json();
      console.warn(`JustWatch answered ${response.status} for ${pkg} ${type}`);
    } catch (error) {
      console.warn(`${pkg} ${type}: ${error.message}`);
    }
    await pause(1500 * attempt);
  }
  return null;
}

const previous = (() => {
  try {
    const data = JSON.parse(readFileSync(FILE, 'utf8'));
    const map = new Map();
    for (const provider of Array.isArray(data?.providers) ? data.providers : []) {
      if (provider?.id) map.set(provider.id, provider);
    }
    return map;
  } catch {
    return new Map();
  }
})();

const providers = [];
let fresh = 0;
for (const service of POPULAR_SERVICES) {
  const old = previous.get(service.id) ?? {};
  const lists = {};
  for (const query of POPULAR_QUERIES) {
    const answer = await ask(service.package, query.type);
    const found = parsePopularAnswer(answer, query.id);
    if (found.length) {
      lists[query.id] = found;
      fresh += 1;
    } else if (Array.isArray(old[query.id]) && old[query.id].length) {
      lists[query.id] = old[query.id];
    } else {
      lists[query.id] = [];
    }
    await pause(300);
  }
  providers.push({
    id: service.id,
    name: service.name,
    icon: popularIcon(service.icon),
    movies: lists.movies,
    shows: lists.shows,
  });
}

if (fresh === 0) {
  console.error('JustWatch sent no fresh popular titles; popular.json was left as it was.');
  process.exit(0);
}

writeFileSync(FILE, `${JSON.stringify({ updated: Math.floor(Date.now() / 1000), country: COUNTRY.toLowerCase(), providers })}\n`);
console.log(`popular.json: ${providers.length} services (${fresh} fresh lists), country ${COUNTRY}.`);
for (const provider of providers) {
  console.log(`  ${provider.name}: ${provider.movies.length} movies, ${provider.shows.length} shows`);
}
