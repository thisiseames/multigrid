// Explore (Music): the Deezer genres worth a station, in a fixed order, and the parsers for
// Deezer's genre list and each genre's top-tracks chart. Read through r.jina.ai; free, no keys.

export const READER = 'https://r.jina.ai/';
export const MUSIC_GENRES_TTL = 7 * 24 * 3600 * 1000;
export const MUSIC_GENRE_TTL = 6 * 3600 * 1000;

/** The genres we show, in order (Deezer genre ids). */
export const GENRES = [
  { id: 132, name: 'Pop' },
  { id: 116, name: 'Rap/Hip Hop' },
  { id: 152, name: 'Rock' },
  { id: 113, name: 'Dance' },
  { id: 165, name: 'R&B' },
  { id: 85, name: 'Alternative' },
  { id: 106, name: 'Electro' },
  { id: 466, name: 'Folk' },
  { id: 144, name: 'Reggae' },
  { id: 129, name: 'Jazz' },
  { id: 84, name: 'Country' },
  { id: 98, name: 'Classical' },
  { id: 464, name: 'Metal' },
  { id: 169, name: 'Soul & Funk' },
  { id: 2, name: 'African Music' },
  { id: 153, name: 'Blues' },
];

export const genreListUrl = () => `${READER}https://api.deezer.com/genre`;
export const genreTracksUrl = (id, limit = 30) => `${READER}https://api.deezer.com/chart/${encodeURIComponent(id)}/tracks?limit=${limit}`;

const cleanText = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

/**
 * Deezer's genre list → the chosen genres in order: { id, name, picture }.
 * Names and pictures come from the answer when they're there; the fallback name stays otherwise.
 */
export function parseGenres(answer) {
  const byId = new Map();
  for (const row of Array.isArray(answer?.data) ? answer.data : []) {
    if (row?.id != null) byId.set(String(row.id), row);
  }
  return GENRES.map(({ id, name }) => {
    const row = byId.get(String(id));
    const picture = cleanText(row?.picture_big || row?.picture_medium || row?.picture || row?.picture_small);
    return { id, name: cleanText(row?.name) || name, picture };
  });
}

/**
 * Deezer's genre chart → [{ title, artist, album, cover, seconds }] in chart order,
 * each song once. null when the answer isn't a track list at all (a failed read).
 */
export function parseGenreTracks(answer, max = 30) {
  if (!Array.isArray(answer?.data)) return null;
  const seen = new Set();
  const out = [];
  for (const track of answer.data) {
    const title = cleanText(track?.title_short || track?.title);
    const artist = cleanText(track?.artist?.name);
    if (!title || !artist) continue;
    const key = `${title.toLowerCase()}|${artist.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const album = cleanText(track?.album?.title);
    out.push({
      title,
      artist,
      album,
      cover: String(track?.album?.cover_big || track?.album?.cover_medium || track?.album?.cover || track?.cover || '').trim(),
      seconds: Math.max(0, Number(track?.duration) || 0),
    });
    if (out.length >= max) break;
  }
  return out;
}
