// Music X-Ray: who made the song playing, what it samples, what sampled it. From MusicBrainz (free,
// no key, open to browsers; about 1 request a second per address). Here without the page so it can
// be tested: addresses, picking the right copy of a song, and reading credits, writers and samples.
// Plan and hand-off notes: notes/plans/music-xray.md.

export const MB = 'https://musicbrainz.org/ws/2';
/** MusicBrainz allows about one request a second per address; a little more, to be safe. */
export const MB_GAP = 1100;

const quote = (text) => `"${String(text).replace(/["\\]/g, ' ').trim()}"`;
export const searchUrl = ({ title, artist }) => `${MB}/recording?query=${encodeURIComponent(`recording:${quote(title)} AND artist:${quote(artist)}`)}&fmt=json&limit=15`;
export const recordingUrl = (id) => `${MB}/recording/${id}?inc=artist-credits+recording-rels+artist-rels+work-rels+url-rels+releases&fmt=json`;
export const workUrl = (id) => `${MB}/work/${id}?inc=artist-rels+url-rels&fmt=json`;
export const linksUrl = (id) => `${MB}/recording/${id}?inc=artist-credits+url-rels&fmt=json`;
export const mbPage = (id) => `https://musicbrainz.org/recording/${id}`;

const norm = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const creditName = (credit) => (credit ?? []).map((part) => `${part.name || part.artist?.name || ''}${part.joinphrase || ''}`).join('').trim();

/**
 * The copies of a song in a search answer, best first: the same title, on this album (when known),
 * closest to the playing length, by MusicBrainz's own score. Live versions and compilations drop.
 */
export function rankRecordings(answer, { title, album = '', length = 0 } = {}) {
  const want = norm(title);
  const onAlbum = norm(album);
  return (answer?.recordings ?? [])
    .filter((rec) => norm(rec.title) === want || norm(rec.title).startsWith(`${want} `))
    .map((rec) => {
      const releases = rec.releases ?? [];
      const albumMatch = onAlbum && releases.some((release) => norm(release.title) === onAlbum) ? 1 : 0;
      const live = releases.length && releases.every((release) => (release['release-group']?.['secondary-types'] ?? []).some((type) => /live|compilation|mixtape|dj-mix/i.test(type))) ? 1 : 0;
      const off = rec.length && length ? Math.abs(rec.length / 1000 - length) : 30;
      return { id: rec.id, score: (rec.score ?? 0) + albumMatch * 100 - live * 80 - Math.min(off, 60) * 2, length: rec.length ? rec.length / 1000 : 0 };
    })
    .sort((a, b) => b.score - a.score)
    .map(({ id, length: seconds }) => ({ id, length: seconds }));
}

// The order roles show in, and the name each shows under.
const ROLES = [
  ['producer', 'Producers'], ['writer', 'Writers'], ['featuring', 'Featuring'], ['mix', 'Mixing'],
  ['engineer', 'Engineering'], ['recording', 'Recording'], ['programming', 'Programming'],
  ['arranger', 'Arrangement'], ['instrument', 'Instruments'], ['vocal', 'Vocals'],
];
const ROLE_OF = { composer: 'writer', lyricist: 'writer', writer: 'writer', 'audio': 'engineer', mastering: 'engineer', 'sound': 'engineer' };

/** Credits from a recording (and its work, for writers): [{ role, names: [...] }] in ROLES order. */
export function creditsOf(recording, work = null) {
  const groups = new Map();
  const add = (type, name) => {
    const role = ROLE_OF[type] || type;
    if (!name || !ROLES.some(([key]) => key === role)) return;
    const list = groups.get(role) ?? [];
    if (!list.includes(name)) list.push(name);
    groups.set(role, list);
  };
  for (const rel of recording?.relations ?? []) if (rel['target-type'] === 'artist') add(rel.type, rel.artist?.name);
  for (const rel of work?.relations ?? []) if (rel['target-type'] === 'artist') add(rel.type, rel.artist?.name);
  // Featured artists are part of the song's own artist credit ("Kanye West feat. Adam Levine").
  const credit = recording?.['artist-credit'] ?? [];
  credit.forEach((part, index) => { if (index > 0 && /feat|with|ft\./i.test(credit[index - 1]?.joinphrase || '')) add('featuring', part.name || part.artist?.name); });
  return ROLES.filter(([key]) => groups.has(key)).map(([key, label]) => ({ role: label, names: groups.get(key) }));
}

