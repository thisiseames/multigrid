// Player rendering: one small player per kind of source, all with the same shape.
//
//   el        the element to put in the tile
//   start()   begins playback; called once `el` is in the page
//   canMute   whether this player's sound can be controlled from here
//   setMuted  changes the sound
//   canVolume whether its level can be changed too
//   setVolume changes the level, 0 to 100
//   destroy() stops everything
//
// Problems are reported through onError(message). Only a parsed source's address is ever
// used: nothing pasted by the user reaches the page as HTML.

import { readTikTokLiveInfo, tiktokLiveInfoUrl } from '../extension/live.js';
import { isPetVideo, loadBlueskyVideos } from './bluesky.js';
import { mergeShortsAfter, readShortsSettings, roundRobinShorts, selectedShortsChannels, uniqueYouTubeChannels, markShortSeen, readShortsSeen } from './shorts.js';
import { chooseAgain, findFile, reopen } from './local-files.js';
import { buildEmbedUrl, isBlockedMixedContent, parseSource } from './sources.js';
import { tiktokFeedCards } from './tiktok-feed.js';
import { topicSearchUrl, topicShorts } from './topic-feeds.js';
import { FOLLOWING_VIDEOS, followingAccounts, followingOrder, growFollowing, markSeen, readSeen } from './tiktok-following.js';
import { loadTikTokAccount, loadTikTokProfile, loadTikTokVideoCaption, shortTikTokCount } from './tiktok-profile.js';
import { loadYouTubeChannel, readYouTubeSearchShorts } from './youtube-channel.js';
import { zliveEmbed } from './zlive.js';
import { broadcastInfo, vodInput } from './twitch.js';
import { listFavorites } from './storage.js';
import { parseXProfile, parseXProfileHtml, parseXVideoPage, xPostedAt } from './x-feed.js';
import { el, icon, iconButton, toast } from './ui.js';
import { ago, hasKey, itemById, loadIndex, openStory, safeFragment, sourceColor } from './reader.js';
import { readThreads, threadFor } from './follow-story.js';
import { readerListen, stopReaderSpeech } from './reader-listen.js';
import { runBoxScore } from './boxscore.js';
import { DONE_AT, forgetPlace, isPlayed, notePlace, placeOf, rememberMedia, resumePoint, showResumed } from './resume.js';

const scripts = new Map();

function loadScript(src) {
  if (!scripts.has(src)) {
    scripts.set(src, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        scripts.delete(src);
        reject(new Error(`Could not load ${src}`));
      };
      document.head.append(script);
    }));
  }
  return scripts.get(src);
}

function makeFrame(src) {
  const frame = document.createElement('iframe');
  frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.title = 'Video player';
  frame.src = src;
  return frame;
}

/** Daddy Live's wrapper puts its 47-player bar under the clean matchora player. */
function daddyLivePlayer(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:'
      && /^\/player\/embed\.php$/.test(parsed.pathname)
      && /(^|\.)daddylive\.(app|at)$/i.test(parsed.hostname);
  } catch {
    return false;
  }
}

// iPhones leave the level to the phone's own buttons, and setting it does nothing.
const levelWorks = (() => {
  const probe = document.createElement('audio');
  probe.volume = 0.5;
  return probe.volume === 0.5;
})();

/** A finger-driven screen, where Safari draws its own big "unmute" button over a muted video. */
const touchScreen = () => Boolean(window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

/** The MULTIGRID Sound extension says it's here. It can reach a player inside any embed. */
const hasSoundExtension = () => document.documentElement.dataset.multigridSound === '1';
/** Version 1.2 of the extension can also pause and play players inside embeds. */
const extensionCanPause = () => document.documentElement.dataset.multigridPause === '1';
/** Version 1.3 can also jump back and forward inside embeds. */
const extensionCanSeek = () => document.documentElement.dataset.multigridSeek === '1';

function extensionSound(frame, muted, volume) {
  const wanted = { muted, volume };
  const send = () => frame.contentWindow?.postMessage({ multigridSound: { muted: wanted.muted, volume: wanted.volume / 100 } }, '*');
  const onMessage = (event) => {
    if (event.source === frame.contentWindow && event.data?.multigridSoundAsk) send();
  };
  return {
    start() {
      window.addEventListener('message', onMessage);
      frame.addEventListener('load', send);
      // A browser may hold back sound until the first click on the page.
      window.addEventListener('pointerdown', send, { once: true });
    },
    setMuted(next) {
      wanted.muted = next;
      send();
    },
    setVolume(next) {
      wanted.volume = next;
      send();
    },
    setPaused(next) {
      frame.contentWindow?.postMessage({ multigridPlay: { paused: Boolean(next) } }, '*');
    },
    seekBy(seconds) {
      frame.contentWindow?.postMessage({ multigridSeek: { by: seconds } }, '*');
    },
    stop() {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('pointerdown', send);
    },
  };
}

/* Version 1.4 of the extension remembers where you stopped inside an embed (a series
   episode) and jumps back there itself. It tells MULTIGRID, which shows the usual note. The
   message comes from the player's frame, often nested deeper, so the tile is found by
   walking up from it to one of MULTIGRID's own frames. */
function tileFrameOf(source) {
  let node = source;
  for (let depth = 0; node && depth < 8; depth += 1) {
    const match = [...document.querySelectorAll('iframe')].find((frame) => frame.contentWindow === node);
    if (match) return match;
    if (node.parent === node) return null;
    node = node.parent;
  }
  return null;
}
// Embeds that report progress (extension 1.5), with what each tile is, for Continue watching.
const embedTiles = new Map(); // frame -> describe()
window.addEventListener('message', (event) => {
  const progress = event.data?.multigridProgress;
  if (!progress || !Number.isFinite(progress.at) || !Number.isFinite(progress.length)) return;
  const frame = tileFrameOf(event.source);
  const describe = frame && embedTiles.get(frame);
  const tile = describe?.();
  if (!tile?.input) return;
  // The extension itself jumps back to the place; this only lists it. A series that moved on
  // keeps one card, which opens the episode it's on.
  notePlace(`embed:${tile.input}`, progress.at, progress.length, { input: tile.input, page: tile.page || '', name: tile.name, from: '' });
});
// Extension 1.6 says where a tile's own page is now, such as a series' next episode.
const pageTiles = new Map(); // frame -> onPage(href)
window.addEventListener('message', (event) => {
  const href = event.data?.multigridPage?.href;
  if (typeof href !== 'string' || !event.source) return;
  // Only a tile's own page, not anything inside it.
  const frame = [...pageTiles.keys()].find((item) => item.contentWindow === event.source);
  if (frame) pageTiles.get(frame)(href);
});
window.addEventListener('message', (event) => {
  const resumed = event.data?.multigridResumed;
  if (!resumed || !Number.isFinite(resumed.at)) return;
  const frame = tileFrameOf(event.source);
  if (!frame) return;
  showResumed(frame.parentElement, resumed.at, () => frame.contentWindow?.postMessage({ multigridStartOver: true }, '*'));
});

/** Players whose only sound control is their address: changing it reloads the player. */
function addressMutedPlayer(source, options) {
  const { muted, volume, autoplay, env } = options;
  const frame = makeFrame(buildEmbedUrl(source, { muted, autoplay }, env));
  const extension = hasSoundExtension() ? extensionSound(frame, muted, volume) : null;
  return {
    el: frame,
    canMute: true,
    canVolume: Boolean(extension) && levelWorks,
    canPause: Boolean(extension) && extensionCanPause(),
    setPaused(next) { extension?.setPaused(next); },
    canSeek: Boolean(extension) && extensionCanSeek(),
    seekBy(seconds) { extension?.seekBy(seconds); },
    start() {
      extension?.start();
    },
    setMuted(next) {
      if (extension) extension.setMuted(next);
      else frame.src = buildEmbedUrl(source, { muted: next, autoplay: true, controls }, env);
    },
    setVolume(next) {
      extension?.setVolume(next);
    },
    destroy() {
      extension?.stop();
      embedTiles.delete(frame);
      frame.removeAttribute('src');
    },
  };
}

const YOUTUBE_ERRORS = {
  2: "YouTube says this video's link isn't valid.",
  5: "This video can't play in this browser.",
  100: 'This video is private, removed or not found.',
  // YouTube also sends these two for a video that doesn't exist and for its bot check.
  101: "YouTube won't play this here. Its owner may not allow other sites, the video may not exist, or YouTube may want you to sign in first.",
  150: "YouTube won't play this here. Its owner may not allow other sites, the video may not exist, or YouTube may want you to sign in first.",
  152: "YouTube won't play this video on other sites.",
  153: 'YouTube needs to know which site this is, and your browser hid that. A privacy setting or extension may be the cause.',
};

/* YouTube's player can't always load a channel's uploads list on its own. In about three
   browser sessions in ten it shows "Video unavailable", and reloading doesn't help. Starting
   from the newest video, with the list behind it, plays every time. YouTube's oEmbed answer
   for the list names that video in its thumbnail, and it's allowed to be read from here. */
const newestCache = new Map();

export function newestUpload(list) {
  const cached = newestCache.get(list);
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) return Promise.resolve(cached.id);
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/playlist?list=${list}`)}`;
  return fetch(url, { signal: AbortSignal.timeout?.(4000) })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      const id = String(data?.thumbnail_url ?? '').match(/\/vi(?:_webp)?\/([\w-]{11})\//)?.[1] ?? null;
      if (id) newestCache.set(list, { id, at: Date.now() });
      return id;
    })
    .catch(() => null);
}

function youtubePlayer(source, options) {
  const { muted, volume, autoplay, controls = true, env, onError, onCapability, onPlayState } = options;
  const { id, list, channel } = source.youtube;
  const isUploads = Boolean(list?.startsWith('UU') && !id && !channel);
  const frame = makeFrame(isUploads ? 'about:blank' : buildEmbedUrl(source, { muted, autoplay, controls }, env));
  let api = null;
  let wanted = muted;
  let level = volume;
  let destroyed = false;

  // A channel or playlist gets Back, Next and where it is, like a TikTok feed. They show once
  // YouTube has loaded the list, because until then there's nothing to move through.
  const counter = el('span', { class: 'feed-count', textContent: '' });
  const listButtons = list ? [
    iconButton('back', 'Previous video', () => api?.previousVideo()),
    counter,
    iconButton('next', 'Next video', () => api?.nextVideo()),
  ] : null;
  const playlist = () => (api?.getPlaylist?.() ?? null);
  const showPlace = () => {
    if (!listButtons) return;
    const items = playlist();
    const known = Boolean(items?.length > 1);
    for (const node of listButtons) node.hidden = !known;
    if (known) counter.textContent = `${Math.max(0, api.getPlaylistIndex()) + 1}/${items.length}`;
  };
  listButtons?.forEach((node) => { node.hidden = true; });

  // Long videos remember where you stopped, and start there next time.
  const checked = new Set();
  let keeper = null;
  const videoKey = () => {
    const data = api?.getVideoData?.();
    return data?.video_id && !data.isLive ? `yt:${data.video_id}` : '';
  };
  const keepPlace = () => {
    const key = videoKey();
    if (!key) return;
    // Continue watching opens the video itself, even when the tile is a channel.
    const data = api.getVideoData?.();
    const tile = options.describe?.() || {};
    notePlace(key, api.getCurrentTime?.(), api.getDuration?.(), {
      input: `https://www.youtube.com/watch?v=${data.video_id}`,
      name: data.title || tile.name || 'YouTube video',
      from: data.author || tile.name || '',
    });
  };
  const maybeResume = () => {
    const key = videoKey();
    if (!key || checked.has(key)) return;
    checked.add(key);
    const point = resumePoint(key);
    const length = api.getDuration?.() || 0;
    if (!point || (length && point >= length * DONE_AT)) return;
    api.seekTo(point, true);
    showResumed(frame.parentElement, point, () => { api?.seekTo(0, true); forgetPlace(key); });
  };

  // YouTube switches captions on by itself for a video that starts muted — and every tile starts muted so it can
  // autoplay. Turn them off once per video; the player's own CC button still turns them on (owner, Nov 30).
  const captionsDoneFor = new Set();
  const captionsOff = () => {
    const id = api?.getVideoData?.()?.video_id || '';
    if (!api || captionsDoneFor.has(id)) return;
    if (id) captionsDoneFor.add(id);
    try { api.unloadModule?.('captions'); api.unloadModule?.('cc'); } catch { /* an older player */ }
  };

  const self = {
    el: frame,
    canMute: true,
    canVolume: levelWorks,
    onEnded: null,
    // Where the video is, and a link to that exact video, for "Send to phone".
    place() {
      const key = videoKey();
      if (!key) return null;
      const data = api.getVideoData?.();
      return { key, at: Math.floor(api.getCurrentTime?.() || 0), length: Math.round(api.getDuration?.() || 0), input: `https://www.youtube.com/watch?v=${data.video_id}`, name: data.title || '' };
    },
    // What the hover card shows: the video, where it is, and whether it's live.
    info() {
      const data = api?.getVideoData?.();
      if (!data) return null;
      return { id: data.video_id || '', title: data.title || '', author: data.author || '', live: Boolean(data.isLive), at: api.getCurrentTime?.() || 0, length: api.getDuration?.() || 0 };
    },
    canPause: true,
    setPaused(next) {
      if (!api) return;
      if (next) api.pauseVideo(); else api.playVideo();
    },
    canSeek: true,
    seekBy(seconds) {
      if (!api?.getCurrentTime) return;
      api.seekTo(Math.max(0, api.getCurrentTime() + seconds), true);
    },
    stripButtons: listButtons,
    playlist: () => (api?.getPlaylist?.() ?? []),
    async start() {
      if (isUploads) {
        // The channel's videos-only list leaves Shorts out. A channel with nothing but Shorts
        // has no such list, so it plays everything. If both lookups fail, the plain address is
        // still worth a try.
        const videosOnly = `UULF${list.slice(2)}`;
        let chosen = videosOnly;
        let newest = await newestUpload(videosOnly);
        if (!newest) {
          chosen = list;
          newest = await newestUpload(list);
        }
        if (destroyed) return;
        const youtube = newest ? { ...source.youtube, id: newest, list: chosen } : source.youtube;
        frame.src = buildEmbedUrl({ ...source, youtube }, { muted: wanted, autoplay }, env);
      }
      window.YT = window.YT || {};
      const ready = new Promise((resolve) => {
        if (window.YT.Player) return resolve();
        const previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          previous?.();
          resolve();
        };
        return undefined;
      });
      loadScript('https://www.youtube.com/iframe_api').then(() => ready).then(() => {
        if (destroyed) return;
        const player = new window.YT.Player(frame, {
          events: {
            onReady() {
              api = player;
              captionsOff();
              api.setVolume(level);
              if (wanted) api.mute(); else api.unMute();
              showPlace();
              maybeResume();
              clearInterval(keeper);
              keeper = setInterval(() => { if (api?.getPlayerState?.() === 1) keepPlace(); }, 10000);
            },
            onStateChange(event) {
              showPlace();
              if (event.data === 1) captionsOff();
              if (event.data === 1) onPlayState?.(false);
              if (event.data === 2) onPlayState?.(true);
              if (event.data === 1) maybeResume();
              if (event.data === 2 || event.data === 0) keepPlace();
              // X-Ray's trailers and extras close themselves when the video ends.
              if (event.data === 0) self.onEnded?.();
            },
            onError(event) {
              // One video in a list that won't play here shouldn't stop the whole tile.
              const items = playlist();
              if (items?.length > 1 && api.getPlaylistIndex() < items.length - 1) {
                api.nextVideo();
                return;
              }
              onError(YOUTUBE_ERRORS[event.data] || `YouTube couldn't play this (code ${event.data}).`);
            },
          },
        });
      }).catch(() => {
        // The video still plays; only our button goes, because it couldn't do anything.
        self.canMute = false;
        self.canVolume = false;
        onCapability();
      });
    },
    setMuted(next) {
      wanted = next;
      if (!api) return;
      if (next) api.mute(); else api.unMute();
    },
    setVolume(next) {
      level = next;
      api?.setVolume(next);
    },
    // Whether YouTube's player is ready to take loadNow.
    ready: () => Boolean(api?.loadPlaylist),
    /** Play another video or playlist position in this same player, right now. The iPhone only lets a
     * video start with sound inside a tap, so the Music player calls this from the tap itself instead of
     * making a new player that would start a second later (notes/plans/phone-music.md). */
    loadNow({ id = '', list = '', index = 0 } = {}, { muted: quiet = wanted, volume: loud = level } = {}) {
      if (!api?.loadPlaylist) return false;
      wanted = quiet;
      level = loud;
      if (!list && !id) return false;
      api.setVolume(loud);
      if (quiet) api.mute(); else api.unMute();
      if (list) api.loadPlaylist({ list, listType: 'playlist', index: Math.max(0, index) });
      else api.loadVideoById(id);
      api.playVideo();
      return true;
    },
    destroy() {
      destroyed = true;
      clearInterval(keeper);
      try { keepPlace(); } catch { /* the player is already gone */ }
      frame.removeAttribute('src');
    },
  };
  return self;
}

let twitchEmbedCount = 0;

