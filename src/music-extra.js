// Music extras, kept away from the page so they can be tested:
//  · the sleep timer (choices, remaining time, "14:32" style clock text)
//  · "You might also like": Deezer's related artists and their top songs
//  · "Other performances": which YouTube search results are live / acoustic / cover performances

/* ---------- Sleep timer ---------- */
export const SLEEP_CHOICES = [
  { id: 'off', label: 'Off' },
  { id: '5', label: '5 minutes', minutes: 5 },
  { id: '15', label: '15 minutes', minutes: 15 },
  { id: '30', label: '30 minutes', minutes: 30 },
  { id: '60', label: '60 minutes', minutes: 60 },
  { id: 'track', label: 'End of track' },
];

/** "14:32" or "1:02:05" for a length of time in milliseconds. */
export function sleepClock(ms) {
  const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}` : `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** Milliseconds left on a minute timer (0 for End of track, Off or an expired timer). */
export function sleepRemaining(timer, now = Date.now()) {
  return timer?.type === 'minutes' ? Math.max(0, Number(timer.until) - now) : 0;
}

export function sleepExpired(timer, now = Date.now()) {
  return timer?.type === 'minutes' && now >= Number(timer.until);
}

/** "14:32 left" or "End of track"; '' when no timer is set. */
export function sleepLabel(timer, now = Date.now()) {
  if (!timer) return '';
  if (timer.type === 'track') return 'End of track';
  return `${sleepClock(sleepRemaining(timer, now))} left`;
}

/** "Pauses in 14:32" / "Pauses when this track ends." / "Off" for the timer menu. */
export function sleepNote(timer, now = Date.now()) {
  if (!timer) return 'Off';
  if (timer.type === 'track') return 'Pauses when this track ends.';
  return `Pauses in ${sleepClock(sleepRemaining(timer, now))}`;
}

/* ---------- Related songs ("You might also like") ---------- */
const norm = (text) => String(text ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const leadName = (credit) => norm(String(credit || '').split(/\s+(?:&|x|and|with|featuring|feat\.?|ft\.?)\s+|\s+\/\s+/i)[0].trim());

/** Deezer's related-artists answer (or a plain array) → [{ id, name, picture }], each once. */
export function parseRelatedArtists(answer, max = 8) {
  const list = Array.isArray(answer?.data) ? answer.data : Array.isArray(answer) ? answer : [];
  const seen = new Set();
  const out = [];
  for (const artist of list) {
    const id = artist?.id;
    const name = String(artist?.name || '').trim();
    const key = norm(name);
    if (!id || !key || seen.has(key)) continue;
    seen.add(key);
    out.push({ id, name, picture: String(artist.picture_big || artist.picture_medium || artist.picture || '') });
    if (out.length >= max) break;
  }
  return out;
}

/** Related artists that aren't excluded (your library, or the artist playing), at most `max`. */
export function pickRelatedArtists(related, exclude = [], max = 4) {
  const skip = new Set((Array.isArray(exclude) ? exclude : []).map(norm));
  return (Array.isArray(related) ? related : [])
    .filter((artist) => artist?.id && artist?.name && !skip.has(norm(artist.name)))
    .slice(0, Math.max(0, max));
}

/**
 * Related songs, round-robin: each related artist's first song before anyone's second. Only songs
 * credited to that artist (a Deezer top list can include a feature by someone else), up to
 * `perArtist` each and `limit` in all. `groups` = [{ artist: { name }, songs: [...] }] or [{ name, songs }].
 */
export function pickRelatedSongs(groups, { limit = 6, perArtist = 2 } = {}) {
  const lists = [];
  for (const group of Array.isArray(groups) ? groups : []) {
    const artistName = String(group?.artist?.name || group?.name || '').trim();
    if (!artistName) continue;
    const wanted = norm(artistName);
    const own = (Array.isArray(group.songs) ? group.songs : [])
      .filter((song) => {
        if (!song?.title) return false;
        const credit = String(song.artist || artistName);
        return norm(credit) === wanted || leadName(credit) === wanted;
      })
      .slice(0, Math.max(0, perArtist))
      .map((song) => ({
        title: String(song.title).trim(),
        artist: String(song.artist || artistName).trim(),
        album: String(song.album || '').trim(),
        cover: String(song.cover || ''),
      }));
    if (own.length) lists.push(own);
  }
  const seen = new Set();
  const out = [];
  for (let round = 0; round < Math.max(0, perArtist); round += 1) {
    for (const list of lists) {
      const song = list[round];
      if (!song) continue;
      const key = `${norm(song.title)}|${norm(song.artist)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(song);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/* ---------- Other performances ---------- */
export const performanceQuery = (artist) => `${String(artist || '').trim()} live performance`.trim();

const squash = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
const NOT_PERFORMANCE = /\b(lyrics?|reaction|interview|trailer|teaser|behind the scenes|making of|karaoke|snippet|preview|full album|playlist|compilation|mashup|slowed|sped up|8d|bass boosted|1 hour|loop)\b/i;
const PERFORMANCE_WORD = /\b(live|acoustic|session|unplugged|concert|tiny desk|performs?|performance|cover|stripped|bbc|npr|radio 1|kimmel|fallon|jimmy|colbert|corden)\b/i;
const STRONG_PERFORMANCE = /\b(live|acoustic|session|unplugged|concert|tiny desk|performs?|performance)\b/i;

/**
 * From YouTube search results for the artist, the ones that are other performances (live,
 * acoustic, covers, sessions…) — official music videos, lyric videos, reactions and interviews are
 * left out, as is anything not naming or from the artist. `exclude` holds video ids to skip
 * (the artist's official music videos already shown). Each once, in YouTube's order.
 */
export function pickPerformances(videos, artist, { exclude = [], limit = 6 } = {}) {
  const who = squash(artist);
  if (!who) return [];
  const skip = new Set((Array.isArray(exclude) ? exclude : []).map(String));
  const seenId = new Set();
  const seenTitle = new Set();
  const out = [];
  for (const video of Array.isArray(videos) ? videos : []) {
    const id = String(video?.id || '').trim();
    const title = String(video?.title || '').replace(/\s+/g, ' ').trim();
    const channel = String(video?.channel || '').trim();
    if (!/^[\w-]{11}$/.test(id) || !title || skip.has(id) || seenId.has(id)) continue;
    if (!PERFORMANCE_WORD.test(title)) continue;
    if (NOT_PERFORMANCE.test(title)) continue;
    if (/official (music )?video/i.test(title) && !STRONG_PERFORMANCE.test(title)) continue;
    if (!squash(title).includes(who) && !squash(channel).includes(who)) continue;
    const key = title.toLowerCase();
    if (seenTitle.has(key)) continue;
    seenId.add(id);
    seenTitle.add(key);
    out.push({
      id,
      title,
      channel,
      cover: String(video.cover || `https://i.ytimg.com/vi/${id}/mqdefault.jpg`),
      duration: String(video.duration || ''),
      published: String(video.published || ''),
    });
    if (out.length >= Math.max(0, limit)) break;
  }
  return out;
}
