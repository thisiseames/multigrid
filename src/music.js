// The MUSIC folder: one YouTube channel is the artist; the prefixed playlist favourites
// are their albums and the prefixed single videos their singles. Pure helpers so the Add stream shelf and the music player agree.

import { isYouTubeChannelPage, parseSource } from './sources.js';

/**
 * Group a MUSIC folder's channel plus its prefixed favourites as one artist: playlists are its albums,
 * single videos ("ARTIST · TITLE" → youtube.com/watch?v=…) its singles (newest added first, as saved).
 */
const channelIdOf = (input) => {
  const text = String(input || '');
  // YouTube ids are case-sensitive: keep them exactly as written.
  const direct = text.match(/\/channel\/([Uu][Cc][\w-]{22})(?:\/|$)/)?.[1];
  if (direct) return direct;
  const uploads = text.match(/[?&]list=([Uu][Uu][\w-]{22})/)?.[1];
  return uploads ? `UC${uploads.slice(2)}` : '';
};
const artistNameKey = (name) => String(name || '').trim().toLocaleLowerCase().replace(/\s+/g, ' ');

export function musicArtistGroups(items = []) {
  const list = Array.isArray(items) ? items : [];
  const channels = list.filter((item) => {
    const source = parseSource(item.input);
    return source.kind === 'youtube' && isYouTubeChannelPage(item.input);
  });
  // One artist per YouTube channel, even when the folder has the channel saved twice: under two link forms
  // (@handle and /channel/UC…), two capitalisations of the name, or the same channel synced from two devices.
  // Channel favourites with the same UC… id, or the same name in any capitals, become one artist.
  const merged = [];
  for (const item of channels) {
    const nameKey = artistNameKey(item.name);
    const channelId = channelIdOf(item.input);
    let group = merged.find((entry) => (channelId && entry.channelId === channelId) || (nameKey && entry.nameKeys.has(nameKey))) || null;
    if (!group) {
      group = { channels: [], channelId: '', nameKeys: new Set() };
      merged.push(group);
    }
    group.channels.push(item);
    if (channelId && !group.channelId) group.channelId = channelId;
    if (nameKey) group.nameKeys.add(nameKey);
  }
  // A name link and an id link can bridge two groups (RIHANNA saved by name, Rihanna by channel URL): join them.
  for (let joined = true; joined;) {
    joined = false;
    for (let a = 0; a < merged.length && !joined; a += 1) {
      for (let b = a + 1; b < merged.length; b += 1) {
        const A = merged[a];
        const B = merged[b];
        if ((A.channelId && A.channelId === B.channelId) || [...B.nameKeys].some((key) => A.nameKeys.has(key))) {
          A.channels.push(...B.channels);
          if (!A.channelId) A.channelId = B.channelId;
          for (const key of B.nameKeys) A.nameKeys.add(key);
          merged.splice(b, 1);
          joined = true;
          break;
        }
      }
    }
  }
  const youtube = (item) => { const source = parseSource(item.input); return source.kind === 'youtube' ? source.youtube : null; };
  return merged.map((entry) => {
    // Prefer a channel entry that knows its UC… id (and has a picture), so the card can fetch playlists/photos.
    const withId = entry.channels.find((item) => channelIdOf(item.input));
    const withArt = entry.channels.find((item) => item.poster || item.logo);
    const primary = withId && (withId.poster || withId.logo || !withArt) ? withId : (withArt || withId || entry.channels[0]);
    const channel = { ...primary };
    if (entry.channelId) channel.input = `https://www.youtube.com/channel/${entry.channelId}/videos`;
    if (!channel.poster) {
      const poster = entry.channels.map((item) => item.poster).find(Boolean);
      if (poster) channel.poster = poster;
    }
    if (!channel.logo) {
      const logo = entry.channels.map((item) => item.logo).find(Boolean);
      if (logo) channel.logo = logo;
    }
    const mine = [];
    const seen = new Set();
    for (const item of list) {
      if (isYouTubeChannelPage(item.input) || seen.has(item.input)) continue;
      const lower = item.name.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
      if (![...entry.nameKeys].some((name) => lower.startsWith(`${name} · `))) continue;
      seen.add(item.input);
      mine.push(item);
    }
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
