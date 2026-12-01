// Music in this episode (series X-Ray): the songs Tunefind lists for an episode, read through the
// free r.jina.ai reader (Tunefind has no open API). Here without the page so it can be tested:
// addresses, the season page's episode list, and an episode page's songs with their scene line.
// Plan and hand-off notes: notes/plans/episode-music.md.

export const READER = 'https://r.jina.ai/';
const TUNEFIND = 'https://www.tunefind.com/show/';

/** Tunefind's address name for a show: "The West Wing" → "the-west-wing". */
export function showSlug(name) {
  return String(name || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * Tunefind's possible addresses for a film, in the order to try: name + year, the year before (it files
 * some films under their premiere year: Challengers is challengers-2023), then name + year + "-us".
 */
export function filmSlugs(name, year) {
  const slug = showSlug(name);
  if (!slug) return [];
  if (!year) return [slug];
  return [...new Set([`${slug}-${year}`, `${slug}-${year - 1}`, `${slug}-${year}-us`])];
}
export const filmUrl = (slug) => `${READER}https://www.tunefind.com/movie/${slug}`;

export const seasonUrl = (slug, season) => `${READER}${TUNEFIND}${slug}/season-${season}`;
export const episodeUrl = (page) => `${READER}${page}`;

/** True when the reader returned Tunefind's "404!" page (the show isn't there by that name). */
export const isMissing = (text) => /^#\s*404!/m.test(String(text || '')) || !String(text || '').includes('tunefind');

/** The season page's episodes: [{ number, name, tracks, page }], in order. */
export function parseSeason(text, slug, season) {
  const episodes = [];
  const pattern = new RegExp(`^####\\s*\\[E(\\d+)\\s*\\|\\s*(.+?)\\s+(\\d+)\\s+Tracks?\\b.*\\]\\((https://www\\.tunefind\\.com/show/${slug}/season-${season}/\\d+)\\)`, 'gm');
  for (const match of String(text || '').matchAll(pattern)) {
    episodes.push({ number: Number(match[1]), name: match[2].trim(), tracks: Number(match[3]), page: match[4] });
  }
  return episodes.sort((a, b) => a.number - b.number);
}

const SERVICES = /^(Bandcamp|Amazon Music|Apple Music|Spotify|YouTube|Deezer|Tidal|Pandora|SoundCloud|More info|Yes No|Like|Share|Confirm|Edit)$/i;

/**
 * An episode page's songs: [{ title, artist, scene }], in order. Only the episode's own list (from
 * its title to "Music Details"); "Popular Songs" and the rest of the page are left out.
 */
export function parseEpisodeSongs(text) {
  const all = String(text || '');
  // An episode page starts at "# [Season 1] | E1 | …"; a film page at "# Dune: Part Two Soundtrack".
  const start = all.search(/^#\s*(\[Season|.+Soundtrack\s*$)/m);
  if (start < 0) return [];
  const endAt = all.slice(start).search(/^##\s*Music Details/m);
  const body = endAt < 0 ? all.slice(start) : all.slice(start, start + endAt);
  const songs = [];
  for (const block of body.split(/^Play Preview\s*$/m).slice(1)) {
    const title = block.match(/^\[([^\]]+)\]\(https:\/\/www\.tunefind\.com\/song\/[^)]+\)/m)?.[1];
    if (!title) continue;
    const artists = [...block.matchAll(/^\[([^\]]+)\]\(https:\/\/www\.tunefind\.com\/artist\/[^)]+\)/gm)].map((match) => match[1].replace(/[\s,]+$/, '').trim()).filter(Boolean);
    // The scene line is the first plain line after the song's "Change Order" link.
    let scene = '';
    const after = block.split(/\[Change Order\]\([^)]*\)/)[1] || '';
    for (const raw of after.split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      if (/^Heard this in the episode\?/i.test(line) || line.startsWith('[') || line.startsWith('*') || SERVICES.test(line)) break;
      scene = line.replace(/\s+/g, ' ');
      break;
    }
    songs.push({ title: title.trim(), artist: artists.join(', '), scene });
  }
  return songs;
}

/** A YouTube search, read through the same reader (YouTube's page can't be read by a browser directly). */
export const youtubeSearchUrl = (song) => `${READER}https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.title} ${song.artist}`)}`;

const words = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((word) => word.length > 1);
const NOT_THE_SONG = /\b(mix|live|cover|karaoke|instrumental|reaction|remix|sped up|slowed|8d|nightcore|tutorial|lesson|piano version|guitar)\b/i;

/**
 * The song's video from a YouTube search page: the first result whose title names the song and the
 * artist and isn't a mix, live take, cover or reaction; an "Official" one wins. '' when none fits.
 */
export function pickSearchVideo(text, song) {
  const want = words(song.title);
  const by = words(String(song.artist || '').split(/,| & | feat\.? | ft\.? /i)[0]);
  const seen = new Set();
  const fits = [];
  for (const match of String(text || '').matchAll(/\[([^\]]{3,160})\]\(https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/g)) {
    const [, label, id] = match;
    const have = new Set(words(label));
    if (seen.has(id) || NOT_THE_SONG.test(label) || !want.every((word) => have.has(word)) || !by.every((word) => have.has(word))) continue;
    seen.add(id);
    fits.push({ id, official: /official/i.test(label) });
  }
  return (fits.find((fit) => fit.official) || fits[0])?.id || '';
}

/**
 * Only the songs heard in the episode: a Tunefind episode page also lists the show's score and popular songs from
 * other episodes (TWD's lists ~40 Bear McCreary tracks, incl. one named after a later character). Songs with a scene
 * line are the episode's; with none at all, songs by any artist listed 4+ times (the composer) are left out. Max 12.
 */
export function episodeOnly(songs, max = 12) {
  const list = Array.isArray(songs) ? songs : [];
  const placed = list.filter((song) => song?.scene);
  if (placed.length) return placed.slice(0, max);
  const counts = new Map();
  for (const song of list) counts.set(song.artist, (counts.get(song.artist) || 0) + 1);
  return list.filter((song) => (counts.get(song.artist) || 0) < 4).slice(0, max);
}