function twitchPlayer(source, options) {
  const { type, id, time } = source.twitch;
  // Clips aren't supported by Twitch's scripted player, so they use the plain address.
  if (type === 'clip') return addressMutedPlayer(source, { ...options, autoplay: options.autoplay });

  const { muted, volume, autoplay, env } = options;
  const holder = document.createElement('div');
  holder.className = 'player-fill';
  holder.id = `twitch-embed-${twitchEmbedCount++}`;
  let api = null;
  let fallback = null;
  let wanted = muted;
  let level = volume;
  let destroyed = false;
  let wasPlaying = false;
  // A past broadcast remembers where you are (Stream Rewind, Dec 10): saved every 15 s while it plays, and
  // opened again from there when the link names no second.
  const vodKey = type === 'video' ? `twitchvod:${String(id).replace(/^v/, '')}` : '';
  let placeTimer = 0;
  const keepVodPlace = () => {
    if (!vodKey || !api?.getCurrentTime || api.isPaused?.()) return;
    const info = broadcastInfo(id);
    const length = api.getDuration?.() || info?.seconds || 0;
    notePlace(vodKey, api.getCurrentTime(), length, {
      input: vodInput(id), name: info?.name || options.describe?.()?.name || 'Twitch broadcast', from: 'Twitch',
    });
  };
  const startAt = time || (vodKey ? resumePoint(vodKey) : 0);
  return {
    el: holder,
    canMute: true,
    canVolume: levelWorks,
    canPause: true,
    setPaused(next) {
      if (!api) return;
      if (next) api.pause(); else api.play();
    },
    place() {
      if (!vodKey || !api?.getCurrentTime) return null;
      return { key: vodKey, at: Math.floor(api.getCurrentTime() || 0), length: Math.round(api.getDuration?.() || 0), input: vodInput(id), name: broadcastInfo(id)?.name || 'Twitch broadcast' };
    },
    // A live channel only plays at the live edge; past broadcasts can be moved through.
    canSeek: type === 'video',
    seekBy(seconds) {
      if (!api?.getCurrentTime) return;
      api.seek(Math.max(0, api.getCurrentTime() + seconds));
    },
    // Twitch stops when covered, and doesn't start again by itself.
    rememberPlayback() {
      wasPlaying = api ? !api.isPaused() : autoplay;
    },
    resumePlayback() {
      if (!wasPlaying) return;
      // Twitch needs a moment to see that it's uncovered, so ask again if it didn't take.
      for (const delay of [300, 1200, 3000]) {
        setTimeout(() => {
          if (!destroyed && api?.isPaused()) api.play();
        }, delay);
      }
    },
    start() {
      loadScript('https://player.twitch.tv/js/embed/v1.js').then(() => {
        if (destroyed) return;
        const player = new window.Twitch.Player(holder.id, {
          width: '100%',
          height: '100%',
          [type]: type === 'video' ? `v${id}` : id,
          parent: [env.hostname],
          autoplay,
          muted,
          time: startAt ? `${Math.floor(startAt)}s` : undefined,
        });
        if (vodKey) placeTimer = setInterval(keepVodPlace, 15000);
        player.addEventListener(window.Twitch.Player.READY, () => {
          api = player;
          if (wanted !== muted) api.setMuted(wanted);
          api.setVolume(level / 100);
        });
        // Twitch goes back to its own level after an ad, so ask again when the stream starts.
        player.addEventListener(window.Twitch.Player.PLAYING, () => api?.setVolume(level / 100));
        player.addEventListener(window.Twitch.Player.PLAY, () => options.onPlayState?.(false));
        player.addEventListener(window.Twitch.Player.PAUSE, () => options.onPlayState?.(true));
      }).catch(() => {
        if (destroyed) return;
        fallback = addressMutedPlayer(source, { ...options, muted: wanted, volume: level });
        holder.append(fallback.el);
      });
    },
    setMuted(next) {
      wanted = next;
      if (api) api.setMuted(next);
      else if (fallback) fallback.setMuted(next);
    },
    setVolume(next) {
      level = next;
      if (api) api.setVolume(next / 100);
      else fallback?.setVolume(next);
    },
    destroy() {
      keepVodPlace();
      clearInterval(placeTimer);
      destroyed = true;
      holder.replaceChildren();
    },
  };
}

function hlsPlayer(source, options) {
  const { muted, volume, autoplay, onError } = options;
  const video = document.createElement('video');
  // On a phone the browser's controls put a huge "unmute" button over a muted,
  // playing stream. MULTIGRID already has pause, mute and fullscreen for the
  // tuned stream, so leave the picture clean there.
  video.controls = !touchScreen();
  video.setAttribute('playsinline', '');
  video.volume = volume / 100;
  // Safari decides on autoplay from the attribute, not just the property.
  if (muted) video.setAttribute('muted', '');
  video.muted = muted;
  if (autoplay) {
    video.setAttribute('autoplay', '');
    // If the browser still holds back, the player's own play button remains.
    video.addEventListener('loadedmetadata', () => video.play().catch(() => {}), { once: true });
  }
  let hls = null;
  let destroyed = false;
  let recovered = false;
  // A recording with an end remembers where you stopped; a live channel never does.
  const keepPlace = rememberMedia(video, () => `link:${source.url}`, () => video.parentElement, () => options.describe?.());

  const networkMessage = (code) => {
    if (code === 404 || code === 410) return 'This stream was not found. It may have ended or moved.';
    if (code === 401 || code === 403) return "This stream's server refused access. The link may need a fresh token.";
    return "This stream didn't load. Its server may be offline, or it may not allow outside players.";
  };

  async function useHlsJs() {
    await loadScript('vendor/hls.min.js');
    if (destroyed) return;
    const { Hls } = window;
    if (!Hls.isSupported()) {
      onError("This browser can't play .m3u8 streams.");
      return;
    }
    hls = new Hls();
    hls.on(Hls.Events.ERROR, (_event, data) => {
      if (!data.fatal) return;
      if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered) {
        recovered = true;
        hls.recoverMediaError();
        return;
      }
      if (data.type === Hls.ErrorTypes.NETWORK_ERROR) onError(networkMessage(data.response?.code));
      else onError("This stream couldn't be played. Its video format may not be supported in this browser.");
    });
    hls.loadSource(source.url);
    hls.attachMedia(video);
  }

  return {
    el: video,
    canMute: true,
    canVolume: levelWorks,
    place: () => keepPlace.place(),
    info: () => ({ live: !Number.isFinite(video.duration), at: video.currentTime || 0, length: Number.isFinite(video.duration) ? video.duration : 0 }),
    start() {
      if (source.direct) {
        // A plain video file: the browser plays it itself.
        video.addEventListener('error', () => { if (!destroyed) onError("This video didn't load. It may have been moved or taken down."); }, { once: true });
        video.src = source.url;
        return;
      }
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native playback gives no reason when it fails, so hls.js is asked as a second
        // opinion: it may play the stream, and if not, it can say what went wrong.
        video.addEventListener('error', () => {
          if (hls || destroyed) return;
          video.removeAttribute('src');
          useHlsJs().catch(() => onError("This stream didn't load."));
        });
        video.src = source.url;
      } else {
        useHlsJs().catch(() => onError("MULTIGRID's stream player didn't load. Check your connection and try again."));
      }
    },
    setMuted(next) {
      video.muted = next;
    },
    setVolume(next) {
      video.volume = next / 100;
    },
    destroy() {
      keepPlace();
      destroyed = true;
      hls?.destroy();
      video.removeAttribute('src');
      video.load();
    },
  };
}

/* ---------- Pluto TV ---------- */

const PLUTO_BOOT = 'https://boot.pluto.tv/v4/start';
let plutoSession = null;

async function plutoSessionData() {
  if (plutoSession && Date.now() - plutoSession.at < 30 * 60 * 1000) return plutoSession;
  if (!hasSoundExtension()) {
    throw new Error('Pluto TV needs the MULTIGRID Sound extension. Enable it, then reload this tile.');
  }
  const clientId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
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
  const response = await fetch(`${PLUTO_BOOT}?${params}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout?.(15000),
  });
  if (!response.ok) throw new Error(`Pluto answered ${response.status}.`);
  const data = await response.json();
  if (!data?.sessionToken) throw new Error('Pluto did not return a session token.');
  plutoSession = {
    at: Date.now(),
    token: data.sessionToken,
    stitcher: String(data.servers?.stitcher || '').replace(/\/+$/, ''),
    params: String(data.stitcherParams || ''),
  };
  return plutoSession;
}

async function plutoStreamUrl(id) {
  const session = await plutoSessionData();
  const base = session.stitcher || 'https://cfd-v4-service-channel-stitcher-use1-1.prd.pluto.tv';
  const query = new URLSearchParams(session.params);
  query.set('jwt', session.token);
  query.set('masterJWTPassthrough', 'true');
  return `${base}/v2/stitch/hls/channel/${encodeURIComponent(id)}/master.m3u8?${query}`;
}

/** Pluto's stream token expires, so the channel is resolved when the tile starts. */
function plutoPlayer(source, options) {
  const id = String(source.pluto?.id || '');
  let muted = options.muted;
  let volume = options.volume;
  let inner = null;
  let stopped = false;
  let wantPaused = false;
  const text = el('p', { textContent: 'Finding this Pluto channel…' });
  const retry = el('button', { type: 'button', class: 'pluto-retry', textContent: 'Try again', hidden: true });
  const status = el('div', { class: 'pluto-status' }, el('b', { textContent: 'Pluto TV' }), text, retry);
  const box = el('div', { class: 'pluto-live' }, status);

  const tune = async () => {
    if (stopped) return;
    box.replaceChildren(status);
    status.hidden = false;
    text.textContent = 'Finding this Pluto channel…';
    retry.hidden = true;
    inner?.destroy();
    inner = null;
    try {
      const url = await plutoStreamUrl(id);
      if (stopped) return;
      const player = hlsPlayer({ ...source, kind: 'hls', url, label: 'Pluto TV' }, { ...options, muted, volume });
      inner = player;
      box.replaceChildren(player.el);
      player.el.addEventListener('play', () => options.onPlayState?.(false));
      player.el.addEventListener('pause', () => options.onPlayState?.(true));
      player.start();
      if (wantPaused) player.el.pause();
      else if (options.autoplay) player.el.play().catch(() => {});
    } catch (error) {
      box.replaceChildren(status);
      status.hidden = false;
      text.textContent = error?.message === 'Failed to fetch'
        ? 'Pluto could not be reached. Reload MULTIGRID Sound 1.19 in chrome://extensions, then try again.'
        : (error?.message || 'Pluto did not answer.');
      retry.hidden = false;
    }
  };
  retry.addEventListener('click', tune);

  return {
    el: box,
    canMute: true,
    canVolume: levelWorks,
    canPause: true,
    canSeek: true,
    start: tune,
    setMuted(next) {
      muted = next;
      inner?.setMuted(next);
    },
    setVolume(next) {
      volume = next;
      inner?.setVolume(next);
    },
    setPaused(next) {
      wantPaused = Boolean(next);
      if (!inner) return;
      if (next) inner.el.pause();
      else inner.el.play().catch(() => {});
    },
    seekBy(seconds) {
      const video = inner?.el;
      const range = video?.seekable;
      if (!range?.length) return;
      const start = range.start(0);
      const end = range.end(range.length - 1);
      video.currentTime = Math.min(end, Math.max(start, video.currentTime + seconds));
    },
    info: () => inner?.info?.() || {},
    destroy() {
      stopped = true;
      inner?.destroy();
    },
  };
}

const TIKTOK_ERRORS = {
  1001: "TikTok can't find this video. It may be private or removed.",
  2001: "TikTok's servers couldn't load this video. Try again in a moment.",
  3001: "This TikTok video couldn't play.",
};

/* One vertical TikTok video list: a scroll-snap stack of covers with one live TikTok player.
   Used by the account feed and by a profile video opened over the profile. */
function makeTikTokScroller({
  cards: initialCards = [], startIndex = 0, startId: initialStartId = '', handle = '', avatar: initialAvatar = '',
  muted = true, volume = 100, env, wrap = false, withStrip = false, tile = false,
  status = 'Loading videos…', onCapability, onPlayState,
} = {}) {
  const handleText = String(handle || '').replace(/^@/, '');
  let cards = Array.isArray(initialCards) ? [...initialCards] : [];
  let index = Math.max(0, Math.min(cards.length - 1, Number(startIndex) || 0));
  // A Home shelf card can ask the feed to start on one video once it appears.
  let startId = String(initialStartId || '');
  let avatarUrl = String(initialAvatar || '');
  let current = null;
  let currentId = '';
  let wantedMuted = Boolean(muted);
  let level = Number(volume) || 100;
  let paused = false;
  let started = false;
  let stopped = false;
  let scrollTimer = 0;
  let lastHeight = 0;

  const avatar = el('img', { class: 'shorts-avatar', alt: '', referrerPolicy: 'no-referrer' });
  avatar.addEventListener('error', () => { avatar.hidden = true; });
  const name = el('b', { class: 'shorts-name', textContent: handleText ? `@${handleText}` : 'TikTok' });
  const title = el('p', { class: 'shorts-title', textContent: '' });
  const views = el('small', { class: 'shorts-views', textContent: '' });
  const overlay = el('div', { class: 'shorts-overlay' },
    el('div', { class: 'shorts-caption' },
      el('div', { class: 'shorts-who' }, avatar, name),
      title, views));
  const statusKicker = el('span', { class: 'live-status-kicker', textContent: 'TIKTOK' });
  const statusTitle = el('b', { class: 'live-status-title', textContent: 'TikTok' });
  const statusText = el('p', { class: 'live-status-text', textContent: status });
  const statusBox = el('div', { class: 'live-status shorts-status' }, statusKicker, statusTitle, statusText);
  const counter = el('span', { class: 'feed-count', textContent: '' });
  const back = iconButton('back', 'Previous video', () => go(-1));
  const next = iconButton('next', 'Next video', () => go(1));
  const scroll = el('div', { class: 'shorts-scroll' });
  const track = el('div', { class: 'shorts-track' });
  scroll.append(track);
  const stage = el('div', { class: 'shorts-stage' }, scroll, overlay);
  const box = el('div', { class: `tiktok-scroll${tile ? ' tiktok-feed-tile' : ''}` }, stage, statusBox);
  const cardsEls = new Map();
  overlay.hidden = true;

  const setStatus = (heading, message) => {
    statusBox.hidden = false;
    overlay.hidden = true;
    statusTitle.textContent = heading || 'TikTok';
    statusText.textContent = message || '';
  };

  const applyAvatar = () => {
    avatar.hidden = !avatarUrl;
    if (avatarUrl && avatar.src !== avatarUrl) avatar.src = avatarUrl;
  };

  const fill = (card) => {
    // A mixed feed (TikTok Following) names each video's own account.
    if (card?.handle) name.textContent = `@${card.handle}`;
    applyAvatar();
    title.textContent = card?.title || '';
    views.textContent = [
      card?.views || '',
      card?.likes ? `${shortTikTokCount(card.likes)} likes` : '',
      card?.comments ? `${shortTikTokCount(card.comments)} comments` : '',
    ].filter(Boolean).join(' · ');
    counter.textContent = cards.length ? `${index + 1}/${cards.length}` : '';
    overlay.hidden = !card;
  };

  const cleanup = () => {
    if (!current) return;
    const player = current;
    current = null;
    if (player.el?.isConnected) player.el.remove();
    player.destroy();
  };

  const positionCards = () => {
    const height = scroll.clientHeight;
    if (!height) return;
    lastHeight = height;
    track.style.height = `${Math.max(cards.length, 1) * height}px`;
    for (const [at, node] of cardsEls) {
      node.style.height = `${height}px`;
      node.style.top = `${at * height}px`;
    }
  };

  const cardFor = (at) => {
    const node = el('div', { class: 'shorts-card' });
    node.dataset.index = String(at);
    const item = cards[at];
    if (item?.cover) {
      const cover = el('img', {
        class: 'shorts-cover', src: item.cover, alt: '', loading: 'lazy', draggable: false,
        referrerPolicy: 'no-referrer',
      });
      cover.addEventListener('error', () => cover.remove(), { once: true });
      node.append(cover);
    }
    cardsEls.set(at, node);
    track.append(node);
    return node;
  };

  const renderWindow = (center = index) => {
    if (!cards.length) {
      for (const node of cardsEls.values()) node.remove();
      cardsEls.clear();
      positionCards();
      return;
    }
    const start = Math.max(0, center - 3);
    const end = Math.min(cards.length - 1, center + 4);
    for (const [at, node] of [...cardsEls]) {
      if (at < start || at > end) {
        node.remove();
        cardsEls.delete(at);
      }
    }
    for (let at = start; at <= end; at += 1) {
      if (!cardsEls.has(at)) cardFor(at);
    }
    positionCards();
  };

  const showCardError = (message) => {
    const node = cardsEls.get(index);
    if (!node || node.querySelector('.shorts-card-error')) return;
    node.append(el('p', {
      class: 'shorts-card-error',
      textContent: message || 'This video did not play. Scroll for the next.',
    }));
  };

  const mount = (at) => {
    if (stopped || !cards.length) return;
    const target = Math.max(0, Math.min(cards.length - 1, at));
    const card = cards[target];
    if (!card?.id) return;
    if (current && currentId === card.id) {
      index = target;
      fill(card);
      const node = cardsEls.get(target);
      if (node && current.el.parentElement !== node) node.append(current.el);
      if (!paused) current.setPaused?.(false);
      return;
    }
    index = target;
    currentId = card.id;
    paused = false;
    cleanup();
    fill(card);
    renderWindow(target);
    const node = cardsEls.get(target);
    if (!node) return;
    node.querySelector('.shorts-card-error')?.remove();
    current = tiktokPlayer({ kind: 'tiktok', tiktok: { id: card.id } }, {
      muted: wantedMuted,
      volume: level,
      autoplay: true,
      loop: false,
      env,
      onError: (message) => {
        showCardError(message);
        setTimeout(() => { if (!stopped && currentId === card.id) go(1); }, 1200);
      },
      onCapability: () => onCapability?.(),
      onPlayState: (nextPaused) => { paused = Boolean(nextPaused); onPlayState?.(nextPaused); },
      onEnded: () => { if (!stopped && currentId === card.id) go(1); },
    });
    node.append(current.el);
    current.start();
    statusBox.hidden = true;
  };

  const show = (at) => {
    if (!started || stopped || !cards.length) return;
    const target = Math.max(0, Math.min(cards.length - 1, at));
    mount(target);
    const height = scroll.clientHeight;
    if (height) scroll.scrollTop = target * height;
  };

  const scrollToIndex = (at, smooth = true) => {
    const height = scroll.clientHeight;
    if (!height) return;
    scroll.scrollTo({ top: at * height, behavior: smooth ? 'smooth' : 'auto' });
  };

  const go = (delta) => {
    if (!cards.length) return;
    const from = index;
    let target = from + delta;
    let wrapped = false;
    if (target < 0) {
      if (!wrap) return;
      target = cards.length - 1;
      wrapped = true;
    }
    if (target >= cards.length) {
      if (!wrap) return;
      target = 0;
      wrapped = true;
    }
    if (target === from) return;
    mount(target);
    scrollToIndex(target, !wrapped);
  };

  const onScroll = () => {
    if (stopped || !cards.length) return;
    const height = scroll.clientHeight;
    if (!height) return;
    const at = Math.min(cards.length - 1, Math.max(0, Math.round(scroll.scrollTop / height)));
    if (at === index) return;
    index = at;
    fill(cards[at]);
    current?.setPaused?.(true);
    renderWindow(at);
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollTimer = 0;
      if (!stopped) mount(at);
    }, 140);
  };

  const setCards = (nextCards, { avatar: nextAvatar = '' } = {}) => {
    cards = (Array.isArray(nextCards) ? nextCards : []).filter((card) => card?.id);
    if (nextAvatar) avatarUrl = String(nextAvatar);
    if (!cards.length) {
      cleanup();
      currentId = '';
      index = 0;
      for (const node of cardsEls.values()) node.remove();
      cardsEls.clear();
      positionCards();
      overlay.hidden = true;
      counter.textContent = '';
      setStatus('TikTok', 'No videos right now.');
      return;
    }
    const previous = currentId;
    const found = previous ? cards.findIndex((card) => card.id === previous) : -1;
    if (current && found === index) {
      fill(cards[index]);
      const active = cardsEls.get(index);
      if (active && cards[index].cover && !active.querySelector('.shorts-cover')) {
        const cover = el('img', {
          class: 'shorts-cover', src: cards[index].cover, alt: '', loading: 'lazy', draggable: false,
          referrerPolicy: 'no-referrer',
        });
        cover.addEventListener('error', () => cover.remove(), { once: true });
        active.prepend(cover);
      }
      for (const [at, node] of [...cardsEls]) {
        if (at !== index) {
          node.remove();
          cardsEls.delete(at);
        }
      }
      renderWindow(index);
      const height = scroll.clientHeight;
      if (height) scroll.scrollTop = index * height;
      statusBox.hidden = true;
      return;
    }
    if (current) cleanup();
    currentId = '';
    const wanted = startId ? cards.findIndex((card) => card.id === startId) : -1;
    if (wanted >= 0) startId = '';
    index = found >= 0 ? found : wanted >= 0 ? wanted : Math.max(0, Math.min(cards.length - 1, Number(startIndex) || 0));
    for (const node of cardsEls.values()) node.remove();
    cardsEls.clear();
    renderWindow(index);
    fill(cards[index]);
    if (started) show(index);
  };

  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    const height = scroll.clientHeight;
    if (!height || height === lastHeight) return;
    lastHeight = height;
    positionCards();
    if (cards.length) scroll.scrollTop = index * height;
  }) : null;
  resize?.observe(scroll);

  let tap = null;
  scroll.addEventListener('pointerdown', (event) => {
    tap = { x: event.clientX, y: event.clientY, at: Date.now() };
  });
  scroll.addEventListener('pointerup', (event) => {
    if (!tap || stopped) return;
    const moved = Math.hypot(event.clientX - tap.x, event.clientY - tap.y);
    const quick = Date.now() - tap.at < 500;
    tap = null;
    if (moved > 10 || !quick || !current) return;
    paused = !paused;
    current.setPaused?.(paused);
  });
  scroll.addEventListener('scroll', onScroll, { passive: true });

  return {
    el: box,
    // TikTok always takes mute (and volume with MULTIGRID Sound): say so between cards too, so the sound row
    // doesn't flip to "No sound control" while the next video loads.
    get canMute() { return true; },
    get canVolume() { return Boolean(current?.canVolume) || (hasSoundExtension() && levelWorks); },
    get canPause() { return Boolean(current?.canPause); },
    get canSeek() { return Boolean(current?.canSeek); },
    stripButtons: withStrip ? [back, counter, next] : undefined,
    setStatus,
    setCards,
    startAt(id) {
      const wanted = String(id || '');
      if (!wanted) return;
      startId = wanted;
      const at = cards.findIndex((card) => card.id === wanted);
      if (at < 0) return;
      startId = '';
      index = at;
      if (started) show(at);
      else {
        fill(cards[at]);
        renderWindow(at);
      }
    },
    position: () => index,
    info: () => {
      const card = cards[index];
      return {
        live: false,
        title: card?.title || (handleText ? `@${handleText}` : 'TikTok'),
        author: handleText ? `TikTok · @${handleText}` : 'TikTok',
        at: current?.info?.()?.at || 0,
        length: current?.info?.()?.length || 0,
      };
    },
    start() {
      if (started || stopped) return;
      started = true;
      if (cards.length) show(index);
    },
    setPaused(next) {
      paused = Boolean(next);
      current?.setPaused?.(paused);
    },
    setMuted(next) {
      wantedMuted = Boolean(next);
      current?.setMuted?.(wantedMuted);
    },
    setVolume(next) {
      level = Number(next) || 0;
      current?.setVolume?.(level);
    },
    seekBy(seconds) {
      current?.seekBy?.(seconds);
    },
    destroy() {
      stopped = true;
      clearTimeout(scrollTimer);
      resize?.disconnect();
      cleanup();
      cardsEls.clear();
    },
  };
}

/* A TikTok account plays as a feed: its latest videos, one after another, in TikTok's own
   player. Built-in lists come from feeds.json, which the GitHub job refreshes every 3 hours.
   An account that isn't in that list is looked up once in this browser and kept for six
   hours, so any public account can be added without changing the site. */
const FEEDS_TTL = 15 * 60 * 1000;
const ACCOUNT_KEY = 'multigrid.tiktok.accounts';
const FOLLOWING_KEY = 'multigrid.tiktok.following';
let feeds = null;
let feedsAt = 0;

function localAccounts() {
  try {
    const saved = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

function writeLocalAccounts(list) {
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(list));
    return true;
  } catch {
    // A browser that refuses storage still plays the list it just fetched.
    return false;
  }
}

function saveAccount(name, entry) {
  writeLocalAccounts({ ...localAccounts(), [name]: entry });
}

/** The following list imported from TikTok's data export, or an empty list. */
export function tiktokFollowing() {
  try {
    const saved = JSON.parse(localStorage.getItem(FOLLOWING_KEY) || 'null');
    return Array.isArray(saved?.names) ? saved.names.filter((name) => typeof name === 'string') : [];
  } catch {
    return [];
  }
}

/** Replaces the imported following list with a fresh export. */
export function saveTikTokFollowing(names) {
  try {
    localStorage.setItem(FOLLOWING_KEY, JSON.stringify({ at: Date.now(), names: [...new Set(names)] }));
    return true;
  } catch {
    return false;
  }
}

/** The saved local account entries, in the order they were added (the restore uses this order). */
export const localTikTokAccounts = () => ({ ...localAccounts() });

/** Puts the local account entries back exactly as a restore backup had them. */
export function replaceLocalTikTokAccounts(list) {
  return writeLocalAccounts(list && typeof list === 'object' ? list : {});
}

/** Adds accounts to the menu without fetching any videos yet. */
export function addTikTokAccounts(names) {
  const list = localAccounts();
  let changed = false;
  for (const name of names) {
    if (!list[name]) {
      list[name] = { title: '', videos: [], at: 0 };
      changed = true;
    }
  }
  return changed ? writeLocalAccounts(list) : true;
}

/** Takes accounts (and any videos remembered for them) back out of the menu. */
export function removeTikTokAccounts(names) {
  const list = localAccounts();
  let changed = false;
  for (const name of names) {
    if (list[name]) {
      delete list[name];
      changed = true;
    }
  }
  return changed ? writeLocalAccounts(list) : true;
}

/**
 * Every TikTok account this browser knows about, in one A–Z list: the ones added
 * here, then the built-in ones from feeds.json. Used by the tile's account switcher.
 */
export function tiktokAccounts() {
  const list = new Map();
  for (const [name, entry] of Object.entries(localAccounts())) {
    list.set(name, { name, title: entry?.title || '', videos: entry?.videos?.length || 0, local: true });
  }
  for (const [name, entry] of Object.entries(feeds?.tiktok || {})) {
    if (!list.has(name)) list.set(name, { name, title: entry?.title || '', videos: entry?.videos?.length || 0, local: false });
  }
  return [...list.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function loadFeeds() {
  if (feeds && Date.now() - feedsAt < FEEDS_TTL) return Promise.resolve(feeds);
  return fetch('feeds.json', { cache: 'no-cache' })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      const tiktok = { ...(data?.tiktok || {}) };
      for (const [name, entry] of Object.entries(localAccounts())) {
        if (entry?.videos?.length) tiktok[name] = entry;
      }
      if (Object.keys(tiktok).length) {
        feeds = { ...data, tiktok };
        feedsAt = Date.now();
      }
      return feeds;
    })
    .catch(() => feeds);
}

/** The built-in feed list, so the account menu can include it on a first open. */
export const loadTikTokFeeds = () => loadFeeds();

function tiktokFeedPlayer(source, options) {
  const { muted, volume, env, onCapability, onPlayState, onError } = options;
  const profile = String(source.tiktok.profile || '').toLowerCase();
  const base = makeTikTokScroller({
    cards: [], startIndex: 0, handle: profile, muted, volume, env,
    wrap: true, withStrip: true, tile: true, status: 'Loading TikTok…',
    onCapability, onPlayState,
  });
  let started = false;
  let stopped = false;

  const load = async () => {
    const data = await loadFeeds();
    if (stopped) return;
    const saved = localAccounts()[profile];
    const builtIn = Boolean(data?.tiktok?.[profile]?.videos?.length);
    let ids = (data?.tiktok?.[profile]?.videos || saved?.videos || [])
      .filter((id) => /^\d{15,25}$/.test(String(id)));
    if (ids.length) base.setCards(tiktokFeedCards(ids, [], profile));
    else base.setStatus('TikTok', `Looking up @${profile}…`);
    const account = await loadTikTokAccount(profile).catch(() => null);
    if (stopped) return;
    if (!account?.videos?.length) {
      if (!ids.length) {
        const message = `Couldn't look up @${profile} right now. Check the spelling, or try again in a minute.`;
        base.setStatus('TikTok unavailable', message);
        onError?.(message);
      }
      return;
    }
    if (!ids.length) ids = account.videos.map((video) => video.id);
    base.setCards(tiktokFeedCards(ids, account.videos, profile), { avatar: account.user?.avatar || '' });
    if (!builtIn && !saved?.videos?.length) {
      saveAccount(profile, {
        title: account.user?.name || saved?.title || null,
        videos: ids,
        at: Date.now(),
      });
    }
  };

  return {
    el: base.el,
    get canMute() { return base.canMute; },
    get canVolume() { return base.canVolume; },
    get canPause() { return base.canPause; },
    get canSeek() { return base.canSeek; },
    stripButtons: base.stripButtons,
    info: () => base.info(),
    start() {
      if (started) return;
      started = true;
      base.start();
      load();
    },
    setPaused(next) { base.setPaused(next); },
    setMuted(next) { base.setMuted(next); },
    setVolume(next) { base.setVolume(next); },
    seekBy(seconds) { base.seekBy(seconds); },
    destroy() {
      stopped = true;
      base.destroy();
    },
  };
}