/** The song's work id (where writers live), or ''. */
export const workIdOf = (recording) => (recording?.relations ?? []).find((rel) => rel['target-type'] === 'work')?.work?.id || '';

const songOf = (rec) => ({
  id: rec.id,
  title: rec.title,
  artist: creditName(rec['artist-credit']) || '',
  year: Number(String(rec['first-release-date'] || '').slice(0, 4)) || 0,
});

/** Songs this one samples: [{ id, title, artist, year }], once each. */
export function samplesOf(recording) {
  const seen = new Set();
  return (recording?.relations ?? [])
    .filter((rel) => rel.type === 'samples material' && rel.direction === 'forward' && rel.recording?.id)
    .map((rel) => songOf(rel.recording))
    .filter((song) => { const key = norm(`${song.title}|${song.artist}`); if (seen.has(key)) return false; seen.add(key); return true; });
}

/**
 * Songs that sampled this one. MusicBrainz lists many bootlegs and mashups, so songs by artists you
 * follow in Music come first; { mine: [...], others: count }.
 */
export function sampledByOf(recording, myArtists = []) {
  const mine = new Set(myArtists.map(norm));
  const seen = new Set();
  const all = (recording?.relations ?? [])
    .filter((rel) => rel.type === 'samples material' && rel.direction === 'backward' && rel.recording?.id)
    .map((rel) => songOf(rel.recording))
    .filter((song) => { const key = norm(`${song.title}|${song.artist}`); if (seen.has(key)) return false; seen.add(key); return true; });
  const yours = all.filter((song) => [...mine].some((name) => name && norm(song.artist).includes(name)));
  return { mine: yours.slice(0, 6), others: all.length - yours.length };
}

/** A YouTube video id from a recording's links (YouTube or YouTube Music), or ''. */
export function playableOf(recording) {
  for (const rel of recording?.relations ?? []) {
    const url = rel.url?.resource || '';
    const id = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/)?.[1];
    if (id) return id;
  }
  return '';
}

/** The album's first release year from the recording's releases on that album, or 0. */
export function albumYear(recording, album = '') {
  const want = norm(album);
  const years = (recording?.releases ?? [])
    .filter((release) => !want || norm(release.title) === want)
    .map((release) => Number(String(release.date || '').slice(0, 4)))
    .filter((year) => year > 1900);
  return years.length ? Math.min(...years) : 0;
}

/** Wikipedia's summary is the album only if its description says so ("2007 studio album by …"). */
export const isAlbumSummary = (summary) => /\balbum\b|\bmixtape\b|\bEP\b/i.test(String(summary?.description || ''));

/** The Wikidata item ("Q1192489") a MusicBrainz work or recording links to, or ''. Song trivia (notes/plans/song-trivia.md). */
export const wikidataIdOf = (entity) => String((entity?.relations ?? []).find((rel) => rel?.type === 'wikidata')?.url?.resource || '').match(/\/(Q\d+)$/)?.[1] || '';
/** Wikidata: an item's English Wikipedia page. */
export const enwikiUrl = (qid) => `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(qid)}&props=sitelinks&sitefilter=enwiki&format=json&origin=*`;
export const enwikiOf = (answer, qid) => answer?.entities?.[qid]?.sitelinks?.enwiki?.title || '';
/** A Wikipedia summary that is a song (or single) by this artist — a title guess is only kept when it is. */
export function isSongSummary(summary, artist) {
  const text = `${summary?.description || ''} ${summary?.extract || ''}`.toLowerCase();
  const who = String(artist || '').toLowerCase().replace(/^the /, '').trim();
  return /\b(song|single)\b/.test(String(summary?.description || '').toLowerCase()) && Boolean(who) && text.includes(who);
}
