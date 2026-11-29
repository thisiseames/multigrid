// New from your artists (Music): new albums, EPs and singles from the artists in the MUSIC folder, and
// albums missing from their cards. From MusicBrainz (free, no key, ~1 request a second). Here without
// the page so it can be tested. Plan and hand-off notes: notes/plans/new-releases.md.

export const MB = 'https://musicbrainz.org/ws/2';
export const artistSearchUrl = (name) => `${MB}/artist?query=${encodeURIComponent(`artist:"${String(name).replace(/["\\]/g, ' ').trim()}"`)}&fmt=json&limit=5`;
export const releasesUrl = (artistId, offset = 0) => `${MB}/release-group?artist=${artistId}&type=album|single|ep&fmt=json&limit=100&offset=${offset}`;
export const coverUrl = (releaseGroupId) => `https://coverartarchive.org/release-group/${releaseGroupId}/front-250`;
export const DAY = 24 * 3600 * 1000;

const norm = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/\$/g, 's').replace(/[^a-z0-9]+/g, ' ').trim();

/** The artist that matches the name exactly (case and accents aside), best scored: its MusicBrainz id, or ''. */
export function pickArtist(answer, name) {
  const want = norm(name);
  const exact = (answer?.artists ?? []).filter((artist) => norm(artist.name) === want || (artist.aliases ?? []).some((alias) => norm(alias.name) === want));
  return exact.sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0]?.id || '';
}

/** How many more pages a release list has: the next offset, or 0 when done (at most 300 releases). */
export function nextOffset(answer, offset = 0) {
  const count = Number(answer?.['release-group-count']) || 0;
  const next = offset + 100;
  return next < count && next < 300 ? next : 0;
}

// Not the artist's own records: live albums, compilations, remixes, mixtapes, DJ mixes, soundtracks, demos.
const NOT_OWN = /live|compilation|remix|mixtape|dj-mix|soundtrack|demo|interview|spokenword|audiobook/i;

/** Releases from release-group answers: [{ id, title, kind: 'Album'|'EP'|'Single', date }], newest first, own records only. */
export function releasesOf(answers) {
  const seen = new Set();
  return answers.flatMap((answer) => answer?.['release-groups'] ?? [])
    .filter((group) => group?.id && /^(Album|EP|Single)$/.test(group['primary-type'] || '') && !(group['secondary-types'] ?? []).some((type) => NOT_OWN.test(type)) && /^\d{4}-\d{2}-\d{2}$/.test(group['first-release-date'] || ''))
    .map((group) => ({ id: group.id, title: group.title, kind: group['primary-type'], date: group['first-release-date'] }))
    .filter((release) => { const key = `${release.kind}|${norm(release.title)}`; if (seen.has(key)) return false; seen.add(key); return true; })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * What to show for one artist: releases from the last `days` days, plus albums/EPs missing from the
 * artist's card (any age). A single that shares its name with a new album is shown once (the album).
 * `have` is the card's album names. Each item gets { artist, isNew, inCard }.
 */
export function newFor(artist, releases, have = [], now = Date.now(), days = 120) {
  const cutoff = new Date(now - days * DAY).toISOString().slice(0, 10);
  const owned = new Set(have.map(norm));
  const today = new Date(now).toISOString().slice(0, 10);
  const recent = releases.filter((release) => release.date >= cutoff && release.date <= today);
  // Not out yet: nothing to play.
  const missing = releases.filter((release) => release.kind !== 'Single' && release.date <= today && !owned.has(norm(release.title)));
  const albums = new Set([...recent, ...missing].filter((release) => release.kind !== 'Single').map((release) => norm(release.title)));
  const picked = [...recent, ...missing]
    .filter((release, index, list) => list.findIndex((other) => other.id === release.id) === index)
    .filter((release) => !(release.kind === 'Single' && albums.has(norm(release.title))));
  return picked.map((release) => ({
    ...release,
    artist,
    isNew: release.date >= new Date(now - 14 * DAY).toISOString().slice(0, 10),
    inCard: owned.has(norm(release.title)),
  }));
}

/** The same release name ("$ome $exy $ongs 4 U" = "Some Sexy Songs 4 U"; case, accents and "&" aside). */
export const sameTitle = (a, b) => norm(a) === norm(b);

/** Everyone's new items together, newest first, at most `max`. */
export const mergeNew = (lists, max = 12) => lists.flat().sort((a, b) => b.date.localeCompare(a.date)).slice(0, max);

/** "Album · May 15" (or "Album · May 15, 2024" for another year). */
export function releaseLine(release, now = new Date()) {
  const day = new Date(`${release.date}T12:00`);
  const sameYear = day.getFullYear() === now.getFullYear();
  return `${release.kind} · ${day.toLocaleDateString('en-US', sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export const READER = 'https://r.jina.ai/';
export const albumSearchUrl = (release) => `${READER}https://www.youtube.com/results?search_query=${encodeURIComponent(`${release.artist} ${release.title} ${release.kind === 'Single' ? '' : 'album'}`.trim())}`;

/**
 * From a YouTube search page (via the reader): an album's official YouTube Music playlist (its card says
 * "Album • Artist" / "EP • Artist"), or a single's official video. '' when none fits (no guessing).
 */
export function pickRelease(text, release) {
  const page = String(text || '');
  const want = norm(release.title);
  const by = norm(release.artist);
  if (release.kind !== 'Single') {
    // A card labelled "ICEMAN · Album • Drake" …
    for (const match of page.matchAll(/\[([^\]]{3,200})\]\(https:\/\/www\.youtube\.com\/playlist\?list=(OLAK5uy_[A-Za-z0-9_-]+)/g)) {
      const label = norm(match[1]);
      if (label.includes(want) && label.includes(by) && /\b(album|ep|single)\b/.test(label)) return { list: match[2] };
    }
    // … or an album heading "### [ICEMAN](…&list=OLAK…)" with the artist's link on the next line.
    for (const match of page.matchAll(/^###\s*\[([^\]]{1,200})\]\([^)]*[?&]list=(OLAK5uy_[A-Za-z0-9_-]+)[^)]*\)\s*\n+\s*\[([^\]]{1,120})\]\(https:\/\/www\.youtube\.com\/(?:channel|@)/gm)) {
      if (norm(match[1]) === want && norm(match[3]).includes(by)) return { list: match[2] };
    }
    return null;
  }
  for (const match of page.matchAll(/\[([^\]]{3,200})\]\(https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/g)) {
    const label = norm(match[1]);
    if (label.includes(want) && label.includes(by) && /official/.test(label) && !/\b(lyrics?|live|remix|cover|reaction|mix)\b/.test(label)) return { video: match[2] };
  }
  return null;
}