/* ---------- TikTok LIVE ---------- */

let liveLookupId = 0;
const readerLiveCache = new Map();
const readerLiveInflight = new Map();

/** A one-at-a-time reader lookup, used only when the extension cannot answer (for example the old 403 path). */
function readerTikTokLive(username) {
  const name = String(username || '').replace(/^@/, '').trim().toLocaleLowerCase();
  if (!name) return Promise.resolve({ error: 'That isn’t a TikTok username.' });
  const cached = readerLiveCache.get(name);
  if (cached && Date.now() - cached.at < 20000) return Promise.resolve(cached.value);
  const running = readerLiveInflight.get(name);
  if (running) return running;
  const task = (async () => {
    const response = await fetch(`https://r.jina.ai/${tiktokLiveInfoUrl(name)}`, {
      headers: { 'X-Return-Format': 'text', Accept: 'text/plain' },
      signal: AbortSignal.timeout?.(25000),
    });
    if (!response.ok) throw new Error(`TikTok reader answered ${response.status}.`);
    const value = readTikTokLiveInfo(JSON.parse(await response.text()), name);
    readerLiveCache.set(name, { at: Date.now(), value });
    return value;
  })().catch((error) => ({ error: error.message || 'TikTok LIVE did not answer.' }));
  readerLiveInflight.set(name, task);
  return task.finally(() => readerLiveInflight.delete(name));
}

/**
 * Asks the MULTIGRID Sound extension to look up a TikTok live room. When `fallback` is set,
 * a failed extension lookup is retried through the free reader, so opening a live can still
 * work before the extension has been reloaded.
 */
export function lookupTikTokLive(username, { fallback = false } = {}) {
  if (!hasSoundExtension()) {
    return Promise.resolve({
      error: 'TikTok LIVE needs the MULTIGRID Sound extension. Enable it in Chrome, then reload this tile.',
    });
  }
  const asked = new Promise((resolve) => {
    const id = `live-${++liveLookupId}`;
    let done = false;
    let timer = null;
    const finish = (value) => {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
      resolve(value);
    };
    const onMessage = (event) => {
      if (event.source !== window) return;
      const reply = event.data?.multigridLiveReply;
      if (reply?.id === id) finish(reply);
    };
    window.addEventListener('message', onMessage);
    timer = setTimeout(() => finish({
      error: 'The MULTIGRID Sound extension did not answer. Reload it in chrome://extensions, then reload this tile.',
    }), 12000);
    window.postMessage({ multigridLive: { id, username } }, '*');
  });
  if (!fallback) return asked;
  return asked.then((reply) => {
    if (!reply?.error) return reply;
    return readerTikTokLive(username).then((retry) => (retry?.error ? reply : retry));
  });
}

const liveViewers = (count) => {
  const n = Number(count) || 0;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
};

function tiktokLivePlayer(source, options) {
  const { muted, volume, autoplay, onPlayState } = options;
  const username = String(source.tiktoklive?.username || '').replace(/^@/, '');
  let stopped = false;
  let started = false;
  let liveInfo = null;
  let streamPlayer = null;
  let hls = null;
  let pollTimer = null;
  let failing = false;
  let fallbackTried = false;

  const video = document.createElement('video');
  video.className = 'live-video';
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.muted = muted;
  if (muted) video.setAttribute('muted', '');
  video.volume = volume / 100;
  if (autoplay) video.setAttribute('autoplay', '');
  video.addEventListener('play', () => onPlayState?.(false));
  video.addEventListener('pause', () => onPlayState?.(true));

  const avatar = el('img', { class: 'live-avatar', alt: '', referrerPolicy: 'no-referrer' });
  avatar.addEventListener('error', () => { avatar.hidden = true; });
  const name = el('b', { class: 'live-name', textContent: `@${username}` });
  const handle = el('small', { class: 'live-handle', textContent: 'TikTok LIVE' });
  const badge = el('span', { class: 'live-badge', textContent: 'LIVE' });
  const viewers = el('span', { class: 'live-viewers', textContent: '' });
  const title = el('p', { class: 'live-title', textContent: '' });
  const overlay = el('div', { class: 'live-overlay' },
    el('div', { class: 'live-head' }, avatar, el('span', { class: 'live-person' }, name, handle), badge, viewers),
    title);
  const statusKicker = el('span', { class: 'live-status-kicker', textContent: 'TIKTOK LIVE' });
  const statusTitle = el('b', { class: 'live-status-title', textContent: `@${username}` });
  const statusText = el('p', { class: 'live-status-text', textContent: 'Looking for this live…' });
  const retry = el('button', { type: 'button', class: 'live-retry', textContent: 'Try again', hidden: true });
  const status = el('div', { class: 'live-status' }, statusKicker, statusTitle, statusText, retry);
  const box = el('div', { class: 'live-tile' }, video, overlay, status);
  overlay.hidden = true;
  avatar.hidden = true;

  const setStatus = (heading, text, canRetry = false) => {
    status.hidden = false;
    overlay.hidden = true;
    statusTitle.textContent = heading;
    statusText.textContent = text;
    retry.hidden = !canRetry;
  };

  const fill = (info) => {
    liveInfo = info;
    const who = info.nickname || `@${info.username || username}`;
    name.textContent = who;
    handle.textContent = info.nickname ? `@${info.username || username}` : 'TikTok LIVE';
    title.textContent = info.title || '';
    viewers.textContent = info.viewers ? `${liveViewers(info.viewers)} watching` : '';
    avatar.hidden = !info.avatar;
    if (info.avatar) avatar.src = info.avatar;
  };

  const showLive = () => {
    overlay.hidden = false;
    status.hidden = true;
  };

  const stopStream = () => {
    clearTimeout(pollTimer);
    pollTimer = null;
    if (streamPlayer) {
      streamPlayer.destroy();
      streamPlayer = null;
    }
    if (hls) {
      hls.destroy();
      hls = null;
    }
    video.pause();
    video.removeAttribute('src');
    video.load();
  };

  const playFlv = async (url) => {
    try {
      await loadScript('vendor/mpegts.js');
      if (stopped) return false;
      const mpegts = window.mpegts;
      if (!mpegts?.isSupported() || !mpegts.getFeatureList?.().mseLivePlayback) return false;
      streamPlayer = mpegts.createPlayer({ type: 'flv', url, isLive: true, cors: true }, {
        enableWorker: true,
        liveBufferLatencyChasing: true,
        liveBufferLatencyMinRemain: 1.5,
        liveBufferLatencyMaxLatency: 3.5,
        fixAudioTimestampGap: true,
      });
      streamPlayer.on(mpegts.Events.ERROR, () => { if (!stopped) streamFailed(); });
      streamPlayer.attachMediaElement(video);
      streamPlayer.load();
      if (autoplay) video.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  };

  const playHls = async (url) => {
    try {
      await loadScript('vendor/hls.min.js');
      if (stopped) return false;
      const Hls = window.Hls;
      if (!Hls?.isSupported()) return false;
      hls = new Hls({ lowLatencyMode: true, liveSyncDurationCount: 3 });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data?.fatal && !stopped) streamFailed();
      });
      hls.loadSource(url);
      hls.attachMedia(video);
      if (autoplay) video.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  };

  const streamFailed = async () => {
    if (stopped || failing) return;
    failing = true;
    const fallback = liveInfo?.streams?.find((stream) => stream.hls);
    if (fallback?.hls && !fallbackTried) {
      fallbackTried = true;
      stopStream();
      if (await playHls(fallback.hls)) {
        failing = false;
        pollTimer = setTimeout(poll, 30000);
        return;
      }
    }
    stopStream();
    if (liveInfo) liveInfo = { ...liveInfo, live: false };
    setStatus('TikTok LIVE', 'The live stream did not start. Try again in a moment.', true);
  };

  const poll = async () => {
    if (stopped) return;
    const reply = await lookupTikTokLive(username, { fallback: true });
    if (stopped) return;
    if (reply?.error) {
      pollTimer = setTimeout(poll, 30000);
      return;
    }
    if (!reply.live) {
      liveInfo = { ...(liveInfo || {}), ...reply, live: false };
      stopStream();
      setStatus(`@${reply.username || username}`, 'This LIVE has ended.', true);
      return;
    }
    fill(reply);
    pollTimer = setTimeout(poll, 30000);
  };

  const tune = async () => {
    if (stopped) return;
    failing = false;
    fallbackTried = false;
    setStatus(`@${username}`, 'Looking for this live…');
    const reply = await lookupTikTokLive(username, { fallback: true });
    if (stopped) return;
    if (reply?.error) {
      setStatus('TikTok LIVE', reply.error, true);
      return;
    }
    fill(reply);
    if (!reply.live) {
      setStatus(`@${reply.username || username}`, 'This account is not live right now.', true);
      return;
    }
    const stream = reply.streams?.find((item) => item.flv) || reply.streams?.find((item) => item.hls);
    if (!stream) {
      setStatus(`@${reply.username || username}`, 'TikTok did not return a playable stream.', true);
      return;
    }
    showLive();
    const playing = stream.flv ? await playFlv(stream.flv) : false;
    if (!playing && stream.hls) {
      if (!await playHls(stream.hls)) {
        setStatus('TikTok LIVE', 'The live stream did not start. Try again in a moment.', true);
        return;
      }
    } else if (!playing) {
      setStatus('TikTok LIVE', 'This live has no playable video stream.', true);
      return;
    }
    pollTimer = setTimeout(poll, 30000);
  };

  retry.addEventListener('click', () => {
    stopStream();
    tune();
  });

  return {
    el: box,
    canMute: true,
    canVolume: levelWorks,
    canPause: true,
    canSeek: false,
    info: () => ({
      live: Boolean(liveInfo?.live),
      title: liveInfo?.title || `TikTok LIVE · @${username}`,
      author: liveInfo?.nickname ? `${liveInfo.nickname} · @${username}` : `@${username}`,
    }),
    start() {
      if (started) return;
      started = true;
      tune();
    },
    setPaused(next) {
      if (next) video.pause();
      else video.play().catch(() => {});
    },
    setMuted(next) {
      video.muted = next;
    },
    setVolume(next) {
      video.volume = next / 100;
    },
    destroy() {
      stopped = true;
      clearTimeout(pollTimer);
      pollTimer = null;
      stopStream();
      video.removeAttribute('src');
      video.load();
    },
  };
}

