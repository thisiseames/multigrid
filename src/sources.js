// Source parsing: turns whatever the user pasted into a described, playable source.
// Pure logic with no DOM, so it can be tested on its own. Pasted HTML is only ever
// read as text here; it is never rendered.

const YOUTUBE_HOSTS = new Set([
  'youtube.com', 'm.youtube.com', 'music.youtube.com', 'gaming.youtube.com',
  'youtube-nocookie.com', 'youtu.be',
]);
const TWITCH_HOSTS = new Set(['twitch.tv', 'm.twitch.tv']);
const TWITCH_RESERVED = new Set([
  'directory', 'downloads', 'jobs', 'p', 'settings', 'subscriptions', 'inventory',
  'drops', 'wallet', 'friends', 'messages', 'search', 'turbo', 'prime', 'popout',
  'moderator', 'broadcast', 'store',
]);
const X_RESERVED = new Set([
  'home', 'explore', 'search', 'notifications', 'messages', 'i', 'settings', 'login', 'logout',
  'signup', 'compose', 'intent', 'share', 'hashtag', 'tos', 'privacy', 'jobs', 'download',
  'account', 'premium', 'about', 'help', 'rules', 'following', 'followers', 'lists',
  'bookmarks', 'communities', 'jobs',
]);
const KICK_RESERVED = new Set([
  'categories', 'browse', 'following', 'search', 'dashboard', 'clips', 'video',
  'videos', 'community-guidelines', 'privacy-policy', 'terms-of-service', 'dmca-policy',
  'settings', 'subscriptions', 'transactions',
]);

const fail = (input, error) => ({ ok: false, input, error });

const ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, code) => {
    if (code[0] === '#') {
      const hex = code[1].toLowerCase() === 'x';
      const value = parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
      return Number.isFinite(value) && value <= 0x10ffff ? String.fromCodePoint(value) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

/** Reads the src attribute out of pasted iframe HTML. Returns null if there isn't one. */
export function extractIframeSrc(html) {
  const tag = html.match(/<iframe\b((?:[^>"']|"[^"]*"|'[^']*')*)>?/i);
  if (!tag) return null;
  const attribute = /([^\s=/>"']+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of tag[1].matchAll(attribute)) {
    if (match[1].toLowerCase() === 'src') {
      return decodeEntities(match[2] ?? match[3] ?? match[4] ?? '').trim();
    }
  }
  return null;
}

function toUrl(text) {
  let candidate = text;
  if (candidate.startsWith('//')) candidate = `https:${candidate}`;
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
    if (!/^[\w-]+(\.[\w-]+)+([/:?#]|$)/.test(candidate)) return null;
    candidate = `https://${candidate}`;
  }
  try {
    return new URL(candidate);
  } catch {
    return null;
  }
}

/** Accepts 90, 90s, 1m30s, 1h2m3s. Returns whole seconds, or 0. */
function parseTime(value) {
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value);
  const parts = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  if (!parts) return 0;
  return Number(parts[1] || 0) * 3600 + Number(parts[2] || 0) * 60 + Number(parts[3] || 0);
}

const toTwitchTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h${m}m${seconds % 60}s`;
};

const YOUTUBE_CHANNEL_PATH = /^\/(?:@[^/]+|channel\/UC[\w-]{22}|c\/[^/]+|user\/[^/]+)(?:\/|$)/i;

/** A channel page, not one of its videos. Old @-name links count; the ID is preferred below. */
export function isYouTubeChannelPage(input) {
  try {
    const url = new URL(input);
    return /(^|\.)youtube\.com$/i.test(url.hostname) && YOUTUBE_CHANNEL_PATH.test(url.pathname);
  } catch {
    return false;
  }
}

/** A channel is saved as its uploads feed when the UC… ID is known, so clicking it plays. */
export function channelFavoriteInput(input) {
  const text = String(input || '').trim();
  const bare = text.match(/^(UC[\w-]{22})$/i)?.[1];
  if (bare) return `https://www.youtube.com/channel/${bare}/videos`;
  const id = text.match(/^https?:\/\/(?:www\.|m\.)?youtube\.com\/channel\/(UC[\w-]{22})(?:\/|$)/i)?.[1];
  return id ? `https://www.youtube.com/channel/${id}/videos` : text;
}

function parseYouTube(url, host, input) {
  const segments = url.pathname.split('/').filter(Boolean);
  const params = url.searchParams;
  const start = parseTime(params.get('start') || params.get('t'));
  const nocookie = host === 'youtube-nocookie.com';
  const make = (spec, labelText) => ({
    ok: true, input, kind: 'youtube', label: `YouTube · ${labelText}`,
    openUrl: url.href, youtube: { ...spec, start, nocookie },
  });
  const index = Number(params.get('index'));
  const video = (id) => (/^[\w-]{6,}$/.test(id || '') ? make({
    id,
    list: params.get('list'),
    ...(Number.isInteger(index) && index > 0 ? { index } : {}),
  }, id) : null);

  if (host === 'youtu.be') {
    return video(segments[0]) || fail(input, 'This youtu.be link has no video ID.');
  }

  const [first, second, third] = segments;
  if (first === 'watch') {
    return video(params.get('v')) || fail(input, 'This YouTube link has no video ID.');
  }
  if (first === 'playlist' && params.get('list')) {
    return make({ list: params.get('list') }, 'playlist');
  }
  if (first === 'embed') {
    if (second === 'live_stream' && params.get('channel')) {
      return make({ channel: params.get('channel') }, 'live channel');
    }
    if ((second === 'videoseries' || !second) && params.get('list')) {
      return make({ list: params.get('list') }, 'playlist');
    }
    return video(second) || fail(input, 'This YouTube embed link has no video ID.');
  }
  if (first === 'live' || first === 'shorts' || first === 'v' || first === 'e') {
    return video(second) || fail(input, 'This YouTube link has no video ID.');
  }
  // Every channel has a playlist of its uploads, newest first: its ID with UC changed to UU.
  if (first === 'channel' && /^UC[\w-]+$/.test(second || '') && third === 'videos') {
    return make({ list: `UU${second.slice(2)}` }, 'channel');
  }
  if (first === 'channel' && /^UC[\w-]+$/.test(second || '') && (third === 'live' || !third)) {
    return make({ channel: second }, 'live channel');
  }
  if (first?.startsWith('@') || first === 'c' || first === 'user') {
    return fail(input, "YouTube can't play a channel by its name in another site. For its newest videos, paste the channel ID instead: on the channel's page, click …more, then Share channel, then Copy channel ID. For a live stream, copy the link from its Share button.");
  }
  return fail(input, "This YouTube page isn't a video. Paste a link to a video, live stream or playlist.");
}

function parseTwitch(url, host, input) {
  const segments = url.pathname.split('/').filter(Boolean);
  const params = url.searchParams;
  const time = parseTime(params.get('t') || params.get('time'));
  const make = (type, id) => ({
    ok: true, input, kind: 'twitch',
    label: `Twitch · ${type === 'channel' ? id : `${type} ${id}`}`,
    openUrl: url.href,
    twitch: { type, id, time },
  });
  const videoId = (value) => String(value).replace(/^v/, '');

  if (host === 'clips.twitch.tv') {
    const slug = params.get('clip') || (segments[0] !== 'embed' ? segments[0] : null);
    return slug ? make('clip', slug) : fail(input, 'This Twitch clip link has no clip name.');
  }
  if (host === 'player.twitch.tv') {
    if (params.get('channel')) return make('channel', params.get('channel'));
    if (params.get('video')) return make('video', videoId(params.get('video')));
    if (params.get('collection')) return make('collection', params.get('collection'));
    return fail(input, 'This Twitch player link has no channel or video.');
  }

  const [first, second, third] = segments;
  if (!first) return fail(input, 'Paste a link to a Twitch channel, video or clip.');
  if ((first === 'videos' || first === 'video') && /^\d+$/.test(second || '')) return make('video', second);
  if (first === 'collections' && second) return make('collection', second);
  if (TWITCH_RESERVED.has(first.toLowerCase()) || first === 'videos') {
    return fail(input, "This Twitch page isn't a channel, video or clip.");
  }
  if (second === 'clip' && third) return make('clip', third);
  if (second === 'videos' && /^\d+$/.test(third || '')) return make('video', third);
  if ((second === 'video' || second === 'v') && /^\d+$/.test(third || '')) return make('video', third);
  if (!/^\w{2,25}$/.test(first)) return fail(input, "That doesn't look like a Twitch channel name.");
  return make('channel', first.toLowerCase());
}

const SHORT_LINK = 'Short links can\'t be opened from here. Open it, then copy the full address.';

function parseTikTok(url, host, input) {
  if (host === 'vm.tiktok.com' || host === 'vt.tiktok.com') return fail(input, SHORT_LINK);
  const segments = url.pathname.split('/').filter(Boolean);
  if (segments[0] === 't') return fail(input, SHORT_LINK);
  const make = (id, author) => ({
    ok: true, input, kind: 'tiktok',
    label: `TikTok · ${author || id}`,
    openUrl: url.href,
    tiktok: { id },
  });
  const makeLive = (author) => ({
    ok: true, input, kind: 'tiktoklive',
    label: author,
    openUrl: url.href,
    tiktoklive: { username: author.slice(1) },
  });
  const [first, second, third] = segments;
  if (first === 'player' && second === 'v1' && /^\d+$/.test(third || '')) return make(third);
  if (first === 'embed') {
    const id = segments.find((part) => /^\d{6,}$/.test(part));
    if (id) return make(id);
  }
  if (first?.startsWith('@') && second === 'video' && /^\d+$/.test(third || '')) return make(third, first);
  // A live link plays the broadcast itself; the bare account keeps its recent-video feed.
  if (/^@[\w.]{2,24}$/.test(first || '') && second === 'live') return makeLive(first);
  if (/^@[\w.]{2,24}$/.test(first || '') && !second) {
    return {
      ok: true, input, kind: 'tiktok', label: `TikTok · ${first}`, openUrl: url.href, tiktok: { profile: first.slice(1) },
    };
  }
  return fail(input, "This TikTok page isn't a video or an account. Paste the link to one video, or to an account.");
}

function parseX(url, host, input) {
  if (host === 't.co') return fail(input, SHORT_LINK);
  const make = (id, author) => ({
    ok: true, input, kind: 'x',
    label: `X · ${author && author !== 'i' ? `@${author}` : id}`,
    openUrl: url.href,
    x: { id },
  });
  if (host === 'platform.twitter.com') {
    const id = url.searchParams.get('id');
    return /^\d+$/.test(id || '') ? make(id) : fail(input, 'This X player link has no post in it.');
  }
  const segments = url.pathname.split('/').filter(Boolean);
  const status = segments.findIndex((part) => part === 'status' || part === 'statuses');
  if (status >= 0 && /^\d+$/.test(segments[status + 1] || '')) {
    return make(segments[status + 1], status > 0 ? segments[status - 1] : null);
  }
  // A profile: its recent videos play as a feed, the way a TikTok account does.
  const handle = (segments[0] || '').replace(/^@/, '');
  if (segments.length === 1 && /^[A-Za-z0-9_]{1,15}$/.test(handle) && !X_RESERVED.has(handle.toLowerCase())) {
    return {
      ok: true, input, kind: 'x', label: `X · @${handle}`, openUrl: url.href, x: { profile: handle },
    };
  }
  return fail(input, "This X page isn't a post or an account. Paste the link to a post, or to an account like x.com/@name.");
}

/** A note: plain text kept with the layout, shown in a tile. */
function parseNote(input) {
  const raw = input.slice(5);
  let text = raw;
  try {
    text = decodeURIComponent(raw);
  } catch {
    // A damaged note still opens with the text it has.
  }
  return { ok: true, input, kind: 'note', label: 'Note', openUrl: null, note: { text } };
}

function parseLocal(input) {
  const match = input.match(/^local:([\w-]+):(.*)$/s);
  if (!match) return fail(input, "That isn't a link. Paste a full address or iframe code.");
  let name = match[2];
  try {
    name = decodeURIComponent(name);
  } catch {
    // A damaged name still identifies the file; show it as it is.
  }
  return { ok: true, input, kind: 'file', label: name, name, localId: match[1], openUrl: null };
}

export const PLAYLIST_LIMIT = 100;

/** Episodes are put in filename order when every name has a number in it. */
export function orderPlaylist(items) {
  const list = [...items];
  // Ignore the extension: the 4 in ".mp4" is not an episode number.
  const stem = (name) => String(name).replace(/\.[a-z0-9]{2,5}$/i, '');
  if (list.length < 2 || !list.every((item) => /\d/.test(stem(item.name)))) return list;
  return list.sort((a, b) => new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare(a.name, b.name));
}

/** The stored form of a playlist: ordered file IDs and names, never the files themselves. */
export const playlistInput = (items) => `playlist:${encodeURIComponent(JSON.stringify(items.slice(0, PLAYLIST_LIMIT)))}`;

function parsePlaylist(input) {
  let raw;
  try {
    raw = JSON.parse(decodeURIComponent(input.slice('playlist:'.length)));
  } catch {
    return fail(input, 'That playlist link is damaged. Add the files again.');
  }
  if (!Array.isArray(raw)) return fail(input, 'That playlist link has no files in it.');
  const items = raw
    .filter((item) => item && typeof item.id === 'string' && /^[\w-]+$/.test(item.id) && typeof item.name === 'string' && item.name.trim())
    .slice(0, PLAYLIST_LIMIT)
    .map((item) => ({
      id: item.id,
      name: item.name.trim().slice(0, 200),
      ...(Number.isFinite(item.size) && item.size > 0 ? { size: item.size } : {}),
    }));
  if (!items.length) return fail(input, 'That playlist has no files in it.');
  const label = items.length === 1 ? items[0].name : `${items.length} episodes`;
  return { ok: true, input, kind: 'playlist', label, name: label, items, openUrl: null };
}

/** A Reader story: reader:<id>:<title>. Its text is fetched and unlocked when it plays. */
function parseReader(input) {
  const match = input.match(/^reader:([a-f0-9]{16}):?(.*)$/s);
  if (!match) return fail(input, "That isn't a link. Paste a full address or iframe code.");
  let title = match[2] || 'Story';
  try {
    title = decodeURIComponent(title);
  } catch {
    // Shown as it is.
  }
  return { ok: true, input, kind: 'reader', label: title, readerId: match[1], openUrl: null };
}
/** A game's box score as a tile: boxscore:<sport path>:<game id>:<name>. */
function parseBoxScoreInput(input) {
  const match = input.match(/^boxscore:([a-z]+\/[a-z0-9.]+):(\d+):?(.*)$/s);
  if (!match) return fail(input, "That box score link isn't complete.");
  let name = match[3] || 'Game';
  try { name = decodeURIComponent(name); } catch { /* shown as it is */ }
  return { ok: true, input, kind: 'boxscore', label: `Box score · ${name}`, path: match[1], gameId: match[2], openUrl: null };
}

export const readerInput = (id, title) => `reader:${id}:${encodeURIComponent(title.slice(0, 120))}`;

/** A podcast episode: audio:<title>|<address>. Played with the browser's own audio player. */
function parseAudio(input) {
  const match = input.match(/^audio:([^|]*)\|(https:\/\/.+)$/s);
  if (!match) return fail(input, "That isn't a link. Paste a full address or iframe code.");
  let title = match[1] || 'Podcast';
  try {
    title = decodeURIComponent(title);
  } catch {
    // Shown as it is.
  }
  return { ok: true, input, kind: 'audio', label: title, url: match[2], openUrl: match[2] };
}
export const audioInput = (title, url) => `audio:${encodeURIComponent(title.slice(0, 120))}|${url}`;

/** A podcast show followed through Apple's directory. Its card opens the show, not a stream. */
function parsePodcastShow(input) {
  const match = input.match(/^podcastshow:([^:]+)$/);
  if (!match) return fail(input, "That podcast show link isn't complete.");
  return { ok: true, input, kind: 'podcastshow', label: 'Podcast show', showId: match[1], openUrl: null };
}

/** The stored form of a file on this computer. The file itself is never stored. */
export const localInput = (id, name) => `local:${id}:${encodeURIComponent(name)}`;

function parseKick(url, host, input) {
  const segments = url.pathname.split('/').filter(Boolean);
  const make = (path) => ({
    ok: true, input, kind: 'kick', label: `Kick · ${path}`,
    openUrl: host === 'player.kick.com' ? `https://kick.com/${path}` : url.href,
    kick: { path },
  });
  if (host === 'player.kick.com') {
    return segments.length ? make(segments.join('/')) : fail(input, 'This Kick player link has no channel.');
  }
  const [channel, section] = segments;
  if (!channel) return fail(input, 'Paste a link to a Kick channel.');
  if (KICK_RESERVED.has(channel.toLowerCase())) return fail(input, "This Kick page isn't a channel.");
  if (segments.length === 1 || (segments.length === 2 && (section === 'videos' || section === 'clips'))) {
    return make(channel.toLowerCase());
  }
  return null; // A specific Kick video or clip: Kick has no official player, so try it as a page.
}

/**
 * The main entry point. Always returns a plain object: either
 * { ok: true, input, kind, label, openUrl, ... } or { ok: false, input, error }.
 */
export function parseSource(raw) {
  const input = String(raw ?? '').trim();
  if (!input) return fail(input, 'Paste a link or iframe code.');
  if (/^(?:bluesky|bsky):/i.test(input)) {
    const topic = input.slice(input.indexOf(':') + 1).trim().toLocaleLowerCase();
    if (topic !== 'trending' && topic !== 'videos') return fail(input, 'Only Bluesky trend videos can be opened from that address.');
    return {
      ok: true, input, kind: 'blueskyvideos',
      label: 'Bluesky · Trending videos',
      openUrl: 'https://bsky.app/',
      bluesky: { trending: true },
    };
  }
  // Topic feeds (notes/plans/topic-feeds.md): a live YouTube Shorts search for a topic.
  if (/^shortsearch:/i.test(input)) {
    const topic = input.slice('shortsearch:'.length).replace(/\s+/g, ' ').trim();
    if (!topic) return fail(input, 'Type a topic to search Shorts for.');
    return {
      ok: true, input, kind: 'youtubeshorts',
      label: `SHORTS · ${topic}`,
      openUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${topic} #shorts`)}`,
      shorts: { topic },
    };
  }
  if (/^(?:shorts|youtubeshorts):(?:feed)?$/i.test(input)) {
    return {
      ok: true, input, kind: 'youtubeshorts',
      label: 'SHORTS',
      openUrl: 'https://www.youtube.com/shorts/',
      shorts: { feed: true },
    };
  }
  // A Home shelf card: open the Shorts feed on this channel, starting at this Short.
  const shortStart = input.match(/^(?:shorts|youtubeshorts):feed:(UC[\w-]{22}):([\w-]{11})$/i);
  if (shortStart) {
    return {
      ok: true, input, kind: 'youtubeshorts',
      label: 'SHORTS',
      openUrl: `https://www.youtube.com/shorts/${shortStart[2]}`,
      shorts: { feed: true, channel: shortStart[1], start: shortStart[2] },
    };
  }
  if (input.startsWith('playlist:')) return parsePlaylist(input);
  // Pluto's stream URL carries a 24-hour token, so the tile stores only the channel id.
  if (/^pluto:/i.test(input)) {
    const id = input.slice('pluto:'.length).trim();
    if (!/^[\w-]{8,80}$/.test(id)) return fail(input, "That Pluto channel link is damaged.");
    return { ok: true, input, kind: 'pluto', label: 'Pluto TV', openUrl: null, pluto: { id } };
  }
  if (/^tiktoklive:/i.test(input)) {
    const name = input.slice('tiktoklive:'.length).trim().replace(/^@/, '');
    if (!/^[\w.]{2,24}$/.test(name)) return fail(input, "That isn't a TikTok username.");
    return {
      ok: true, input, kind: 'tiktoklive',
      label: `@${name}`,
      openUrl: `https://www.tiktok.com/@${name}/live`,
      tiktoklive: { username: name },
    };
  }
  // A native, read-only profile: the header and latest videos, without TikTok's page in a frame.
  // TikTok Following: one feed of all your accounts' newest videos (notes/plans/tiktok-following.md).
  if (/^tiktokfeed:following$/i.test(input)) {
    return { ok: true, input, kind: 'tiktok', label: 'TikTok · Following', openUrl: 'https://www.tiktok.com/following', tiktok: { following: true } };
  }
  // A Home shelf card: open Following on this account, starting at this video.
  const tiktokStart = input.match(/^tiktokfeed:following:([\w.]{2,24}):(\d{15,25})$/i);
  if (tiktokStart) {
    return {
      ok: true, input, kind: 'tiktok', label: 'TikTok · Following',
      openUrl: `https://www.tiktok.com/@${tiktokStart[1]}/video/${tiktokStart[2]}`,
      tiktok: { following: true, handle: tiktokStart[1], start: tiktokStart[2] },
    };
  }
  if (/^tiktokprofile:/i.test(input)) {
    const name = input.slice('tiktokprofile:'.length).trim().replace(/^@/, '');
    if (!/^[\w.]{2,24}$/.test(name)) return fail(input, "That isn't a TikTok username.");
    return {
      ok: true, input, kind: 'tiktokprofile',
      label: `TikTok · @${name}`,
      openUrl: `https://www.tiktok.com/@${name}`,
      tiktokprofile: { username: name },
    };
  }
  // A native, read-only YouTube channel room. The ID comes from a channel uploads feed.
  if (/^youtubechannel:/i.test(input)) {
    const id = input.slice('youtubechannel:'.length).trim();
    if (!/^UC[\w-]{22}$/.test(id)) return fail(input, "That isn't a YouTube channel ID.");
    return {
      ok: true, input, kind: 'youtubechannel',
      label: 'YouTube · Channel',
      openUrl: `https://www.youtube.com/channel/${id}`,
      youtubechannel: { id },
    };
  }
  if (input.startsWith('local:')) return parseLocal(input);
  if (input.startsWith('reader:')) return parseReader(input);
  if (input.startsWith('audio:')) return parseAudio(input);
  if (input.startsWith('podcastshow:')) return parsePodcastShow(input);
  if (input.startsWith('note:')) return parseNote(input);
  if (input.startsWith('boxscore:')) return parseBoxScoreInput(input);

  let text = input;
  if (/^</.test(input) || /<iframe\b/i.test(input)) {
    const src = extractIframeSrc(input);
    if (!src) return fail(input, "That code has no iframe with a src, so there's nothing to play.");
    text = src;
  }

  // A YouTube channel ID on its own, as YouTube's "Copy channel ID" gives it.
  if (/^UC[\w-]{22}$/.test(text)) {
    return parseYouTube(new URL(`https://www.youtube.com/channel/${text}/videos`), 'youtube.com', input);
  }

  const url = toUrl(text);
  if (!url) return fail(input, "That isn't a link. Paste a full address or iframe code.");
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return fail(input, 'Only http and https links can be played.');
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, '');

  if (YOUTUBE_HOSTS.has(host)) return parseYouTube(url, host, input);
  if (TWITCH_HOSTS.has(host) || host === 'clips.twitch.tv' || host === 'player.twitch.tv') {
    return parseTwitch(url, host, input);
  }
  if (host === 'kick.com' || host === 'player.kick.com') {
    const kick = parseKick(url, host, input);
    if (kick) return kick;
  }
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return parseTikTok(url, host, input);
  if (host === 'x.com' || host === 'twitter.com' || host === 'mobile.twitter.com' || host === 'mobile.x.com'
    || host === 'platform.twitter.com' || host === 't.co') {
    return parseX(url, host, input);
  }
  // A plain video file (ESPN's match videos, say) plays in the same video player as a stream.
  if (/\.(mp4|m4v|webm)$/i.test(url.pathname)) {
    return { ok: true, input, kind: 'hls', direct: true, label: `Video · ${host}`, openUrl: url.href, url: url.href };
  }
  // Samsung TV Plus and Roku short links are HLS manifests without an .m3u8 path.
  if (host === 'jmp2.uk' && /^\/(?:stvp|rok)-/i.test(url.pathname)) {
    return { ok: true, input, kind: 'hls', label: `HLS · ${host}`, openUrl: url.href, url: url.href };
  }
  // Plex's live channel parts are HLS manifests behind its library API.
  if (host === 'epg.provider.plex.tv' && /^\/library\/parts\//.test(url.pathname)) {
    return { ok: true, input, kind: 'hls', label: `HLS · ${host}`, openUrl: url.href, url: url.href };
  }
  if (/\.m3u8$/i.test(url.pathname)) {
    return { ok: true, input, kind: 'hls', label: `HLS · ${host}`, openUrl: url.href, url: url.href };
  }
  return { ok: true, input, kind: 'iframe', label: host, openUrl: url.href, url: url.href };
}

/** An http link is blocked by browsers on a secure page. Applies to direct links only. */
/**
 * The page a website tile has moved on to (a series' next episode, say), if it's worth keeping:
 * a secure page on the same site as the tile's own link, and not that link itself. Otherwise null.
 */
export function episodePage(input, href) {
  const source = parseSource(input);
  if (!source.ok || source.kind !== 'iframe' || typeof href !== 'string') return null;
  try {
    const home = new URL(source.url);
    const page = new URL(href);
    if (page.protocol !== 'https:' || page.origin !== home.origin || page.href === home.href) return null;
    return page.href;
  } catch {
    return null;
  }
}

/** Season and episode from an episode's address: /watch/123/2/8, s02e08, season-2-episode-8 or ?season=2&episode=8. */
export function episodeOf(href) {
  let url;
  try { url = new URL(href); } catch { return null; }
  const path = decodeURIComponent(url.pathname);
  const pick = (season, episode) => {
    const s = Number(season);
    const e = Number(episode);
    return Number.isInteger(s) && Number.isInteger(e) && s >= 1 && s < 100 && e >= 1 && e < 1000 ? { season: s, episode: e } : null;
  };
  const query = pick(url.searchParams.get('season') ?? url.searchParams.get('s'), url.searchParams.get('episode') ?? url.searchParams.get('e'));
  if (query) return query;
  const code = path.match(/s(\d{1,2})[ ._-]?e(\d{1,3})(?!\d)/i);
  if (code) return pick(code[1], code[2]);
  const words = path.match(/season[-_ ]?(\d{1,2})[/_ -]+episode[-_ ]?(\d{1,3})/i);
  if (words) return pick(words[1], words[2]);
  // A show's id, then season and episode, at the end: /watch/247718/2/8
  const tail = path.match(/\/\d+\/(\d{1,2})\/(\d{1,3})\/?$/);
  return tail ? pick(tail[1], tail[2]) : null;
}

export function isBlockedMixedContent(source, env) {
  if (source.kind !== 'iframe' && source.kind !== 'hls') return false;
  return env.protocol === 'https:' && source.url.startsWith('http:');
}

/** The address of the player for a source. Muted and autoplay are decided per tile. */
export function buildEmbedUrl(source, { muted, autoplay, controls = true, loop = true }, env) {
  if (source.kind === 'youtube') {
    const { id, list, channel, start, index, nocookie } = source.youtube;
    const base = `https://www.${nocookie ? 'youtube-nocookie' : 'youtube'}.com/embed/`;
    const params = new URLSearchParams({
      enablejsapi: '1',
      origin: env.origin,
      playsinline: '1',
      rel: '0',
      autoplay: autoplay ? '1' : '0',
      mute: muted ? '1' : '0',
    });
    if (controls === false) params.set('controls', '0');
    if (start) params.set('start', String(start));
    if (channel) {
      params.set('channel', channel);
      return `${base}live_stream?${params}`;
    }
    if (list) params.set('list', list);
    // YouTube ignores the playlist position when a video path is present, even with
    // index set; its playlist form is the one that starts where the song was picked.
    if (list && Number.isInteger(index) && index > 0) {
      params.set('listType', 'playlist');
      params.set('index', String(index));
      return `${base}?${params}`;
    }
    return `${base}${id || 'videoseries'}?${params}`;
  }
  if (source.kind === 'twitch') {
    const { type, id, time } = source.twitch;
    const params = new URLSearchParams();
    if (type === 'clip') {
      params.set('clip', id);
    } else {
      params.set(type, type === 'video' ? `v${id}` : id);
      if (time) params.set('time', toTwitchTime(time));
    }
    // Twitch refuses to play unless told which site it is on. This is read from the
    // address the app is really running at, so it works on any domain it's deployed to.
    params.set('parent', env.hostname);
    params.set('muted', String(Boolean(muted)));
    params.set('autoplay', String(Boolean(autoplay)));
    return `${type === 'clip' ? 'https://clips.twitch.tv/embed' : 'https://player.twitch.tv/'}?${params}`;
  }
  if (source.kind === 'kick') {
    const params = new URLSearchParams({ muted: String(Boolean(muted)), autoplay: String(Boolean(autoplay)) });
    return `https://player.kick.com/${source.kick.path}?${params}`;
  }
  if (source.kind === 'tiktok' && source.tiktok.profile) {
    // The card only loads with the details TikTok's own embed code adds.
    const params = new URLSearchParams({ lang: 'en-US', referrer: `${env.origin}/` });
    return `https://www.tiktok.com/embed/@${source.tiktok.profile}?${params}`;
  }
  if (source.kind === 'tiktok') {
    // TikTok has no "start muted" setting that can be undone, so sound is set by message.
    return `https://www.tiktok.com/player/v1/${source.tiktok.id}?autoplay=${autoplay ? 1 : 0}&muted=${muted ? 1 : 0}&rel=0${loop ? '' : '&loop=0'}`;
  }
  if (source.kind === 'x') {
    return `https://platform.twitter.com/embed/Tweet.html?id=${source.x.id}&theme=dark&dnt=true&hideThread=true`;
  }
  return source.url;
}
