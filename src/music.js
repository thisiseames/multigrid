// The MUSIC folder: one YouTube channel is the artist; the prefixed playlist favourites
// are their albums and the prefixed single videos their singles. Pure helpers so the Add stream shelf and the music player agree.

import { isYouTubeChannelPage, parseSource } from './sources.js';

/**
 * Group a MUSIC folder's channel plus its prefixed favourites as one artist: playlists are its albums,
 * single videos ("ARTIST · TITLE" → youtube.com/watch?v=…) its singles (newest added first, as saved).
 */
export function musicArtistGroups(items = []) {
  const channels = items.filter((item) => {
    const source = parseSource(item.input);
    return source.kind === 'youtube' && isYouTubeChannelPage(item.input);
  });
  return channels.map((channel) => {
    const prefix = `${channel.name.trim()} · `.toLocaleLowerCase();
    const mine = items.filter((item) => !isYouTubeChannelPage(item.input) && item.name.trim().toLocaleLowerCase().startsWith(prefix));
    const youtube = (item) => { const source = parseSource(item.input); return source.kind === 'youtube' ? source.youtube : null; };
    const albums = mine.filter((item) => youtube(item)?.list);
    const singles = mine.filter((item) => !youtube(item)?.list && youtube(item)?.id);
    return albums.length || singles.length ? { channel, albums, singles } : null;
  }).filter(Boolean)
    // Alphabetical (owner, Nov 29), not the order they were added.
    .sort((a, b) => a.channel.name.localeCompare(b.channel.name, undefined, { sensitivity: 'base', numeric: true }));
}

/** "11 albums · 2 singles" */
export function musicCountText(group) {
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const singles = group.singles?.length || 0;
  return [group.albums.length || !singles ? count(group.albums.length, 'album') : '', singles ? count(singles, 'single') : ''].filter(Boolean).join(' · ');
}

/** "DRAKE · TAKE CARE" → "TAKE CARE"; anything else is left alone. */
export function musicAlbumTitle(artistName, albumName) {
  const text = String(albumName || '').trim();
  const prefix = `${String(artistName || '').trim()} · `;
  if (!text || !prefix.trim()) return text;
  return text.toLocaleLowerCase().startsWith(prefix.toLocaleLowerCase())
    ? text.slice(prefix.length).trim()
    : text;
}