/* ---------- Bluesky trending videos ---------- */

const BSKY_HIDDEN_KEY = 'multigrid.bluesky.hidden.v1';
const readBskyHidden = () => {
  try {
    const value = JSON.parse(localStorage.getItem(BSKY_HIDDEN_KEY) || 'null');
    return {
      accounts: Array.isArray(value?.accounts) ? value.accounts.filter((item) => typeof item === 'string') : [],
      words: Array.isArray(value?.words) ? value.words.filter((item) => typeof item === 'string') : [],
    };
  } catch {
    return { accounts: [], words: [] };
  }
};
const writeBskyHidden = (value) => {
  try { localStorage.setItem(BSKY_HIDDEN_KEY, JSON.stringify(value)); } catch { /* not remembered */ }
};
const bskyHiddenHit = (item, hidden) => hidden.accounts.includes(String(item?.handle || '').toLocaleLowerCase())
  || hidden.words.some((word) => `${item?.text || ''} ${item?.alt || ''}`.toLocaleLowerCase().includes(word));
const bskyWord = (item) => {
  const source = `${item?.text || ''} ${item?.alt || ''}`;
  const tag = source.match(/#([\p{L}\p{N}_]{2,})/u);
  if (tag) return `#${tag[1]}`;
  const skip = new Set(['this', 'that', 'with', 'from', 'have', 'your', 'just', 'they', 'what', 'when', 'will', 'were', 'been', 'their', 'there', 'about', 'after', 'before', 'video', 'bluesky', 'today']);
  return (source.toLocaleLowerCase().match(/[a-z][a-z'-]{3,}/g) || []).find((word) => !skip.has(word)) || '';
};

const shortCount = (value) => {
  const n = Number(value) || 0;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
};

function blueskyVideoPlayer(source, options) {
  const { muted, volume, autoplay, onPlayState } = options;
  let feed = [];
  let videos = [];
  let index = 0;
  let hls = null;
  let stopped = false;
  let started = false;
  let paused = false;
  let scrollTimer = 0;
  let lastHeight = 0;
  let active = '';

  const video = document.createElement('video');
  video.className = 'bsky-video';
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.muted = muted;
  if (muted) video.setAttribute('muted', '');
  video.volume = volume / 100;
  if (autoplay) video.setAttribute('autoplay', '');
  video.addEventListener('play', () => onPlayState?.(false));
  video.addEventListener('pause', () => onPlayState?.(true));
  video.addEventListener('playing', () => {
    if (stopped) return;
    cards.get(index)?.querySelector('.shorts-card-error')?.remove();
    hideMenu.hidden = true;
    overlay.hidden = false;
    status.hidden = true;
  });
  video.addEventListener('error', () => {
    if (!stopped && active) showCardError('This video didn’t play. Scroll for the next.');
  });
  video.addEventListener('ended', () => {
    if (!stopped && videos.length) go(1);
  });

  const avatar = el('img', { class: 'bsky-avatar', alt: '', referrerPolicy: 'no-referrer' });
  avatar.addEventListener('error', () => { avatar.hidden = true; });
  const name = el('b', { class: 'bsky-name', textContent: '' });
  const handle = el('small', { class: 'bsky-handle', textContent: '' });
  const text = el('p', { class: 'bsky-text', textContent: '' });
  const likes = el('span', { class: 'bsky-stat' }, icon('star', 12), el('span', { textContent: '' }));
  const reposts = el('span', { class: 'bsky-stat' }, icon('reload', 12), el('span', { textContent: '' }));
  const stats = el('div', { class: 'bsky-stats' }, likes, reposts);
  const hideButton = el('button', {
    type: 'button', class: 'bsky-hide', title: 'Not interested', aria: { label: 'Not interested' },
  }, icon('more', 16));
  const hideMenu = el('div', { class: 'bsky-hide-menu', hidden: true });
  const top = el('div', { class: 'bsky-top' },
    el('img', { class: 'bsky-mark', src: 'assets/bluesky-logo.svg', alt: '' }),
    el('span', { class: 'bsky-brand', textContent: 'Bluesky' }),
    el('span', { class: 'bsky-tag', textContent: 'Trending videos · English' }),
    hideButton);
  const overlay = el('div', { class: 'bsky-overlay' },
    top,
    el('div', { class: 'bsky-bottom' },
      el('div', { class: 'bsky-author' }, avatar, el('span', { class: 'bsky-person' }, name, handle)),
      text,
      stats));

  const statusKicker = el('span', { class: 'live-status-kicker', textContent: 'BLUESKY' });
  const statusTitle = el('b', { class: 'live-status-title', textContent: 'Trending videos' });
  const statusText = el('p', { class: 'live-status-text', textContent: 'Loading videos…' });
  const retry = el('button', { type: 'button', class: 'live-retry', textContent: 'Try again', hidden: true });
  const clearHidden = el('button', { type: 'button', class: 'live-retry', textContent: 'Clear hidden filters', hidden: true });
  const status = el('div', { class: 'live-status bsky-status' }, statusKicker, statusTitle, statusText, retry, clearHidden);

  const counter = el('span', { class: 'feed-count', textContent: '' });
  const scroll = el('div', { class: 'shorts-scroll' });
  const track = el('div', { class: 'shorts-track' });
  scroll.append(track);
  const stage = el('div', { class: 'shorts-stage' }, scroll, overlay, hideMenu);
  const box = el('div', { class: 'bsky-feed' }, stage, status);
  const cards = new Map();
  overlay.hidden = true;
  avatar.hidden = true;

  const setStatus = (title, message, canRetry = false) => {
    video.pause();
    status.hidden = false;
    overlay.hidden = true;
    hideMenu.hidden = true;
    statusTitle.textContent = title;
    statusText.textContent = message;
    retry.hidden = !canRetry;
    clearHidden.hidden = true;
  };

  const showFilterEmpty = () => {
    clearCards();
    setStatus('Bluesky', 'No videos after filters. Try again.', true);
    const hiddenNow = readBskyHidden();
    clearHidden.hidden = !(hiddenNow.accounts.length || hiddenNow.words.length);
  };

  const showCardError = (message) => {
    const card = cards.get(index);
    if (!card || card.querySelector('.shorts-card-error')) return;
    card.append(el('p', {
      class: 'shorts-card-error',
      textContent: message || 'This video did not play. Scroll for the next.',
    }));
  };

  const cleanup = () => {
    active = '';
    if (hls) {
      hls.destroy();
      hls = null;
    }
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  };

  const clearCards = () => {
    cleanup();
    for (const card of cards.values()) card.remove();
    cards.clear();
    track.style.height = '0px';
    counter.textContent = '';
  };

  const fill = (item) => {
    avatar.hidden = !item?.avatar;
    if (item?.avatar) avatar.src = item.avatar;
    name.textContent = item?.name || (item?.handle ? `@${item.handle}` : 'Bluesky');
    handle.textContent = item?.name && item?.handle ? `@${item.handle}` : 'Bluesky';
    text.textContent = item?.text || '';
    likes.lastElementChild.textContent = shortCount(item?.likes);
    reposts.lastElementChild.textContent = shortCount(item?.reposts);
    counter.textContent = videos.length ? `${index + 1}/${videos.length}` : '';
  };

  const positionCards = () => {
    const height = scroll.clientHeight;
    if (!height) return;
    lastHeight = height;
    track.style.height = `${Math.max(videos.length, 1) * height}px`;
    for (const [at, card] of cards) {
      card.style.height = `${height}px`;
      card.style.top = `${at * height}px`;
    }
  };

  const cardFor = (at) => {
    const made = el('div', { class: 'shorts-card' });
    made.dataset.index = String(at);
    const item = videos[at];
    if (item?.thumbnail) {
      const cover = el('img', {
        class: 'shorts-cover', src: item.thumbnail, alt: '', loading: 'lazy', draggable: false,
        referrerPolicy: 'no-referrer',
      });
      cover.addEventListener('error', () => cover.remove(), { once: true });
      made.append(cover);
    }
    cards.set(at, made);
    track.append(made);
    return made;
  };

  const renderWindow = (center = index) => {
    if (!videos.length) {
      for (const card of cards.values()) card.remove();
      cards.clear();
      positionCards();
      return;
    }
    const start = Math.max(0, center - 3);
    const end = Math.min(videos.length - 1, center + 4);
    for (const [at, card] of [...cards]) {
      if (at < start || at > end) {
        card.remove();
        cards.delete(at);
      }
    }
    for (let at = start; at <= end; at += 1) {
      if (!cards.has(at)) cardFor(at);
    }
    positionCards();
  };

  const scrollToIndex = (at, smooth = true) => {
    const height = scroll.clientHeight;
    if (!height) return;
    scroll.scrollTo({ top: at * height, behavior: smooth ? 'smooth' : 'auto' });
  };

  const go = (delta) => {
    if (!videos.length) return;
    const from = index;
    let target = from + delta;
    let wrapped = false;
    if (target < 0) {
      target = videos.length - 1;
      wrapped = true;
    }
    if (target >= videos.length) {
      target = 0;
      wrapped = true;
    }
    if (target === from) return;
    mount(target);
    scrollToIndex(target, !wrapped);
  };

  const mount = (at) => {
    if (stopped || !videos.length) return;
    const target = Math.max(0, Math.min(videos.length - 1, at));
    const item = videos[target];
    if (!item) return;
    if (active === item.uri && video.parentElement) {
      index = target;
      fill(item);
      if (!paused) video.play().catch(() => {});
      return;
    }
    index = target;
    paused = false;
    cleanup();
    active = item.uri;
    fill(item);
    hideMenu.hidden = true;
    renderWindow(target);
    const card = cards.get(target);
    if (!card) return;
    card.querySelector('.shorts-card-error')?.remove();
    card.append(video);
    overlay.hidden = false;
    status.hidden = true;
    const play = async () => {
      try {
        await loadScript('vendor/hls.min.js');
        if (stopped || active !== item.uri) return;
        const Hls = window.Hls;
        if (Hls?.isSupported()) {
          hls = new Hls({ lowLatencyMode: false });
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (!data?.fatal || stopped || active !== item.uri) return;
            showCardError('This video didn’t play. Scroll for the next.');
          });
          hls.loadSource(item.playlist);
          hls.attachMedia(video);
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = item.playlist;
        } else {
          throw new Error('HLS is not supported');
        }
        if (autoplay) video.play().catch(() => {});
      } catch {
        if (!stopped && active === item.uri) showCardError('This video didn’t play. Scroll for the next.');
      }
    };
    play();
  };

  const show = (at) => {
    if (stopped || !videos.length) return;
    const target = Math.max(0, Math.min(videos.length - 1, at));
    mount(target);
    const height = scroll.clientHeight;
    if (height) scroll.scrollTop = target * height;
  };

  const rebuild = () => {
    clearCards();
    if (!videos.length) return;
    index = Math.max(0, Math.min(index, videos.length - 1));
    renderWindow(index);
    fill(videos[index]);
    show(index);
  };

  const onScroll = () => {
    if (stopped || !videos.length) return;
    const height = scroll.clientHeight;
    if (!height) return;
    const at = Math.min(videos.length - 1, Math.max(0, Math.round(scroll.scrollTop / height)));
    if (at === index) return;
    index = at;
    hideMenu.hidden = true;
    fill(videos[at]);
    video.pause();
    renderWindow(at);
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollTimer = 0;
      if (!stopped) mount(at);
    }, 140);
  };

  const filterFeed = (items, hidden = readBskyHidden()) => items.filter((item) => !isPetVideo(item) && !bskyHiddenHit(item, hidden));

  const openHideMenu = () => {
    const item = videos[index];
    if (!item) return;
    const hidden = readBskyHidden();
    const account = String(item.handle || '').toLocaleLowerCase();
    const word = bskyWord(item);
    const hide = (next, message) => {
      hideMenu.hidden = true;
      videos = filterFeed(feed, next);
      if (!videos.length) {
        showFilterEmpty();
        return;
      }
      index = Math.min(index, videos.length - 1);
      rebuild();
      toast(message, {
        label: 'Undo',
        run() {
          if (stopped) return;
          writeBskyHidden(hidden);
          videos = filterFeed(feed, hidden);
          if (!videos.length) { showFilterEmpty(); return; }
          index = Math.min(index, videos.length - 1);
          rebuild();
        },
      });
    };
    const buttons = [
      item.handle ? el('button', {
        type: 'button',
        on: { click() { writeBskyHidden({ ...hidden, accounts: [...new Set([...hidden.accounts, account])] }); hide(readBskyHidden(), `Hiding @${item.handle}`); } },
      }, icon('person', 14), `Hide @${item.handle}`) : null,
      word ? el('button', {
        type: 'button',
        on: { click() { writeBskyHidden({ ...hidden, words: [...new Set([...hidden.words, word.toLocaleLowerCase()])] }); hide(readBskyHidden(), `Hiding “${word}”`); } },
      }, icon('close', 14), `Hide “${word}”`) : null,
      hidden.accounts.length || hidden.words.length ? el('button', {
        type: 'button', class: 'is-quiet',
        on: {
          click() {
            writeBskyHidden({ accounts: [], words: [] });
            hideMenu.hidden = true;
            videos = filterFeed(feed, readBskyHidden());
            if (!videos.length) { showFilterEmpty(); return; }
            index = 0;
            rebuild();
          },
        },
      }, 'Clear hidden filters') : null,
    ].filter(Boolean);
    hideMenu.replaceChildren(...buttons);
    hideMenu.hidden = false;
  };

  hideButton.addEventListener('click', (event) => {
    event.stopPropagation();
    if (hideMenu.hidden) openHideMenu();
    else hideMenu.hidden = true;
  });
  clearHidden.addEventListener('click', () => {
    writeBskyHidden({ accounts: [], words: [] });
    videos = filterFeed(feed, readBskyHidden());
    if (!videos.length) {
      setStatus('Bluesky', 'Only pet videos right now. Try again later.', true);
      return;
    }
    index = 0;
    rebuild();
  });

  const begin = async () => {
    if (stopped) return;
    setStatus('Bluesky', 'Loading trending videos…');
    try {
      const found = await loadBlueskyVideos();
      if (stopped) return;
      if (!found.length) throw new Error('No videos');
      feed = found;
      videos = filterFeed(feed);
      if (!videos.length) {
        showFilterEmpty();
        return;
      }
      index = 0;
      rebuild();
    } catch {
      if (!stopped) setStatus('Bluesky', 'Trending videos didn’t load. Try again.', true);
    }
  };
  retry.addEventListener('click', () => { if (!started) return; begin(); });

  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    const height = scroll.clientHeight;
    if (!height || height === lastHeight) return;
    lastHeight = height;
    positionCards();
    if (videos.length) scroll.scrollTop = index * height;
  }) : null;
  resize?.observe(scroll);

  let tap = null;
  scroll.addEventListener('pointerdown', (event) => {
    tap = { x: event.clientX, y: event.clientY, at: Date.now() };
  });
  scroll.addEventListener('pointerup', (event) => {
    if (!tap || stopped) return;
    const moved = Math.hypot(event.clientX - tap.x, event.clientY - tap.y);
    const quick = Date.now() - tap.at < 500;
    tap = null;
    if (moved > 10 || !quick || !active) return;
    paused = !paused;
    if (paused) video.pause();
    else video.play().catch(() => {});
  });
  scroll.addEventListener('scroll', onScroll, { passive: true });

  const stripButtons = [
    iconButton('back', 'Previous Bluesky video', () => go(-1)),
    counter,
    iconButton('next', 'Next Bluesky video', () => go(1)),
  ];

  return {
    el: box,
    canMute: true,
    canVolume: levelWorks,
    canPause: true,
    canSeek: true,
    stripButtons,
    info: () => {
      const item = videos[index];
      return {
        live: false,
        title: item?.text?.slice(0, 100) || (item?.handle ? `@${item.handle}` : 'Bluesky'),
        author: item?.handle ? `Bluesky · @${item.handle}` : 'Bluesky',
        at: video.currentTime || 0,
        length: Number.isFinite(video.duration) ? video.duration : 0,
      };
    },
    start() {
      if (started) return;
      started = true;
      begin();
    },
    setPaused(next) {
      paused = Boolean(next);
      if (paused) video.pause();
      else video.play().catch(() => {});
    },
    setMuted(next) {
      video.muted = Boolean(next);
    },
    setVolume(next) {
      video.volume = (Number(next) || 0) / 100;
    },
    seekBy(seconds) {
      if (!Number.isFinite(video.duration)) return;
      video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + seconds));
    },
    destroy() {
      stopped = true;
      clearTimeout(scrollTimer);
      resize?.disconnect();
      clearCards();
    },
  };
}

/* ---------- YouTube Shorts feed ---------- */

/* One vertical Shorts feed from every ticked YouTube channel. The first channel starts
   immediately; other channels join behind the Short being watched. Scroll or swipe to move,
   or use Back/Next. */
