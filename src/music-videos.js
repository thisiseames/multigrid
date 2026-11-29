// Music videos (Music → artist page, New music videos row): an artist's official videos from one YouTube search
// and their channel's newest uploads, read through r.jina.ai. Here without the page so it can be tested.
// Plan and hand-off notes: notes/plans/music-videos.md.

export const READER = 'https://r.jina.ai/';
export const VIDEOS_MAX = 20;
export const RECENT_DAYS = 30;
export const videoSearchUrl = (artist) => `${READER}https://www.youtube.com/results?search_query=${encodeURIComponent(`${String(artist).trim()} official music video`)}`;

const squash = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');

const OFFICIAL = /\bofficial (music )?video\b|\(video\)|\[video\]|\bofficial 4k video\b/i;
const NOT = /\b(lyric|lyrics|visuali[sz]er|audio|teaser|trailer|behind the scenes|making of|interview|reaction|live|performance|shorts?|snippet|preview|karaoke|cover|remix|sped up|slowed)\b/i;

/** An official music video: the title says so and it isn't a lyric video, visualiser, live take, trailer… */
export function isOfficialVideo(video) {
  const title = String(video?.title || '');
  if (!title || NOT.test(title.replace(OFFICIAL, ''))) return false;
  return OFFICIAL.test(title) || /vevo$/i.test(String(video?.channel || ''));
}

/** Whether a video is from this artist's own channels: their channel, "Artist - Topic" or "ArtistVEVO". */
export function isTheirs(video, artist, channelId = '') {
  if (channelId && video?.channelId === channelId) return true;
  const who = squash(artist);
  const by = squash(video?.channel);
  return Boolean(who) && (by === who || by === `${who}vevo` || by === `${who}topic` || by === `${who}official`);
}

/** "2w ago", "3 weeks ago", "10y ago", "5 days ago", "Streamed 1 month ago" → days (Infinity when unknown). */
export function ageDays(text) {
  const found = String(text || '').toLowerCase().match(/(\d+)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|wks?|months?|mos?|years?|yrs?|[smhdwy])\b/);
  if (!found) return Infinity;
  const n = Number(found[1]);
  const unit = found[2].replace(/s$/, '') || found[2];
  if (/^(second|sec|minute|min|hour|hr|h|m)$/.test(unit) || found[2] === 's') return 0;
  if (/^(day|d)$/.test(unit)) return n;
  if (/^(week|wk|w)$/.test(unit)) return n * 7;
  if (/^(month|mo)$/.test(unit)) return n * 30;
  return n * 365;
}

/**
 * The shelf: official videos from their own channels, from the channel's newest uploads and the search, once each
 * (by id and by song title), newest first, up to `max`.
 */
export function musicVideos({ uploads = [], search = [] } = {}, artist, channelId = '', max = VIDEOS_MAX) {
  const out = [];
  const ids = new Set();
  const songs = new Set();
  const song = (title) => squash(String(title).replace(OFFICIAL, '').replace(/\(.*?\)|\[.*?\]/g, '').split(/ - | – /).pop());
  for (const video of [...uploads.map((item) => ({ ...item, channelId: item.channelId || channelId, channel: item.channel || artist })), ...search]) {
    if (!video?.id || ids.has(video.id) || !isOfficialVideo(video) || !isTheirs(video, artist, channelId)) continue;
    const key = song(video.title);
    if (key && songs.has(key)) continue;
    ids.add(video.id);
    if (key) songs.add(key);
    out.push(video);
  }
  return out.sort((a, b) => ageDays(a.published) - ageDays(b.published)).slice(0, max);
}

/** The ones posted in the last `days` days (New music videos). */
export const recentVideos = (videos, days = RECENT_DAYS) => (videos || []).filter((video) => ageDays(video.published) <= days);

/** "The Weeknd - Blinding Lights (Official Video)" → "Blinding Lights". */
export function videoSongTitle(title, artist) {
  let text = String(title || '').replace(/\s*[([](official[^)\]]*|video|4k|hd|explicit|nsfw)[)\]]/gi, '').trim();
  const parts = text.split(/\s+[-–]\s+/);
  if (parts.length > 1 && squash(parts[0]).includes(squash(artist).slice(0, 6))) text = parts.slice(1).join(' - ');
  return text.trim() || String(title || '');
}
