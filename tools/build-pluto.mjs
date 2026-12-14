// Builds pluto-channels.json: Pluto TV Canada's channel line-up, with no stream URLs.
// Pluto's stream URLs carry a 24-hour JWT, so the player resolves a fresh one when a
// channel is opened. This file only keeps the channel id, name, logo and category.
//   node tools/build-pluto.mjs
// Run by .github/workflows/channels.yml. If Pluto answers nothing, the last file stays.

import { writeFileSync } from 'node:fs';

const OUT = new URL('../pluto-channels.json', import.meta.url);
const BOOT = 'https://boot.pluto.tv/v4/start';
const CHANNELS = 'https://service-channels.clusters.pluto.tv/v2/guide/channels?limit=1000';
const CATEGORIES = 'https://service-channels.clusters.pluto.tv/v2/guide/categories';
const CATEGORY_ORDER = ['News', 'Sports', 'Entertainment', 'Movies', 'Kids', 'Documentary', 'Music', 'General'];

const CATEGORY_RULES = [
  ['News', /news|local news/i],
  ['Sports', /sports/i],
  ['Kids', /kids/i],
  ['Movies', /movies|westerns/i],
  ['Documentary', /documentary|science/i],
  ['Music', /music/i],
  ['Entertainment', /comedy|drama|reality|crime|game|home|food|paranormal|sci-fi|fantasy|classic|daytime|talk|south park/i],
];

const categoryOf = (names) => {
  for (const [category, pattern] of CATEGORY_RULES) {
    if (names.some((name) => pattern.test(name))) return category;
  }
  return 'General';
};

async function boot() {
  const clientId = crypto.randomUUID();
  const params = new URLSearchParams({
    appName: 'web',
    appVersion: '8.0.0',
    deviceVersion: '122.0.0',
    deviceModel: 'web',
    deviceMake: 'chrome',
    deviceType: 'web',
    clientID: clientId,
    clientModelNumber: '1.0.0',
    serverSideAds: 'false',
    country: 'CA',
  });
  const response = await fetch(`${BOOT}?${params}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Pluto boot answered ${response.status}.`);
  const data = await response.json();
  if (!data?.sessionToken) throw new Error('Pluto did not return a session token.');
  return data.sessionToken;
}

const token = await boot();
const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
const [channelResponse, categoryResponse] = await Promise.all([
  fetch(CHANNELS, { headers, signal: AbortSignal.timeout(25000) }),
  fetch(CATEGORIES, { headers, signal: AbortSignal.timeout(25000) }),
]);
if (!channelResponse.ok) throw new Error(`Pluto channels answered ${channelResponse.status}.`);
if (!categoryResponse.ok) throw new Error(`Pluto categories answered ${categoryResponse.status}.`);
const channelData = (await channelResponse.json())?.data || [];
const categoryData = (await categoryResponse.json())?.data || [];
const categoryNames = new Map(categoryData.map((category) => [String(category.id), String(category.name || '')]));

const channels = channelData.map((channel) => {
  const id = String(channel.id || '');
  const name = String(channel.name || '').trim();
  if (!id || !name) return null;
  const names = (channel.categoryIDs || []).map((categoryId) => categoryNames.get(String(categoryId))).filter(Boolean);
  const group = names.find((name) => CATEGORY_RULES.some(([, pattern]) => pattern.test(name))) || names[0] || 'Pluto TV';
  const logo = (channel.images || []).find((image) => image?.type === 'colorLogoPNG')?.url
    || (channel.images || []).find((image) => image?.type === 'logo')?.url
    || '';
  return {
    name,
    channelId: id,
    tvgId: id,
    logo: /^https:\/\//i.test(logo) ? logo : '',
    group,
    category: categoryOf(names),
    country: 'Canada',
    countryCode: 'ca',
    provider: 'pluto',
    url: `pluto:${id}`,
    number: Number(channel.number) || 0,
  };
}).filter(Boolean).sort((a, b) => (CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category))
  || a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));

if (!channels.length) {
  console.error('Pluto returned no channels; pluto-channels.json was left as it was.');
  process.exit(0);
}
writeFileSync(OUT, JSON.stringify({ updated: Math.floor(Date.now() / 1000), channels }));
console.log(`pluto-channels.json: ${channels.length} channels.`);
for (const category of CATEGORY_ORDER) {
  const count = channels.filter((channel) => channel.category === category).length;
  if (count) console.log(`  ${category}: ${count}`);
}