/** A topic's Shorts from one live YouTube search (Topic feeds), kept ten minutes. */
const topicSearches = new Map();
function searchTopicShorts(topic) {
  const key = topic.toLowerCase();
  const known = topicSearches.get(key);
  if (known && Date.now() - known.at < 10 * 60 * 1000) return known.ask;
  const ask = fetch(topicSearchUrl(topic), { headers: { 'X-Return-Format': 'html', Accept: 'text/html' } })
    .then((answer) => (answer.ok ? answer.text() : ''))
    .then((html) => topicShorts(readYouTubeSearchShorts(html) || []).map((item) => ({ id: item.id, title: item.title, url: `https://www.youtube.com/shorts/${item.id}` })))
    .catch(() => null);
  topicSearches.set(key, { at: Date.now(), ask });
  ask.then((list) => { if (!list) topicSearches.delete(key); });
  return ask;
}

function shortsFeedPlayer(source, options) {
  const { muted, volume, env, onCapability, onPlayState } = options;
  const settings = readShortsSettings();
  const topic = source.shorts?.topic || '';
  const target = source.shorts?.start || '';
  const targetChannel = source.shorts?.channel || '';
  // A topic feed has no channels to read: its search fills one "channel" with the Shorts found.
  const channels = topic ? [] : selectedShortsChannels(settings, uniqueYouTubeChannels(listFavorites()))
    .map((channel) => ({ ...channel, shorts: [] }));
  // The shelf's tapped card opens on that channel first, so the chosen Short arrives soon.
  if (targetChannel) {
    const at = channels.findIndex((channel) => channel.id === targetChannel);
    if (at > 0) channels.unshift(channels.splice(at, 1)[0]);
  }
  let targetStarted = !target;
  let flat = [];
  // Watched Shorts go after the ones you haven't seen (as of opening; nothing reshuffles while you watch).
  const watchedAtOpen = readShortsSeen();
  let watchId = '';
  let watchSince = 0;
  let watchDone = false;
  let watchTimer = 0;
  let index = 0;
  let current = null;
  let currentId = '';
  let wantedMuted = Boolean(muted);
  let level = Number(volume) || 100;
  let loading = channels.length > 0;
  let pendingNext = false;
  let paused = false;
  let started = false;
  let stopped = false;
  let scrollTimer = 0;
  let pendingRebuild = false;
  let lastHeight = 0;

  const avatar = el('img', { class: 'shorts-avatar', alt: '', referrerPolicy: 'no-referrer' });
  avatar.addEventListener('error', () => { avatar.hidden = true; });
  const name = el('b', { class: 'shorts-name', textContent: '' });
  const title = el('p', { class: 'shorts-title', textContent: '' });
  const views = el('small', { class: 'shorts-views', textContent: '' });
  const overlay = el('div', { class: 'shorts-overlay' },
    el('div', { class: 'shorts-caption' },
      el('div', { class: 'shorts-who' }, avatar, name),
      title, views));
  const statusKicker = el('span', { class: 'live-status-kicker', textContent: 'SHORTS' });
  const statusTitle = el('b', { class: 'live-status-title', textContent: 'Shorts' });
  const statusText = el('p', { class: 'live-status-text', textContent: 'Loading channels…' });
  const status = el('div', { class: 'live-status shorts-status' }, statusKicker, statusTitle, statusText);
  const more = el('div', { class: 'shorts-more', textContent: 'Loading more channels…' });
  more.hidden = true;
  const counter = el('span', { class: 'feed-count', textContent: '' });
  const back = iconButton('back', 'Previous Short', () => go(-1));
  const next = iconButton('next', 'Next Short', () => go(1));
  const scroll = el('div', { class: 'shorts-scroll' });
  const track = el('div', { class: 'shorts-track' });
  scroll.append(track);
  const stage = el('div', { class: 'shorts-stage' }, scroll, overlay, more);
  const box = el('div', { class: 'shorts-feed' }, stage, status);
  const cards = new Map();
  overlay.hidden = true;

  const setStatus = (heading, message) => {
    status.hidden = false;
    overlay.hidden = true;
    statusTitle.textContent = heading;
    statusText.textContent = message;
  };

  const cleanup = () => {
    if (!current) return;
    const player = current;
    current = null;
    if (player.el?.isConnected) player.el.remove();
    player.destroy();
  };

  const fill = (item) => {
    const channel = item?.channel || {};
    avatar.hidden = !channel.avatar;
    if (channel.avatar) avatar.src = channel.avatar;
    name.textContent = channel.name || 'YouTube';
    title.textContent = item?.title || '';
    views.textContent = item?.views || '';
    counter.textContent = flat.length ? `${index + 1}/${flat.length}` : '';
  };

  const positionCards = () => {
    const height = scroll.clientHeight;
    if (!height) return;
    lastHeight = height;
    track.style.height = `${Math.max(flat.length, 1) * height}px`;
    for (const [at, card] of cards) {
      card.style.height = `${height}px`;
      card.style.top = `${at * height}px`;
    }
  };

  const cardFor = (at) => {
    const made = el('div', { class: 'shorts-card' });
    made.dataset.index = String(at);
    const item = flat[at];
    if (item?.cover) {
      const cover = el('img', {
        class: 'shorts-cover', src: item.cover, alt: '', loading: 'lazy', draggable: false,
      });
      cover.addEventListener('error', () => cover.remove(), { once: true });
      made.append(cover);
    }
    cards.set(at, made);
    track.append(made);
    return made;
  };

  const renderWindow = (center = index) => {
    if (!flat.length) {
      for (const card of cards.values()) card.remove();
      cards.clear();
      positionCards();
      return;
    }
    const start = Math.max(0, center - 3);
    const end = Math.min(flat.length - 1, center + 4);
    for (const [at, card] of [...cards]) {
      if (at < start || at > end) {
        card.remove();
        cards.delete(at);
      }
    }
    for (let at = start; at <= end; at += 1) {
      if (!cards.has(at)) cardFor(at);
    }
    positionCards();
  };

  const mount = (at) => {
    if (stopped || !flat.length) return;
    const target = Math.max(0, Math.min(flat.length - 1, at));
    const item = flat[target];
    if (!item?.id) return;
    if (current && currentId === item.id) {
      index = target;
      fill(item);
      const card = cards.get(target);
      if (card && current.el.parentElement !== card) card.append(current.el);
      if (!paused) current.setPaused?.(false);
      return;
    }
    index = target;
    currentId = item.id;
    paused = false;
    cleanup();
    fill(item);
    renderWindow(target);
    const card = cards.get(target);
    if (!card) return;
    const parsed = parseSource(item.url || `https://www.youtube.com/shorts/${item.id}`);
    if (!parsed.ok) { toast('That Short could not be opened.'); return; }
    current = youtubePlayer(parsed, {
      muted: wantedMuted,
      volume: level,
      autoplay: true,
      controls: false,
      env,
      onError: (message) => toast(message || 'That Short did not play. Scroll for the next.'),
      onCapability: () => onCapability?.(),
      onPlayState: (nextPaused) => { paused = Boolean(nextPaused); onPlayState?.(nextPaused); },
    });
    current.onEnded = () => go(1);
    card.append(current.el);
    current.start();
    overlay.hidden = false;
    status.hidden = true;
    more.hidden = true;
  };

  const show = (at) => {
    if (stopped || !flat.length) return;
    const target = Math.max(0, Math.min(flat.length - 1, at));
    mount(target);
    const height = scroll.clientHeight;
    if (height) scroll.scrollTop = target * height;
  };

  const scrollToIndex = (at, smooth = true) => {
    const height = scroll.clientHeight;
    if (!height) return;
    scroll.scrollTo({ top: at * height, behavior: smooth ? 'smooth' : 'auto' });
  };

  const go = (delta) => {
    if (!flat.length) return;
    if (delta > 0 && index + 1 >= flat.length && loading) {
      pendingNext = true;
      more.hidden = false;
      return;
    }
    pendingNext = false;
    const from = index;
    let target = from + delta;
    let wrapped = false;
    if (target < 0) { target = flat.length - 1; wrapped = true; }
    if (target >= flat.length) { target = 0; wrapped = true; }
    if (target === from) return;
    mount(target);
    scrollToIndex(target, !wrapped);
  };

  const onScroll = () => {
    if (stopped || !flat.length) return;
    const height = scroll.clientHeight;
    if (!height) return;
    const at = Math.min(flat.length - 1, Math.max(0, Math.round(scroll.scrollTop / height)));
    more.hidden = !(loading && at >= flat.length - 1);
    if (at === index) return;
    pendingNext = false;
    index = at;
    const item = flat[at];
    fill(item);
    current?.setPaused?.(true);
    renderWindow(at);
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollTimer = 0;
      if (stopped) return;
      mount(at);
      if (pendingRebuild) {
        pendingRebuild = false;
        rebuild();
      }
    }, 140);
  };

  // r.jina.ai's free reader allows about 20 requests a minute and dislikes overlapping
  // reads. Wait until each channel read finishes, then wait again before the next one; a
  // 429 pauses everything for 10 seconds and retries that channel once.
  const READ_GAP = 3500;
  const COOLDOWN = 10000;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let lastDone = 0;
  let cooldownUntil = 0;
  const loadChannel = async (channel) => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const delay = Math.max(lastDone + READ_GAP, cooldownUntil) - Date.now();
      if (delay > 0) await wait(delay);
      if (stopped) return;
      try {
        const began = Date.now();
        const data = await loadYouTubeChannel(channel.id, { tab: 'shorts' });
        // The channel room's ten-minute cache answers instantly; don't pace cached channels.
        lastDone = Date.now() - began < 200 ? 0 : Date.now();
        channel.shorts = Array.isArray(data.shorts) ? data.shorts : [];
        if (!stopped) rebuild();
        return;
      } catch (error) {
        lastDone = Date.now();
        if (/\b429\b/.test(String(error?.message || '')) && attempt === 0) {
          cooldownUntil = Date.now() + COOLDOWN;
          if (!flat.length) setStatus('SHORTS', 'YouTube is limiting channel reads. Trying again in 10 seconds.');
          continue;
        }
        channel.shorts = [];
        if (!stopped) rebuild();
        return;
      }
    }
  };

  const rebuild = () => {
    // Don't insert cards under the user's finger; wait until the scroll settles.
    if (scrollTimer) {
      pendingRebuild = true;
      return;
    }
    const before = flat.length;
    flat = mergeShortsAfter(flat, roundRobinShorts(channels, { seen: watchedAtOpen }), index);
    const added = flat.length - before;
    counter.textContent = flat.length ? `${index + 1}/${flat.length}` : '';
    if (!targetStarted && target) {
      const at = flat.findIndex((item) => item.id === target && (!targetChannel || item.channel?.id === targetChannel));
      if (at >= 0) {
        targetStarted = true;
        index = at;
        if (started) show(at);
      }
    }
    if (!added) {
      if (!current && flat.length) show(index);
      return;
    }
    more.hidden = true;
    // The cards after the insertion point now hold different Shorts. Keep the active card
    // (with its playing frame) and rebuild the rest so covers never point at the wrong item.
    for (const [at, card] of [...cards]) {
      if (at !== index) {
        card.remove();
        cards.delete(at);
      }
    }
    renderWindow(index);
    if (!current) show(index);
    if (pendingNext) {
      pendingNext = false;
      go(1);
    }
  };

  const begin = async () => {
    if (stopped) return;
    if (topic) {
      setStatus('SHORTS', `Searching Shorts for “${topic}”…`);
      const found = await searchTopicShorts(topic);
      if (stopped) return;
      loading = false;
      more.hidden = true;
      if (!found?.length) { setStatus('SHORTS', found ? `No recent Shorts for “${topic}”.` : "YouTube didn't answer. Try again in a minute."); return; }
      channels.push({ id: 'topic', name: topic, shorts: found });
      rebuild();
      return;
    }
    if (!channels.length) {
      loading = false;
      setStatus('SHORTS', 'No YouTube channels are ticked. Open the Reels menu and choose some.');
      return;
    }
    setStatus('SHORTS', 'Loading channels…');
    for (const channel of channels) {
      if (stopped) return;
      await loadChannel(channel);
    }
    if (stopped) return;
    loading = false;
    more.hidden = true;
    if (!flat.length) setStatus('SHORTS', 'No Shorts from these channels right now.');
    else if (!targetStarted) {
      targetStarted = true;
      show(0);
    } else if (pendingNext) {
      pendingNext = false;
      go(1);
    }
  };

  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    const height = scroll.clientHeight;
    if (!height || height === lastHeight) return;
    lastHeight = height;
    positionCards();
    if (flat.length) scroll.scrollTop = index * height;
  }) : null;
  resize?.observe(scroll);

  let tap = null;
  scroll.addEventListener('pointerdown', (event) => {
    tap = { x: event.clientX, y: event.clientY, at: Date.now() };
  });
  scroll.addEventListener('pointerup', (event) => {
    if (!tap || stopped) return;
    const moved = Math.hypot(event.clientX - tap.x, event.clientY - tap.y);
    const quick = Date.now() - tap.at < 500;
    tap = null;
    if (moved > 10 || !quick || !current) return;
    paused = !paused;
    current.setPaused?.(paused);
  });
  scroll.addEventListener('scroll', onScroll, { passive: true });

  return {
    el: box,
    canMute: true,
    canVolume: true,
    canPause: true,
    canSeek: true,
    stripButtons: [back, counter, next],
    info: () => {
      const item = flat[index];
      return {
        live: false,
        title: item?.title || 'SHORTS',
        author: item?.channel?.name ? `YouTube · ${item.channel.name}` : 'SHORTS',
        at: current?.info?.()?.at || 0,
        length: current?.info?.()?.length || 0,
      };
    },
    start() {
      if (started) return;
      started = true;
      begin();
      // A Short on screen for 3 seconds counts as watched (checked twice a second).
      watchTimer = setInterval(() => {
        if (stopped || !currentId) return;
        if (currentId !== watchId) { watchId = currentId; watchSince = Date.now(); watchDone = false; return; }
        if (!watchDone && Date.now() - watchSince >= 3000) { watchDone = true; markShortSeen(currentId); }
      }, 500);
    },
    setPaused(next) {
      paused = Boolean(next);
      current?.setPaused?.(next);
    },
    setMuted(next) {
      wantedMuted = next;
      current?.setMuted?.(next);
    },
    setVolume(next) {
      level = next;
      current?.setVolume?.(next);
    },
    seekBy(seconds) {
      current?.seekBy?.(seconds);
    },
    destroy() {
      stopped = true;
      clearInterval(watchTimer);
      clearTimeout(scrollTimer);
      resize?.disconnect();
      cleanup();
      cards.clear();
    },
  };
}

/* ---------- YouTube channel room (native, read-only) ---------- */

/* The channel page's public header and tabs, without YouTube's page in a frame. */
function youtubeChannelPlayer(source, options) {
  const { onBackToFeed, muted, volume, autoplay, env, onPlayState, onCapability } = options;
  const channelId = source.youtubechannel.id;
  let started = false;
  let stopped = false;
  let loading = false;
  let generation = 0;
  let active = 'videos';
  let current = null;
  let video = null;
  let videoUrl = '';
  let videoTitle = '';
  let wantedMuted = Boolean(muted);
  let wantedVolume = Number.isFinite(Number(volume)) ? Number(volume) : 100;
  let lastCard = null;

  const back = el('button', {
    type: 'button', class: 'yt-room-back', title: 'Back to feed',
    aria: { label: 'Back to feed' },
    on: { click: () => { if (!stopped) onBackToFeed?.(channelId); } },
  }, icon('back', 15), el('span', { textContent: 'Back to feed' }));
  const refresh = el('button', {
    type: 'button', class: 'yt-room-refresh', title: 'Refresh channel',
    aria: { label: 'Refresh channel' },
    on: { click: () => { load(active, true); } },
  }, icon('reload', 14));
  const top = el('div', { class: 'yt-room-top' },
    back,
    el('span', { class: 'yt-room-mark' }, icon('play', 14)),
    el('span', { class: 'yt-room-site', textContent: 'YouTube channel' }),
    el('span', { class: 'yt-room-handle' }),
    refresh);
  const header = el('div', { class: 'yt-room-head' });
  const tabs = el('div', { class: 'yt-room-tabs' });
  const panel = el('div', { class: 'yt-room-panel' });
  const body = el('div', { class: 'yt-room-body' }, header, tabs, panel);
  const stage = el('div', { class: 'yt-video-stage' });
  const videoBack = el('button', {
    type: 'button', class: 'tik-video-back yt-video-back', title: 'Back to channel',
    aria: { label: 'Back to channel' },
    on: { click: () => closeVideo() },
  }, icon('back', 15), el('span', { textContent: 'Back to channel' }));
  const layer = el('div', { class: 'yt-video-layer', hidden: true }, stage, videoBack);
  const root = el('div', { class: 'yt-room' }, top, body, layer);

  /** A video, Short or playlist plays over the channel room, so browsing never fills the grid. */
  const open = (url, title, card) => {
    if (stopped || !url) return;
    lastCard = card || lastCard;
    videoUrl = url;
    videoTitle = title || '';
    if (video) video.destroy();
    video = null;
    const parsed = parseSource(url);
    if (!parsed.ok) return;
    const player = youtubePlayer(parsed, {
      muted: wantedMuted,
      volume: wantedVolume,
      autoplay: Boolean(autoplay),
      env,
      describe: () => ({ input: url, name: videoTitle || parsed.label }),
      onError: (message) => showVideoError(message),
      onPlayState,
      onCapability,
    });
    if (!player) return;
    video = player;
    player.el.classList.add('yt-video-frame');
    stage.replaceChildren(player.el);
    layer.hidden = false;
    body.inert = true;
    top.inert = true;
    player.start();
    onCapability?.();
  };

  const showVideoError = (message) => {
    if (layer.hidden) return;
    video?.destroy();
    video = null;
    const retry = el('button', {
      type: 'button', class: 'tik-profile-retry', textContent: 'Try again',
      on: { click: () => open(videoUrl, videoTitle, lastCard) },
    });
    stage.replaceChildren(el('div', { class: 'tik-video-status' },
      el('span', { class: 'yt-room-status-mark' }, icon('play', 20)),
      el('b', { class: 'tik-video-status-title', textContent: "This YouTube video didn't play." }),
      el('p', { class: 'tik-video-status-text', textContent: message || 'Try another video, or go back to the channel.' }),
      retry));
    onPlayState?.(false);
    onCapability?.();
  };

  const closeVideo = (refocus = true) => {
    if (layer.hidden) return;
    video?.destroy();
    video = null;
    videoUrl = '';
    videoTitle = '';
    stage.replaceChildren();
    layer.hidden = true;
    body.inert = false;
    top.inert = false;
    if (refocus) lastCard?.focus?.({ preventScroll: true });
    onPlayState?.(false);
    onCapability?.();
  };

  const skeleton = () => {
    header.replaceChildren(
      el('div', { class: 'yt-room-head-skeleton' },
        el('span', { class: 'yt-skel yt-skel-banner' }),
        el('div', { class: 'yt-room-head-row' },
          el('span', { class: 'yt-skel yt-skel-avatar' }),
          el('span', { class: 'yt-room-head-lines' },
            el('span', { class: 'yt-skel yt-skel-title' }),
            el('span', { class: 'yt-skel yt-skel-meta' }),
            el('span', { class: 'yt-skel yt-skel-desc' })))));
    tabs.replaceChildren(...Array.from({ length: 3 }, () => el('span', { class: 'yt-skel yt-skel-tab' })));
    panel.replaceChildren(el('div', { class: 'yt-room-grid' },
      ...Array.from({ length: 6 }, () => el('span', { class: 'yt-skel yt-skel-card' }))));
  };

  const showError = (message, retry = true) => {
    const button = retry ? el('button', {
      type: 'button', class: 'yt-room-retry', textContent: 'Try again',
      on: { click: () => load(active, true) },
    }) : null;
    panel.replaceChildren(el('div', { class: 'yt-room-status' },
      el('span', { class: 'yt-room-status-mark' }, icon('play', 20)),
      el('b', { class: 'yt-room-status-title', textContent: 'Channel unavailable' }),
      el('p', { class: 'yt-room-status-text', textContent: message }),
      button));
  };

  const paintHeader = (data) => {
    const info = data.header;
    top.querySelector('.yt-room-handle').textContent = info.handle ? `@${info.handle}` : '';
    const banner = el('div', { class: `yt-room-banner${info.banner ? '' : ' is-plain'}` });
    if (info.banner) {
      // Keep the dark gradient until the banner has actually loaded; a slow image
      // must not leave a blank band at the top of the room.
      const probe = new Image();
      probe.referrerPolicy = 'no-referrer';
      probe.addEventListener('load', () => {
        if (!stopped && banner.isConnected) banner.style.backgroundImage = `url("${info.banner}")`;
      }, { once: true });
      probe.src = info.banner;
    }
    const avatar = info.avatar
      ? el('img', { class: 'yt-room-avatar', src: info.avatar, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' })
      : el('span', { class: 'yt-room-avatar is-fallback' }, icon('play', 20));
    avatar.addEventListener?.('error', () => {
      avatar.replaceWith(el('span', { class: 'yt-room-avatar is-fallback' }, icon('play', 20)));
    }, { once: true });
    const name = el('span', { class: 'yt-room-name' },
      el('b', { textContent: info.name }),
      info.verified ? el('span', { class: 'yt-room-verified', title: 'Verified', aria: { label: 'Verified' } }, icon('check', 11)) : null);
    const stats = [info.subscribers, info.videos].filter(Boolean);
    header.replaceChildren(
      banner,
      el('div', { class: 'yt-room-head-row' },
        avatar,
        el('span', { class: 'yt-room-head-lines' },
          name,
          el('span', { class: 'yt-room-subline', textContent: info.handle ? `@${info.handle}` : '' }),
          stats.length ? el('span', { class: 'yt-room-stats', textContent: stats.join(' · ') }) : null,
          info.description ? el('p', { class: 'yt-room-desc', textContent: info.description, title: info.description }) : null)));
  };

  const paintTabs = (available) => {
    const wanted = ['videos', 'shorts', 'playlists'];
    const labels = { videos: 'Videos', shorts: 'Shorts', playlists: 'Playlists' };
    const have = new Set((available || []).map((label) => String(label).toLowerCase()));
    const shown = wanted.filter((tab) => have.has(tab));
    if (!shown.length) shown.push('videos');
    tabs.replaceChildren(...shown.map((tab) => el('button', {
      type: 'button', class: `yt-room-tab${tab === active ? ' is-on' : ''}`,
      textContent: labels[tab],
      on: { click: () => load(tab) },
    })));
  };

  const cover = (url, alt = '') => {
    const holder = el('span', { class: 'yt-room-cover' });
    if (url) {
      const img = el('img', { src: url, alt, loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
      img.addEventListener('error', () => { img.remove(); holder.classList.add('is-empty'); }, { once: true });
      holder.append(img);
    } else {
      holder.classList.add('is-empty');
    }
    return holder;
  };

  const videoCard = (video) => {
    const image = cover(video.cover);
    if (video.live) image.append(el('span', { class: 'yt-room-live', textContent: 'LIVE' }));
    else if (video.duration) image.append(el('span', { class: 'yt-room-time', textContent: video.duration }));
    return el('button', {
      type: 'button', class: 'yt-room-card', title: video.title,
      on: { click: (event) => open(video.url, video.title, event.currentTarget) },
    }, image,
    el('span', { class: 'yt-room-card-title', textContent: video.title }),
    el('span', { class: 'yt-room-card-meta', textContent: [video.views, video.published].filter(Boolean).join(' · ') }));
  };

  const shortCard = (short) => el('button', {
    type: 'button', class: 'yt-room-card is-short', title: short.title,
    on: { click: (event) => open(short.url, short.title, event.currentTarget) },
  }, cover(short.cover),
  el('span', { class: 'yt-room-card-title', textContent: short.title }),
  el('span', { class: 'yt-room-card-meta', textContent: short.views || '' }));

  const playlistCard = (playlist) => el('button', {
    type: 'button', class: 'yt-room-card is-playlist', title: playlist.title,
    on: { click: (event) => open(playlist.url, playlist.title, event.currentTarget) },
  }, cover(playlist.cover),
  el('span', { class: 'yt-room-card-title', textContent: playlist.title }),
  el('span', { class: 'yt-room-card-meta', textContent: playlist.count || 'Playlist' }));

  const paintPanel = (data) => {
    if (data.tab === 'shorts') {
      const list = (data.shorts || []).slice(0, 24);
      panel.replaceChildren(list.length
        ? el('div', { class: 'yt-room-grid is-shorts' }, ...list.map(shortCard))
        : el('p', { class: 'yt-room-empty', textContent: 'No Shorts on this channel.' }));
      return;
    }
    if (data.tab === 'playlists') {
      const list = (data.playlists || []).slice(0, 18);
      panel.replaceChildren(list.length
        ? el('div', { class: 'yt-room-grid is-playlists' }, ...list.map(playlistCard))
        : el('p', { class: 'yt-room-empty', textContent: 'No playlists on this channel.' }));
      return;
    }
    const list = (data.videos || []).slice(0, 12);
    const lives = list.filter((video) => video.live);
    const rest = list.filter((video) => !video.live);
    if (!list.length) {
      panel.replaceChildren(el('p', { class: 'yt-room-empty', textContent: 'No public videos on this channel.' }));
      return;
    }
    panel.replaceChildren(...[
      lives.length ? el('section', { class: 'yt-room-live-section' },
        el('h3', { class: 'yt-room-section-title', textContent: 'Live now' }),
        el('div', { class: 'yt-room-grid is-live' }, ...lives.map(videoCard))) : null,
      el('div', { class: 'yt-room-grid' }, ...rest.map(videoCard)),
    ].filter(Boolean));
  };

  async function load(tab = 'videos', force = false) {
    if (loading || stopped) return;
    const target = ['videos', 'shorts', 'playlists'].includes(tab) ? tab : 'videos';
    loading = true;
    const run = ++generation;
    refresh.disabled = true;
    refresh.classList.add('is-loading');
    if (!current) {
      skeleton();
    } else if (target !== active) {
      active = target;
      paintTabs(current.header.tabs);
      panel.replaceChildren(el('div', { class: 'yt-room-grid' },
        ...Array.from({ length: 6 }, () => el('span', { class: 'yt-skel yt-skel-card' }))));
    }
    try {
      const data = await loadYouTubeChannel(channelId, { tab, force });
      if (stopped || run !== generation) return;
      current = data;
      active = data.tab;
      paintHeader(data);
      paintTabs(data.header.tabs);
      paintPanel(data);
    } catch (error) {
      if (stopped || run !== generation) return;
      const message = current
        ? 'That tab did not load. Try again in a minute.'
        : /answered 429|busy/i.test(String(error?.message))
          ? 'The YouTube reader is busy. Try again in a minute.'
          : "YouTube didn't return that channel. Try again in a minute.";
      if (!current) {
        header.replaceChildren();
        tabs.replaceChildren();
        showError(message);
      } else {
        showError(message, true);
      }
    } finally {
      if (run === generation) {
        loading = false;
        refresh.disabled = false;
        refresh.classList.remove('is-loading');
      }
    }
  }

  return {
    el: root,
    // Only the video overlay has sound or playback controls; the channel room is silent.
    get canMute() { return Boolean(video?.canMute); },
    get canVolume() { return Boolean(video?.canVolume); },
    get canPause() { return Boolean(video?.canPause); },
    get canSeek() { return Boolean(video?.canSeek); },
    get silent() { return !video; },
    info() {
      return video?.info?.() ?? null;
    },
    start() {
      if (started || stopped) return;
      started = true;
      load('videos');
    },
    setMuted(next) {
      wantedMuted = Boolean(next);
      video?.setMuted(wantedMuted);
    },
    setVolume(next) {
      wantedVolume = Number(next) || 0;
      video?.setVolume(wantedVolume);
    },
    setPaused(next) {
      video?.setPaused(Boolean(next));
    },
    seekBy(seconds) {
      video?.seekBy(seconds);
    },
    destroy() {
      stopped = true;
      generation += 1;
      loading = false;
      video?.destroy();
      video = null;
    },
  };
}

/* ---------- TikTok profile (native, read-only) ---------- */

/* A compact profile card: header, counts and the latest videos. Nothing from TikTok's page
   is framed; the same public reader used by the feeds supplies the data. */
function tiktokProfilePlayer(source, options) {
  const { muted, volume, autoplay, env, onPlayState, onCapability } = options;
  const username = source.tiktokprofile.username;
  let loading = false;
  let started = false;
  let stopped = false;
  let generation = 0;
  let wantedMuted = Boolean(muted);
  let wantedVolume = Number.isFinite(Number(volume)) ? Number(volume) : 100;
  let feed = null;
  let profileData = null;
  let lastCard = null;

  const refresh = el('button', {
    type: 'button', class: 'tik-profile-refresh', title: 'Refresh profile',
    aria: { label: 'Refresh profile' },
    on: { click: () => { load(true); } },
  }, icon('reload', 14));
  const top = el('div', { class: 'tik-profile-top' },
    el('img', { class: 'tik-profile-mark', src: 'assets/tiktok-logo.svg', alt: '' }),
    el('span', { class: 'tik-profile-site', textContent: 'TikTok profile' }),
    el('span', { class: 'tik-profile-handle', textContent: `@${username}` }),
    refresh);
  const body = el('div', { class: 'tik-profile-body' });
  const stage = el('div', { class: 'tik-video-stage' });
  const back = el('button', {
    type: 'button', class: 'tik-video-back', title: 'Back to profile',
    aria: { label: 'Back to profile' },
    on: { click: () => closeVideo() },
  }, icon('back', 15), el('span', { textContent: 'Back to profile' }));
  const layer = el('div', { class: 'tik-video-layer', hidden: true }, stage, back);
  const root = el('div', { class: 'tik-profile' }, top, body, layer);

  /** A card opens the profile's videos in the scroll feed, starting at the clicked one. */
  function openVideoFeed(at, card = null) {
    if (stopped || !profileData?.videos?.length) return;
    const index = Math.max(0, Math.min(profileData.videos.length - 1, Number(at) || 0));
    lastCard = card || lastCard;
    if (feed) feed.destroy();
    const user = profileData.user || {};
    const cards = tiktokFeedCards(null, profileData.videos, user.handle || username);
    feed = makeTikTokScroller({
      cards,
      startIndex: index,
      handle: user.handle || username,
      avatar: user.avatar || '',
      muted: wantedMuted,
      volume: wantedVolume,
      env,
      wrap: false,
      onCapability: () => onCapability?.(),
      onPlayState,
    });
    stage.replaceChildren(feed.el);
    layer.hidden = false;
    body.inert = true;
    top.inert = true;
    body.setAttribute('aria-hidden', 'true');
    feed.start();
    onCapability?.();
  }

  /** Back to the profile, at the same scroll position. */
  function closeVideo(refocus = true) {
    if (layer.hidden) return;
    feed?.destroy();
    feed = null;
    stage.replaceChildren();
    layer.hidden = true;
    body.inert = false;
    top.inert = false;
    body.removeAttribute('aria-hidden');
    if (refocus) lastCard?.focus?.({ preventScroll: true });
    onPlayState?.(false);
    onCapability?.();
  }

  const line = (className) => el('span', { class: `tik-skel ${className}` });
  const skeleton = () => {
    const stats = el('div', { class: 'tik-profile-stats is-skeleton' },
      ...Array.from({ length: 4 }, () => line('tik-skel-stat')));
    const cards = el('div', { class: 'tik-profile-grid' },
      ...Array.from({ length: 6 }, () => el('span', { class: 'tik-skel tik-skel-card' })));
    body.replaceChildren(
      el('section', { class: 'tik-profile-head is-skeleton' },
        el('span', { class: 'tik-skel tik-skel-avatar' }),
        el('span', { class: 'tik-profile-person' },
          line('tik-skel-name'), line('tik-skel-handle'), line('tik-skel-signature'))),
      stats,
      cards);
  };

  const showError = (message) => {
    refresh.hidden = true;
    const retry = el('button', {
      type: 'button', class: 'tik-profile-retry', textContent: 'Try again',
      on: { click: () => { refresh.hidden = false; load(true); } },
    });
    body.replaceChildren(
      el('div', { class: 'tik-profile-status' },
        el('img', { class: 'tik-profile-status-mark', src: 'assets/tiktok-logo.svg', alt: '' }),
        el('span', { class: 'tik-profile-kicker', textContent: 'TIKTOK PROFILE' }),
        el('b', { class: 'tik-profile-status-title', textContent: 'Profile unavailable' }),
        el('p', { class: 'tik-profile-status-text', textContent: message }),
        retry));
  };

  const render = (data) => {
    const user = data.user;
    const videos = data.videos;
    profileData = data;
    refresh.hidden = false;
    const fallback = el('span', {
      class: 'tik-profile-avatar-fallback',
      textContent: (user.name || user.handle || '?').slice(0, 1).toLocaleUpperCase(),
      hidden: Boolean(user.avatar),
    });
    const avatar = el('img', {
      class: 'tik-profile-avatar', src: user.avatar || '', alt: '', loading: 'lazy',
      decoding: 'async', referrerPolicy: 'no-referrer', hidden: !user.avatar,
    });
    avatar.addEventListener('error', () => { avatar.hidden = true; fallback.hidden = false; });
    const name = el('span', { class: 'tik-profile-name' },
      el('b', { textContent: user.name || `@${user.handle}` }),
      user.verified ? el('span', { class: 'tik-profile-verified', title: 'Verified', aria: { label: 'Verified' } }, icon('check', 11)) : null);
    const signature = user.signature ? el('p', { class: 'tik-profile-signature', textContent: user.signature }) : null;
    const handle = el('span', { class: 'tik-profile-userhandle', textContent: `@${user.handle}` });
    const stat = (value, label) => el('span', { class: 'tik-profile-stat' },
      el('b', { textContent: value === null || value === undefined ? '—' : shortTikTokCount(value) }),
      el('small', { textContent: label }));
    const stats = el('div', { class: 'tik-profile-stats' },
      stat(user.followers, 'Followers'),
      stat(user.following, 'Following'),
      stat(user.likes, 'Likes'),
      stat(user.videos, 'Videos'));

    const card = (video, index) => {
      const cover = el('span', { class: 'tik-card-cover' });
      if (video.cover) {
        const image = el('img', {
          src: video.cover, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer',
        });
        image.addEventListener('error', () => image.remove());
        cover.append(image);
      } else {
        cover.classList.add('is-empty');
      }
      cover.append(el('span', { class: 'tik-card-views' },
        icon('eye', 11),
        el('span', { textContent: video.views || '—' })));
      const meta = el('span', { class: 'tik-card-meta' });
      if (video.likes) meta.append(el('span', {}, icon('heart', 11), el('span', { textContent: shortTikTokCount(video.likes) })));
      if (video.comments) meta.append(el('span', {}, icon('comment', 11), el('span', { textContent: shortTikTokCount(video.comments) })));
      if (video.createdAt) meta.append(el('span', { textContent: ago(video.createdAt * 1000) }));
      return el('button', {
        type: 'button', class: 'tik-card',
        title: video.title || `Open video ${index + 1}`,
        on: { click: (event) => { if (!stopped) openVideoFeed(index, event.currentTarget); } },
      },
      cover,
      el('span', { class: 'tik-card-title', textContent: video.title || 'Open video' }),
      meta);
    };

    const privateNote = user.private
      ? el('p', { class: 'tik-profile-note', textContent: 'This account is private, so only its public header is shown.' })
      : null;
    body.replaceChildren(
      el('section', { class: 'tik-profile-head' },
        el('span', { class: 'tik-profile-avatar-wrap' }, avatar, fallback),
        el('span', { class: 'tik-profile-person' },
          name, handle, signature),
        privateNote),
      stats,
      el('div', { class: 'tik-profile-section' },
        el('b', { textContent: 'Latest videos' }),
        el('small', { textContent: videos.length ? `${videos.length} ${videos.length === 1 ? 'video' : 'videos'}` : 'Public videos' })),
      videos.length
        ? el('div', { class: 'tik-profile-grid' }, ...videos.map(card))
        : el('p', { class: 'tik-profile-empty', textContent: 'No public videos right now.' }));
    body.scrollTop = 0;
  };

  async function load(force = false) {
    if (loading || stopped) return;
    loading = true;
    const run = ++generation;
    refresh.disabled = true;
    refresh.classList.add('is-loading');
    if (force || !body.querySelector('.tik-profile-head')) skeleton();
    try {
      const data = await loadTikTokProfile(username, { force });
      if (stopped || run !== generation) return;
      if (!data?.user?.handle) throw new Error("TikTok didn't return that profile.");
      render(data);
    } catch (error) {
      if (stopped || run !== generation) return;
      const message = /didn't return|not found|private/i.test(String(error?.message))
        ? "TikTok didn't return that profile. Check the username, or try again in a minute."
        : 'The profile reader could not be reached. Try again in a minute.';
      showError(message);
    } finally {
      if (run === generation) {
        loading = false;
        refresh.disabled = false;
        refresh.classList.remove('is-loading');
      }
    }
  }

  return {
    el: root,
    // Only the video layer has sound or playback controls; the profile itself is silent.
    get canMute() { return Boolean(feed?.canMute); },
    get canVolume() { return Boolean(feed?.canVolume); },
    get canPause() { return Boolean(feed?.canPause); },
    get canSeek() { return Boolean(feed?.canSeek); },
    get silent() { return !feed; },
    info() {
      return layer.hidden ? null : feed?.info?.() || { live: false, title: `@${username}`, author: 'TikTok video' };
    },
    start() {
      if (started || stopped) return;
      started = true;
      load(false);
    },
    setMuted(next) {
      wantedMuted = Boolean(next);
      feed?.setMuted(wantedMuted);
    },
    setVolume(next) {
      wantedVolume = Number(next) || 0;
      feed?.setVolume(wantedVolume);
    },
    setPaused(next) {
      feed?.setPaused(Boolean(next));
    },
    seekBy(seconds) {
      feed?.seekBy(seconds);
    },
    destroy() {
      stopped = true;
      generation += 1;
      loading = false;
      feed?.destroy();
      feed = null;
      profileData = null;
    },
  };
}

/** TikTok Following (notes/plans/tiktok-following.md): every account's newest video, one account at a time, in the
 * same scroller. Accounts are read a few at a time (starred first); the feed grows below, never above, the video
 * you're on. */
function tiktokFollowingPlayer(source, options) {
  const { muted, volume, env, onCapability, onPlayState, onError } = options;
  const targetHandle = String(source.tiktok?.handle || '').replace(/^@/, '').trim();
  const targetId = String(source.tiktok?.start || '').trim();
  const base = makeTikTokScroller({
    cards: [], startIndex: 0, startId: targetId, handle: '', muted, volume, env,
    wrap: false, withStrip: true, tile: true, status: 'Loading your feed…',
    onCapability, onPlayState,
  });
  let started = false;
  let stopped = false;
  let cards = [];
  const known = new Map(); // handle → { handle, starred, videos }
  const jobIds = new Map(); // handle → the job's saved ids (no captions) used to start at once
  const stale = new Set(); // saved ids the account's own page doesn't list (e.g. ESPN's): dropped once out of reach
  const captions = new Map(); // id → { title, cover, views } looked up for cards that came without one
  const asked = new Set();
  const seen = readSeen(); // what you'd watched when this feed opened
  let watchAt = -1;
  let watchSince = 0;
  let watchDone = false;
  // A card on screen for 3 seconds counts as watched for the next time Following opens (checked twice a second).
  const watch = () => {
    if (stopped || !cards.length) return;
    const at = base.position?.() ?? 0;
    if (at !== watchAt) { watchAt = at; watchSince = Date.now(); watchDone = false; return; }
    if (!watchDone && Date.now() - watchSince >= 3000 && cards[at]) { watchDone = true; markSeen(cards[at].id); }
  };
  let watchTimer = 0;

  // A card keeps the best it knows: its own caption/cover, the account page's, or a looked-up one.
  const best = (card, fresh) => {
    const found = captions.get(card.id);
    return {
      ...card,
      ...(fresh || {}),
      title: fresh?.title || card.title || found?.title || '',
      cover: fresh?.cover || card.cover || found?.cover || '',
      views: fresh?.views || card.views || found?.views || '',
      url: card.url || `https://www.tiktok.com/@${card.handle}/video/${card.id}`,
    };
  };
  const redraw = () => {
    if (stopped) return;
    // Watched videos go after the ones you haven't seen (as of when the feed opened, so nothing reshuffles under you).
    const next = followingOrder([...known.values()], { seen });
    const fresh = new Map(next.map((card) => [card.id, card]));
    // Never touch the card playing or the next one (autoplay goes there); further ahead, drop stale saved ids.
    const at = base.position?.() ?? 0;
    const kept = cards.filter((card, index) => index <= at + 1 || !stale.has(card.id));
    cards = growFollowing(kept.map((card) => best(card, fresh.get(card.id))), next).map((card) => best(card, null));
    if (cards.length) base.setCards(cards);
  };

  // The card you're on and the next two: any without a caption get one from the video's own page.
  const fillCaptions = () => {
    if (stopped || !cards.length) return;
    const at = base.position?.() ?? 0;
    for (const card of cards.slice(at, at + 3)) {
      if (card.title || asked.has(card.id)) continue;
      asked.add(card.id);
      loadTikTokVideoCaption(card.handle, card.id).then((found) => {
        if (stopped || !found || (!found.title && !found.cover)) return;
        captions.set(card.id, found);
        cards = cards.map((other) => (other.id === card.id ? best(other, null) : other));
        base.setCards(cards);
      });
    }
  };
  let captionTimer = 0;
  let timer = 0;
  const soon = () => { if (!timer) timer = setTimeout(() => { timer = 0; redraw(); }, cards.length ? 1500 : 300); };

  const load = async () => {
    // The built-in accounts come from feeds.json: wait for it before asking for the account list.
    const data = await loadFeeds().catch(() => null);
    if (stopped) return;
    const accounts = followingAccounts().slice();
    // The shelf card reads that account first, so its chosen video can start at once.
    if (targetHandle) {
      const at = accounts.findIndex((account) => String(account.handle || '').replace(/^@/, '').toLocaleLowerCase() === targetHandle.toLocaleLowerCase());
      if (at > 0) accounts.unshift(accounts.splice(at, 1)[0]);
      else if (at < 0) accounts.unshift({ handle: targetHandle });
    }
    if (!accounts.length) { base.setStatus('TikTok', 'Follow a few TikTok accounts first.'); return; }
    // The job's saved lists for the built-in accounts start the feed at once (no covers yet).
    for (const account of accounts) {
      const ids = (data?.tiktok?.[String(account.handle).toLowerCase()]?.videos || []).filter((id) => /^\d{15,25}$/.test(String(id)));
      if (!ids.length) continue;
      known.set(account.handle, { handle: account.handle, starred: account.starred, videos: ids.slice(0, FOLLOWING_VIDEOS).map((id) => ({ id: String(id) })) });
      jobIds.set(account.handle, ids.slice(0, FOLLOWING_VIDEOS).map(String));
    }
    if (known.size) redraw();
    const failed = [];
    const readAll = async (list, workers) => {
      let next = 0;
      const worker = async () => {
        while (!stopped && next < list.length) {
          const account = list[next++];
          const answer = await loadTikTokAccount(account.handle, { force: list === failed }).catch(() => null);
          if (stopped) return;
          if (!answer?.videos?.length) { if (list !== failed) failed.push(account); continue; }
          const handle = answer.user?.handle || account.handle;
          const videos = answer.videos.slice(0, FOLLOWING_VIDEOS);
          const listed = new Set(answer.videos.map((video) => String(video.id)));
          for (const id of jobIds.get(account.handle) || []) if (!listed.has(id)) stale.add(id);
          known.delete(account.handle);
          known.set(handle, { handle, starred: account.starred, videos });
          // Cache the account's newest videos so the next open starts with it instead of re-reading it.
          saveAccount(account.handle, {
            title: answer.user?.name || '',
            videos: videos.map((video) => String(video.id)),
            at: Date.now(),
          });
          soon();
        }
      };
      await Promise.all(Array.from({ length: workers }, worker));
    };
    await readAll(accounts, 3);
    // Accounts whose page didn't answer get one more try.
    if (!stopped && failed.length) await readAll(failed, 2);
    if (stopped) return;
    clearTimeout(timer);
    timer = 0;
    redraw();
    if (!cards.length) {
      const message = "Couldn't reach TikTok right now. Try again in a minute.";
      base.setStatus('TikTok unavailable', message);
      onError?.(message);
    }
  };

  return {
    el: base.el,
    get canMute() { return base.canMute; },
    get canVolume() { return base.canVolume; },
    get canPause() { return base.canPause; },
    get canSeek() { return base.canSeek; },
    stripButtons: base.stripButtons,
    info: () => base.info(),
    start() {
      if (started) return;
      started = true;
      base.start();
      load();
      captionTimer = setInterval(fillCaptions, 1500);
      watchTimer = setInterval(watch, 500);
    },
    setPaused(next) { base.setPaused(next); },
    setMuted(next) { base.setMuted(next); },
    setVolume(next) { base.setVolume(next); },
    seekBy(seconds) { base.seekBy(seconds); },
    destroy() {
      stopped = true;
      clearTimeout(timer);
      clearInterval(captionTimer);
      clearInterval(watchTimer);
      base.destroy();
    },
  };
}

function tiktokPlayer(source, options) {
  if (source.tiktok.following) return tiktokFollowingPlayer(source, options);
  if (source.tiktok.profile) return tiktokFeedPlayer(source, options);
  const { muted, volume, autoplay, env, onError, onEnded, loop = true } = options;
  const frame = makeFrame(buildEmbedUrl(source, { muted, autoplay, loop }, env));
  const extension = hasSoundExtension() ? extensionSound(frame, muted, volume) : null;
  let wanted = muted;
  let ready = false;
  let playing = false;
  let clipTime = 0;
  let clipLength = 0;
  let ended = false;
  const send = (type) => frame.contentWindow?.postMessage({ type, 'x-tiktok-player': true }, '*');
  const finish = () => {
    if (ended) return;
    ended = true;
    onEnded?.();
  };
  const onMessage = (event) => {
    if (event.source !== frame.contentWindow || !event.data?.['x-tiktok-player']) return;
    if (event.data.type === 'onCurrentTime') {
      clipTime = Number(event.data.value?.currentTime) || 0;
      clipLength = Number(event.data.value?.duration) || clipLength;
      // The ended event is not always sent, so the clock finishes the video too.
      if (clipLength > 0 && clipTime >= clipLength - 0.4) finish();
    } else if (event.data.type === 'onPlayerReady') {
      ready = true;
      ended = false;
      if (wanted) send('mute'); else send('unMute');
      if (autoplay) send('play');
    } else if (event.data.type === 'onStateChange') {
      playing = event.data.value === 1 || event.data.value === 3;
      if (event.data.value === 1) options.onPlayState?.(false);
      if (event.data.value === 2) options.onPlayState?.(true);
      if (event.data.value === 0) finish();
    } else if (event.data.type === 'onPlayerError') {
      const message = TIKTOK_ERRORS[event.data.value?.errorCode];
      if (message) onError(message);
    }
  };
  return {
    el: frame,
    canMute: true,
    canVolume: Boolean(extension) && levelWorks,
    canPause: true,
    setPaused(next) {
      if (ready) send(next ? 'pause' : 'play');
    },
    canSeek: true,
    seekBy(seconds) {
      if (ready) frame.contentWindow?.postMessage({ type: 'seekTo', value: Math.max(0, clipTime + seconds), 'x-tiktok-player': true }, '*');
    },
    info: () => ({ live: false, title: '', author: '', at: clipTime, length: clipLength }),
    start() {
      window.addEventListener('message', onMessage);
      extension?.start();
    },
    setMuted(next) {
      wanted = next;
      extension?.setMuted(next);
      if (!ready) return;
      const resume = playing;
      send(next ? 'mute' : 'unMute');
      // Changing the sound can stop the player, so carry on if it was playing.
      if (resume) send('play');
    },
    setVolume(next) {
      extension?.setVolume(next);
    },
    destroy() {
      extension?.stop();
      window.removeEventListener('message', onMessage);
      frame.removeAttribute('src');
    },
  };
}

/** A player MULTIGRID can't talk to. Its sound is only reachable through the extension. */
function closedPlayer(frame, { muted, volume, describe, onPage }) {
  const extension = hasSoundExtension() ? extensionSound(frame, muted, volume) : null;
  if (describe) embedTiles.set(frame, describe);
  if (onPage) pageTiles.set(frame, onPage);
  return {
    el: frame,
    canMute: Boolean(extension),
    canVolume: Boolean(extension) && levelWorks,
    canPause: Boolean(extension) && extensionCanPause(),
    setPaused(next) { extension?.setPaused(next); },
    canSeek: Boolean(extension) && extensionCanSeek(),
    seekBy(seconds) { extension?.seekBy(seconds); },
    start() {
      extension?.start();
    },
    setMuted(next) {
      extension?.setMuted(next);
    },
    setVolume(next) {
      extension?.setVolume(next);
    },
    destroy() {
      extension?.stop();
      embedTiles.delete(frame);
      pageTiles.delete(frame);
      frame.removeAttribute('src');
    },
  };
}

/* A podcast episode: the browser's own audio player, with the episode's title above it. */
function audioPlayer(source, options) {
  const { muted, volume, autoplay, onError } = options;
  const audio = document.createElement('audio');
  audio.controls = true;
  audio.preload = 'metadata';
  audio.volume = volume / 100;
  audio.muted = muted;
  audio.addEventListener('error', () => onError("This episode didn't load. Its server may be offline."), { once: true });
  const box = el('div', { class: 'audio-tile' },
    el('p', { class: 'audio-label', textContent: 'Podcast' }),
    el('p', { class: 'audio-title', textContent: source.label }),
    audio);
  // Long episodes remember where you stopped.
  const keepPlace = rememberMedia(audio, () => `audio:${source.url}`, () => box, () => options.describe?.());
  return {
    el: box,
    canMute: true,
    canVolume: levelWorks,
    place: () => keepPlace.place(),
    start() {
      audio.src = source.url;
      if (autoplay) audio.play().catch(() => {});
    },
    setMuted(next) { audio.muted = next; },
    setVolume(next) { audio.volume = next / 100; },
    destroy() {
      keepPlace();
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    },
  };
}

/**
 * A story's video: its picture with Play and "Video · CNN"; Play starts it in place (with sound: you
 * tapped it); "Play in a tile" puts it on the wall instead (app.js listens for multigrid:addstream).
 */
function storyVideo(watch, picture) {
  const input = `https://www.youtube.com/watch?v=${watch.video}`;
  const box = el('div', { class: 'reader-watch' });
  const still = el('img', { src: picture || `https://i.ytimg.com/vi/${watch.video}/hqdefault.jpg`, alt: '', referrerPolicy: 'no-referrer' });
  const play = el('button', {
    type: 'button', class: 'reader-watch-play', title: `Play: ${watch.title || 'video'}`,
    on: {
      click() {
        const frame = makeFrame(buildEmbedUrl(parseSource(input), { muted: false, autoplay: true }, { origin: location.origin }));
        frame.className = 'reader-watch-frame';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        play.replaceWith(frame);
      },
    },
  }, still, el('span', { class: 'reader-watch-mark' }, icon('play', 22)), el('span', { class: 'reader-watch-badge' }, icon('play'), `Video · ${watch.channel}`));
  box.append(play, el('p', { class: 'reader-watch-line' },
    el('span', { textContent: watch.title || '' }),
    el('button', { type: 'button', class: 'reader-watch-tile', textContent: 'Play in a tile', on: { click: () => document.dispatchEvent(new CustomEvent('multigrid:addstream', { detail: { input } })) } })));
  return box;
}

/** A Reader story's text, picture and page link, ready for a tile or the Desk. */
export async function readerStoryPage(readerId, fallbackTitle = 'Story') {
  await loadIndex();
  const item = itemById(readerId);
  let story = null;
  try {
    story = await openStory(readerId);
  } catch {
    story = null;
  }
  const link = story?.link || item?.page || item?.link || '';
  const title = story?.title || item?.title || fallbackTitle;
  // Follow a story (notes/plans/follow-story.md): this story becomes a thread in the Reader's Following tab.
  const follow = item ? el('button', { type: 'button', class: 'reader-follow', on: { click: () => globalThis.dispatchEvent(new CustomEvent('multigrid:followstory', { detail: { id: item.id } })) } }) : null;
  const paintFollow = () => {
    if (!follow?.isConnected && follow?.dataset.drawn) { globalThis.removeEventListener('multigrid:followstories', paintFollow); return; }
    if (!follow) return;
    follow.dataset.drawn = '1';
    const on = Boolean(threadFor(item.id, readThreads()));
    follow.classList.toggle('is-on', on);
    follow.replaceChildren(icon(on ? 'check' : 'plus', 14), el('span', { textContent: on ? 'Following' : 'Follow this story' }));
  };
  if (follow) { paintFollow(); globalThis.addEventListener('multigrid:followstories', paintFollow); }
  const parts = [
    el('p', { class: 'reader-meta' },
      item?.source ? el('span', { class: 'reader-src', style: `color:${sourceColor(item.source)}`, textContent: item.source }) : null,
      el('span', { textContent: [item ? ago(item.time) : '', story?.byline].filter(Boolean).join(' · ') }),
      follow),
    el('h1', { textContent: title }),
  ];
  const picture = item?.image || story?.image;
  // Watch the story: the story's official video (notes/plans/watch-the-story.md) takes the picture's place.
  const watch = item?.watch?.video ? storyVideo(item.watch, picture) : null;
  if (watch) parts.push(watch);
  if (story?.html) {
    if (!watch && picture && !story.html.includes(picture)) parts.push(el('img', { class: 'reader-hero', src: picture, alt: '', referrerPolicy: 'no-referrer' }));
    parts.push(el('div', { class: 'reader-body' }, safeFragment(story.html)));
  } else {
    if (!watch && picture) parts.push(el('img', { class: 'reader-hero', src: picture, alt: '', referrerPolicy: 'no-referrer' }));
    if (item?.summary) parts.push(el('p', { class: 'reader-summary', textContent: item.summary }));
    parts.push(el('p', { class: 'reader-note', textContent: !hasKey()
      ? "This device isn't unlocked yet. Open your Reader unlock link on it once to read whole stories here."
      : item?.hasText === false || item?.textTried ? "This site doesn't let its stories be read outside its own page." : 'This story is still being collected. Try again in a few minutes.' }));
  }
  const page = el('div', { class: 'reader-page' }, ...parts);
  const listen = readerListen(page, { summary: !story?.html });
  if (listen) page.prepend(listen);
  return { page, link };
}

/* A Reader story, laid out to read. With the MULTIGRID Sound extension on a computer, the
   real page can replace it in the same tile, because the extension lifts the block on it. */
function readerPlayer(source) {
  const box = el('article', { class: 'reader-story' });
  let destroyed = false;
  const realPage = (link) => {
    const frame = makeFrame(link);
    frame.className = 'reader-real';
    box.replaceWith(frame);
    self.el = frame;
  };
  const actions = (link) => el('p', { class: 'reader-actions' },
    hasSoundExtension() ? el('button', { type: 'button', class: 'reader-pill', textContent: 'Show the real page here', on: { click: () => realPage(link) } }) : null,
    el('a', { class: 'reader-pill', href: link, target: '_blank', rel: 'noopener noreferrer', textContent: 'Open the real page' }));
  const self = {
    el: box,
    canMute: false,
    canVolume: false,
    silent: true,
    async start() {
      stopReaderSpeech();
      box.replaceChildren(el('p', { class: 'reader-note', textContent: 'Loading…' }));
      const { page, link } = await readerStoryPage(source.readerId, source.label);
      if (destroyed) return;
      if (link) page.append(actions(link));
      box.replaceChildren(page);
    },
    setMuted() {},
    setVolume() {},
    destroy() {
      destroyed = true;
      stopReaderSpeech();
      self.el.removeAttribute?.('src');
    },
  };
  return self;
}

/* An X account plays as a feed: its recent videos, one after another, in the tile itself.
   X only shows a logged-out reader its latest handful of posts, so the list is short. */
const X_FEED_TTL = 30 * 60 * 1000;
const X_VIDEO_TTL = 25 * 60 * 1000;
const X_FEED_KEY = 'multigrid.x.feeds';
const X_VIDEO_KEY = 'multigrid.x.videos';
const X_READER = 'https://r.jina.ai/';

function readXCache(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {
    return {};
  }
}

function writeXCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Remembering is optional; the feed still plays.
  }
}

const X_FRESH = 180 * 86400000;

/** The account's recent posts, newest first, from the page's HTML or its Markdown. */
async function xFeedList(profile) {
  const key = profile.toLowerCase();
  const cache = readXCache(X_FEED_KEY);
  const saved = cache[key];
  if (saved?.ids?.length && Date.now() - (saved.at || 0) < X_FEED_TTL) return saved.ids;
  const ask = (html) => fetch(`${X_READER}https://x.com/${encodeURIComponent(profile)}`, {
    cache: 'no-cache',
    ...(html ? { headers: { 'x-respond-with': 'html' } } : {}),
    signal: AbortSignal.timeout?.(20000),
  });
  let ids = [];
  for (const html of [true, false]) {
    try {
      const response = await ask(html);
      if (!response.ok) continue;
      const text = await response.text();
      const found = html ? parseXProfileHtml(text, profile) : parseXProfile(text, profile);
      ids = found.ids;
      if (ids.length) break;
    } catch {
      // Try the other route before giving up.
    }
  }
  const cutoff = Date.now() - X_FRESH;
  const recent = [...new Set(ids)]
    .filter((id) => {
      const at = xPostedAt(id);
      return !at || at > cutoff;
    })
    .sort((a, b) => {
      try {
        return BigInt(b) > BigInt(a) ? 1 : BigInt(b) < BigInt(a) ? -1 : 0;
      } catch {
        return 0;
      }
    });
  if (!recent.length) throw new Error('No recent posts');
  cache[key] = { ids: recent, at: Date.now() };
  writeXCache(X_FEED_KEY, cache);
  return recent;
}

async function xFeedVideo(profile, id) {
  const cache = readXCache(X_VIDEO_KEY);
  const saved = cache[id];
  if (saved && Date.now() - (saved.at || 0) < X_VIDEO_TTL) return saved.url || '';
  const response = await fetch(`${X_READER}https://x.com/${encodeURIComponent(profile)}/status/${id}`, {
    cache: 'no-cache',
    headers: { 'x-respond-with': 'html' },
    signal: AbortSignal.timeout?.(20000),
  });
  if (!response.ok) return '';
  const url = parseXVideoPage(await response.text());
  cache[id] = { url, at: Date.now() };
  writeXCache(X_VIDEO_KEY, cache);
  return url;
}

function xFeedPlayer(source, options) {
  const { muted, volume, autoplay, onError } = options;
  const profile = source.x.profile;
  const holder = document.createElement('div');
  holder.className = 'player-fill';
  const video = document.createElement('video');
  // Same as a channel: on a phone the browser's own controls cover a muted feed
  // with a giant unmute button, and MULTIGRID's bar already has play and sound.
  video.controls = !touchScreen();
  video.setAttribute('playsinline', '');
  video.preload = 'metadata';
  video.volume = Math.max(0, Math.min(1, Number(volume) / 100));
  video.muted = Boolean(muted);
  let wanted = Boolean(muted);
  let ids = [];
  let index = 0;
  let destroyed = false;
  let fallback = null;
  let asked = null;
  let objectUrl = '';

  const counter = el('span', { class: 'feed-count', textContent: '' });
  const stripButtons = [
    iconButton('back', 'Previous video', () => show(index - 1)),
    counter,
    iconButton('next', 'Next video', () => show(index + 1)),
  ];

  const note = (text) => {
    holder.replaceChildren(el('p', { class: 'feed-note', textContent: text }));
  };

  const embed = (id, at) => {
    fallback = makeFrame(`https://platform.twitter.com/embed/Tweet.html?id=${id}&theme=dark&dnt=true&hideThread=true`);
    fallback.className = 'frame-post';
    holder.replaceChildren(fallback);
    counter.textContent = `${at + 1}/${ids.length}`;
  };

  const release = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = '';
  };

  const show = async (at, tried = 0) => {
    if (!ids.length || destroyed) return;
    index = (at + ids.length) % ids.length;
    const position = index;
    const id = ids[position];
    counter.textContent = `${position + 1}/${ids.length}`;
    const token = {};
    asked = token;
    note('Loading…');
    let url = '';
    try {
      url = await xFeedVideo(profile, id);
    } catch {
      url = '';
    }
    if (destroyed || asked !== token) return;
    if (!url) {
      asked = null;
      // A post without a video file steps aside, unless nothing in the list has one.
      if (tried < ids.length - 1) {
        show(position + 1, tried + 1);
        return;
      }
      embed(id, position);
      return;
    }
    // The video server refuses a request that carries this page as its referrer, so the
    // file is fetched without one and played from memory.
    let blob = null;
    try {
      const response = await fetch(url, { referrerPolicy: 'no-referrer' });
      blob = response.ok ? await response.blob() : null;
    } catch {
      blob = null;
    }
    if (destroyed || asked !== token) return;
    asked = null;
    if (!blob) {
      embed(id, position);
      return;
    }
    fallback = null;
    release();
    objectUrl = URL.createObjectURL(blob);
    video.src = objectUrl;
    holder.replaceChildren(video);
    if (autoplay !== false) video.play().catch(() => {});
    // Pull the next video's address now, so Next is quick.
    const following = ids[(position + 1) % ids.length];
    if (following && ids.length > 1) xFeedVideo(profile, following).catch(() => {});
  };

  video.addEventListener('ended', () => { if (!destroyed) show(index + 1); });
  video.addEventListener('error', () => { if (!destroyed && video.getAttribute('src')) embed(ids[index], index); });
  video.addEventListener('play', () => options.onPlayState?.(false));
  video.addEventListener('pause', () => options.onPlayState?.(true));

  return {
    el: holder,
    canMute: true,
    canVolume: true,
    canPause: true,
    canSeek: true,
    stripButtons,
    async start() {
      note(`Looking up @${profile}…`);
      let found = [];
      try {
        found = await xFeedList(profile);
      } catch {
        if (!destroyed) onError(`X isn't answering for @${profile} right now. Try again in a minute.`);
        return;
      }
      if (destroyed) return;
      ids = found;
      if (!ids.length) {
        onError(`@${profile} has no recent posts.`);
        return;
      }
      show(0);
    },
    setPaused(next) {
      if (next) video.pause();
      else video.play().catch(() => {});
    },
    seekBy(seconds) {
      const duration = Number(video.duration);
      const target = Number(video.currentTime) + Number(seconds);
      video.currentTime = Number.isFinite(duration) && duration > 0 ? Math.max(0, Math.min(duration - 0.2, target)) : Math.max(0, target);
    },
    setMuted(next) {
      wanted = Boolean(next);
      video.muted = wanted;
      if (!wanted) video.play().catch(() => {});
    },
    setVolume(next) {
      video.volume = Math.max(0, Math.min(1, Number(next) / 100));
    },
    destroy() {
      destroyed = true;
      video.pause();
      video.removeAttribute('src');
      video.load?.();
      release();
      fallback?.removeAttribute('src');
    },
  };
}

function xPlayer(source, options) {
  if (source.x?.profile) return xFeedPlayer(source, options);
  const frame = makeFrame(buildEmbedUrl(source, options, options.env));
  frame.className = 'frame-post';
  // A post isn't something to pause; its sound still works through the extension.
  return { ...closedPlayer(frame, options), canPause: false, canSeek: false };
}

const FILE_ACCESS_EVENT = 'multigrid:file-access';

function videoFilesPlayer(items, options, { playlist = false } = {}) {
  const { muted, volume, autoplay, onError } = options;
  const holder = document.createElement('div');
  holder.className = 'player-fill';
  const video = document.createElement('video');
  video.controls = true;
  video.setAttribute('playsinline', '');
  video.volume = volume / 100;
  if (muted) video.setAttribute('muted', '');
  video.muted = muted;
  let objectUrl = null;
  let destroyed = false;
  // A file has no lasting address, so it's known by its name and size.
  let fileKey = '';
  let index = 0;
  let loadToken = 0;
  let waiting = 0;
  let started = false;
  const item = () => items[index] || null;
  const keyOf = (entry) => (entry ? `file:${entry.name}:${entry.size || 0}` : '');
  const keepPlace = rememberMedia(video, () => fileKey, () => holder, () => {
    const current = item();
    const base = options.describe?.() || {};
    return playlist && current ? { ...base, name: current.name } : base;
  });

  const badFormat = "This browser can't play this file's format. MP4 with H.264 is the safest choice.";
  video.addEventListener('error', () => {
    if (video.getAttribute('src')) onError(badFormat);
  });
  video.addEventListener('loadedmetadata', () => {
    // A video track the browser can't decode can leave sound with no picture.
    if (!video.videoWidth) {
      onError(badFormat);
      return;
    }
    if (autoplay) video.play().catch(() => {});
  });

  const counter = playlist && items.length > 1 ? el('span', { class: 'feed-count', textContent: '' }) : null;
  const previous = counter ? iconButton('back', 'Previous episode', () => openIndex(index - 1)) : null;
  const next = counter ? iconButton('next', 'Next episode', () => openIndex(index + 1)) : null;
  const stripButtons = counter ? [previous, counter, next] : null;
  const paintFeed = () => {
    if (!counter) return;
    counter.textContent = `${index + 1}/${items.length}`;
    previous.hidden = index <= 0;
    next.hidden = index >= items.length - 1;
  };

  const playFile = (file) => {
    if (destroyed) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    fileKey = `file:${file.name}:${file.size}`;
    objectUrl = URL.createObjectURL(file);
    video.src = objectUrl;
    holder.replaceChildren(video);
  };

  const prompt = (message, actions) => {
    video.pause();
    holder.replaceChildren(el('div', { class: 'tile-error' },
      el('p', { textContent: message }),
      el('div', { class: 'tile-error-actions' }, ...actions.map(({ text, action }) => el('button', {
        type: 'button', textContent: text, on: { click: action },
      })))));
  };

  const canSkip = () => playlist && index < items.length - 1;
  const skip = () => { if (canSkip()) openIndex(index + 1); };

  const askToChoose = (moved) => {
    const current = item();
    if (!current) return;
    const message = moved
      ? `${current.name} isn't where it was. It may have moved or been renamed.`
      : `${current.name} is on your computer and isn't loaded right now.`;
    const actions = [{
      text: 'Choose the file',
      action: async () => {
        const file = await chooseAgain(current.id);
        if (file && !destroyed && item() === current) playFile(file);
      },
    }];
    if (canSkip()) actions.push({ text: 'Skip episode', action: skip });
    prompt(message, actions);
  };

  // Allowing one file can allow them all ("Allow on every visit"), so waiting tiles recheck.
  const recheck = () => {
    const current = item();
    if (!current) return;
    const token = waiting;
    findFile(current.id).then((result) => {
      if (token !== waiting || destroyed || item() !== current) return;
      if (result.file) handle(result);
    });
  };

  const handle = (result) => {
    if (destroyed) return;
    const current = item();
    if (!current) return;
    if (result.file) {
      window.removeEventListener(FILE_ACCESS_EVENT, recheck);
      playFile(result.file);
    } else if (result.needsClick) {
      waiting = loadToken;
      window.addEventListener(FILE_ACCESS_EVENT, recheck);
      const actions = [{
        text: 'Reopen file',
        action: async () => {
          const opened = await reopen(current.id);
          if (item() !== current) return;
          handle(opened);
          if (opened.file) window.dispatchEvent(new Event(FILE_ACCESS_EVENT));
        },
      }];
      if (canSkip()) actions.push({ text: 'Skip episode', action: skip });
      prompt(`${current.name} is ready to reopen.`, actions);
    } else askToChoose(result.moved);
  };

  const startingIndex = () => {
    if (!playlist) return 0;
    const spots = items
      .map((entry, at) => ({ at, place: placeOf(keyOf(entry)) }))
      .filter((spot) => spot.place?.at > 0);
    if (spots.length) {
      spots.sort((a, b) => b.place.saved - a.place.saved);
      return spots[0].at;
    }
    const firstOpen = items.findIndex((entry) => !isPlayed(keyOf(entry)));
    return firstOpen === -1 ? 0 : firstOpen;
  };

  function openIndex(nextIndex) {
    if (destroyed || nextIndex < 0 || nextIndex >= items.length) return;
    if (item()) keepPlace();
    keepPlace.reset();
    window.removeEventListener(FILE_ACCESS_EVENT, recheck);
    index = nextIndex;
    fileKey = '';
    loadToken += 1;
    const token = loadToken;
    waiting = token;
    paintFeed();
    const chosen = item();
    if (!chosen) return;
    if (playlist) options.onEpisode?.(chosen.name);
    video.pause();
    video.removeAttribute('src');
    video.load();
    findFile(chosen.id).then((result) => {
      if (destroyed || token !== loadToken || item() !== chosen) return;
      handle(result);
    });
  }

  if (playlist) {
    video.addEventListener('ended', () => {
      if (index < items.length - 1) openIndex(index + 1);
    });
  }

  return {
    el: holder,
    // The video only goes into the tile once the file is opened, so it's named here for pausing.
    media: video,
    info: () => ({ title: item()?.name || '', episode: playlist && items.length > 1 ? index + 1 : 0, episodes: items.length, at: video.currentTime || 0, length: Number.isFinite(video.duration) ? video.duration : 0 }),
    canMute: true,
    canVolume: levelWorks,
    ...(stripButtons ? { stripButtons, stripLabels: ['Previous episode', 'Next episode'] } : {}),
    start() {
      if (started) return;
      started = true;
      openIndex(startingIndex());
    },
    setMuted(next) {
      video.muted = next;
    },
    setVolume(next) {
      video.volume = next / 100;
    },
    destroy() {
      keepPlace();
      destroyed = true;
      loadToken += 1;
      window.removeEventListener(FILE_ACCESS_EVENT, recheck);
      video.removeAttribute('src');
      video.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    },
  };
}

function filePlayer(source, options) {
  return videoFilesPlayer([{ id: source.localId, name: source.name }], options);
}

function playlistPlayer(source, options) {
  return videoFilesPlayer(source.items, options, { playlist: true });
}

function genericPlayer(source, options) {
  // Not sandboxed: some players refuse to run in a sandbox. The browser still keeps a
  // page from another site out of MULTIGRID and its saved layouts.
  // Zlive's default player has a purple frame and occasionally a 1px overflow that paints
  // purple scrollbars. Its embed options remove the frame; scrolling=no removes the bars.
  const zlive = zliveEmbed(source.url);
  const frame = makeFrame(zlive || source.url);
  if (zlive) frame.setAttribute('scrolling', 'no');
  if (daddyLivePlayer(source.url)) frame.classList.add('frame-daddy');
  if (options.reel) frame.classList.add('frame-reel');
  return closedPlayer(frame, options);
}

/* A note: plain text that lives with the layout. It saves quietly as it's typed. */
function notePlayer(source, options) {
  const holder = document.createElement('div');
  holder.className = 'note-tile';
  const area = document.createElement('textarea');
  area.className = 'note-area';
  area.value = source.note?.text || '';
  area.placeholder = 'Type a note…';
  area.spellcheck = true;
  area.setAttribute('aria-label', 'Note');
  let timer = null;
  const save = () => {
    clearTimeout(timer);
    timer = null;
    options.onNoteText?.(area.value);
  };
  area.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(save, 500);
  });
  area.addEventListener('blur', save);
  holder.append(area);
  return {
    el: holder,
    canMute: false,
    canPause: false,
    canSeek: false,
    start() {},
    focus() { area.focus(); },
    setMuted() {},
    setVolume() {},
    setPaused() {},
    seekBy() {},
    destroy() {
      clearTimeout(timer);
    },
  };
}

const PLAYERS = {
  youtube: youtubePlayer,
  youtubechannel: youtubeChannelPlayer,
  youtubeshorts: shortsFeedPlayer,
  note: notePlayer,
  twitch: twitchPlayer,
  kick: addressMutedPlayer,
  tiktok: tiktokPlayer,
  tiktokprofile: tiktokProfilePlayer,
  tiktoklive: tiktokLivePlayer,
  blueskyvideos: blueskyVideoPlayer,
  x: xPlayer,
  file: filePlayer,
  playlist: playlistPlayer,
  hls: hlsPlayer,
  pluto: plutoPlayer,
  iframe: genericPlayer,
  reader: readerPlayer,
  audio: audioPlayer,
  boxscore: boxScorePlayer,
};

/* A game's box score in a tile: no sound, it just keeps itself up to date. */
function boxScorePlayer(source) {
  const box = el('div', { class: 'boxscore' });
  let stop = null;
  return {
    el: box,
    canMute: false,
    canVolume: false,
    silent: true,
    start() { stop = runBoxScore(box, source.path, source.gameId); },
    setMuted() {},
    setVolume() {},
    destroy() { stop?.(); },
  };
}

/** Returns a player, or throws-free null with onError called if it can't even be tried. */
export function createPlayer(source, options) {
  if (isBlockedMixedContent(source, options.env)) {
    options.onError('This link starts with http, and browsers block that on a secure page. Try an https version.');
    return null;
  }
  const player = PLAYERS[source.kind](source, options);
  // Players built on the browser's own video or audio element can pause directly.
  const media = player && !player.canPause && (player.media || (player.el instanceof HTMLMediaElement ? player.el : player.el?.querySelector?.('video, audio')));
  if (media) {
    player.canPause = true;
    player.setPaused = (next) => { if (next) media.pause(); else media.play().catch(() => {}); };
    player.canSeek = true;
    // Only as far as the browser can reach: a live stream keeps a short stretch to go back over.
    player.seekBy = (seconds) => {
      const range = media.seekable;
      if (!range?.length) return;
      const start = range.start(0);
      const end = range.end(range.length - 1);
      media.currentTime = Math.min(end, Math.max(start, media.currentTime + seconds));
    };
    media.addEventListener('play', () => options.onPlayState?.(false));
    media.addEventListener('pause', () => options.onPlayState?.(true));
  }
  return player;
}
