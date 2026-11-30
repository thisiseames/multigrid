// The app: holds the current workspace and connects the top bar, dialogs and grid.
// Parsing lives in sources.js, players in players.js, arrangement in layout.js,
// saving in storage.js and drawing in grid-view.js.

import {
  MAX_STREAMS, PRESETS, applyPreset, primaryTile, emptyWorkspace, enterCustom, fitToStreams, forgetPrevious, hiddenTiles, isPhoneLayout, isPipPreset, isStream, isVisible, makeRoom,
  phoneColumn, phoneTile, pipInsetCount, presetById, presetDiagram, reflowPhone, removeTile, resizeTile, setPrimary, showHidden, streamCount, swapTiles, visualOrder,
} from './layout.js';
import { openFavoriteBox } from './favorite-box.js';
import { GridView } from './grid-view.js';
import { clock, folderAfter, guideKey, guideUpdated, loadGuide, logoFor, nowAndNext, showsBetween } from './guide.js';
import { addTikTokAccounts, createPlayer, loadTikTokFeeds, lookupTikTokLive, newestUpload, readerStoryPage, removeTikTokAccounts, saveTikTokFollowing, tiktokAccounts, tiktokFollowing } from './players.js';
import { channelTitle, eventLabelFor, extraFeedFor } from './channels.js';
import { COVERAGE_WINDOW, coverageGroups } from './coverage.js';
import { otherLiveChannels, readChannelOverlay, writeChannelOverlay } from './channel-overlay.js';
import { plays } from './backups.js';
import { parseFollowingList } from './tiktok-list.js';
import { parseXList } from './x-feed.js';
import { episodeCode, episodeFor, isNewToday } from './episodes.js';
import { createTicker, isTickerOn, setTickerOn, tickerScores } from './ticker.js';
import { connect, controllerPairing, forgetController, forgetHost, hostPairing, pairLink, pairingFromText, qrSvg, saveController } from './remote.js';
import { LEAGUES, loadLeague, withConference } from './standings.js';
import { TABS as MATCH_TABS, crest, formationRows, isMine, loadDetails, loadTab, outcome, parseLineups, shortClock, todaysGames } from './matches.js';
import { dangerMan, formOf, lastMeeting, lastResult } from './programme.js';
import { KEY_PREFIX, ago, hasKey, keyFromText, loadIndex, markAllRead, markRead, readIds, saveKey, sourceColor } from './reader.js';
import { sourceTier, transferNews, windowState } from './transfers.js';
import { availability, contractSummary, contractText, findSquadPlayer, teamNews, valueInPounds } from './team.js';
import { chooseFiles, filesFromDrop, registerChosen, registerFiles } from './local-files.js';
import { chooseLibrary, clearMoviePosters, fileForEntry, forgetLibrary, librarySupported, loadLibrary, moviePoster, refreshLibrary } from './library.js';
import { episodeMeta, loadMovieMeta, loadShowMeta } from './library-meta.js';
import { createMixer } from './mixer.js';
import { boxScoreInput } from './boxscore.js';
import { chanceText, loadOdds, oddsFor, oddsUrl, parseOdds } from './odds.js';
import { MY_LEAGUES } from './leagues.js';
import { addChance, chancePath, clubVideos, countdownText, findBroadcast, fulltimeHoldUntil, isCalledOff, isFulltimeHold, loadChances, markFulltime, matchdayTeam, parseSummary, phaseOf, pickMatches, positionBefore, rememberPosition, saveChances, tableMove } from './matchday.js';
import { loadSofascoreGaps, normalizeName as sofaName } from './sofascore.js';
import { fotmobShots, loadFotmobHeatmap, loadFotmobMatch, parseFotmobAttackingZones, parseFotmobGaps, parseFotmobWeather, shotPitchX } from './fotmob.js';
import { avatarFor, forgetAvatar } from './avatars.js';
import { artFor } from './artwork.js';
import { loadBlueskyTopics } from './bluesky.js';
import { isStingOn, playSting, setStingOn } from './sting.js';
import { applyMove, isOldHome, moveLink, NEW_HOME, readMove } from './move.js';
import { channelOfFavorite, subscriptionsFromFile } from './yt-subs.js';
import './phone.js';
import { getCinema } from './crop.js';
import { castTile, castWay, onTvChange } from './cast.js';
import { allPlaces, embedPlace, forgetPlace, placeOf as savedPlace, replacePlaces, isPlayed, listPlaces, notePlace, onPlacesChange, resumePoint, watchedTitles } from './resume.js';
import { bringBack as bringBackPopOut, canPopOutGrid, isGridPoppedOut, isPoppedOut, popOutGrid } from './popout.js';
import { pickPredictions } from './predictions.js';
import { TREND_REGIONS, categoryOf, categoryTrends, isVague, parseTrends, trendKey, trendLeaders } from './trends.js';
import { twitchProfile, twitchStatus, viewerCount } from './twitch.js';
import { kickClips, kickStatus } from './kick.js';
import { liveAccountOf as liveAccountFor, parseLiveInput } from './live-accounts.js';
import { resolveYouTubeChannel, youtubeLiveStatus } from './youtube-live.js';
import { daysBetween, hourText, loadWeather, weatherIcon, weatherWords } from './weather.js';
import { loadMarkets, showMarkets } from './markets.js';
import { isDarts, loadPPV, todayPPV } from './ppv.js';
import { loadDaddyLive } from './daddylive.js';
import { loadMatchora } from './matchora.js';
import { ZLIVE_CATEGORIES, loadZlive as loadZliveManifest, zliveEmbed } from './zlive.js';
import { followedShowInput, isPodcastShowInput, loadPodcastCharts, lookupShowEpisodes, sameShowName, searchEpisodes, searchShows, showIdFromInput } from './podcasts.js';
import { audioInput, channelFavoriteInput, episodeOf, episodePage, isBlockedMixedContent, isYouTubeChannelPage, orderPlaylist, parseSource, playlistInput, PLAYLIST_LIMIT, readerInput } from './sources.js';
import { atlanticMovieUrl, atlanticUrl, cinejoyUrl, flexUrl, movieLink, movieUrl, SERIES_SOURCE_LABELS, seriesLink, seriesSearchUrl } from './series-sources.js';
import { searchTmdbPeople } from './people-search.js';
import {
  CREDITS_TTL, ON_SCREEN_BANDS, ON_SCREEN_IDS, onScreenCredits, onScreenKey, personPageUrl,
  pickArtistPerson, pickTrailer, trailerSearchUrl,
} from './on-screen.js';
import { onStageSearchUrl, pickLivePerformances } from './on-stage.js';
import { readShortsSettings, selectedShortsChannels, uniqueYouTubeChannels, writeShortsSettings, mergeShortsSeen, shortsSeenMap, writeShortsSeen } from './shorts.js';
import { bestTmdbMatch, favoriteTitle, searchTmdbTitles, tmdbPosterUrl } from './series-search.js';
import { collectionIdFromMovieHtml, franchiseCandidatesQuery, franchiseKey, franchisePartsQuery, franchiseState, hasStoryOrder, isFuture, nextEntry, orderFranchise, parseFranchiseCandidates, parseFranchiseParts, parseMoviePoster, parseTmdbCollection, shortDate } from './franchise.js';
import {
  TRANSFER_PREFIX, deleteSaved, favoriteName, findSaved, folderForCategory, importFavorites, isFolderClosed, isMixerOpen, isOneSound, setOneSound, listFavorites, listFolders, listSaved,
  deleteFolder, loadCurrent, moveFavorite, newFavorites, openSaved, promoteFavoriteSource, removeFavorite, removeFavoriteSource, renameFolder, renameSaved, restoreSavedItem,
  saveCurrent, saveFavorite, saveNamed, setFolderClosed, setMixerOpen, transferableFavorites, unpackFavorites, onSyncedChange, replaceFavorites, replaceSynced, syncedLists,
  forgetRecentGrid, listRecentGrids, noteRecentGrid, openRecentGrid,
} from './storage.js';
import { linkLabel, nextName, tidyIssues } from './tidy.js';
import { BANNER_PARTS, PICK_ROW_IDS, bannerShows, daypartFor, daypartOrder, homeLayout, homeRowOrder, loadHomeLayout, moveRow as moveHomeRow, saveHomeLayout, setBanner, setRow } from './homelayout.js';
import { atlanticTarget, topCharts, topLine } from './top10.js';
import { basisText, catalogFresh, rankForYou, tasteOf, titleKey } from './for-you.js';
import { ROUNDS as PICK_ROUNDS, emptyTaste, genreWeights, mergeTaste, nextPair, picksFor, poolOf, randomOf } from './pick-one.js';
import { roomForGame, roomForShow, roomForTile, roomName, workspaceForRoom } from './rooms.js';
import {
  LIVE_ROOM_MAX, LIVE_ROOM_LAYOUTS, addLiveRoomFeed, applyLiveRoomLayout,
  liveRoomLayout, mainLiveRoomTile, replaceLiveRoomMain, workspaceForLiveRoom, isVerticalRoomSource, roomFromSnapshot, roomSnapshot } from './live-room.js';
import { similarFor } from './similar.js';
import { searchLiveSources } from './live-search.js';
import { LRCLIB_HEADERS, bestMatch, cleanTitle, currentLine, getUrl, lyricsFor, retryDelay, searchUrl } from './lyrics.js';
import { airText, episodeLink, episodesUrl, imdbByTmdbTvQuery, lookupImdbUrl, markOf, parseEpisodes, parseImdb, showByIdUrl } from './episode-list.js';
import { episodeUrl as tunefindEpisodeUrl, filmSlugs, filmUrl as tunefindFilmUrl, isMissing as tunefindMissing, parseEpisodeSongs, parseSeason as parseTunefindSeason, pickSearchVideo, seasonUrl as tunefindSeasonUrl, showSlug, youtubeSearchUrl } from './episode-music.js';
import { extrasSearchUrl, pickFilmExtras } from './film-extras.js';
import { MB_GAP, albumYear, creditsOf, enwikiOf, enwikiUrl, isAlbumSummary, isSongSummary, linksUrl, mbPage, playableOf, rankRecordings, recordingUrl, sampledByOf, samplesOf, searchUrl as mbSearchUrl, wikidataIdOf, workIdOf, workUrl } from './song-xray.js';
import {
  channelFamily, channelKey, channelName, channelFromInput, gameForName, gameForTile, gameLink,
  gamesOnNow, mergeGames, resolveGameSources, sameGame, sourceIdentity, sourcesForChannel,
} from './game-links.js';
import { leftText, tileCard, xrayAvailable } from './tileinfo.js';
import { PAUSE_MS, liveGame, momentOf, noteChance, pickBig } from './redzone.js';
import { findScore, normTitle, scoreLine, shardKey, votesText } from './scores.js';
import { musicAlbumTitle, musicArtistGroups, musicCountText } from './music.js';
import { DAY, artistSearchUrl, coverUrl, mergeNew, newFor, nextOffset, pickArtist, pickRelease, albumSearchUrl, singleSearchUrl, releaseLine, releasesOf, releasesUrl, sameTitle } from './new-releases.js';
import { loadYouTubeChannel, loadYouTubePlaylist, readYouTubeSearch } from './youtube-channel.js';
import { channelHandle, highlightGame, oembedUrl, storiesFor, trailerName } from './youtube-xray.js';
import { articleOf, articleQuery, extractOf, triviaFacts, wikiTextUrl } from './trivia.js';
import { topicInput, topicOf } from './topic-feeds.js';
import { FOLLOWING_INPUT, mergeSeen as mergeTikTokSeen, seenMap as tiktokSeenMap, setFollowingAccounts, writeSeen as writeTikTokSeen } from './tiktok-following.js';
import { dockForSync as tiktokDockForSync, isDocked as isTikTokDocked, moveDock as moveTikTokDock, readDock as readTikTokDock, toggleDock as toggleTikTokDock, writeDock as writeTikTokDock } from './tiktok-dock.js';
import { ageDays as videoAge, musicVideos, recentVideos, videoSearchUrl, videoSongTitle } from './music-videos.js';
import { ROUNDS as ARTIST_ROUNDS, artistKey, artistPool, artistsForYou, emptyArtistTaste, leadArtist, mergeArtistTaste, neighbours as artistNeighbours, nextArtistPair } from './pick-artists.js';
import { READER_HEADERS as FAL_HEADERS, deezerSearchUrl, deezerTopUrl, fansAlsoLike, fansText, forYou, parseSimilar, parseTop, pickDeezer, readJson as falJson, similarUrl } from './fans-also-like.js';
import {
  addToDock, canPinToDock, dockItems, dockShared, freeDockSlots, withSharedDock, isAdded as isDockAdded, isPinned as isDockPinned,
  loadDock, movePin as moveDockPin, noteOpen as noteDockOpen, pin as dockPin, removeFromDock,
  reorderPin as reorderDockPin, saveDock, unpin as dockUnpin,
} from './dock.js';
import { canListen, dockPlace } from './audio-dock.js';
import { agoText, episodeUrl, parseEpisode, parseShow, previousNumber, replayClips, scoringPlays, showSearchUrl, winChance } from './xray.js';
import { atlanticLink, atlanticTitle, castQuery, directorWorksQuery, filmQuery, knownFor, parseCast, parseFilm, parseIntro, parsePerson, parseTitles, parsePersonId, parseSummary as parseWikiSummary, parseWikiImages, personByNameQuery, personInfoQuery, personWorksQuery, runtimeText, sparqlUrl, wikiImagesUrl, wikiIntroUrl, wikiSummaryUrl } from './films.js';
import { PAIR_MINUTES, isSyncing, joinWithCode, lastSynced, offerCode, restartSync, setSyncsSocial, startSync, stopSync, syncsSocial } from './sync.js';
import {
  closePopovers, coverage, el, fullscreen, hydrateIcons, icon, iconButton, layoutDiagram, openDialog, toast, togglePopover,
} from './ui.js';

// A page cached before the start-up version check has no marker. Reload it once at a new address
// so it fetches the matching markup; the guard stops a bad cache from looping.
if (!window.__mgPageVersion) {
  const address = new URL(location.href);
  if (!address.searchParams.has('mgv')) {
    address.searchParams.set('mgv', String(Date.now()));
    location.replace(address.href);
    await new Promise(() => {});
  }
}

const env = { hostname: location.hostname, origin: location.origin, protocol: location.protocol };
const $ = (id) => document.getElementById(id);

// The phone's opening logo is a separate switch from the opening sound.
const OPENING_LOGO_KEY = 'multigrid.openinglogo.v1';
const isOpeningLogoOn = () => { try { return localStorage.getItem(OPENING_LOGO_KEY) !== 'off'; } catch { return true; } };
const setOpeningLogoOn = (on) => { try { localStorage.setItem(OPENING_LOGO_KEY, on ? 'on' : 'off'); } catch { /* not remembered */ } };

/** Plan 2: near-black and the wordmark first, then the app (the plain collage stays behind it). */
function startPhoneSplash() {
  const splash = $('phone-splash');
  if (!splash) return;
  if (!document.body.classList.contains('is-phone') || !isOpeningLogoOn()) {
    splash.remove();
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => {
    splash.classList.add('is-playing');
    playSting().catch(() => {});
    setTimeout(() => splash.classList.add('is-collage'), reduced ? 200 : 1100);
    setTimeout(() => {
      splash.classList.add('is-done');
      setTimeout(() => splash.remove(), 450);
    }, reduced ? 900 : 2000);
  });
}
startPhoneSplash();

const STARTERS = [
  { name: 'Side by side', preset: 'row', slots: 2 },
  { name: 'One and two', preset: 'trio', slots: 3 },
  { name: 'Featured', preset: 'featured', slots: 4 },
  { name: 'Wall of four', preset: 'grid2', slots: 4 },
  { name: 'Wall of nine', preset: 'grid3', slots: 9 },
];

let ws = loadCurrent();

// Find a show stores a Series favourite in the Favorites convention: all caps and a big poster.
// TMDB posters only arrive on that path, so a Series favourite with one is safe to tidy.
for (const item of listFavorites()) {
  if (!/series|shows?\b/i.test(item.group || '') || !/(?:themoviedb\.org|image\.tmdb\.org)\//.test(item.poster || '')) continue;
  const name = favoriteTitle(item.name);
  const poster = tmdbPosterUrl(item.poster);
  if (name !== item.name || poster !== item.poster) saveFavorite(item.input, name, item.group, item.logo, poster);
}

// A repaired series tile can play 1Flex or Cinejoy while its star and Series card still
// belong to the Atlantic favourite it came from. That original link is kept on the tile.
const favoriteInputOf = (tile) => (typeof tile?.favorite === 'string' && tile.favorite ? tile.favorite : tile?.input || '');
const favoriteNameOfTile = (tile) => (favoriteInputOf(tile) ? favoriteName(favoriteInputOf(tile)) : null);
let roomReturn = null;
let liveWs = null;
let liveRoomAddMode = false;
let roomToken = 0;
let homeOpen = document.body.classList.contains('is-phone');
// A second, time-aware home for preview: ?home=daypart&at=20:00. The normal home is untouched.
const homeQuery = new URLSearchParams(location.search);
const daypartPreview = homeQuery.get('home') === 'daypart';
function previewClock() {
  const date = new Date();
  const at = homeQuery.get('at');
  if (/^\d{1,2}:\d{2}$/.test(at || '')) {
    const [hour, minute] = at.split(':').map(Number);
    if (hour >= 0 && hour < 24 && minute >= 0 && minute < 60) date.setHours(hour, minute, 0, 0);
  }
  return date;
}
function setDaypartHome(on) {
  const url = new URL(location.href);
  if (on) {
    url.searchParams.set('home', 'daypart');
    url.searchParams.delete('at');
  } else {
    url.searchParams.delete('home');
    url.searchParams.delete('at');
  }
  location.href = url.toString();
}
let homeEdition = '';
// Desk: the wall and one panel side by side. Declared with var so the Game mode / X-Ray
// functions defined earlier can read it without a temporal-dead-zone crash.
var deskOn = false;
var deskWidth = 380;
var deskPanel = 'today';
var deskSport = 'games';
var deskMoving = false;
// TV mode: hide each tile's strip and hover card, not the app bar. Kept per device.
var tvMode = (() => { try { return localStorage.getItem('multigrid.tv.v1') === 'on'; } catch { return false; } })();
document.body.classList.toggle('is-tv', tvMode);
// The full-screen TV channel overlay (Guide tab and panel). On unless this device turned it off.
var channelOverlayOn = readChannelOverlay();
let sourceTarget = null; // { mode: 'add' | 'fill' | 'replace', id? }
let tunedId = null; // the tile channel surf changes: the one last touched
const pendingSound = new Set(); // tiles saved with sound, held until the first real click

const grid = new GridView($('grid'), $('stage'), env, {
  onFill: (id) => openSourceDialog({ mode: 'fill', id }),
  onAddLive: () => openLiveRoomPicker(),
  onReplace: (id) => openSourceDialog({ mode: 'replace', id }),
  onFixStream: (id) => openPalette({ repair: { id } }),
  labelOf: (id) => { const tile = tileById(id); return tile ? labelOf(tile) : ''; },
  tileInfo: (id, player) => tileInfoCard(id, player),
  channelOverlay: (id, player) => channelOverlayFor(id, player),
  seriesPoster: (name) => posterFor(name),
  onChannelSwitch: (id, input, name) => { addStream(input, { mode: 'replace', id }, name || favoriteName(input) || ''); },
  onXRay: (id) => openXRay(id),
  onTileArt(id) {
    const tile = tileById(id);
    if (!tile) return null;
    const input = favoriteInputOf(tile);
    const favorite = listFavorites().find((item) => item.input === input);
    const name = labelOf(tile);
    return favoriteArt({ name, input, group: favorite?.group ?? '', logo: favorite?.logo ?? '', poster: favorite?.poster ?? '' }, parseSource(input), true);
  },
  onRemove: removeStream,
  onToggleMute: toggleMute,
  onPlayerChanged: () => { renderSound(); fitTvTiles(); },
  onFeedSwitched: (id, name) => toast(`Switched ${name} to another feed.`),
  onPopOutFailed: () => toast("Couldn't pop this stream out. Try clicking Pop out again."),
  onSendToPhone: (id) => sendToPhone(id),
  onSwap(a, b) {
    swapTiles(ws, a, b);
    commit();
  },
  onLayoutAdjusted: commit,
  onTogglePrimary: (id) => togglePrimary(id),
  onTune: (id) => { tunedId = id; renderPhoneBar(); },
  onNoteText: (id, text) => {
    const tile = tileById(id);
    if (!tile) return;
    tile.input = `note:${encodeURIComponent(text)}`;
    saveCurrent(ws);
  },
  // A highlights video YouTube won't play here (not in this country, or not on other sites): the
  // tile moves on to the game's next official video. True when it did.
  onUnplayable: (id) => nextHighlights(id),
  // A playlist moved to its next episode: the tile's name follows it, and the place stays saved.
  onEpisode: (id, name) => {
    const tile = tileById(id);
    if (!tile) return;
    tile.title = name;
    saveCurrent(ws);
    grid.viewFor(id)?.syncControls();
    renderPhoneBar();
  },
  // A website tile moved on inside (a series' next episode): remembered, so a reload opens it.
  // The tile keeps playing; only what's saved changes.
  onPage: (id, href) => {
    const tile = tileById(id);
    if (!tile?.input) return;
    const page = episodePage(tile.input, href);
    if ((tile.page?.href ?? null) === page && tile.page?.for === tile.input) return;
    if (page) tile.page = { for: tile.input, href: page };
    else delete tile.page;
    saveCurrent(ws);
  },
  // The channel name switches the channel feed to its native room, and Back restores the feed.
  onChannelRoom: (id, channelId) => {
    closePopovers();
    const tile = tileById(id);
    addStream(`youtubechannel:${channelId}`, { mode: 'replace', id }, tile ? labelOf(tile) : '');
  },
  onBackToFeed: (id, channelId) => {
    closePopovers();
    const input = `https://www.youtube.com/channel/${channelId}/videos`;
    addStream(input, { mode: 'replace', id }, favoriteName(input) || '');
  },
  onCast: (id) => castStream(id),
  onListen: (id) => sendToAudioDock(id),
  musicBackFor: (id) => isMusicBig(id),
  onMusicBack: (id) => musicBack(id),
  canListen: (id) => audioDockCan(id),
  // Picture in picture: the small screen becomes the big one.
  onStreamMenu: (id, anchor) => togglePopover(anchor, $('stream-menu'), () => buildStreamMenu(id)),
  onDock: (id) => {
    const tile = tileById(id);
    if (tile) toggleTileDock(tile);
  },
  onAccountMenu: (id, anchor) => togglePopover(anchor, $('account-menu'), () => buildAccountMenu(id, anchor)),
  favoriteName: (input) => favoriteNameOfTile(ws.tiles.find((tile) => tile.input === input) || { input }),
  onEditFavorite(id, anchor) {
    const tile = tileById(id);
    if (tile) editFavorite(favoriteInputOf(tile), labelOf(tile), anchor);
  },
  onResizeTile(id, rect) {
    const covered = resizeTile(ws, id, rect);
    commit();
    if (covered.length) toast(`${labelOf(covered[0])} moved to Hidden, because the tile covered it.`);
  },
});

const tileById = (id) => ws.tiles.find((tile) => tile.id === id);

// The sound row also lists the Vertical Room's videos (notes/plans/vertical-room.md), so they keep a volume control.
const roomTileById = (id) => liveWs?.tiles.find((tile) => tile.id === id) || null;
const viewAnywhere = (id) => (roomTileById(id) ? liveGrid : grid).viewFor(id);
const mixer = createMixer($('mixer'), {
  labelOf: (tile) => (roomTileById(tile.id) ? labelOfLiveTile(tile.id) : labelOf(tile)),
  player: (tile) => viewAnywhere(tile.id)?.player,
  isPaused: (tile) => Boolean(viewAnywhere(tile.id)?.paused),
  onTogglePause: (id) => togglePause(id),
  onSeek: (id, seconds) => viewAnywhere(id)?.player?.seekBy?.(seconds),
  onToggleMute: (id) => { if (roomTileById(id)) { toggleLivePanelMute(id); renderSound(); } else toggleMute(id); },
  onVolume: (id, volume) => (roomTileById(id) ? changeRoomVolume(id, volume) : changeVolume(id, volume)),
  onVolumeDone: () => commit(),
  onClose: (id) => (roomTileById(id) ? removeLivePanelTile(id) : removeStream(id)),
});

// Picture in picture on a computer: Swap screens sits in the sound row.
const mixerSwap = el('button', { type: 'button', class: 'mixer-all mixer-swap', hidden: true, title: 'Swap the big and small screens', on: { click() {
  const small = ws.tiles.find((tile) => grid.viewFor(tile.id)?.root.classList.contains('is-pip-inset'));
  if (small) swapPip(small.id);
} } }, icon('pip', 15), el('span', { textContent: 'Swap screens' }));
$('mixer').append(mixerSwap);

/**
 * The Live Room's own grid, beside the wall. It is a second GridView so the main wall keeps
 * its layout and players; the panel never saves and never replaces the wall.
 */
const liveGrid = new GridView($('live-room-grid'), $('live-room-stage'), env, {
  onFill: () => openLiveRoomPicker(),
  onAddLive: () => openLiveRoomPicker(),
  labelOf: (id) => labelOfLiveTile(id),
  tileInfo: () => null,
  onTileArt(id) {
    const tile = liveWs?.tiles.find((candidate) => candidate.id === id);
    return tile && parseSource(tile.input).kind === 'tiktoklive' ? liveArt(liveStatusFor(tile.input), 'fart', 'tiktok') : null;
  },
  onRemove: (id) => removeLivePanelTile(id),
  onToggleMute: (id) => toggleLivePanelMute(id),
  onTogglePrimary: (id) => {
    if (!liveWs) return;
    mainLiveRoomTile(liveWs, id);
    renderLivePanel();
  },
  // Favourite star and Add to Dock work on the Vertical Room's videos as on the wall's.
  onEditFavorite(id, anchor) {
    const tile = roomTileById(id);
    if (tile) editFavorite(tile.input, labelOfLiveTile(id), anchor);
  },
  onDock: (id) => {
    const tile = roomTileById(id);
    if (tile) toggleTileDock(tile);
  },
  onFixStream: () => openLiveRoomPicker(),
  onReplace: () => openLiveRoomPicker(),
  onChannelSwitch: () => {},
  onChannelRoom: () => {},
  onBackToFeed: () => {},
  onXRay: () => {},
  onAccountMenu: () => {},
  onStreamMenu: () => {},
  onCast: () => {},
  onPlayerChanged: () => {},
  onFeedSwitched: () => {},
  onPopOutFailed: () => {},
  onSwap: () => {},
  onLayoutAdjusted: () => {},
  onTune: () => {},
  onNoteText: () => {},
  onUnplayable: () => {},
  onEpisode: () => {},
  onPage: () => {},
  favoriteName: (input) => favoriteName(input),
}, { secondary: true });

const SHORTS_FEED = /^(?:shorts|youtubeshorts):(?:feed)?$/i;
/** The Shorts feed keeps its short name even when an older saved favourite says "YouTube Shorts". */
const displayNameFor = (input, name) => (SHORTS_FEED.test(String(input || '')) ? 'SHORTS' : name || '');

function labelOf(tile) {
  const source = parseSource(tile.input);
  if (!source.ok) return 'Not playable';
  return displayNameFor(tile.input, favoriteNameOfTile(tile) ?? tile.title ?? source.label);
}

/** Pauses or plays one stream. Not saved: a reload plays everything again. */
function togglePause(id) {
  const view = viewAnywhere(id);
  if (!view?.player?.canPause) return;
  // The browser's own pause can be ahead of our last event, so trust the media element.
  const media = view.player.el instanceof HTMLMediaElement ? view.player.el : null;
  const paused = media ? media.paused : view.paused;
  view.paused = !paused;
  view.pausedByUser = view.paused;
  view.player.setPaused(view.paused);
  renderSound();
}

/* ---------- Phone: a stream's actions, and sound ---------- */

var soundSliding = false; // eslint-disable-line no-var

const bigButton = (iconName, label, onClick, { on = false, danger = false } = {}) => el('button', {
  type: 'button',
  class: `sa-btn${on ? ' is-on' : ''}${danger ? ' is-danger' : ''}`,
  aria: on ? { pressed: 'true' } : {},
  on: { click: onClick },
}, icon(iconName, 22), el('span', { textContent: label }));

/** Back 10, pause, forward 10 and sound for one stream, as big round buttons. */
function transportRow(tile, view, redraw) {
  const player = view?.player;
  if (!player) return null;
  const round = (iconName, label, onClick, on = false) => el('button', {
    type: 'button', class: `sa-round${on ? ' is-on' : ''}`, title: label, aria: { label }, on: { click: onClick },
  }, icon(iconName, 24));
  const parts = [
    player.canSeek ? round('back10', 'Back 10 seconds', () => player.seekBy(-10)) : null,
    player.canPause ? round(view.paused ? 'play' : 'pause', view.paused ? 'Play' : 'Pause', () => { togglePause(tile.id); redraw(); }) : null,
    player.canSeek ? round('fwd10', 'Forward 10 seconds', () => player.seekBy(10)) : null,
    player.canMute ? round(tile.muted ? 'muted' : 'sound', tile.muted ? 'Turn sound on' : 'Turn sound off', () => { toggleMute(tile.id); redraw(); }, !tile.muted) : null,
  ].filter(Boolean);
  return parts.length ? el('div', { class: 'sa-transport' }, ...parts) : null;
}

function volumeSlider(tile, view) {
  if (!view?.player?.canVolume) return null;
  return el('input', {
    class: 'sa-volume',
    type: 'range', min: '0', max: '100', step: '1',
    value: String(tile.muted ? 0 : tile.volume),
    aria: { label: `${labelOf(tile)} volume` },
    on: {
      pointerdown() { soundSliding = true; },
      input(event) { changeVolume(tile.id, Number(event.currentTarget.value)); },
      change() { soundSliding = false; commit(); },
    },
  });
}

/** Sends a video-link tile to the TV. Chrome shows its own list of TVs first. */
async function castStream(id) {
  const tile = tileById(id);
  const view = grid.viewFor(id);
  if (!tile || !view?.source) return;
  const result = await castTile(view.source, view.player?.el, labelOf(tile));
  if (result === 'failed') toast(`${labelOf(tile)} couldn't be sent to the TV. Its server may not allow it.`);
}
// The Cast buttons show and hide as TVs come and go on the Wi-Fi.
onTvChange(() => { for (const tile of ws.tiles) grid.viewFor(tile.id)?.syncControls(); });

/* Picture in picture: the other screen of the pair, and swapping the big and small ones. */
function pipOther(id) {
  if (!isPipPreset(ws.presetId)) return null;
  const roleOf = (tileId) => grid.viewFor(tileId)?.root.classList;
  const main = ws.tiles.find((tile) => tile.input && roleOf(tile.id)?.contains('is-pip-main'));
  const insets = ws.tiles.filter((tile) => tile.input && roleOf(tile.id)?.contains('is-pip-inset'));
  if (!main || !insets.length) return null;
  if (insets.some((tile) => tile.id === id)) return main;
  // The big one: with one small screen it's that one; with two, each small one has its own swap.
  return insets.length === 1 && main.id === id ? insets[0] : null;
}
function swapPip(id) {
  const tile = tileById(id);
  const view = grid.viewFor(id);
  if (!tile?.input || !view) return;
  // The small one becomes the big one, whichever screen asked.
  const small = view.root.classList.contains('is-pip-inset') ? tile : pipOther(id);
  const big = small && pipOther(small.id);
  if (!small || !big) return;
  // The big one takes the small one's spot, so the other small screen stays where it was.
  const a = ws.tiles.indexOf(small);
  const b = ws.tiles.indexOf(big);
  if (a !== -1 && b !== -1) [ws.tiles[a], ws.tiles[b]] = [ws.tiles[b], ws.tiles[a]];
  setPrimary(ws, small.id, true);
  commit();
}

/** The small screens, when this is the big one of two or three small ones. */
function pipInsetsFor(id) {
  if (pipInsetCount(ws.presetId) < 2 || !grid.viewFor(id)?.root.classList.contains('is-pip-main')) return [];
  return ws.tiles.filter((tile) => tile.input && grid.viewFor(tile.id)?.root.classList.contains('is-pip-inset'));
}

/** With two or three small screens, each small stream's row in the sound row gets its own Swap. */
function markMixerSwaps(many) {
  for (const channel of $('mixer').querySelectorAll('.channel[data-tile]')) {
    const id = channel.dataset.tile;
    const want = many && grid.viewFor(id)?.root.classList.contains('is-pip-inset');
    const button = channel.querySelector('.channel-swap');
    if (!want) { button?.remove(); continue; }
    if (button) continue;
    channel.append(el('button', {
      type: 'button', class: 'channel-swap', title: 'Make this the big screen', aria: { label: 'Make this the big screen' },
      on: { click: () => swapPip(id) },
    }, icon('pip', 15), el('span', { textContent: 'Swap' })));
  }
}

/** Everything you can do to one stream, as a sheet of big buttons. */
function buildStreamMenu(id) {
  const tile = tileById(id);
  const view = grid.viewFor(id);
  const menu = $('stream-menu');
  if (!tile || !view) return;
  menu.dataset.title = labelOf(tile);
  const redraw = () => buildStreamMenu(id);
  const then = (action) => () => { closePopovers(); action(); };
  const favorite = favoriteNameOfTile(tile) !== null;
  // The phone has a Dock too now (hold Watch), so its stream sheet can add to it.
  const dockable = Boolean(tile.input) && !String(tile.input).startsWith('local:');
  const dock = dockable ? loadDock() : null;
  const dockAdded = dock ? isDockAdded(dock, tile.input) : false;
  const dockPinned = dock ? isDockPinned(dock, tile.input) : false;
  const room = view.source?.kind === 'youtubechannel';
  const live = view.source?.kind === 'tiktoklive';
  const feed = view.player?.stripButtons;
  const feedLabels = view.player?.stripLabels || ['Previous video', 'Next video'];
  const actions = [
    xr.channelBack?.id === id ? bigButton('back', 'Back to live', then(backToChannel)) : null,
    bigButton('crown', tile.primary ? 'Primary' : 'Make primary', then(() => togglePrimary(id)), { on: Boolean(tile.primary) }),
    view.cinemaButton ? bigButton('film', 'Cinema', then(() => view.toggleCinema()), { on: Boolean(getCinema(tile.input)) }) : null,
    view.cropButton ? bigButton('crop', 'Crop', then(() => view.editCrop())) : null,
    isMusicBig(id) ? bigButton('headphones', 'Back to the Music player', then(() => musicBack(id))) : null,
    view.starButton ? bigButton(favorite ? 'starFilled' : 'star', favorite ? 'Favorite' : 'Add to favorites', then(() => editFavorite(favoriteInputOf(tile), labelOf(tile), null)), { on: favorite }) : null,
    dock && !dockPinned ? bigButton('saved', dockAdded ? 'Remove from Dock' : 'Add to Dock', then(() => (dockAdded ? removeTileFromDock(tile) : addTileToDock(tile))), { on: dockAdded }) : null,
    feed && !feed[0].hidden ? bigButton('back', feedLabels[0], () => feed[0].click()) : null,
    feed && !feed[2].hidden ? bigButton('next', feedLabels[1], () => feed[2].click()) : null,
    bigButton('back', 'Previous channel', then(() => surfChannels(-1, id))),
    bigButton('next', 'Next channel', then(() => surfChannels(1, id))),
    castWay(view.source, view.player?.el) ? bigButton('cast', castWay(view.source, view.player?.el) === 'airplay' ? 'AirPlay' : 'Cast to TV', then(() => castStream(id))) : null,
    pipOther(id) ? bigButton('pip', 'Swap screens', then(() => swapPip(id))) : null,
    // With two small screens (they have no top bar), the big one's sheet swaps either of them in.
    ...pipInsetsFor(id).map((inset) => bigButton('pip', `Swap: ${labelOf(inset)}`, then(() => swapPip(inset.id)))),
    view.canPopOut ? bigButton('popout', isPoppedOut(view) ? 'Bring back' : 'Pop out', then(() => view.popOut()), { on: isPoppedOut(view) }) : null,
    xrayAvailable(view.source) ? bigButton('help', 'X-Ray', then(() => openXRay(id))) : null,
    live || room ? null : bigButton('calendar', 'Event Room', then(() => openEventRoom(id))),
    bigButton('reload', 'Reload', then(() => { view.reload(); toast(`Reloaded ${labelOf(tile)}.`); })),
    room ? null : bigButton('search', 'Fix stream', then(() => openPalette({ repair: { id } }))),
    bigButton('replace', 'Replace', then(() => openSourceDialog({ mode: 'replace', id }))),
    view.source?.kind === 'iframe' ? bigButton('live', 'Find a direct feed', then(() => switchToDirectFeed(id))) : null,
    view.fullButton && !view.fullButton.hidden ? bigButton('expand', 'Fullscreen', then(() => view.toggleFullscreen())) : null,
    !room && view.source?.openUrl ? bigButton('open', 'Open its site', then(() => window.open(view.source.openUrl, '_blank', 'noopener'))) : null,
    bigButton('trash', 'Remove', then(() => removeStream(id)), { danger: true }),
  ].filter(Boolean);
  menu.replaceChildren(...[transportRow(tile, view, redraw), volumeSlider(tile, view), el('div', { class: 'sa-grid' }, ...actions)].filter(Boolean));
}

/** An X list, pasted or chosen as a file: its members become Favorites in Twitter. */
function openXListBox() {
  const box = $('x-list-box');
  if (box.open) return;
  const area = el('textarea', { rows: 8, placeholder: 'Paste the list members here', spellcheck: false });
  const count = el('p', { class: 'x-list-count' });
  const submit = el('button', { type: 'submit', class: 'add-button', disabled: true });
  const found = () => parseXList(area.value);
  const refresh = () => {
    const names = found();
    count.textContent = names.length ? `${names.length} account${names.length === 1 ? '' : 's'} found` : '';
    submit.textContent = names.length ? `Add ${names.length}` : 'Add';
    submit.disabled = !names.length;
  };
  area.addEventListener('input', refresh);
  const file = el('input', { type: 'file', accept: '.txt,.csv,text/plain,text/csv', hidden: true });
  file.addEventListener('change', async () => {
    const chosen = file.files?.[0];
    if (!chosen) return;
    try {
      area.value = await chosen.text();
      refresh();
    } catch {
      toast("Couldn't read that file.");
    }
  });
  const choose = el('button', { type: 'button', class: 'plain-button', on: { click: () => file.click() } }, 'Choose a file…');
  box.replaceChildren(el('form', {
    on: {
      submit(event) {
        event.preventDefault();
        const names = found();
        if (!names.length) return;
        let added = 0;
        for (const name of names) {
          const link = `https://x.com/${name}`;
          if (favoriteName(link) === null) {
            saveFavorite(link, `@${name}`, 'Twitter');
            added++;
          }
        }
        box.close();
        renderAddFavorites($('source-favorites'), () => sourceTarget);
        toast(added ? `${added} account${added === 1 ? '' : 's'} added to Favorites → Twitter.` : 'Those accounts are already in Favorites.');
      },
    },
  },
  el('h2', { textContent: 'Import an X list' }),
  el('p', { class: 'x-list-note', textContent: 'Paste the list members — the copied members panel, one handle per line, or a CSV from an exporter. They are saved to Favorites in the Twitter folder.' }),
  area,
  el('div', { class: 'x-list-foot' }, count, choose),
  file,
  el('div', { class: 'dialog-actions' },
    el('button', { type: 'button', class: 'plain-button', on: { click: () => box.close() } }, 'Cancel'),
    submit)));
  openDialog(box);
  area.focus();
}

/* YouTube subscriptions from Google Takeout: the file (or its .zip) becomes Favorites in YouTube.
   Channels already in Favorites are skipped; the rest start ticked. */
const TAKEOUT_URL = 'https://takeout.google.com/';
const SYNC_SAFE_CHANNELS = 1500;

function openYouTubeImport() {
  const box = $('x-list-box');
  if (box.open) return;
  const file = el('input', { type: 'file', accept: '.zip,.csv,application/zip,text/csv', hidden: true });
  const body = el('div', { class: 'yt-import-body' });
  const submit = el('button', { type: 'submit', class: 'add-button', disabled: true, hidden: true, textContent: 'Add' });
  // Until a file is chosen, choosing it is the one thing to do, so it's the main button.
  const choose = el('button', { type: 'button', class: 'add-button', on: { click: () => file.click() } }, 'Choose the file…');
  let channels = [];
  const ticked = new Set();

  const have = new Set(listFavorites().map((item) => channelOfFavorite(parseSource(item.input))).filter(Boolean));
  const refresh = () => {
    const count = ticked.size;
    submit.textContent = count ? `Add ${count}` : 'Add';
    submit.disabled = !count || count > SYNC_SAFE_CHANNELS;
    body.querySelector('.yt-import-warn')?.toggleAttribute('hidden', count <= SYNC_SAFE_CHANNELS);
    body.querySelector('.x-list-count').textContent = `${channels.length} channel${channels.length === 1 ? '' : 's'} · ${count} ticked`;
  };
  const steps = () => body.replaceChildren(
    el('ol', { class: 'yt-import-steps' },
      el('li', {}, 'On ', el('a', { href: TAKEOUT_URL, target: '_blank', rel: 'noopener', textContent: 'Google Takeout' }), ', untick everything except YouTube. Under YouTube, untick everything except subscriptions.'),
      el('li', { textContent: 'Create the export. Google emails you a download link, usually within minutes.' }),
      el('li', { textContent: 'Download it, then choose it here. The .zip is fine; no need to open it.' })),
    el('p', { class: 'x-list-note', textContent: 'These channels follow your Sync setting: sync them, or keep them on this device.' }));
  const showList = () => {
    const list = el('ul', { class: 'yt-import-list' }, ...channels.map(({ id, title }) => {
      const already = have.has(id);
      const box = el('input', { type: 'checkbox', checked: ticked.has(id), disabled: already, on: { change() { if (box.checked) ticked.add(id); else ticked.delete(id); refresh(); } } });
      return el('li', {}, el('label', { class: `yt-import-row${already ? ' is-had' : ''}` }, box,
        el('span', { class: 'yt-import-text' }, el('span', { class: 'yt-import-name', textContent: title.toUpperCase() }),
          already ? el('span', { class: 'yt-import-had', textContent: 'Already in Favorites' }) : null)));
    }));
    const all = (on) => () => {
      ticked.clear();
      if (on) channels.forEach(({ id }) => { if (!have.has(id)) ticked.add(id); });
      list.querySelectorAll('input').forEach((input, index) => { if (!input.disabled) input.checked = ticked.has(channels[index].id); });
      refresh();
    };
    body.replaceChildren(
      el('div', { class: 'x-list-foot' }, el('p', { class: 'x-list-count' }),
        el('span', { class: 'yt-import-all' },
          el('button', { type: 'button', class: 'text-button', on: { click: all(true) } }, 'Select all'),
          el('button', { type: 'button', class: 'text-button', on: { click: all(false) } }, 'Select none'))),
      list,
      el('p', { class: 'x-list-note yt-import-warn', hidden: true, textContent: `Pick ${SYNC_SAFE_CHANNELS.toLocaleString()} or fewer: more than that is too big to keep in this browser.` }));
    refresh();
  };
  file.addEventListener('change', async () => {
    const chosen = file.files?.[0];
    file.value = '';
    if (!chosen) return;
    let found = [];
    try { found = await subscriptionsFromFile(chosen); } catch { found = []; }
    if (!found.length) {
      steps();
      body.append(el('p', { class: 'x-list-note yt-import-error', textContent: /\.zip$/i.test(chosen.name)
        ? "Google left your subscriptions out of this download (it sometimes does). Request the export again on Google Takeout."
        : "That file isn't a YouTube subscriptions file from Google Takeout." }));
      return;
    }
    channels = found;
    ticked.clear();
    channels.forEach(({ id }) => { if (!have.has(id)) ticked.add(id); });
    choose.textContent = 'Choose another file…';
    choose.className = 'plain-button';
    submit.hidden = false;
    showList();
  });

  box.replaceChildren(el('form', {
    on: {
      submit(event) {
        event.preventDefault();
        const picked = channels.filter(({ id }) => ticked.has(id) && !have.has(id));
        if (!picked.length || picked.length > SYNC_SAFE_CHANNELS) return;
        // Oldest first, so they end up in the file's order at the top of Favorites.
        for (const { id, title } of [...picked].reverse()) saveFavorite(id, title.toUpperCase(), 'YouTube');
        box.close();
        renderAddFavorites($('source-favorites'), () => sourceTarget);
        toast(`${picked.length} channel${picked.length === 1 ? '' : 's'} added to Favorites → YouTube.`);
      },
    },
  },
  el('h2', { textContent: 'Import YouTube subscriptions' }),
  body,
  file,
  el('div', { class: 'dialog-actions' },
    choose,
    el('span', { class: 'yt-import-gap' }),
    el('button', { type: 'button', class: 'plain-button', on: { click: () => box.close() } }, 'Cancel'),
    submit)));
  steps();
  openDialog(box);
}

/** The Import chooser: X, YouTube and TikTok lists, all in the same place. */
function openImportChooser() {
  const box = $('import-box');
  if (box.open) return;
  const choice = (iconName, title, note, run, immediate = false) => el('button', {
    type: 'button',
    class: 'import-choice',
    on: {
      click() {
        box.close();
        // A file picker has to open inside the tap, or iPad browsers block it.
        if (immediate) run();
        else setTimeout(run, 0);
      },
    },
  },
  el('span', { class: 'import-icon' }, icon(iconName, 18)),
  el('span', { class: 'import-text' }, el('b', { textContent: title }), el('small', { textContent: note })),
  el('span', { class: 'import-chevron' }, icon('next', 14)));
  box.replaceChildren(
    el('h2', { textContent: 'Import' }),
    el('p', { class: 'x-list-note', textContent: 'Choose what to bring into Favorites.' }),
    el('div', { class: 'import-choices' },
      choice('chat', 'Import an X list', 'Paste or choose a list of X accounts', openXListBox),
      choice('play', 'Import YouTube subscriptions', 'From a Google Takeout zip or CSV', openYouTubeImport),
      choice('phone', 'Import TikTok following', 'From a TikTok Following.txt or JSON export', pickFollowingFile, true)),
    el('div', { class: 'dialog-actions' },
      el('button', { type: 'button', class: 'plain-button', on: { click: () => box.close() } }, 'Cancel')));
  openDialog(box);
}

/* ---------- Channel Finder ---------- */

/** The one verified catalog channel whose name means exactly this channel. */
async function findDirectFeed(name) {
  const extra = extraFeedFor(name);
  if (extra) return extra;
  const data = await loadJob('live-channels.json');
  const list = Array.isArray(data?.channels) ? data.channels : [];
  const title = channelTitle(name);
  const exact = list.filter((item) => channelTitle(item.name) === title);
  return exact.length === 1 ? exact[0] : null;
}

/** Swaps a website embed for a direct stream of the same channel, when one is listed. */
async function switchToDirectFeed(id) {
  const tile = tileById(id);
  if (!tile) return;
  const name = labelOf(tile);
  toast(`Looking for a direct feed for ${name}…`);
  const feed = await findDirectFeed(name);
  if (!tileById(id)) return;
  if (!feed) {
    toast(`No direct feed found for ${name}.`);
    return;
  }
  const title = channelTitle(feed.name);
  const favorite = listFavorites().find((item) => item.input === tile.input);
  const folder = favorite?.group || feed.category || '';
  saveFavorite(feed.url, title, folder, feed.logo);
  addStream(feed.url, { mode: 'replace', id }, title);
  toast(`${title} now plays with MULTIGRID's own sound controls.`);
}

const MISSING_CHANNEL_NOTES = [
  { match: /\bespn\b/i, note: 'ESPN US is not in the free directory; it needs a cable or streaming login.' },
  { match: /\btsn\b|\bsportsnet\b/i, note: 'TSN and Sportsnet are not free public feeds; they need a Canadian TV login.' },
  { match: /\bnba tv\b/i, note: 'NBA TV is not in the free directory.' },
  { match: /\bprime video\b|\bprime\b/i, note: 'Prime Video needs a subscription; the free directory does not carry it.' },
];

const COUNTRY_ORDER = ['US', 'Canada', 'Australia', 'Ireland', 'New Zealand', 'UK'];
const CATEGORY_ORDER = ['News', 'Sports', 'Entertainment', 'Movies', 'Kids', 'Documentary', 'Music', 'General'];

function channelResultRow(item, now, onDead, target) {
  const art = el('span', { class: 'ch-logo' });
  if (item.logo) art.append(el('img', { src: item.logo, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }));
  else art.append(icon('live', 16));
  const sub = now?.current ? `Now: ${now.current.title}`
    : now?.next ? `Next: ${clock(now.next.start)} · ${now.next.title}`
      : [item.category, item.country].filter(Boolean).join(' · ');
  const add = el('span', { class: 'ch-add', textContent: 'Add' });
  const row = el('button', {
    type: 'button',
    class: 'ch-row',
    title: `Add ${item.name}`,
    on: {
      async click() {
        row.disabled = true;
        add.textContent = 'Checking…';
        if (!(await plays(item.url))) {
          item.dead = true;
          toast(`${item.name} isn't playing right now.`);
          onDead();
          return;
        }
        $('channel-box').close();
        $('source-dialog').close();
        const name = channelTitle(item.name);
        saveFavorite(item.url, name, folderForCategory(item.category), item.logo);
        addStream(item.url, target);
        toast(`Adding ${name}…`);
      },
    },
  },
  art,
  el('span', { class: 'ch-text' }, el('b', { textContent: item.name }), el('small', { textContent: sub })),
  add);
  return row;
}

/** The directory inside Add stream: English channels that passed the play test. */
function flagEmoji(code) {
  const text = String(code || '').toLocaleLowerCase();
  if (!/^[a-z]{2}$/.test(text)) return '';
  return String.fromCodePoint(...[...text].map((char) => 0x1f1e6 + char.charCodeAt(0) - 97));
}

/** One Zlive channel row. Its embed is player-only, with white controls and no branding. */
function zliveRow(item, target) {
  const flag = flagEmoji(item.flag);
  const art = el('span', { class: 'ch-logo' },
    flag ? el('span', { class: 'ch-flag', textContent: flag }) : icon('live', 16));
  const sub = [item.region, item.category, item.quality].filter(Boolean).join(' · ');
  const add = el('span', { class: 'ch-add', textContent: 'Add' });
  return el('button', {
    type: 'button',
    class: 'ch-row',
    title: `Add ${item.name}`,
    on: {
      click() {
        const input = zliveEmbed(item.url);
        if (!input) return;
        $('channel-box').close();
        $('source-dialog').close();
        saveFavorite(input, item.name, folderForCategory(item.category));
        addStream(input, target, item.name);
        toast(`Adding ${item.name}…`);
      },
    },
  },
  art,
  el('span', { class: 'ch-text' }, el('b', { textContent: item.name }), el('small', { textContent: sub })),
  add);
}

/** The directory inside Add stream: the verified catalog and Zlive's 277 live channels. */
function openChannelFinder(query = '') {
  const box = $('channel-box');
  if (box.open) return;
  const keepSearch = Boolean(query);
  const target = sourceTarget;
  let provider = 'catalog';
  let channels = [];
  let countries = [];
  let country = '';
  let region = 'All';
  let zlive = [];
  let catalogLoaded = false;
  let zliveLoaded = false;
  let category = 'All';
  const nowCache = new Map();
  const search = el('input', { type: 'search', class: 'ch-search', placeholder: 'Search English channels, teams or shows', autocomplete: 'off', value: query });
  const sources = el('div', { class: 'gviews ch-sources', role: 'tablist', aria: { label: 'Channel sources' } });
  const tabs = el('div', { class: 'ch-tabs', role: 'tablist', aria: { label: 'Countries' } });
  const cats = el('div', { class: 'ch-cats', role: 'tablist', aria: { label: 'Categories' } });
  const count = el('p', { class: 'ch-count', textContent: '' });
  const results = el('div', { class: 'ch-results' });
  const note = el('p', { class: 'ch-note' });
  const nowFor = (item) => {
    if (!nowCache.has(item.name)) nowCache.set(item.name, nowAndNext(item.name, parseSource(item.url)));
    return nowCache.get(item.name);
  };
  const searchText = (item) => (provider === 'zlive'
    ? [item.name, item.region, item.category, item.quality]
    : [item.name, item.group, item.category, item.country,
      nowFor(item)?.current?.title, nowFor(item)?.next?.title])
    .filter(Boolean).join(' ').toLocaleLowerCase();
  const noteFor = (query) => MISSING_CHANNEL_NOTES.find((item) => item.match.test(query))?.note || '';
  const drawSources = () => {
    sources.replaceChildren(...[
      ['catalog', 'Catalog'],
      ['zlive', 'Zlive'],
    ].map(([value, label]) => el('button', {
      type: 'button',
      role: 'tab',
      class: `gview${provider === value ? ' is-on' : ''}`,
      aria: { selected: String(provider === value) },
      textContent: label,
      on: {
        click() {
          if (provider === value) return;
          provider = value;
          category = 'All';
          if (!keepSearch) search.value = '';
          search.placeholder = value === 'zlive'
            ? 'Search Zlive channels, sports or regions'
            : 'Search English channels, teams or shows';
          drawSources();
          drawTabs();
          drawCategories();
          paint();
          if (value === 'zlive' && !zliveLoaded) loadZliveChannels();
          if (value === 'catalog' && !catalogLoaded) loadCatalog();
        },
      },
    })));
    note.textContent = provider === 'zlive'
      ? "Live channels from Zlive's public embed manifest. Free, no key; links can stop working."
      : 'English-language channels that passed a manifest, segment and CORS test. Paid feeds are not included.';
  };
  const drawTabs = () => {
    if (provider === 'zlive') {
      const present = [...new Set(zlive.map((item) => item.region).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
      if (region !== 'All' && !present.includes(region)) region = 'All';
      tabs.replaceChildren(...['All', ...present].map((name) => el('button', {
        type: 'button',
        role: 'tab',
        class: `ch-tab${name === region ? ' is-on' : ''}`,
        aria: { selected: String(name === region) },
        textContent: name,
        on: {
          click() {
            region = name;
            category = 'All';
            drawTabs();
            drawCategories();
            paint();
          },
        },
      })));
      return;
    }
    tabs.replaceChildren(...countries.map((name) => el('button', {
      type: 'button',
      role: 'tab',
      class: `ch-tab${name === country ? ' is-on' : ''}`,
      aria: { selected: String(name === country) },
      textContent: name,
      on: {
        click() {
          country = name;
          category = 'All';
          drawTabs();
          drawCategories();
          paint();
        },
      },
    })));
  };
  const drawCategories = () => {
    const present = provider === 'zlive'
      ? [...new Set(zlive.map((item) => item.category).filter(Boolean))].sort((a, b) => {
        const ar = ZLIVE_CATEGORIES.indexOf(a);
        const br = ZLIVE_CATEGORIES.indexOf(b);
        return (ar === -1 ? 99 : ar) - (br === -1 ? 99 : br) || a.localeCompare(b);
      })
      : CATEGORY_ORDER.filter((name) => channels.some((item) => item.category === name));
    if (category !== 'All' && !present.includes(category)) category = 'All';
    cats.replaceChildren(...['All', ...present].map((name) => el('button', {
      type: 'button',
      role: 'tab',
      class: `ch-cat${name === category ? ' is-on' : ''}`,
      aria: { selected: String(name === category) },
      textContent: name,
      on: {
        click() {
          category = name;
          drawCategories();
          paint();
        },
      },
    })));
  };
  const paint = () => {
    const query = search.value.trim().toLocaleLowerCase();
    if (provider === 'zlive') {
      const pool = zlive.filter((item) => (category === 'All' || item.category === category)
        && (query ? searchText(item).includes(query) : region === 'All' || item.region === region));
      const shown = pool.slice(0, 120);
      count.textContent = query
        ? `${pool.length} match${pool.length === 1 ? '' : 'es'}`
        : `${pool.length} channel${pool.length === 1 ? '' : 's'}`;
      const children = shown.map((item) => zliveRow(item, target));
      if (!children.length) children.push(el('p', {
        class: 'ch-empty',
        textContent: query ? 'No Zlive channels match.' : 'No Zlive channels here.',
      }));
      results.replaceChildren(...children);
      return;
    }
    const live = channels.filter((item) => !item.dead);
    const pool = query
      ? live.filter((item) => (category === 'All' || item.category === category) && searchText(item).includes(query))
      : live.filter((item) => item.country === country && (category === 'All' || item.category === category));
    const shown = pool.slice(0, 80);
    count.textContent = query ? `${pool.length} match${pool.length === 1 ? '' : 'es'}` : `${pool.length} channel${pool.length === 1 ? '' : 's'}`;
    const children = shown.map((item) => channelResultRow(item, nowFor(item), () => paint(), target));
    if (query) {
      const note = noteFor(query);
      if (note) children.push(el('p', { class: 'ch-note', textContent: note }));
    }
    if (!children.length) children.push(el('p', { class: 'ch-empty', textContent: query ? 'No working channels match.' : 'No channels here yet.' }));
    results.replaceChildren(...children);
  };
  const loadCatalog = () => {
    count.textContent = 'Loading…';
    results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Loading channels…' }));
    loadJob('live-channels.json').then((data) => {
      if (!box.open) return;
      channels = (Array.isArray(data?.channels) ? data.channels : []).filter((item) => item && item.name && item.url && item.country);
      if (!channels.length) {
        if (provider === 'catalog') {
          count.textContent = '';
          results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'No working channel catalog yet.' }));
        }
        return;
      }
      catalogLoaded = true;
      countries = [...new Set(channels.map((item) => item.country))]
        .sort((a, b) => (COUNTRY_ORDER.indexOf(a) + 1 || 99) - (COUNTRY_ORDER.indexOf(b) + 1 || 99));
      country = countries[0] || '';
      if (provider === 'catalog') {
        drawTabs();
        drawCategories();
        paint();
      }
    }).catch(() => {
      if (!box.open || provider !== 'catalog') return;
      count.textContent = '';
      results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Channels could not load.' }));
    });
  };
  const loadZliveChannels = () => {
    count.textContent = 'Loading…';
    results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Loading Zlive channels…' }));
    loadZliveManifest().then((list) => {
      if (!box.open) return;
      if (!list) {
        if (provider === 'zlive') {
          count.textContent = '';
          results.replaceChildren(
            el('p', { class: 'ch-empty', textContent: "Zlive isn't answering right now." }),
            el('button', { type: 'button', class: 'text-button', textContent: 'Try again', on: { click: () => loadZliveChannels() } }));
        }
        return;
      }
      zlive = list;
      zliveLoaded = true;
      if (provider === 'zlive') {
        drawTabs();
        drawCategories();
        paint();
      }
    });
  };
  search.addEventListener('input', paint);
  box.replaceChildren(
    el('div', { class: 'ch-head' }, el('h2', { textContent: 'Find a live channel' }), iconButton('close', 'Close', () => box.close())),
    sources,
    search,
    tabs,
    cats,
    count,
    results,
    note);
  drawSources();
  openDialog(box);
  search.focus();
  loadCatalog();
}


function addPPV(event, target, gameEvent = null) {
  $('ppv-box').close();
  $('source-dialog').close();
  const id = addStream(event.input, target, event.name, '', gameEvent);
  if (!id) return null;
  saveFavorite(event.input, event.name, 'PPV', undefined, event.poster);
  toast(`Adding ${event.name}…`);
  return id;
}

/** One PPV event card, shared by the picker and Today. */
function ppvCard(event, target, eager = false, before = null) {
  const art = el('span', { class: 'ppv-art' }, icon('play', 24));
  if (event.colors.length) art.style.background = `linear-gradient(135deg, ${event.colors[0]}, ${event.colors[1] || event.colors[0]})`;
  if (event.poster) {
    const img = el('img', { src: event.poster, alt: '', loading: eager ? 'eager' : 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
    img.addEventListener('error', () => img.remove(), { once: true });
    art.append(img);
  }
  const badge = event.always ? '24/7' : event.live ? 'Live' : event.upcoming ? clock(event.starts) : '';
  const sub = [event.tag || event.source, event.category].filter(Boolean).join(' · ');
  return el('button', {
    type: 'button',
    class: 'ppv-card',
    title: `Add ${event.name}`,
    on: { click() { before?.(); addPPV(event, target); } },
  },
  el('span', { class: 'ppv-art-wrap' }, art,
    badge ? el('span', { class: `ppv-badge${event.live && !event.always ? ' is-live' : ''}`, textContent: badge }) : null),
  el('span', { class: 'ppv-text' },
    el('b', { textContent: event.name }),
    sub ? el('small', { textContent: sub }) : null));
}

function addDaddyLive(event, channel, target, gameEvent = null) {
  $('ppv-box').close();
  $('source-dialog').close();
  const name = event.channels.length > 1 ? `${event.name} · ${channel.name}` : event.name;
  const id = addStream(channel.url, target, name, '', gameEvent);
  if (!id) return null;
  saveFavorite(channel.url, name, 'Daddy Live');
  toast(`Adding ${name}…`);
  return id;
}

/** One Daddy Live event card. The API has no posters, so it uses the neutral play art. */
function daddyCard(event, target, eager = false, before = null) {
  const links = event.channels.length;
  const sub = [event.category, event.source || 'Daddy Live', links > 1 ? `${links} links` : '']
    .filter(Boolean).join(' · ');
  const title = links > 1 ? `Choose a link for ${event.name}` : `Add ${event.name}`;
  return el('button', {
    type: 'button',
    class: 'ppv-card',
    title,
    on: {
      click() {
        before?.();
        if (links > 1) chooseDaddyLink(event, target);
        else addDaddyLive(event, event.channels[0], target);
      },
    },
  },
  el('span', { class: 'ppv-art-wrap' },
    el('span', { class: 'ppv-art' }, icon('play', 24)),
    el('span', { class: 'ppv-badge is-live', textContent: 'LIVE' })),
  el('span', { class: 'ppv-text' },
    el('b', { textContent: event.name }),
    sub ? el('small', { textContent: sub }) : null));
}

/** A small picker for an event with more than one Daddy Live link. */
function chooseDaddyLink(event, target, gameEvent = null) {
  const box = el('dialog', {
    class: 'dialog dl-links',
    aria: { label: `Links for ${event.name}` },
  });
  const links = event.channels.map((channel) => el('button', {
    type: 'button',
    class: 'dl-link',
    on: {
      click() {
        box.close();
        addDaddyLive(event, channel, target, gameEvent);
      },
    },
  },
  el('b', { textContent: channel.name }),
  el('small', { textContent: channel.source || event.source || 'Daddy Live' })));
  box.append(
    el('div', { class: 'ch-head' },
      el('h2', { textContent: 'Choose a link' }),
      iconButton('close', 'Close', () => box.close())),
    el('p', { class: 'dl-event', textContent: event.name }),
    el('div', { class: 'dl-link-list' }, ...links),
    el('p', { class: 'ch-note', textContent: 'Links can stop working; choose another if the player says the channel is unavailable.' }));
  box.addEventListener('close', () => box.remove(), { once: true });
  document.body.append(box);
  openDialog(box);
  box.tabIndex = -1;
  box.focus({ preventScroll: true });
}

function addMatchora(event, target, gameEvent = null) {
  $('ppv-box').close();
  $('source-dialog').close();
  const id = addStream(event.input, target, event.name, '', gameEvent);
  if (!id) return null;
  saveFavorite(event.input, event.name, 'Matchora');
  toast(`Adding ${event.name}…`);
  return id;
}

/** One clean Matchora match card. The embed is player-only, with its own Channels button. */
function matchoraCard(event, target, eager = false, before = null) {
  const art = el('span', { class: 'ppv-art mora-art' });
  const badgeImage = (src) => {
    const img = el('img', { src, alt: '', loading: eager ? 'eager' : 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
    img.addEventListener('error', () => {
      img.remove();
      if (!art.querySelector('img')) art.append(icon('play', 24));
    }, { once: true });
    return img;
  };
  const badges = [];
  if (event.homeBadge) badges.push(badgeImage(event.homeBadge));
  if (event.homeBadge && event.awayBadge) badges.push(el('span', { class: 'mora-vs', textContent: 'v' }));
  if (event.awayBadge) badges.push(badgeImage(event.awayBadge));
  if (!badges.length && event.leagueBadge) badges.push(badgeImage(event.leagueBadge));
  art.append(...(badges.length ? badges : [icon('play', 24)]));
  const score = event.live ? [event.score, event.minute ? `${event.minute}'` : ''].filter(Boolean).join(' ') : '';
  const sub = [event.league, event.sport, event.channelCount ? `${event.channelCount} channel${event.channelCount === 1 ? '' : 's'}` : '', score]
    .filter(Boolean).join(' · ');
  const badge = event.live ? 'LIVE' : event.starts ? clock(event.starts) : '';
  return el('button', {
    type: 'button',
    class: 'ppv-card',
    title: `Add ${event.name}`,
    on: { click() { before?.(); addMatchora(event, target); } },
  },
  el('span', { class: 'ppv-art-wrap' }, art,
    badge ? el('span', { class: `ppv-badge${event.live ? ' is-live' : ''}`, textContent: badge }) : null),
  el('span', { class: 'ppv-text' },
    el('b', { textContent: event.name }),
    sub ? el('small', { textContent: sub }) : null));
}

/** PPV.st, Daddy Live and Matchora's live events. Fetched only while this dialog is open. */
function openPPV(target = sourceTarget) {
  const box = $('ppv-box');
  if (box.open) return;
  const now = Date.now();
  let provider = 'ppv';
  let ppvEvents = [];
  let daddyEvents = [];
  let matchoraEvents = [];
  const loaded = { ppv: false, daddy: false, matchora: false };
  let category = 'All';
  let when = 'today';
  let matchoraAt = 0;
  let refreshTimer = null;
  const search = el('input', { type: 'search', class: 'ch-search', placeholder: 'Search events, teams or shows', autocomplete: 'off' });
  const sources = el('div', { class: 'gviews ppv-sources', role: 'tablist', aria: { label: 'Event sources' } });
  const dates = el('div', { class: 'ch-cats mora-dates', role: 'tablist', aria: { label: 'Match dates' } });
  const cats = el('div', { class: 'ch-cats', role: 'tablist', aria: { label: 'Categories' } });
  const count = el('p', { class: 'ch-count' });
  const results = el('div', { class: 'ppv-results' });
  const note = el('p', { class: 'ch-note' });
  const currentEvents = () => (provider === 'daddy' ? daddyEvents : provider === 'matchora' ? matchoraEvents : ppvEvents);
  const eventText = (event) => [
    event.name,
    event.category,
    event.league,
    event.sport,
    event.tag,
    event.source,
    ...(event.categories ?? []),
    ...(event.channels ?? []).map((channel) => channel.name),
  ].filter(Boolean).join(' ').toLocaleLowerCase();
  const datePool = (event) => {
    if (when === 'live') return event.live;
    if (when === 'tomorrow') return Boolean(event.starts) && dayKey(event.starts) === dayKey(now + 86400000);
    return event.live || (Boolean(event.starts) && dayKey(event.starts) === dayKey(now));
  };
  const paint = () => {
    const query = search.value.trim().toLocaleLowerCase();
    const categoryKey = category.toLocaleLowerCase();
    if (provider === 'matchora') {
      const pool = matchoraEvents.filter((event) => (
        (category === 'All' || event.sport.toLocaleLowerCase() === categoryKey)
        && datePool(event)
        && (!query || eventText(event).includes(query))
      ));
      count.textContent = `${pool.length} match${pool.length === 1 ? '' : 'es'}`;
      results.replaceChildren(...(pool.length
        ? [el('div', { class: 'ppv-grid' }, ...pool.map((event, index) => matchoraCard(event, target, index < 8)))]
        : [el('p', {
          class: 'ch-empty',
          textContent: query
            ? 'No matches match.'
            : when === 'live' ? 'No live Matchora matches right now.' : 'No Matchora matches for that day.',
        })]));
      return;
    }
    const pool = currentEvents().filter((event) => {
      const eventCategories = event.categories?.length ? event.categories : [event.category];
      const inCategory = category === 'All'
        || eventCategories.some((name) => name.toLocaleLowerCase() === categoryKey);
      return inCategory && (!query || eventText(event).includes(query));
    });
    const noun = provider === 'daddy' ? 'live event' : 'event';
    count.textContent = query
      ? `${pool.length} match${pool.length === 1 ? '' : 'es'}`
      : `${pool.length} ${noun}${pool.length === 1 ? '' : 's'}`;
    results.replaceChildren(...(pool.length
      ? [el('div', { class: 'ppv-grid' }, ...pool.map((event, index) => (
        provider === 'daddy'
          ? daddyCard(event, target, index < 8)
          : ppvCard(event, target, index < 8)
      )))]
      : [el('p', {
        class: 'ch-empty',
        textContent: query
          ? 'No events match.'
          : provider === 'daddy' ? 'No Daddy Live events are live right now.' : 'No PPV events right now.',
      })]));
  };
  const drawCategories = () => {
    const byKey = new Map();
    for (const event of currentEvents()) {
      const names = provider === 'matchora'
        ? [event.sport]
        : provider === 'daddy' && event.categories?.length ? event.categories : [event.category];
      for (const name of names) {
        const key = String(name || '').toLocaleLowerCase();
        if (name && !byKey.has(key)) byKey.set(key, name);
      }
    }
    const present = [...byKey.values()]
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    const categoryKey = category.toLocaleLowerCase();
    if (category !== 'All') category = byKey.get(categoryKey) || 'All';
    cats.replaceChildren(...['All', ...present].map((name) => el('button', {
      type: 'button',
      role: 'tab',
      class: `ch-cat${name === category ? ' is-on' : ''}`,
      aria: { selected: String(name === category) },
      textContent: name,
      on: {
        click() {
          category = name;
          drawCategories();
          paint();
        },
      },
    })));
  };
  const drawDates = () => {
    dates.hidden = provider !== 'matchora';
    if (provider !== 'matchora') return;
    const options = [['live', 'Live'], ['today', 'Today'], ['tomorrow', 'Tomorrow']];
    if (!options.some(([value]) => value === when)) when = 'today';
    dates.replaceChildren(...options.map(([value, label]) => el('button', {
      type: 'button',
      role: 'tab',
      class: `ch-cat${when === value ? ' is-on' : ''}`,
      aria: { selected: String(when === value) },
      textContent: label,
      on: {
        click() {
          when = value;
          drawDates();
          paint();
        },
      },
    })));
  };
  const sourceNote = () => (provider === 'daddy'
    ? 'Live events from Daddy Live. Links can stop working; try another link from the same event.'
    : provider === 'matchora'
      ? 'Live and upcoming matches from Matchora. Free, no key; the player carries their ads.'
      : 'Live and upcoming events and posters from PPV.st.');
  const drawSources = () => {
    sources.replaceChildren(...[
      ['ppv', 'PPV.st'],
      ['daddy', 'Daddy Live'],
      ['matchora', 'Matchora'],
    ].map(([value, label]) => el('button', {
      type: 'button',
      role: 'tab',
      class: `gview${provider === value ? ' is-on' : ''}`,
      aria: { selected: String(provider === value) },
      textContent: label,
      on: {
        click() {
          if (provider === value) return;
          provider = value;
          category = 'All';
          when = 'today';
          search.value = '';
          search.placeholder = value === 'daddy'
            ? 'Search Daddy Live events or teams'
            : value === 'matchora' ? 'Search Matchora matches, teams or leagues' : 'Search events, teams or shows';
          drawSources();
          drawDates();
          drawCategories();
          paint();
          if (!loaded[value]) load();
        },
      },
    })));
    note.textContent = sourceNote();
  };
  const load = (force = false, quiet = false) => {
    const wanted = provider;
    const label = wanted === 'daddy' ? 'Daddy Live' : wanted === 'matchora' ? 'Matchora' : 'PPV';
    if (!quiet) {
      count.textContent = 'Loading…';
      results.replaceChildren(el('p', {
        class: 'ch-empty',
        textContent: `Loading ${label} events…`,
      }));
    }
    const ask = wanted === 'daddy' ? loadDaddyLive(force) : wanted === 'matchora' ? loadMatchora(force) : loadPPV(force);
    ask.then((list) => {
      if (!box.open || provider !== wanted) return;
      if (!list) {
        if (quiet) return;
        count.textContent = '';
        results.replaceChildren(
          el('p', {
            class: 'ch-empty',
            textContent: wanted === 'daddy' ? "Daddy Live isn't answering right now." : wanted === 'matchora' ? "Matchora isn't answering right now." : "PPV.st isn't answering right now.",
          }),
          el('button', { type: 'button', class: 'text-button', textContent: 'Try again', on: { click: () => load(true) } }));
        return;
      }
      loaded[wanted] = true;
      // No darts from any source.
      list = list.filter((event) => !isDarts(event));
      if (wanted === 'daddy') daddyEvents = list;
      else if (wanted === 'matchora') { matchoraEvents = list; matchoraAt = Date.now(); }
      else ppvEvents = list;
      drawDates();
      drawCategories();
      paint();
    });
  };
  search.addEventListener('input', paint);
  box.replaceChildren(
    el('div', { class: 'ch-head' }, el('h2', { textContent: 'Live events' }), iconButton('close', 'Close', () => box.close())),
    sources,
    search,
    dates,
    cats,
    count,
    results,
    note);
  drawSources();
  drawDates();
  openDialog(box);
  if (!document.body.classList.contains('is-phone')) search.focus();
  load();
  refreshTimer = setInterval(() => {
    if (!box.open) return;
    if (provider === 'daddy') load(true, true);
    else if (provider === 'matchora' && Date.now() - matchoraAt > 120_000) load(true, true);
  }, 60_000);
  box.addEventListener('close', () => clearInterval(refreshTimer), { once: true });
}


let liveSportsCache = null;
let liveSportsAt = 0;
let liveSportsPending = null;

/** Your teams' games for the live-search group; the same ESPN feed Today already uses. */
async function loadLiveSports() {
  if (liveSportsCache && Date.now() - liveSportsAt < 5 * 60_000) return liveSportsCache;
  if (liveSportsPending) return liveSportsPending;
  const now = Date.now();
  liveSportsPending = loadTab(MATCH_TABS.find((tab) => tab.mine), now).then((sections) => {
    const found = [];
    const seen = new Set();
    for (const { card } of sections ?? []) {
      for (const match of [card.last, card.live, ...(card.upcoming ?? [])]) {
        if (!match || seen.has(match.id)) continue;
        // Live, the next week's games, and a result from the last day and a half. No old scores.
        const pre = match.state === 'pre' && match.start > now - 4 * 3600000 && match.start < now + 7 * 86400000;
        const post = match.state === 'post' && now - match.start < 36 * 3600000;
        if (match.state !== 'in' && !pre && !post) continue;
        seen.add(match.id);
        const side = isMine(match.home) ? match.home : isMine(match.away) ? match.away : null;
        const channel = match.tv?.length ? favoriteForChannels(match.tv) : null;
        const when = match.state === 'in'
          ? `Live${shortClock(match.detail) ? ` · ${shortClock(match.detail)}` : ''}`
          : match.state === 'pre' ? `${dayLabel(match.start)} ${clock(match.start)}` : `Final · ${dayLabel(match.start)}`;
        found.push({
          label: gameName(match),
          meta: [when, channel ? `Watch on ${channel.name}` : 'Box score'].join(' · '),
          live: match.state === 'in',
          state: match.state,
          starts: match.start,
          channel,
          aliases: side ? [side.full, side.name].filter(Boolean) : [],
          match,
        });
      }
    }
    liveSportsCache = found;
    liveSportsAt = Date.now();
    return found;
  }).catch(() => []).finally(() => { liveSportsPending = null; });
  return liveSportsPending;
}

let gameDataCache = null;
let gameDataAt = 0;
let gameDataPending = null;

/** The channel a favorite really is, from a Zlive address when its label is generic. */
function favoriteChannel(favorite) {
  try {
    const url = new URL(favorite.input);
    if (url.hostname.toLocaleLowerCase() === 'zlive.st') {
      const slug = url.pathname.match(/^\/embed\/([a-z0-9-]+)$/i)?.[1] || '';
      if (slug) {
        const name = slug.replace(/^auto-/, '').replace(/-/g, ' ').replace(/\b(?:backup|feed)\s*\d*$/i, '').replace(/\d+$/, '').trim();
        if (name) return channelName(name);
      }
    }
  } catch {}
  return favorite.name;
}

/** The Guide's current show for every favorite TV channel, deduped by channel. */
async function guideRowsNow({ catalog = [], zlive = [], favorites = listFavorites() } = {}) {
  const loaded = await loadGuide().catch(() => false);
  if (!loaded) return [];
  const rows = [];
  const seen = new Set();
  for (const favorite of favorites) {
    const channel = channelFromInput(favorite.input, { catalog, zlive }) || favoriteChannel(favorite);
    const key = channelKey(channel);
    if (!key || seen.has(key)) continue;
    const info = nowAndNext(channel, parseSource(favorite.input));
    const show = info?.current;
    if (!show) continue;
    seen.add(key);
    rows.push({ channel, name: favorite.name, input: favorite.input, title: show.title, start: show.start, end: show.end, next: info?.next ?? null });
  }
  return rows;
}

/** Sports, live events, the Guide and the channel lists, merged into games. */
async function loadGameData() {
  if (gameDataCache && Date.now() - gameDataAt < 60_000) return gameDataCache;
  if (gameDataPending) return gameDataPending;
  gameDataPending = Promise.all([
    todaysGames().catch(() => []),
    loadMatchora().catch(() => []),
    loadPPV().catch(() => []),
    loadDaddyLive().catch(() => []),
    loadJob('live-channels.json').catch(() => null),
    loadZliveManifest().catch(() => []),
  ]).then(async ([sportsGroups, matchora, ppv, daddy, catalog, zlive]) => {
    const sports = (sportsGroups ?? []).flatMap((group) => group.games ?? []);
    const channels = Array.isArray(catalog?.channels) ? catalog.channels : [];
    const guide = await guideRowsNow({ catalog: channels, zlive: zlive ?? [] }).catch(() => []);
    const data = {
      sports,
      matchora: matchora ?? [],
      ppv: ppv ?? [],
      daddy: daddy ?? [],
      guide: guide ?? [],
      catalog: channels,
      zlive: zlive ?? [],
    };
    data.games = mergeGames(data);
    gameDataCache = data;
    gameDataAt = Date.now();
    return data;
  }).finally(() => { gameDataPending = null; });
  return gameDataPending;
}

/** The event a tile is linked to, or the game it is most likely showing. */
async function detectTileGame(tile) {
  if (!tile) return null;
  const data = await loadGameData();
  return gameForTile({
    name: favoriteName(tile.input) || tile.title || labelOf(tile),
    input: tile.input,
    games: data.games,
    guide: data.guide,
    catalog: data.catalog,
    zlive: data.zlive,
  });
}

/** A provider event or a merged game becomes the small link a tile saves. */
function tileEventFrom(event) {
  if (!event) return null;
  if (event.key && event.label) return gameLink(event);
  const label = String(event.label || event.name || '').trim();
  if (!label) return null;
  const starts = Number(event.starts ?? event.start) || 0;
  const key = event.id ? `event:${event.id}` : `event:${label}`;
  return { key, label, ...(starts ? { starts } : {}) };
}

function rememberTileSource(tile, source) {
  if (!tile || !source?.input) return;
  const list = (Array.isArray(tile.sources) ? tile.sources : [])
    .filter((item) => item && item.input !== source.input);
  list.unshift({ input: source.input, name: String(source.name || '').trim() });
  tile.sources = list.filter((item) => item.input && item.name).slice(0, 6);
}


/** Puts one chosen source into a new tile or over the tile being repaired. */
function addSource(source, target = { mode: 'add' }, game = null) {
  if (!source) return null;
  const event = game ? gameLink(game) : null;
  const tile = target.mode === 'replace' ? tileById(target.id) : null;
  const oldInput = tile?.input || '';
  const favorite = oldInput ? listFavorites().find((item) => item.input === oldInput) : null;
  const provider = source.kind === 'matchora' || source.kind === 'ppv' || source.kind === 'daddy';
  const sameChannel = Boolean(favorite && !provider && source.name
    && channelKey(favoriteChannel(favorite)) === channelKey(source.name));
  const title = sameChannel ? favorite.name : source.name;
  let id = null;
  if (source.kind === 'matchora') {
    id = addMatchora(source.event, target, event);
  } else if (source.kind === 'ppv') {
    id = addPPV(source.event, target, event);
  } else if (source.kind === 'daddy') {
    const links = source.event?.channels ?? [];
    if (links.length > 1) { chooseDaddyLink(source.event, target, event); return null; }
    if (!links.length) { toast('No link for this event.'); return null; }
    id = addDaddyLive(source.event, links[0], target, event);
  } else {
    const input = source.kind === 'zlive' ? zliveEmbed(source.input) : source.input;
    if (!input) return null;
    id = addStream(input, target, title, '', event);
    if (!id) return null;
    if (target.mode === 'add' && source.kind !== 'favorite') {
      const current = tileById(id);
      saveFavorite(current?.input || input, source.name, folderForCategory(source.category));
    }
  }
  if (!id) return null;
  const current = tileById(id);
  if (current) {
    if (event) current.event = event;
    rememberTileSource(current, { input: current.input, name: title || source.name });
    if (oldInput && oldInput !== current.input) rememberTileSource(current, { input: oldInput, name: favorite?.name || '' });
    if (sameChannel && oldInput !== current.input) promoteFavoriteSource(oldInput, current.input);
    commit();
  }
  return id;
}

/** A short picker when a game or channel has more than one playable source. */
function chooseSourceList(title, sources, target, game = null) {
  const seen = new Set();
  const rows = [];
  for (const source of sources ?? []) {
    const key = sourceIdentity(source);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(source);
    if (rows.length >= 8) break;
  }
  if (!rows.length) {
    toast(`No source found for ${title}.`);
    return;
  }
  if (rows.length === 1) {
    addSource(rows[0], target, game);
    return;
  }
  const box = el('dialog', {
    class: 'dialog dl-links',
    aria: { label: `Sources for ${title}` },
  });
  const provider = (source) => source.kind === 'matchora' || source.kind === 'ppv' || source.kind === 'daddy';
  const links = rows.map((source) => el('button', {
    type: 'button',
    class: 'dl-link',
    on: {
      click() {
        box.close();
        addSource(source, target, game);
      },
    },
  },
  el('b', { textContent: provider(source) ? source.label : source.name }),
  el('small', {
    textContent: provider(source)
      ? [source.name, title].filter(Boolean).join(' · ')
      : [source.label, source.category, source.region, source.quality].filter(Boolean).join(' · '),
  })));
  box.append(
    el('div', { class: 'ch-head' },
      el('h2', { textContent: 'Choose a source' }),
      iconButton('close', 'Close', () => box.close())),
    el('p', { class: 'dl-event', textContent: title }),
    el('div', { class: 'dl-link-list' }, ...links),
    el('p', { class: 'ch-note', textContent: game ? 'These are different feeds of the same game.' : 'These are different feeds of the same channel.' }));
  box.addEventListener('close', () => box.remove(), { once: true });
  document.body.append(box);
  openDialog(box);
  box.tabIndex = -1;
  box.focus({ preventScroll: true });
}

/** A game found in the normal Search: show its channels and sources before adding. */
async function chooseGameSources(game) {
  let data = gameDataCache;
  if (!data) data = await loadGameData().catch(() => null);
  if (!data) {
    toast('Could not find sources for this game.');
    return;
  }
  const resolved = resolveGameSources(game, { favorites: listFavorites(), catalog: data.catalog, zlive: data.zlive });
  const sources = [
    ...resolved.channels.flatMap((channel) => channel.sources),
    ...resolved.providers,
  ];
  if (!sources.length) {
    toast(`No source found for ${game.label}.`);
    if (game.channels?.[0]?.name) openChannelFinder(game.channels[0].name);
    return;
  }
  chooseSourceList(game.label, sources, { mode: 'add' }, game);
}


/** The series a tile is showing, from the episode page it moved to or its own link. */
function seriesForTile(tile) {
  if (!tile) return null;
  const link = seriesLink(tile.page?.href || '') || seriesLink(tile.input || '');
  if (!link) return null;
  const favorite = listFavorites().find((item) => item.input === favoriteInputOf(tile)) || null;
  return { ...link, favorite, name: favorite?.name || tile.title || labelOf(tile) };
}

/** The film a tile is showing, from any of the three film sources. */
function filmForTile(tile) {
  if (!tile) return null;
  const link = movieLink(tile.page?.href || '') || movieLink(tile.input || '');
  if (!link) return null;
  const favorite = listFavorites().find((item) => item.input === favoriteInputOf(tile)) || null;
  return { ...link, favorite, name: favorite?.name || tile.title || labelOf(tile) };
}

/** The TMDB number and kind in a saved title, whichever source it came from. */
function titleFavoriteInfo(input) {
  const series = seriesLink(input);
  if (series) return { kind: 'show', tmdb: series.tmdb, source: series.source };
  const movie = movieLink(input);
  if (movie) return { kind: 'film', tmdb: movie.tmdb, source: movie.source };
  const atlantic = atlanticTitle(input);
  if (atlantic) return { kind: atlantic.kind === 'film' ? 'film' : 'show', tmdb: Number(atlantic.tmdb), source: 'atlantic' };
  return null;
}

const filmForInput = (input) => {
  const info = titleFavoriteInfo(input);
  return info?.kind === 'film' ? info : null;
};

/** A saved title with this name, optionally only a film or only a show. */
function savedTitleFavorite(title, kind = '', favorites = listFavorites()) {
  const key = titleKey(title);
  if (!key) return null;
  for (const favorite of favorites) {
    if (titleKey(favorite.name) !== key) continue;
    const info = titleFavoriteInfo(favorite.input);
    if (!info || (kind && info.kind !== kind)) continue;
    return { ...favorite, ...info };
  }
  return null;
}

function openSavedTitle(saved) {
  if (!saved?.input) return;
  if (ws.tiles.some((tile) => tile.input === saved.input || tile.favorite === saved.input)) {
    toast(`${saved.name} is already on the wall.`);
    return;
  }
  playFromHome(saved.input);
}

/** Puts one exact TMDB film or show into its folder and onto the wall. */
function addTitleFavorite(item, { source = 'atlantic', favorites = listFavorites() } = {}) {
  const kind = item?.kind === 'film' ? 'film' : 'show';
  const name = favoriteTitle(item?.title || '');
  const id = Number(item?.id);
  if (!name || !Number.isInteger(id) || id <= 0) return null;
  const existing = favorites.find((favorite) => {
    const info = titleFavoriteInfo(favorite.input);
    return info && info.kind === kind && Number(info.tmdb) === id;
  });
  if (existing) {
    if (ws.tiles.some((tile) => tile.input === existing.input || tile.favorite === existing.input)) {
      toast(`${existing.name} is already on the wall.`);
      return null;
    }
    const added = addStream(existing.input, { mode: 'add' }, existing.name, existing.input, null);
    if (added) toast(`Added ${existing.name}.`);
    return added;
  }
  const url = kind === 'film' ? movieUrl(source, id) : source === 'flex' ? flexUrl(id, 1, 1) : atlanticUrl(id, 1, 1);
  if (!url) return null;
  const folder = kind === 'film' ? 'MOVIES' : 'SERIES';
  if (!saveFavorite(url, name, folder, undefined, item.poster || undefined)) { toast(STORAGE_FULL); return null; }
  const added = addStream(url, { mode: 'add' }, name, url, null);
  if (added) toast(`Added ${name} to ${kind === 'film' ? 'Movies' : 'Series'}.`);
  return added;
}

const homeAddPending = new Set();

/** One click from a home title: exact TMDB match, or the picker when it is ambiguous. */
async function addHomeTitle({ title, year = 0, kind = '' }) {
  const key = `${titleKey(title)}|${kind || 'any'}`;
  if (homeAddPending.has(key)) return;
  homeAddPending.add(key);
  try {
    const saved = savedTitleFavorite(title, kind);
    if (saved) { openSavedTitle(saved); return; }
    toast(`Finding ${title}…`);
    const wanted = kind === 'film' || kind === 'show' ? kind : 'any';
    const answer = await searchTmdbTitles(title, wanted);
    const match = bestTmdbMatch(answer.items, { title, year, kind: wanted });
    if (match) addTitleFavorite(match, { source: 'atlantic' });
    else openSeriesSearch({ query: title, kind: wanted, year });
  } finally {
    homeAddPending.delete(key);
  }
}

function homeAddAction({ title, year = 0, kind = '', favorites = listFavorites() }) {
  const saved = savedTitleFavorite(title, kind, favorites);
  const word = kind === 'film' ? 'movie' : kind === 'show' ? 'show' : 'title';
  return {
    label: `${saved ? 'Open' : 'Add'} ${word}`,
    run: saved ? () => openSavedTitle(saved) : () => addHomeTitle({ title, year, kind }),
  };
}

let personSearchBox = null;

/** A person's existing X-Ray profile in its own sheet, with no stream required to search. */
async function openPersonProfile(person, { fromQuery = '' } = {}) {
  if (!personSearchBox) {
    personSearchBox = el('dialog', { id: 'person-box', class: 'dialog tidy-box xray-box person-box', aria: { label: 'Person' } });
    personSearchBox.addEventListener('click', (event) => { if (event.target === personSearchBox) personSearchBox.close(); });
    document.body.append(personSearchBox);
  }
  const box = personSearchBox;
  const head = el('div', { class: 'xr-head' },
    fromQuery ? iconButton('back', 'Back to search', () => {
      box.close();
      openSeriesSearch({ kind: 'person', query: fromQuery, selectQuery: true });
    }) : null,
    el('span', { class: 'xr-title', textContent: 'Person' }),
    iconButton('close', 'Close', () => box.close()));
  const body = el('div', { class: 'xr-body' });
  // The search result already knows the face, name and a few titles. Show them at once;
  // Wikidata then fills in the full profile instead of leaving a blank "Loading…".
  body.append(
    el('div', { class: 'xr-hero xr-who' },
      person.photo ? el('img', { class: 'xr-portrait', src: person.photo, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
      el('div', { class: 'xr-hero-text' },
        el('span', { class: 'xr-kicker', textContent: person.department || 'Person' }),
        el('b', { class: 'xr-name', textContent: person.name }),
        person.knownFor ? el('small', { textContent: `Known for ${person.knownFor}` }) : null)),
    el('p', { class: 'xr-loading', textContent: 'Loading more…' }));
  box.replaceChildren(head, body);
  openDialog(box);
  // Playing a Known for title adds the tile; the person sheet has done its job.
  body.addEventListener('click', (event) => { if (event.target.closest?.('.xr-titlecard')) box.close(); });
  const parts = await xrayPerson(null, { name: person.name, photo: person.photo, department: person.department, search: true });
  if (!box.open) return;
  body.replaceChildren(...(parts.length ? parts : [el('p', { class: 'xr-loading', textContent: `Nothing more is known about ${person.name} yet.` })]));
}

let tvCalendarBox = null;

/** The exact episode URL in the favourite's own source, when season and episode are known. */
function episodeInputFor(item, episode) {
  if (!episode?.season || !episode?.number) return item.input;
  const series = seriesLink(item.input);
  if (series) {
    if (series.source === 'flex') return flexUrl(series.tmdb, episode.season, episode.number) || item.input;
    if (series.source === 'cinejoy') return cinejoyUrl(series.tmdb, episode.season, episode.number) || item.input;
    return atlanticUrl(series.tmdb, episode.season, episode.number) || item.input;
  }
  const atlantic = atlanticTitle(item.input);
  if (atlantic?.kind === 'show') return atlanticUrl(atlantic.tmdb, episode.season, episode.number) || item.input;
  return item.input;
}

/** A week of new episodes from the Series favourites. */
async function openTvCalendar() {
  if (!tvCalendarBox) {
    tvCalendarBox = el('dialog', { id: 'tvcal-box', class: 'dialog channel-box tvcal-box', aria: { label: 'TV calendar' } });
    tvCalendarBox.addEventListener('click', (event) => { if (event.target === tvCalendarBox) tvCalendarBox.close(); });
    document.body.append(tvCalendarBox);
  }
  const box = tvCalendarBox;
  const body = el('div', { class: 'tvcal-body' }, el('p', { class: 'ch-empty', textContent: 'Loading your series…' }));
  box.replaceChildren(
    el('div', { class: 'ch-head' }, el('h2', { textContent: 'TV calendar' }), iconButton('close', 'Close', () => box.close())),
    body);
  openDialog(box);
  const entries = await episodesForFavorites();
  if (!box.open) return;
  const now = Date.now();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(day.getDate() + index);
    return {
      key: dayKey(day.getTime()),
      at: day.getTime(),
      label: index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : day.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
    };
  });
  const byDay = new Map(week.map((day) => [day.key, []]));
  for (const entry of entries) {
    const found = [entry.info.next, entry.info.last]
      .filter((episode) => episode && byDay.has(dayKey(episode.at)));
    for (const episode of found) {
      const list = byDay.get(dayKey(episode.at));
      if (list) list.push({ item: entry.item, episode, aired: episode.at <= now });
    }
  }
  const groups = week.map((day) => ({ ...day, items: byDay.get(day.key).sort((a, b) => a.episode.at - b.episode.at) })).filter((day) => day.items.length);
  if (!groups.length) {
    body.replaceChildren(el('p', { class: 'ch-empty', textContent: entries.length ? 'No new episodes for your series this week.' : 'No Series favourites yet.' }));
    return;
  }
  body.replaceChildren(
    el('p', { class: 'ch-note tvcal-note', textContent: 'Your Series favourites · next 7 days' }),
    ...groups.map((day) => el('section', { class: 'tvcal-day' },
      el('h3', { textContent: day.label }),
      el('div', { class: 'tvcal-grid' }, ...day.items.map(({ item, episode, aired }) => {
        const art = el('span', { class: 'tvcal-art' });
        const noArt = () => art.replaceChildren(icon('guide', 20));
        if (episode.image) {
          const image = el('img', { src: episode.image, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
          image.addEventListener('error', noArt, { once: true });
          art.append(image);
        } else noArt();
        return el('button', {
          type: 'button', class: `tvcal-card${aired ? ' is-aired' : ' is-future'}`, title: `${item.name} · ${episodeCode(episode)}`,
          on: { click() {
            box.close();
            if (aired) {
              const url = episodeInputFor(item, episode);
              addStream(url, { mode: 'add' }, item.name, url);
            } else {
              const id = addStream(item.input, { mode: 'add' }, item.name, item.input);
              if (id) openXRay(id);
            }
          } },
        },
        art,
        el('b', { textContent: item.name }),
        el('small', { textContent: [episodeCode(episode), episode.name].filter(Boolean).join(' · ') }),
        el('small', { class: 'tvcal-when', textContent: `${clock(episode.at)}${aired ? ' · Aired' : ''}` }));
      })))),
  );
}

/** Find a film, show or both by name, then add the chosen result. */
function openSeriesSearch({ query = '', kind = 'show', year = 0, selectQuery = false } = {}) {
  const personMode = kind === 'person';
  const media = personMode ? 'person' : kind === 'film' ? 'film' : kind === 'any' ? 'any' : 'show';
  const heading = personMode ? 'Find a person' : media === 'film' ? 'Find a movie' : media === 'any' ? 'Find a title' : 'Find a show';
  const canCinejoy = !document.body.classList.contains('is-phone')
    && /Chrome\//.test(navigator.userAgent)
    && document.documentElement.dataset.multigridSound === '1';
  const sourceOptions = personMode ? [] : media === 'show' ? ['atlantic', 'flex'] : media === 'film' ? ['atlantic', 'flex', ...(canCinejoy ? ['cinejoy'] : [])] : ['atlantic', 'flex'];
  let source = sourceOptions[0] || 'atlantic';
  let box = document.getElementById('series-box');
  if (!box) {
    box = el('dialog', { id: 'series-box', class: 'dialog channel-box series-box', aria: { label: 'Find a show' } });
    box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
    document.body.append(box);
  }
  box.setAttribute('aria-label', heading);
  let items = [];
  let asked = 0;
  let timer = 0;
  const input = el('input', {
    type: 'search', class: 'ch-search show-search', autocomplete: 'off', spellcheck: 'false',
    placeholder: personMode ? 'Search actors, directors & creators' : media === 'film' ? 'Search films by name' : media === 'any' ? 'Search films and TV shows' : 'Search TV shows by name',
    aria: { label: personMode ? 'Search actors, directors and creators' : media === 'film' ? 'Search films by name' : media === 'any' ? 'Search films and TV shows' : 'Search TV shows by name' },
  });
  const chips = el('div', { class: 'ch-tabs show-source-tabs' });
  const results = el('div', { class: 'ch-results show-results' });
  const note = el('p', {
    class: 'ch-note',
    textContent: personMode
      ? 'Results from TMDB. Open a person to see what they are known for and play their titles.'
      : media === 'film'
        ? `Results from TMDB. Add to Movies on ${sourceOptions.map((value) => SERIES_SOURCE_LABELS[value]).join(', ')}.`
        : media === 'any'
          ? 'Results from TMDB. Add to Series or Movies on Atlantic or 1Flex.'
          : 'Results from TMDB. Add to Series on Atlantic or 1Flex; Cinejoy is the laptop Fix stream fallback.',
  });
  const label = () => SERIES_SOURCE_LABELS[source];
  const drawChips = () => {
    chips.hidden = personMode || sourceOptions.length < 2;
    chips.replaceChildren(...sourceOptions.map((value) => el('button', {
      type: 'button',
      class: `ch-tab${source === value ? ' is-on' : ''}`,
      textContent: SERIES_SOURCE_LABELS[value],
      aria: { pressed: String(source === value) },
      on: { click() { source = value; drawChips(); paint(); } },
    })));
  };
  const searchSite = (site, text) => {
    const url = seriesSearchUrl(site, text);
    if (!url) return;
    box.close();
    if ($('source-dialog').open) $('source-dialog').close();
    if (!addStream(url, { mode: 'add' }, site === 'flex' ? '1Flex search' : 'Atlantic search', url)) {
      toast('There is no room for another tile.');
    }
  };
  const add = (item) => {
    box.close();
    if ($('source-dialog').open) $('source-dialog').close();
    addTitleFavorite(item, { source });
  };
  const row = (item) => {
    if (personMode) {
      const art = el('span', { class: 'show-row-art is-face' }, icon('person', 18));
      if (item.photo) {
        const image = el('img', { src: item.photo, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
        image.addEventListener('error', () => image.remove(), { once: true });
        art.append(image);
      }
      return el('button', {
        type: 'button', class: 'ch-row show-row', title: `Open ${item.name}`,
        on: { click: () => { box.close(); openPersonProfile(item, { fromQuery: input.value }); } },
      },
      art,
      el('span', { class: 'ch-text' },
        el('b', { textContent: item.name }),
        el('small', { textContent: [item.department, item.knownFor].filter(Boolean).join(' · ') })),
      el('span', { class: 'ch-add', textContent: 'View' }));
    }
    const itemKind = item.kind === 'film' ? 'film' : 'show';
    const art = el('span', { class: 'show-row-art' }, icon(itemKind === 'film' ? 'film' : 'tv', 18));
    if (item.poster) {
      const image = el('img', { src: item.poster, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
      image.addEventListener('error', () => image.remove(), { once: true });
      art.append(image);
    }
    const addLabel = media === 'show'
      ? `Add on ${label()}`
      : itemKind === 'film' && sourceOptions.length > 1
        ? `Add movie on ${label()}`
        : `Add ${itemKind === 'film' ? 'movie' : 'show'}`;
    return el('button', {
      type: 'button', class: 'ch-row show-row', title: `${addLabel} · ${item.title}`,
      on: { click: () => add(item) },
    },
    art,
    el('span', { class: 'ch-text' },
      el('b', { textContent: item.title }),
      el('small', { textContent: [item.year || '', itemKind === 'film' ? 'Film' : 'TV series'].filter(Boolean).join(' · ') }),
      item.overview ? el('small', { class: 'show-row-overview', textContent: item.overview }) : null),
    el('span', { class: 'ch-add', textContent: addLabel }));
  };
  const empty = (text, fallback = '') => personMode
    ? el('p', { class: 'ch-empty', textContent: text })
    : el('div', { class: 'show-empty' },
    el('p', { class: 'ch-empty', textContent: text }),
    fallback ? el('div', { class: 'show-fallbacks' },
      el('button', { type: 'button', class: 'ch-row show-fallback', on: { click: () => searchSite('atlantic', fallback) } },
        el('span', { class: 'show-fallback-icon' }, icon('search', 16)),
        el('span', { class: 'ch-text' }, el('b', { textContent: 'Search Atlantic' }), el('small', { textContent: `Find “${fallback}” on Atlantic's own site` }))),
      sourceOptions.includes('flex') ? el('button', { type: 'button', class: 'ch-row show-fallback', on: { click: () => searchSite('flex', fallback) } },
        el('span', { class: 'show-fallback-icon' }, icon('search', 16)),
        el('span', { class: 'ch-text' }, el('b', { textContent: 'Search 1Flex' }), el('small', { textContent: `Find “${fallback}” on 1Flex's own site` }))) : null) : null);
  const paint = () => {
    if (!items.length) return;
    results.replaceChildren(...items.map(row));
  };
  const search = async (value) => {
    const text = String(value || '').trim();
    if (text.length < 2) {
      items = [];
      results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Type at least two letters of a name.' }));
      return;
    }
    const token = ++asked;
    results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Searching…' }));
    const answer = personMode ? await searchTmdbPeople(text) : await searchTmdbTitles(text, media);
    if (token !== asked || !box.open) return;
    items = answer.items;
    if (items.length) {
      paint();
      return;
    }
    const noun = personMode ? 'people' : media === 'film' ? 'films' : media === 'any' ? 'titles' : 'shows';
    results.replaceChildren(empty(
      answer.failed ? 'The search could not answer. Try again.' : `No ${noun} found for “${text}”.`,
      personMode ? '' : text,
    ));
  };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { timer = 0; if (box.open) search(input.value); }, 600);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      clearTimeout(timer);
      timer = 0;
      search(input.value);
    }
  });
  box.replaceChildren(
    el('div', { class: 'ch-head' }, el('h2', { textContent: heading }), iconButton('close', 'Close', () => box.close())),
    chips,
    input,
    results,
    note);
  drawChips();
  input.value = query;
  items = [];
  results.replaceChildren(el('p', {
    class: 'ch-empty',
    textContent: query ? 'Searching…' : personMode ? 'Type an actor, director or creator.' : media === 'film' ? 'Type a film name.' : media === 'any' ? 'Type a film or show name.' : 'Type a show name.',
  }));
  openDialog(box);
  input.focus();
  if (selectQuery) input.select();
  if (query.trim()) search(query);
}

/** One search box for favourites, live channels and matches, sports, layouts and actions. */
function openPalette(options = {}) {
  const box = $('palette');
  const desk = Boolean(options?.desk);
  const repair = options?.repair && typeof options.repair === 'object' ? options.repair : null;
  // Fix stream is always its own modal, even if Desk's search panel is open.
  if (!desk && box.classList.contains('is-desk-panel')) {
    box.classList.remove('is-desk-panel');
    if (box.open) box.close();
    document.body.append(box);
    if (deskOn) showDeskPanel('today');
  }
  if (box.open) {
    if (!repair) { box.querySelector('.palette-input')?.focus(); return; }
    box.close();
  }
  const repairTile = repair ? tileById(repair.id) : null;
  if (repair && !repairTile) { toast('That tile is gone.'); return; }
  const target = repair ? { mode: 'replace', id: repair.id } : ($('source-dialog').open ? sourceTarget : { mode: 'add' });
  const label = repairTile ? labelOf(repairTile) : '';
  const movieRepair = repair ? filmForTile(repairTile) : null;
  const series = repair ? seriesForTile(repairTile) : null;
  let repairEvent = repairTile?.event || null;
  let ppv = [];
  let catalog = [];
  let zlive = [];
  let daddy = [];
  let matchora = [];
  let sports = [];
  let sportsAll = [];
  let guideRows = [];
  let games = [];
  let ppvLoaded = false;
  let livePending = 0;
  const loaded = { catalog: false, zlive: false, daddy: false, matchora: false, sports: false, sportsAll: false, guide: false };
  let items = [];
  let active = 0;
  let lastInputAt = 0;
  let gamesTimer = 0;
  const input = el('input', {
    type: 'search', class: 'palette-input', autocomplete: 'off', spellcheck: 'false', autofocus: true,
    placeholder: repair ? `Find another source for ${label}` : 'Find a channel, show, game or action',
  });
  const results = el('div', { class: 'palette-results' });
  const phone = document.body.classList.contains('is-phone');
  const hint = el('p', {
    class: 'palette-hint',
    textContent: repair
      ? (phone ? 'Tap a source to replace the tile' : '↑↓ to move · Enter to replace · Esc to close')
      : desk
        ? '↑↓ to move · Enter to open'
        : (phone ? 'Tap an item to open' : '↑↓ to move · Enter to open · Esc to close'),
  });
  const title = repair ? el('div', { class: 'palette-title' },
    el('b', { textContent: 'Fix stream' }),
    el('small', { textContent: label })) : null;
  const closeAnd = (run) => { if (!desk) box.close(); run(); };
  const favoriteKind = (item) => {
    const source = parseSource(item.input);
    if (item.group) return item.group;
    try {
      if (new URL(item.input).hostname.toLocaleLowerCase() === 'zlive.st') return 'Zlive';
    } catch {}
    return KIND_NAMES[source.kind] || 'Stream';
  };
  // Each result looks like what it is: its own picture, and for a channel what's on and how long
  // is left; for a game both crests, and the score and clock while it's on.
  const searchLook = (input, name, fallback) => {
    const source = input ? parseSource(input) : null;
    if (!source?.ok) return { sub: fallback };
    const info = nowAndNext(name, source);
    const art = () => favoriteArt({ name, input, group: '', logo: listFavorites().find((item) => item.input === input)?.logo ?? '' }, source);
    if (info?.current) return { art, live: true, sub: `${info.current.title} · ${leftText((info.current.end - Date.now()) / 1000)}` };
    return { art, sub: fallback };
  };
  const gameLook = (game, fallback, channel = '', known = null) => {
    const match = known?.home ? known : espnMatchFor({ label: game.label, starts: game.starts ?? game.start });
    if (!match) return { sub: fallback };
    const order = match.sport && match.sport !== 'soccer/all' ? [match.away, match.home] : [match.home, match.away];
    const crests = order.map((side) => side.logo).filter(Boolean);
    const sideText = (side) => `${side.abbr || side.name} ${side.score ?? ''}`.trim();
    if (match.state === 'in') return { crests, live: true, sub: [order.map(sideText).join(' · '), shortClock(match.detail), channel ? `on ${channel}` : ''].filter(Boolean).join(' · ') };
    if (match.state === 'post') return { crests, sub: [`Final  ${order.map(sideText).join(' · ')}`, channel ? `on ${channel}` : ''].filter(Boolean).join(' · ') };
    return { crests, sub: fallback };
  };
  const favoriteItem = (item) => {
    const source = parseSource(item.input);
    return {
      group: 'Favorites',
      label: item.name,
      ...searchLook(item.input, item.name, favoriteKind(item)),
      icon: KIND_ICONS[source.kind] || 'play',
      run: () => closeAnd(() => {
        if ($('source-dialog').open) $('source-dialog').close();
        addStream(item.input, target);
      }),
    };
  };
  const ppvItem = (event) => ({
    group: 'PPV events',
    label: event.name,
    sub: [event.live ? 'Live now' : clock(event.starts), event.category].filter(Boolean).join(' · '),
    ...gameLook({ label: event.name, starts: event.starts }, [event.live ? 'Live now' : clock(event.starts), event.category].filter(Boolean).join(' · ')),
    icon: 'calendar',
    run: () => closeAnd(() => addPPV(event, target)),
  });
  const actions = [
    { label: 'Add stream', sub: 'Paste a link, iframe or X account', icon: 'plus', run: () => openSourceDialog({ mode: 'add' }) },
    { label: 'Find a live channel', sub: 'Free channel directory', icon: 'search', run: () => openChannelFinder() },
    { label: 'Find a show', sub: 'Add a series from Atlantic or 1Flex', icon: 'play', run: () => openSeriesSearch() },
    { label: 'Find a movie', sub: 'Add a film to Movies', icon: 'film', run: () => openSeriesSearch({ kind: 'film' }) },
    { label: 'Find a person', sub: 'Actors, directors and creators', icon: 'person', run: () => openSeriesSearch({ kind: 'person' }) },
    { label: 'TV calendar', sub: 'Your series, next 7 days', icon: 'calendar', run: () => openTvCalendar() },
    { label: 'Browse PPV events', sub: 'Live and upcoming', icon: 'calendar', run: () => openPPV({ mode: 'add' }) },
    { label: 'Mute all', sub: 'Silence every stream', icon: 'muted', run: () => muteAll() },
    { label: 'Fullscreen', sub: 'Hide the bars', icon: 'expand', run: () => $('fullscreen-button').click() },
    { label: 'Today', sub: 'Headlines, teams and what’s next', icon: 'today', run: () => $('today-button').click() },
    { label: 'Reader', sub: 'Saved articles', icon: 'reader', run: () => $('reader-button').click() },
    { label: 'Sports', sub: 'Games and standings', icon: 'sports', run: () => $('sports-button').click() },
    { label: 'TV guide', sub: 'What’s on now and next', icon: 'guide', run: () => $('guide-button').click() },
    { label: 'Help', sub: 'How MULTIGRID works', icon: 'help', run: () => $('help-button').click() },
  ].map((item) => ({ group: 'Actions', ...item, run: () => closeAnd(item.run) }));
  const has = (text, query) => text.toLocaleLowerCase().includes(query);
  let paintTimer = 0;
  // Typing stays instant; the heavy search and result rebuild wait for a short pause.
  const schedulePaint = () => {
    clearTimeout(paintTimer);
    paintTimer = setTimeout(() => {
      paintTimer = 0;
      if (box.open) paint();
    }, 140);
  };
  const flushPaint = () => {
    if (!paintTimer) return;
    clearTimeout(paintTimer);
    paintTimer = 0;
    paint();
  };
  const addLive = (key, promise, save) => {
    if (loaded[key]) return;
    loaded[key] = true;
    livePending += 1;
    promise.then(save).catch(() => {}).finally(() => {
      livePending -= 1;
      if (box.open) { scheduleGames(); schedulePaint(); }
    });
  };
  const ensureLive = (force = false) => {
    // A series has three known sources; there is no live channel or game to look up.
    if (series) return;
    if (!repair && !force && input.value.trim().length < 2) return;
    addLive('catalog', loadJob('live-channels.json'), (data) => {
      catalog = Array.isArray(data?.channels) ? data.channels : [];
    });
    addLive('zlive', loadZliveManifest(), (list) => { zlive = list ?? []; });
    addLive('daddy', loadDaddyLive(), (list) => { daddy = list ?? []; });
    addLive('matchora', loadMatchora(), (list) => { matchora = list ?? []; });
    addLive('sports', loadLiveSports(), (list) => { sports = list ?? []; });
    addLive('sportsAll', todaysGames(), (list) => {
      sportsAll = (list ?? []).flatMap((group) => group.games ?? []);
    });
    addLive('guide', guideRowsNow(), (list) => { guideRows = list ?? []; });
  };
  const rebuildGames = () => {
    games = mergeGames({ sports: sportsAll, matchora, ppv, daddy, guide: guideRows });
  };
  // A merge touches every provider list, so never do it while the person is typing.
  const scheduleGames = () => {
    // Only Fix stream needs the fully merged games list; normal search uses Sports and matches.
    if (!repair) return;
    clearTimeout(gamesTimer);
    const run = () => {
      const idle = Date.now() - lastInputAt;
      if (box.open && idle < 500) {
        gamesTimer = setTimeout(run, 500 - idle);
        return;
      }
      gamesTimer = 0;
      if (!box.open) return;
      rebuildGames();
      schedulePaint();
    };
    gamesTimer = setTimeout(run, 300);
  };
  const linkedGameNow = () => {
    const event = repairEvent || tileById(repair?.id)?.event || null;
    if (!event) return null;
    return games.find((game) => game.key === event.key)
      || gameForName(games, event.label)
      || {
        key: event.key, label: event.label, starts: event.starts || 0,
        channels: [], sources: [], aliases: [event.label], teams: [], live: false,
      };
  };
  const paint = () => {
    const query = input.value.trim().toLocaleLowerCase();
    const rank = (text) => (text.toLocaleLowerCase().startsWith(query) ? 0 : 1);
    const showNormal = !repair || query.length >= 2;
    const favoritePool = listFavorites().filter((item) => !isPodcastShowInput(item.input));
    const favorites = showNormal
      ? (query
        ? favoritePool.filter((item) => has(item.name, query) || has(item.group || '', query)).sort((a, b) => rank(a.name) - rank(b.name)).slice(0, 8)
        : favoritePool.slice(0, 6)).map(favoriteItem)
      : [];
    const found = showNormal && !repair
      ? (query ? actions.filter((item) => has(item.label, query) || has(item.sub, query)).slice(0, 8) : actions.slice(0, 7))
      : [];
    let liveChannels = [];
    let liveMatches = [];
    let sportsItems = [];
    let gameItems = [];
    if (query.length >= 2) {
      const live = searchLiveSources({ catalog, zlive, daddy, ppv, matchora, sports, games: repair ? games : [] }, query);
      liveChannels = live.channels.map((group) => {
        const providers = [...new Set(group.sources.map((source) => source.label))];
        const feeds = group.sources.length > providers.length ? `${group.sources.length} feeds` : '';
        return {
          group: 'Live channels',
          label: group.label,
          ...searchLook(group.sources[0]?.input, group.label, [...providers, feeds, group.sources[0]?.category].filter(Boolean).join(' · ')),
          icon: 'live',
          run: () => closeAnd(() => {
            if (group.sources.length === 1) addSource(group.sources[0], target);
            else chooseSourceList(group.label, group.sources, target);
          }),
        };
      });
      liveMatches = live.matches.map((match) => ({
        group: 'Live matches',
        label: match.label,
        sub: match.sub,
        ...gameLook({ label: match.label, starts: match.event?.starts ?? match.starts }, match.sub),
        icon: match.live ? 'live' : 'calendar',
        run: () => closeAnd(() => {
          if (match.source === 'daddy') {
            const links = match.event.channels ?? [];
            if (links.length > 1) chooseDaddyLink(match.event, target);
            else if (!links.length) toast('No link for this event.');
            else addDaddyLive(match.event, links[0], target);
          } else if (match.source === 'ppv') addPPV(match.event, target);
          else addMatchora(match.event, target);
        }),
      }));
      gameItems = (live.games ?? []).map((game) => ({
        group: 'Games',
        label: game.label,
        ...gameLook(game, [
          game.viaChannel?.name ? `on ${game.viaChannel.name}` : '',
          game.live ? 'Live now' : game.starts ? `${dayLabel(game.starts)} ${clock(game.starts)}` : '',
        ].filter(Boolean).join(' · '), game.viaChannel?.name),
        icon: 'calendar',
        run: () => closeAnd(() => chooseGameSources(game)),
      }));
      sportsItems = live.sports.map((game) => ({
        group: 'Sports',
        label: game.label,
        ...gameLook(game, game.meta, game.channel?.name, game.match),
        icon: 'sports',
        run: () => closeAnd(() => {
          if (game.channel) addStream(game.channel.input, target, game.channel.name);
          else openBoxScore(game.match);
        }),
      }));
    }
    const repairItems = [];
    // MULTIGRID Sound already lifts frame blocking for the current tab; without it, Cinejoy
    // would only show a refusal, so the row stays hidden.
    const canCinejoy = !document.body.classList.contains('is-phone')
      && /Chrome\//.test(navigator.userAgent)
      && document.documentElement.dataset.multigridSound === '1';
    if (repair) {
      const tile = tileById(repair.id);
      if (!tile) { box.close(); return; }
      if (movieRepair) {
        const favoriteInput = movieRepair.favorite?.input || '';
        const switchTo = (url, label) => closeAnd(() => {
          if (!url || !tileById(repair.id)) return;
          const id = addStream(url, target, movieRepair.name, url, null, { favorite: favoriteInput });
          if (id) toast(`${movieRepair.name} on ${label}.`);
        });
        if (movieRepair.tmdb) {
          if (movieRepair.source !== 'flex') {
            repairItems.push({
              group: 'This movie',
              label: '1Flex',
              sub: `Watch ${movieRepair.name} on 1Flex`,
              icon: 'play',
              run: () => switchTo(movieUrl('flex', movieRepair.tmdb), '1Flex'),
            });
          }
          if (canCinejoy && movieRepair.source !== 'cinejoy') {
            repairItems.push({
              group: 'This movie',
              label: 'Cinejoy',
              sub: `Watch ${movieRepair.name} · Laptop Chrome`,
              icon: 'play',
              run: () => switchTo(movieUrl('cinejoy', movieRepair.tmdb), 'Cinejoy'),
            });
          }
          if (movieRepair.source !== 'atlantic') {
            repairItems.push({
              group: 'This movie',
              label: 'Atlantic',
              sub: `Watch ${movieRepair.name} on Atlantic`,
              icon: 'live',
              run: () => switchTo(movieUrl('atlantic', movieRepair.tmdb), 'Atlantic'),
            });
          }
        } else {
          repairItems.push({
            group: 'This movie',
            label: 'Find this movie',
            sub: 'Search for another source',
            icon: 'search',
            run: () => closeAnd(() => openSeriesSearch({ query: movieRepair.name, kind: 'film' })),
          });
        }
      } else if (series) {
        const episode = `S${series.season} E${series.episode}`;
        const favoriteInput = series.favorite?.input || '';
        const backAtlantic = seriesLink(favoriteInput)?.source === 'atlantic';
        const switchTo = (url, label) => closeAnd(() => {
          if (!url || !tileById(repair.id)) return;
          const id = addStream(url, target, series.name, url, null, { favorite: favoriteInput });
          if (id) toast(`${series.name} on ${label}.`);
        });
        if (series.tmdb) {
          if (series.source !== 'flex') {
            repairItems.push({
              group: 'This series',
              label: '1Flex',
              sub: `Watch ${episode} on 1Flex`,
              icon: 'play',
              run: () => switchTo(flexUrl(series.tmdb, series.season, series.episode), '1Flex'),
            });
          }
          if (canCinejoy && series.source !== 'cinejoy') {
            repairItems.push({
              group: 'This series',
              label: 'Cinejoy',
              sub: `Watch ${episode} · Laptop Chrome`,
              icon: 'play',
              run: () => switchTo(cinejoyUrl(series.tmdb, series.season, series.episode), 'Cinejoy'),
            });
          }
          if (series.source !== 'atlantic') {
            repairItems.push({
              group: 'This series',
              label: 'Atlantic',
              sub: backAtlantic ? `Back to Atlantic · ${episode}` : `Watch ${episode} on Atlantic`,
              icon: 'live',
              run: () => switchTo(atlanticUrl(series.tmdb, series.season, series.episode), 'Atlantic'),
            });
          }
        } else {
          repairItems.push({
            group: 'This series',
            label: 'Find this show',
            sub: 'Search Atlantic and 1Flex',
            icon: 'search',
            run: () => closeAnd(() => openSeriesSearch({ query: series.name })),
          });
        }
      } else {
        const currentName = channelFromInput(tile.input, { catalog, zlive })
          || favoriteName(tile.input) || tile.title || labelOf(tile);
        const linked = linkedGameNow();
        if (linked) {
          repairItems.push({
            group: 'This game',
            label: 'Event Room',
            sub: `Every feed for ${linked.label}`,
            icon: 'calendar',
            run: () => closeAnd(() => openEventRoom(repair.id)),
          });
          const resolved = resolveGameSources(linked, { favorites: listFavorites(), catalog, zlive });
          const exactKey = channelKey(currentName);
          const family = channelFamily(currentName);
          const channelRank = (channel) => (
            (channel.key === exactKey ? 0 : 2)
            + (channel.key.startsWith(family) ? 0 : 1)
            + (channel.sources.some((source) => source.kind === 'favorite') ? 0 : 2)
          );
          for (const channel of resolved.channels.filter((item) => item.sources.length).sort((a, b) => channelRank(a) - channelRank(b) || a.name.localeCompare(b.name)).slice(0, 4)) {
            const providers = [...new Set(channel.sources.map((source) => source.label))];
            const feeds = channel.sources.length > providers.length ? `${channel.sources.length} feeds` : '';
            repairItems.push({
              group: 'This game',
              label: channel.name,
              sub: [...providers, feeds].filter(Boolean).join(' · '),
              icon: 'live',
              run: () => closeAnd(() => {
                if (channel.sources.length === 1) addSource(channel.sources[0], target, linked);
                else chooseSourceList(channel.name, channel.sources, target, linked);
              }),
            });
          }
          const providers = [];
          for (const source of resolved.providers) {
            const at = providers.findIndex((item) => item.kind === source.kind);
            if (at < 0) providers.push(source);
            else if ((source.event?.channels?.length || 0) > (providers[at].event?.channels?.length || 0)) providers[at] = source;
          }
          for (const source of providers) {
            repairItems.push({
              group: 'This game',
              label: source.label,
              sub: source.name,
              icon: 'calendar',
              run: () => closeAnd(() => addSource(source, target, linked)),
            });
          }
          for (const channel of resolved.alsoOn.filter((item) => item.key.startsWith(family)).slice(0, 3)) {
            repairItems.push({
              group: 'This game',
              label: channel.name,
              sub: 'Not in your sources · Find it',
              icon: 'search',
              run: () => closeAnd(() => openChannelFinder(channel.name)),
            });
          }
          repairItems.push({
            group: 'This game',
            label: 'Change game',
            sub: `Linked to ${linked.label}`,
            icon: 'calendar',
            run: () => {
              const current = tileById(repair.id);
              if (current) { delete current.event; commit(); }
              repairEvent = null;
              active = 0;
              paint();
            },
          });
        } else {
          const now = Date.now();
          const exactKey = channelKey(currentName);
          const family = channelFamily(currentName);
          const gameRank = (game) => {
            const channels = game.channels ?? [];
            const exact = channels.some((channel) => channel.key === exactKey);
            return (exact ? 0 : 4)
              + (channels.some((channel) => channel.key.startsWith(family)) ? 0 : 2)
              + (/Man Utd|Manchester United|49ers|Raptors/i.test(`${game.label} ${(game.teams ?? []).join(' ')}`) ? 0 : 2)
              + (game.live ? 0 : 1)
              - (exact && game.live ? 2 : 0);
          };
          const list = gamesOnNow(games, now, 300)
            .sort((a, b) => gameRank(a) - gameRank(b) || (a.live === b.live ? 0 : a.live ? -1 : 1))
            .slice(0, 10);
          if (list.length) {
            for (const game of list) {
              repairItems.push({
                group: 'Games on now',
                label: game.label,
                sub: [
                  game.live ? 'Live now' : game.starts ? `${dayLabel(game.starts)} ${clock(game.starts)}` : '',
                  game.channels?.length ? `${game.channels.length} channel${game.channels.length === 1 ? '' : 's'}` : '',
                ].filter(Boolean).join(' · '),
                icon: game.live ? 'live' : 'calendar',
                run: () => {
                  const current = tileById(repair.id);
                  if (!current) return;
                  current.event = gameLink(game);
                  repairEvent = current.event;
                  commit();
                  input.value = '';
                  active = 0;
                  paint();
                },
              });
            }
          } else if (!livePending) {
            repairItems.push({
              group: 'Games on now',
              label: 'No games found',
              sub: 'Search for a team or channel instead',
              icon: 'search',
              run: () => input.focus(),
            });
          }
        }
        const channel = channelName(currentName);
        const favorite = listFavorites().find((item) => item.input === tile.input);
        const seen = new Set([tile.input]);
        const memory = [];
        for (const source of favorite?.sources ?? []) {
          if (!source?.input || seen.has(source.input)) continue;
          seen.add(source.input);
          memory.push({ kind: 'favorite', label: 'Backup', name: source.name, input: source.input, backup: true });
        }
        for (const source of sourcesForChannel(channel, { favorites: listFavorites(), catalog, zlive })) {
          if (!source.input || seen.has(source.input)) continue;
          seen.add(source.input);
          memory.push(source);
        }
        for (const source of memory.slice(0, 6)) {
          repairItems.push({
            group: 'This channel',
            label: source.name,
            sub: [source.label, source.category, source.quality].filter(Boolean).join(' · '),
            icon: 'live',
            run: () => closeAnd(() => addSource(source, target, linked || null)),
            ...(source.backup && favorite ? {
              remove: () => {
                if (!tileById(repair.id)) return;
                removeFavoriteSource(favorite.input, source.input);
                paint();
              },
            } : {}),
          });
        }
        if (!memory.length && channel) {
          repairItems.push({
            group: 'This channel',
            label: `Find another ${channel} feed`,
            sub: 'Search live channels',
            icon: 'search',
            run: () => closeAnd(() => openChannelFinder(channel)),
          });
        }
      }
    }
    const ppvItems = !repair && !query ? ppv.slice(0, 4).map(ppvItem) : [];
    items = [...repairItems, ...found, ...favorites, ...liveChannels, ...gameItems, ...sportsItems, ...liveMatches, ...ppvItems];
    const groups = new Map();
    for (const item of items) groups.set(item.group, [...(groups.get(item.group) || []), item]);
    const loading = (repair || query.length >= 2) && livePending > 0;
    const empty = repair
      ? (loading ? 'Loading sources…' : 'No sources found. Search for a channel or team.')
      : (query ? (loading ? 'Searching live sources…' : 'Nothing matches.') : 'Type to find something.');
    results.replaceChildren(...(items.length
      ? [...groups].flatMap(([group, list]) => [
        el('p', { class: 'palette-group', textContent: group }),
        ...list.map((item) => {
          const row = el('button', {
            type: 'button',
            class: 'palette-item',
            on: { click: item.run },
          },
          item.crests ? el('span', { class: 'palette-art is-crests' }, ...item.crests.map((logo) => el('img', { src: crest(logo, 56), alt: '', referrerPolicy: 'no-referrer' })))
            : item.art ? el('span', { class: 'palette-art' }, item.art())
              : el('span', { class: 'palette-icon' }, icon(item.icon, 16)),
          el('span', { class: 'palette-text' },
            el('b', { textContent: item.label }),
            item.sub || item.live ? el('small', {}, item.live ? el('span', { class: 'ti-live', textContent: 'LIVE' }) : '', item.sub || '') : null));
          return item.remove
            ? el('div', { class: 'palette-row' }, row, el('button', {
              type: 'button',
              class: 'palette-remove',
              title: `Remove backup ${item.label}`,
              aria: { label: `Remove backup ${item.label}` },
              on: { click(event) { event.stopPropagation(); item.remove(); } },
            }, icon('close', 14)))
            : row;
        }),
      ])
      : [el('p', { class: 'palette-empty', textContent: empty })]));
    if (items.length && loading) results.append(el('p', { class: 'palette-hint', textContent: 'Searching live sources…' }));
    active = Math.min(active, Math.max(0, items.length - 1));
    mark();
  };
  const mark = () => {
    const buttons = [...results.querySelectorAll('.palette-item')];
    buttons.forEach((button, index) => button.classList.toggle('is-on', index === active));
    buttons[active]?.scrollIntoView({ block: 'nearest' });
  };
  input.addEventListener('input', () => { active = 0; lastInputAt = Date.now(); ensureLive(); schedulePaint(); });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); flushPaint(); active = Math.min(items.length - 1, active + 1); mark(); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); flushPaint(); active = Math.max(0, active - 1); mark(); }
    else if (event.key === 'Enter') { event.preventDefault(); flushPaint(); items[active]?.run(); }
  });
  box.replaceChildren(...[title, input, results, hint].filter(Boolean));
  if (desk) box.show();
  else openDialog(box);
  box.addEventListener('close', () => {
    clearTimeout(paintTimer);
    clearTimeout(gamesTimer);
    paintTimer = 0;
    gamesTimer = 0;
  }, { once: true });
  if (repair) ensureLive(true);
  paint();
  const focusInput = () => {
    if (!box.open) return;
    input.focus({ preventScroll: true });
    try { input.setSelectionRange(input.value.length, input.value.length); } catch { /* not supported */ }
  };
  focusInput();
  requestAnimationFrame(focusInput);
  setTimeout(focusInput, 80);
  // On a phone the keyboard shrinks the visual viewport, not the layout viewport. Keep the
  // palette above the keyboard and give the results the remaining height.
  const fitPalette = () => {
    if (!onPhoneScreen()) return;
    const view = window.visualViewport;
    const bar = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 64;
    const top = Math.max(bar + 8, (view?.offsetTop || 0) + 8);
    const height = view?.height || window.innerHeight;
    const available = `${Math.max(260, height - top - 8)}px`;
    box.style.marginTop = `${top}px`;
    // A max-height alone lets iOS collapse the flex dialog to a short scroll box; an explicit
    // height makes it fill the space above the keyboard.
    box.style.height = available;
    box.style.maxHeight = available;
  };
  fitPalette();
  window.visualViewport?.addEventListener('resize', fitPalette);
  window.visualViewport?.addEventListener('scroll', fitPalette);
  const settle = setTimeout(() => { if (box.open) { paint(); fitPalette(); } }, 220);
  box.addEventListener('close', () => {
    clearTimeout(settle);
    window.visualViewport?.removeEventListener('resize', fitPalette);
    window.visualViewport?.removeEventListener('scroll', fitPalette);
    box.style.marginTop = '';
    box.style.height = '';
    box.style.maxHeight = '';
  }, { once: true });
  // Fresh scores redraw the results once they arrive, while the box is open.
  const repaint = () => { if (box.open) schedulePaint(); else scoreWatchers.delete(repaint); };
  scoreWatchers.add(repaint);
  if (repairTile && !repairTile.event) {
    detectTileGame(repairTile).then((game) => {
      if (!game) return;
      const current = tileById(repair.id);
      if (!current || current.event) return;
      current.event = gameLink(game);
      repairEvent = current.event;
      commit();
      if (box.open) paint();
    }).catch(() => {});
  }
  if (!ppvLoaded) {
    ppvLoaded = true;
    loadPPV().then((events) => {
      if (!box.open) return;
      ppv = events ?? [];
      paint();
    }).catch(() => {});
  }
}


/** The TikTok accounts a feed tile can switch to, from its own name in the strip. */
function buildAccountMenu(id) {
  const tile = tileById(id);
  const view = grid.viewFor(id);
  if (!tile || !view) return;
  if (view.source?.kind === 'x' && view.source.x?.profile) {
    buildXAccountMenu(id);
    return;
  }
  const menu = $('account-menu');
  const current = view.source?.tiktok?.profile || '';
  const pick = (name) => {
    closePopovers();
    if (name === current) return;
    addStream(`https://www.tiktok.com/@${name}`, { mode: 'replace', id });
    toast(`Switched to @${name}.`);
  };
  const item = (account) => el('button', {
    type: 'button',
    class: `account-item${account.name === current ? ' is-current' : ''}`,
    on: { click: () => pick(account.name) },
  },
    el('span', { class: 'account-name', textContent: `@${account.name}` }),
    el('span', { class: 'account-note', textContent: account.name === current ? 'Playing' : account.title || (account.videos ? `${account.videos} videos` : '') }),
    account.name === current ? icon('check') : null);

  const following = tiktokFollowing();
  const paint = () => {
    menu.replaceChildren(...[
      el('p', { class: 'account-heading', textContent: 'Switch TikTok account' }),
      ...tiktokAccounts().map(item),
      el('button', {
        type: 'button',
        class: 'account-add',
        on: { click() { closePopovers(); chooseFollowing(); } },
      }, icon('saved'), el('span', { textContent: following.length ? `Choose followed accounts… (${following.length})` : 'Import following list…' })),
      el('button', {
        type: 'button',
        class: 'account-add',
        on: { click() { closePopovers(); openSourceDialog({ mode: 'replace', id }); } },
      }, icon('plus'), el('span', { textContent: 'Another account…' })),
    ].filter(Boolean));
  };
  paint();
  // feeds.json may still be on its way; add the built-in accounts when it lands.
  loadTikTokFeeds().then(() => { if (!menu.hidden) paint(); });
}

/** The X accounts kept in Favorites, so an X feed can switch in place too. */
function buildXAccountMenu(id) {
  const tile = tileById(id);
  const view = grid.viewFor(id);
  const menu = $('account-menu');
  if (!tile || !view) return;
  const current = tile.input;
  const accounts = listFavorites()
    .filter((item) => {
      const source = parseSource(item.input);
      return source.kind === 'x' && source.x?.profile && !source.x.id;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const pick = (item) => {
    closePopovers();
    if (item.input === current) return;
    addStream(item.input, { mode: 'replace', id });
    toast(`Switched to ${item.name}.`);
  };
  const row = (item) => el('button', {
    type: 'button',
    class: `account-item${item.input === current ? ' is-current' : ''}`,
    on: { click: () => pick(item) },
  },
    el('span', { class: 'account-name', textContent: item.name }),
    el('span', { class: 'account-note', textContent: item.input === current ? 'Playing' : '' }),
    item.input === current ? icon('check') : null);

  menu.replaceChildren(...[
    el('p', { class: 'account-heading', textContent: 'Switch X account' }),
    accounts.length ? null : el('p', { class: 'account-empty', textContent: 'No X accounts in Favorites yet.' }),
    ...accounts.map(row),
    el('button', {
      type: 'button',
      class: 'account-add',
      on: { click() { closePopovers(); openXListBox(); } },
    }, icon('saved'), el('span', { textContent: 'Import an X list…' })),
    el('button', {
      type: 'button',
      class: 'account-add',
      on: { click() { closePopovers(); openSourceDialog({ mode: 'replace', id }); } },
    }, icon('plus'), el('span', { textContent: 'Another account…' })),
  ].filter(Boolean));
}

/** The list-tick screen needs an import first; after that it opens straight up. */
function chooseFollowing() {
  if (tiktokFollowing().length) openFollowingPicker();
  else pickFollowingFile();
}

/** Asks for the TikTok export file and remembers the names it contains. */
function pickFollowingFile() {
  const input = el('input', { type: 'file', accept: '.txt,.json,text/plain,application/json', hidden: true });
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    input.remove();
    if (!file) return;
    let text = '';
    try {
      text = await file.text();
    } catch {
      toast("Couldn't read that file.");
      return;
    }
    const result = parseFollowingList(text, file.name);
    if (result.error) {
      toast(result.error);
      return;
    }
    if (!saveTikTokFollowing(result.names)) {
      toast("Couldn't save the list. This browser's storage may be full.");
      return;
    }
    toast(`Imported ${result.names.length} followed accounts.`);
    openFollowingPicker();
  });
  document.body.append(input);
  input.click();
}

/** The full following list, so accounts can be ticked rather than remembered. */
function openFollowingPicker() {
  const box = $('following-box');
  if (box.open) return;
  const following = tiktokFollowing();
  if (!following.length) {
    pickFollowingFile();
    return;
  }
  const added = new Set(tiktokAccounts().filter((account) => account.local).map((account) => account.name));
  const rows = following.map((name) => {
    const check = el('input', { type: 'checkbox', checked: added.has(name), value: name });
    const row = el('label', { class: 'follow-row' }, check, el('span', { class: 'follow-name', textContent: `@${name}` }));
    row.dataset.name = name;
    return { row, check, name };
  });
  const filter = el('input', { type: 'search', class: 'follow-filter', placeholder: 'Filter by name', autocomplete: 'off' });
  const count = el('span', { class: 'follow-count' });
  const submit = el('button', { type: 'submit', class: 'add-button' });
  const list = el('div', { class: 'follow-list' }, ...rows.map(({ row }) => row));
  const already = following.filter((name) => added.has(name)).length;
  const refresh = () => {
    const chosen = rows.reduce((total, { check }) => total + (check.checked ? 1 : 0), 0);
    count.textContent = `${chosen} selected`;
    submit.textContent = chosen ? `Add ${chosen} selected` : already ? 'Remove all' : 'Add selected';
    submit.disabled = !chosen && !already;
  };
  const select = (on) => {
    for (const { check } of rows) check.checked = on;
    refresh();
  };
  list.addEventListener('change', refresh);
  filter.addEventListener('input', () => {
    const query = filter.value.trim().toLowerCase();
    for (const { row, name } of rows) row.hidden = Boolean(query) && !name.includes(query);
  });
  refresh();

  const reimport = el('button', { type: 'button', class: 'plain-button', on: { click() { box.close(); pickFollowingFile(); } } }, 'Import a newer file…');
  box.replaceChildren(el('form', {
    on: {
      submit(event) {
        event.preventDefault();
        const chosen = rows.filter(({ check }) => check.checked).map(({ name }) => name);
        const chosenSet = new Set(chosen);
        const drop = following.filter((name) => added.has(name) && !chosenSet.has(name));
        addTikTokAccounts(chosen.filter((name) => !added.has(name)));
        removeTikTokAccounts(drop);
        // A tick is a favorite too, filed in TikTok so it is visible in Favorites.
        // Existing ones are moved into the folder without losing a renamed title.
        for (const name of chosen) {
          const link = `https://www.tiktok.com/@${name}`;
          saveFavorite(link, favoriteName(link) ?? `@${name}`, 'TikTok');
        }
        for (const name of drop) removeFavorite(`https://www.tiktok.com/@${name}`);
        box.close();
        refreshFavorites();
        toast(chosen.length ? `${chosen.length} account${chosen.length === 1 ? '' : 's'} in the menu and Favorites.` : 'Cleared the picked accounts from the menu and Favorites.');
      },
    },
  },
  el('h2', { textContent: 'Choose followed accounts' }),
  el('p', { class: 'follow-note', textContent: `${following.length} accounts from your TikTok export. Tick the ones you want in the menu. They follow your Sync setting: sync them, or keep them on this device.` }),
  filter,
  list,
  el('div', { class: 'follow-foot' }, count,
    el('span', { class: 'follow-select' },
      el('button', { type: 'button', class: 'text-button', on: { click: () => select(true) } }, 'Select all'),
      el('button', { type: 'button', class: 'text-button', on: { click: () => select(false) } }, 'Select none')),
    reimport),
  el('div', { class: 'dialog-actions' },
    el('button', { type: 'button', class: 'plain-button', on: { click: () => box.close() } }, 'Cancel'),
    submit)));
  openDialog(box);
  filter.focus();
}

/** Every stream's sound in one sheet, with One sound and Ticker at the top. */
function buildSoundMenu() {
  const menu = $('sound-menu');
  const tiles = ws.tiles.filter((tile) => isStream(tile) && isVisible(tile) && grid.viewFor(tile.id)?.player && !grid.viewFor(tile.id).player.silent);
  const anyAudible = muteableTiles().some((tile) => !tile.muted) || podcastAssignedSound() || Boolean(musicState && !musicState.muted);
  const hasSound = muteableTiles().length > 0 || Boolean(podcastState) || Boolean(musicState);
  const toggle = (label, on, onClick) => el('button', { type: 'button', class: `sa-switch${on ? ' is-on' : ''}`, aria: { pressed: String(on) }, on: { click() { onClick(); buildSoundMenu(); } } },
    el('span', { class: 'mixer-one-track', aria: { hidden: 'true' } }), el('span', { textContent: label }));
  const head = el('div', { class: 'sa-switches' },
    toggle('One sound', isOneSound(), toggleOneSound),
    toggle('Ticker', isTickerOn(), toggleTicker),
    hasSound ? el('button', { type: 'button', class: 'sa-muteall', on: { click() { muteAll(); buildSoundMenu(); } } }, anyAudible ? 'Mute all' : 'Unmute all') : null);
  const cards = tiles.map((tile) => {
    const view = grid.viewFor(tile.id);
    const reachable = view.player.canMute;
    const name = labelOf(tile);
    return el('li', { class: `sa-card${tile.muted ? ' is-muted' : ''}` },
      el('div', { class: 'sa-card-head' },
        el('div', { class: 'sa-card-name' }, el('b', { textContent: name }),
          el('small', { textContent: !reachable ? 'No sound control here' : tile.muted ? 'Muted' : `Sound on · ${tile.volume}%` })),
        el('button', {
          type: 'button', class: 'sa-card-close', title: `Close ${name}`, aria: { label: `Close ${name}` },
          on: { click: () => removeStream(tile.id) },
        }, icon('close', 18))),
      reachable ? transportRow(tile, view, buildSoundMenu) : null,
      volumeSlider(tile, view));
  });
  const musicCard = musicState ? el('li', { class: `sa-card is-music${musicState.muted ? ' is-muted' : ''}` },
    el('div', { class: 'sa-card-name' },
      el('b', { textContent: musicCurrentTrack()?.title || musicState.trackTitle || 'Music' }),
      el('small', { textContent: `Music · ${musicState.artist}` })),
    el('div', { class: 'sa-transport' },
      el('button', { type: 'button', class: 'sa-round', title: musicPaused ? 'Play music' : 'Pause music', aria: { label: musicPaused ? 'Play music' : 'Pause music' }, on: { click() { musicToggle(); buildSoundMenu(); } } }, icon(musicPaused ? 'play' : 'pause', 24)),
      el('button', { type: 'button', class: 'sa-round', title: musicState.muted ? 'Unmute music' : 'Mute music', aria: { label: musicState.muted ? 'Unmute music' : 'Mute music' }, on: { click() { musicToggleMute(); buildSoundMenu(); } } }, icon(musicState.muted ? 'muted' : 'sound', 24))),
    el('input', {
      class: 'sa-volume', type: 'range', min: '0', max: '100', step: '1',
      value: String(musicState.muted ? 0 : musicState.volume),
      aria: { label: 'Music volume' },
      on: { input(event) { musicSetVolume(event.currentTarget.value); }, change() { buildSoundMenu(); } },
    })) : null;
  menu.replaceChildren(head, musicCard || cards.length ? el('ul', { class: 'sa-cards' }, ...[musicCard, ...cards].filter(Boolean)) : el('p', { class: 'match-quiet is-empty', textContent: podcastState ? 'The podcast is in its dock.' : 'Nothing is playing.' }));
}

/** Makes a stream the primary one, or stops it being primary. */
function togglePrimary(id, on) {
  const tile = tileById(id);
  if (!tile || !tile.input) return;
  const making = on ?? !tile.primary;
  setPrimary(ws, id, making);
  commit();
  toast(making ? `${labelOf(tile)} is primary. It stays in the biggest spot in every layout.` : `${labelOf(tile)} is no longer primary.`);
}

function commit() {
  // Phone layouts are packed from the streams that are actually there, so adding or
  // removing one never leaves a blank cell behind.
  reflowPhone(ws);
  // The Live Room is a temporary surface; the wall stays in storage so a reload returns to it.
  if (!saveCurrent(ws)) toast("Couldn't save. This browser's storage may be full or turned off.");
  render();
  trackRecentGrid();
  placeDockEdge();
}

/* Recent grids: a grid that stays on screen for 10 minutes is remembered (the last ten, this
   device only). The same streams count once; later changes to that grid keep it current. */
const RECENT_GRID_AFTER = 10 * 60000;
var recentGridKey = ''; // eslint-disable-line no-var
var recentGridTimer = null; // eslint-disable-line no-var
var recentGridNoted = false; // eslint-disable-line no-var
const gridKeyOf = (workspace) => workspace.tiles.filter((tile) => tile.input && tile.place).map((tile) => tile.input).sort().join('\n');
function trackRecentGrid() {
  const key = gridKeyOf(ws);
  if (key !== recentGridKey) {
    recentGridKey = key;
    recentGridNoted = false;
    clearTimeout(recentGridTimer);
    if (!key) return;
    recentGridTimer = setTimeout(() => {
      if (gridKeyOf(ws) !== key) return;
      recentGridNoted = noteRecentGrid(fitToStreams(ws), key);
    }, RECENT_GRID_AFTER);
    return;
  }
  // Still the same streams after it was remembered: its layout and sound stay current.
  if (key && recentGridNoted) noteRecentGrid(fitToStreams(ws), key);
}

/** The streams in a remembered grid, by the names you know them by: "Sky Sports PL + CP24 + 2 more". */
function recentGridTitle(entry) {
  const names = entry.workspace.tiles.filter((tile) => tile.input && tile.place)
    .map((tile) => favoriteNameOfTile(tile) || tile.title || parseSource(tile.input).label || 'Stream');
  const shown = names.slice(0, 2).map((name) => (/[a-z]/.test(name) ? name : titleCase(name)));
  return names.length > 2 ? `${shown.join(' + ')} + ${names.length - 2} more` : shown.join(' + ');
}

/** "Today 10:12 am", "Yesterday 9:40 pm", "Sat 3:05 pm", or "Nov 14". */
function recentGridWhen(at, now = Date.now()) {
  const day = dayKey(at);
  if (day === dayKey(now)) return `Today ${clock(at)}`;
  if (day === dayKey(now - 86400000)) return `Yesterday ${clock(at)}`;
  if (now - at < 6 * 86400000) return `${new Date(at).toLocaleDateString(undefined, { weekday: 'short' })} ${clock(at)}`;
  return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function recentGridDiagram(entry, width, height) {
  const { cols = [1], rows = [1], tiles = [] } = fitToStreams(entry.workspace);
  const slots = tiles.filter((tile) => tile.place).map((tile) => tile.place);
  return layoutDiagram({ cols, rows, slots: slots.length ? slots : [{ c: 0, r: 0, cs: cols.length, rs: rows.length }] }, width, height);
}

/** Puts a remembered grid back on screen, with Undo. */
function openRecent(entry) {
  const next = openRecentGrid(entry);
  if (!next) { toast("This grid couldn't be read."); return; }
  const previous = ws;
  ws = fitToStreams(next);
  closePopovers();
  if ($('source-dialog').open) $('source-dialog').close();
  commit();
  toast(`Opened ${recentGridTitle(entry)}.`, { label: 'Undo', run() { ws = previous; commit(); } });
}

/**
 * A remembered grid as a picture: its real arrangement, each box showing that stream's own art
 * (channel logo, poster, YouTube thumbnail, account photo: what its favorite card shows). A screen
 * capture isn't possible: browsers don't let a page photograph other sites' players.
 */
function recentGridPicture(entry, big = false) {
  const { cols = [1], rows = [1], tiles = [] } = fitToStreams(entry.workspace);
  const favorites = listFavorites();
  const grid = el('span', { class: `rg-picture${big ? ' is-big' : ''}`, style: `grid-template-columns:${cols.map((track) => `${track}fr`).join(' ')};grid-template-rows:${rows.map((track) => `${track}fr`).join(' ')}` });
  for (const tile of tiles.filter((item) => item.input && item.place)) {
    const { c, r, cs = 1, rs = 1 } = tile.place;
    const favorite = favorites.find((item) => item.input === tile.input);
    const item = favorite ?? { input: tile.input, name: tile.title || parseSource(tile.input).label || 'Stream', group: '' };
    const art = favoriteArt(item, parseSource(tile.input), true);
    // A box with no picture shows the stream's name, like the Add stream cards.
    art.classList.add('rg-cell-art');
    grid.append(el('span', { class: 'rg-cell', style: `grid-column:${c + 1} / span ${cs};grid-row:${r + 1} / span ${rs}` }, art));
  }
  return el('span', { class: `rg-art${big ? ' is-big' : ''}` }, grid);
}

/** Recent grids as home screen cards: the layout's shape, the streams, when. */
function recentGridItems() {
  return listRecentGrids().sort((a, b) => b.at - a.at).map((entry) => ({
    key: `rg:${entry.key}`,
    label: 'Recent grid',
    title: recentGridTitle(entry),
    meta: `${savedSummary(entry)} · ${recentGridWhen(entry.at)}`,
    cardMeta: recentGridWhen(entry.at),
    desc: entry.workspace.tiles.filter((tile) => tile.input && tile.place).map((tile) => titleCase(favoriteNameOfTile(tile) || tile.title || parseSource(tile.input).label || 'Stream')).join(' · '),
    art: () => recentGridPicture(entry),
    layer: () => el('div', { class: 'rg-hero' }, recentGridPicture(entry, true)),
    playLabel: 'Open this grid',
    forget: () => forgetRecentGrid(entry.key),
    forgetFrom: 'Recent grids',
    play: () => openRecent(entry),
  }));
}

/** Turns a remembered grid into a named saved layout (named after its streams; rename it in Saved layouts). */
function saveRecent(entry) {
  const next = openRecentGrid(entry);
  if (!next) return;
  let name = recentGridTitle(entry).slice(0, 60);
  for (let number = 2; findSaved(name) && number < 50; number++) name = `${recentGridTitle(entry).slice(0, 55)} ${number}`;
  if (!saveNamed(name, fitToStreams(next))) { toast(STORAGE_FULL); return; }
  refreshSaved();
  toast(`Saved as ${name}. Rename it in Saved layouts.`);
}

/** Recent grids as rows (the MULTIGRID drop-down and the phone's Layouts tab). */
function recentGridRows(limit) {
  const list = listRecentGrids().sort((a, b) => b.at - a.at).slice(0, limit);
  if (!list.length) return null;
  return el('div', { class: 'rg-block' },
    el('p', { class: 'sdrop-head', textContent: 'Recent grids' }),
    el('ul', { class: 'sdrop-list rg-list' }, ...list.map((entry) => el('li', { class: 'rg-item' },
      el('button', { type: 'button', class: 'sdrop-row', title: `Open ${recentGridTitle(entry)}`, on: { click: () => openRecent(entry) } },
        el('span', { class: 'sdrop-shape' }, recentGridDiagram(entry, 40, 26)),
        el('span', { class: 'sdrop-text' }, el('b', { textContent: recentGridTitle(entry) }), el('small', { textContent: recentGridWhen(entry.at) }))),
      iconButton('saved', 'Save as a layout', () => saveRecent(entry))))));
}

/* ---------- Drawing the top bar ---------- */

function render() {
  // The old "Paste a stream to begin" page is retired: with nothing on screen, the MULTIGRID
  // background shows instead (Add stream is always in the top bar).
  const showWelcome = false;
  $('welcome').hidden = !showWelcome;
  $('grid').hidden = showWelcome;
  const emptyWall = !showWelcome && streamCount(ws) === 0;
  // An empty wall shows Home by itself, unless the Vertical Room is playing beside it.
  const showHome = !showWelcome && (homeOpen || (emptyWall && !liveWs && !onPhoneScreen()));
  // The laptop's empty screen plays MULTIGRID's opening sound as the wordmark draws together.
  if (emptyWall && !$('stage').classList.contains('is-empty-wall') && !onPhoneScreen()) playSting();
  $('stage').classList.toggle('is-empty-wall', emptyWall);
  // The top bar goes the same black as the splash and home screen, so it's one black screen.
  document.body.classList.toggle('is-wall', showHome);
  syncHome(showHome);
  if (moveVerticalTilesToRoom()) renderLivePanel();
  $('stage').style.alignItems = '';
  if (showWelcome) renderFavorites($('welcome-favorites'), () => ({ mode: 'add' }));
  grid.render(ws);
  syncDockButtons();

  const custom = ws.presetId === 'custom';
  const preset = presetById(ws.presetId) ?? presetById('equal');
  $('layout-name').textContent = ws.room ? 'Event Room' : custom ? 'Custom' : preset.name;
  const current = ws.started ? currentDiagram() : presetDiagram(preset);
  $('layout-icon').replaceChildren(layoutDiagram(grid.isStacked ? PHONE_STACK : current, 18, 13));
  $('layout-button').title = ws.room ? 'Event Room' : 'Choose a layout';

  const homeButton = $('home-button');
  const hasStreams = streamCount(ws) > 0;
  homeButton.hidden = onPhoneScreen() ? false : !hasStreams;
  homeButton.title = homeOpen ? 'Back to streams' : 'Home';
  homeButton.setAttribute('aria-label', homeButton.title);
  homeButton.querySelector('.home-icon').hidden = homeOpen;
  homeButton.querySelector('.streams-icon').hidden = !homeOpen;
  homeButton.querySelector('.bar-button-text').textContent = homeOpen ? 'Streams' : 'Home';
  const homeSub = homeButton.querySelector('.home-sub');
  if (homeSub) homeSub.textContent = homeOpen ? 'Streams' : 'Home';
  const full = streamCount(ws) >= MAX_STREAMS;
  $('add-button').disabled = full;
  $('add-button').title = full ? `${MAX_STREAMS} streams is the most a workspace can hold` : 'Add stream';
  $('add-button').setAttribute('aria-label', 'Add stream');

  const hidden = hiddenTiles(ws).length;
  $('hidden-button').hidden = hidden === 0;
  $('hidden-button').textContent = `${hidden} hidden`;
  if (hidden === 0 && $('hidden-menu') && !$('hidden-menu').hidden) closePopovers();

  renderSound();
  paintRoom();
  fitTvTiles();
}

function currentDiagram() {
  return { cols: ws.cols, rows: ws.rows, slots: ws.tiles.filter(isVisible).map((tile) => tile.place) };
}

/** Portrait phones stack their tiles, so the top-bar icon shows a stack, not the saved grid. */
const PHONE_STACK = {
  cols: [1],
  rows: [1, 1, 1],
  slots: [{ c: 0, r: 0, cs: 1, rs: 1 }, { c: 0, r: 1, cs: 1, rs: 1 }, { c: 0, r: 2, cs: 1, rs: 1 }],
};

function muteableTiles() {
  return ws.tiles.filter((tile) => isVisible(tile) && isStream(tile) && grid.viewFor(tile.id)?.player?.canMute);
}

function renderSound() {
  const button = $('mixer-button');
  const streams = ws.tiles.filter((tile) => isStream(tile) && isVisible(tile) && parseSource(tile.input).kind !== 'note');
  button.hidden = !streams.length && !audioDock;
  const anyAudible = muteableTiles().some((tile) => !tile.muted)
    || podcastAssignedSound()
    || Boolean(audioDock && !audioDock.paused && !audioDock.muted);
  const open = isMixerOpen();
  const label = document.body.classList.contains('is-phone') ? 'Sound' : open ? 'Close sound mixer' : 'Open sound mixer';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-expanded', String(open));
  // On a phone a small "Sound" sits under the speaker, like the tab labels at the bottom.
  button.replaceChildren(icon(anyAudible ? 'sound' : 'muted'), el('span', { class: 'bar-sub', aria: { hidden: 'true' }, textContent: 'Sound' }));

  const playing = streams.filter((tile) => grid.viewFor(tile.id)?.player && !grid.viewFor(tile.id).player.silent);
  const roomPlaying = (liveWs?.tiles ?? []).filter((tile) => tile.input && isVisible(tile) && liveGrid.viewFor(tile.id)?.player);
  mixer.render(open ? [...playing, ...roomPlaying] : []);
  const insetCount = document.querySelectorAll('.grid.is-pip .tile.is-pip-inset').length;
  const onPhone = document.body.classList.contains('is-phone');
  mixerSwap.hidden = insetCount !== 1 || onPhone;
  markMixerSwaps(insetCount > 1 && !onPhone);
  if (!$('sound-menu').hidden && !soundSliding) buildSoundMenu();
  syncTicker(playing.length > 0);
  remoteSync();
  renderPhoneBar();
}

/** The phone's always-on stream bar: who's on, switch channel, play/pause and sound. */
function renderPhoneBar() {
  const bar = $('phone-bar');
  const onPhone = document.body.classList.contains('is-phone');
  let tile = tunedTile();
  let view = tile ? grid.viewFor(tile.id) : null;
  // A broken tile shouldn't take the controls away from a working one.
  if (tile && !view?.player) {
    const working = ws.tiles.find((item) => isVisible(item) && isStream(item) && grid.viewFor(item.id)?.player);
    if (working) { tile = working; view = grid.viewFor(working.id); tunedId = working.id; }
  }
  const show = onPhone && Boolean(tile) && Boolean(view?.player);
  bar.hidden = !show;
  document.body.classList.toggle('has-phonebar', show);
  if (!show) return;
  const name = labelOf(tile);
  const media = view.player?.el instanceof HTMLMediaElement ? view.player.el : null;
  const paused = media ? media.paused : Boolean(view.paused);
  // What's on, from the same card as the laptop's hover: the logo, then the show or the score,
  // then LIVE with the time left or the clock. Same height as ever: two lines beside the logo.
  const data = streamCard({ input: tile.input, name, event: tile.event, player: view.player.info?.() ?? null, phone: true });
  const card = data?.card;
  const artSlot = $('phone-bar-art');
  // The picture is drawn once per stream (redrawing it would flicker); a game shows no logo.
  const wantArt = Boolean(data) && !card?.score;
  if (artSlot.dataset.for !== tile.input || (wantArt && !artSlot.firstElementChild)) {
    artSlot.dataset.for = tile.input;
    artSlot.replaceChildren(...(wantArt ? [data.art()] : []));
  }
  if (!wantArt && artSlot.firstElementChild) artSlot.replaceChildren();
  artSlot.hidden = !artSlot.firstElementChild;
  let title = name;
  const phoneKind = parseSource(tile.input).kind;
  let sub = phoneKind === 'tiktokprofile' ? 'Latest videos' : phoneKind === 'youtubechannel' ? '' : 'Playing';
  if (card?.score) {
    title = card.score.order.map((key) => `${card.score[key].name}${card.score[key].score !== '' ? ` ${card.score[key].score}` : ''}`).join('   ');
    sub = card.score.clock;
  } else if (card?.title && card.title !== name) {
    title = card.title;
    sub = card.lines[0] || name;
  } else if (card?.lines?.length) {
    sub = card.lines[card.lines.length - 1];
  }
  if (paused) sub = 'Paused';
  $('phone-bar-title').textContent = title;
  $('phone-bar-sub').replaceChildren(...[card?.live && !paused ? el('span', { class: 'ti-live', textContent: 'LIVE' }) : null, sub].filter(Boolean));
  $('phone-bar-name').title = `Options for ${name}`;
  $('phone-bar-name').setAttribute('aria-label', `Options for ${name}`);
  const play = $('phone-bar-play');
  const canPause = Boolean(view.player.canPause);
  play.hidden = !canPause;
  if (canPause) {
    const label = paused ? 'Play' : 'Pause';
    play.replaceChildren(icon(paused ? 'play' : 'pause'));
    play.title = label;
    play.setAttribute('aria-label', label);
  }
  const mute = $('phone-bar-mute');
  const canMute = Boolean(view.player.canMute);
  mute.hidden = !canMute;
  if (canMute) {
    const label = tile.muted ? 'Unmute' : 'Mute';
    mute.replaceChildren(icon(tile.muted ? 'muted' : 'sound'));
    mute.title = label;
    mute.setAttribute('aria-label', label);
    mute.classList.toggle('is-on', !tile.muted);
  }
}

/* ---------- Sound ---------- */

/**
 * Chrome only lets a page auto-play unmuted after the user has interacted. Tiles that were
 * saved with sound start muted so they can play, and get their sound back on the first click.
 */
function prepareAutoplaySound() {
  let active = true;
  try { active = navigator.userActivation?.hasBeenActive === true; } catch { active = true; }
  if (active) return;
  for (const tile of ws.tiles) {
    if (!isStream(tile) || tile.muted) continue;
    pendingSound.add(tile.id);
    tile.muted = true;
  }
  if (!pendingSound.size) return;
  const onKey = (event) => {
    if (event.key === 'Enter' || event.key === ' ') restore(event);
  };
  const restore = (event) => {
    document.removeEventListener('click', restore);
    document.removeEventListener('keydown', onKey);
    if (!pendingSound.size) return;
    const control = event.target instanceof Element ? event.target.closest('button, input, [role="slider"]') : null;
    const label = `${control?.getAttribute('aria-label') || ''} ${control?.getAttribute('title') || ''}`;
    // A sound control is a deliberate choice; don't undo it.
    if (control && (control.closest('.podcast-dock') || control.type === 'range' || /^(unmute|mute|turn sound|volume)/i.test(label.trim()))) {
      pendingSound.clear();
      return;
    }
    // If another stream already has sound, don't fight it under One sound.
    if (isOneSound() && muteableTiles().some((tile) => !tile.muted)) {
      pendingSound.clear();
      return;
    }
    let restored = false;
    for (const id of pendingSound) {
      const tile = tileById(id);
      if (!tile || !tile.muted || !isVisible(tile)) continue;
      tile.muted = false;
      const view = grid.viewFor(id);
      view?.setMuted(false);
      view?.syncControls();
      restored = true;
      if (isOneSound()) break;
    }
    pendingSound.clear();
    if (restored) {
      mutePodcastForStream();
      muteAudioDockForStream();
      commit();
    }
  };
  document.addEventListener('click', restore);
  document.addEventListener('keydown', onKey);
}

/** A podcast counts as sound in One sound, just like a tile. */
const podcastAssignedSound = () => Boolean(podcastState && !podcastState.muted);
const podcastHasSound = () => Boolean(podcastState && podcastAudio && !podcastAudio.paused && !podcastAudio.muted);

function setPodcastMuted(muted) {
  if (!podcastState || !podcastAudio || podcastState.muted === muted) return false;
  podcastState.muted = muted;
  podcastAudio.muted = muted;
  savePodcastStore();
  updatePodcastDock();
  renderSound();
  return true;
}

function mutePodcastForStream() {
  if (!isOneSound() || !podcastHasSound()) return false;
  return setPodcastMuted(true);
}

function muteAudioDockForStream() {
  if (!isOneSound() || !audioDock || audioDock.muted) return false;
  return setAudioDockMuted(true);
}

function muteStreamsForPodcast() {
  if (!isOneSound() || !podcastHasSound()) return false;
  let changed = false;
  for (const tile of muteableTiles()) {
    if (tile.muted) continue;
    tile.muted = true;
    const view = grid.viewFor(tile.id);
    view?.setMuted(true);
    view?.syncControls();
    changed = true;
  }
  if (changed) commit();
  return changed;
}

/** With One sound on, the stream just given sound is the only one with it. */
function muteOthers(id) {
  if (!isOneSound()) return;
  for (const other of muteableTiles()) {
    if (other.id === id || other.muted) continue;
    other.muted = true;
    const view = grid.viewFor(other.id);
    view?.setMuted(true);
    view?.syncControls();
  }
  mutePodcastForStream();
  muteAudioDockForStream();
}

/* RedZone (laptop): with several games on the grid, the game with the biggest moment right now
   gets the big slot and the sound, from ESPN's live scoreboards every 15 seconds. The rules are
   in redzone.js. Clicking a tile yourself pauses it for 5 minutes. Switching it off puts the
   layout, the primary tile and the sound back as they were. */
const REDZONE_KEY = 'multigrid.redzone.v1';
const BIG_SLOT_PRESETS = new Set(['featured', 'focus', 'trio', 'overtwo', 'duo', 'pinwheel', 'phoneBottom', 'phoneSide', 'pip', 'pip2', 'pip3']);
const ESPN_SITE = 'https://site.api.espn.com/apis/site/v2/sports';
var rz = { timer: null, big: null, pausedUntil: 0, history: new Map() }; // eslint-disable-line no-var
const readRedZone = () => { try { return JSON.parse(localStorage.getItem(REDZONE_KEY) || '{}') || {}; } catch { return {}; } };
const writeRedZone = (value) => { try { localStorage.setItem(REDZONE_KEY, JSON.stringify(value)); } catch { /* not remembered */ } };
function isRedZoneOn() { return readRedZone().on === true && !onPhoneScreen(); }
const gameTiles = () => ws.tiles.filter((tile) => isStream(tile) && isVisible(tile) && tile.event?.label);

function toggleRedZone() {
  if (isRedZoneOn()) {
    const { before } = readRedZone();
    writeRedZone({ on: false });
    stopRedZone();
    if (before) {
      if (before.presetId && before.presetId !== ws.presetId) { forgetPrevious(ws); applyPreset(ws, before.presetId); }
      for (const tile of ws.tiles) tile.primary = false;
      if (before.primary && tileById(before.primary)) setPrimary(ws, before.primary, true);
      for (const tile of muteableTiles()) {
        if (!(tile.id in (before.muted ?? {}))) continue;
        tile.muted = before.muted[tile.id];
        grid.viewFor(tile.id)?.setMuted(tile.muted);
      }
      commit();
    }
    toast('RedZone off. Your layout and sound are back.');
    return;
  }
  if (gameTiles().length < 2) {
    toast('RedZone needs at least two games on the grid. Open games from Sports or Search, or tag a tile with Fix stream.');
    return;
  }
  const before = { presetId: ws.presetId, primary: primaryTile(ws)?.id ?? null, muted: Object.fromEntries(muteableTiles().map((tile) => [tile.id, Boolean(tile.muted)])) };
  writeRedZone({ on: true, before });
  // A layout with one big slot that fits the streams without empty boxes.
  if (!BIG_SLOT_PRESETS.has(ws.presetId)) {
    const count = ws.tiles.filter((tile) => isStream(tile) && isVisible(tile)).length;
    forgetPrevious(ws);
    applyPreset(ws, count <= 2 ? 'pip' : count === 3 ? 'trio' : count === 4 ? 'focus' : 'featured');
    commit();
  }
  toast('RedZone on: the biggest moment gets the big screen and the sound.');
  startRedZone();
}

function startRedZone() {
  clearInterval(rz.timer);
  rz.big = primaryTile(ws) ? { id: primaryTile(ws).id, since: Date.now() } : null;
  rz.timer = setInterval(redZoneTick, 15_000);
  redZoneTick();
}

function stopRedZone() {
  clearInterval(rz.timer);
  rz.timer = null;
  rz.big = null;
  rz.pausedUntil = 0;
  for (const tile of ws.tiles) grid.viewFor(tile.id)?.setCornerTag?.('');
}

async function redZoneTick() {
  if (!isRedZoneOn()) { stopRedZone(); return; }
  // The first look waits for today's games, so RedZone acts at once rather than 15 seconds later.
  if (!tileScores.length) {
    tileScores = await todaysGames().then((groups) => (groups ?? []).flatMap((group) => group.games ?? [])).catch(() => []);
    tileScoresAt = Date.now();
  }
  const now = Date.now();
  const tiles = gameTiles().map((tile) => ({ tile, match: espnMatchFor(tile.event) })).filter((item) => item.match);
  const paths = [...new Set(tiles.map((item) => item.match.sport))];
  const boards = new Map(await Promise.all(paths.map((path) => fetch(`${ESPN_SITE}/${path}/scoreboard`, { cache: 'no-store' })
    .then((answer) => (answer.ok ? answer.json() : null)).catch(() => null).then((board) => [path, board]))));
  if (!isRedZoneOn()) return;
  const candidates = tiles.map(({ tile, match }) => {
    const event = boards.get(match.sport)?.events?.find((item) => String(item.id) === String(match.id));
    if (!event) return { id: tile.id, moment: null, kind: parseSource(tile.input).kind };
    const game = liveGame(event, match.sport);
    const history = rz.history.get(game.id) ?? [];
    const moment = momentOf(game, history, now);
    rz.history.set(game.id, noteChance(history, game, now));
    return { id: tile.id, moment, kind: parseSource(tile.input).kind };
  });
  // The reason a game is big shows in its corner (never over Twitch, which stops if covered).
  for (const item of candidates) grid.viewFor(item.id)?.setCornerTag?.(item.moment && item.kind !== 'twitch' ? item.moment.tag : '');
  if (now < rz.pausedUntil) return;
  const pick = pickBig(candidates, rz.big, now);
  if (pick) makeRedZoneBig(pick);
}

function makeRedZoneBig(id) {
  const tile = tileById(id);
  if (!tile) return;
  setPrimary(ws, id, true);
  for (const other of muteableTiles()) {
    const muted = other.id !== id;
    if (other.muted === muted) continue;
    other.muted = muted;
    if (!muted && other.volume === 0) other.volume = 50;
    grid.viewFor(other.id)?.setMuted(muted);
  }
  rz.big = { id, since: Date.now() };
  commit();
}

// Choosing a tile yourself pauses RedZone for 5 minutes.
$('grid').addEventListener('pointerdown', (event) => {
  if (!event.isTrusted || !isRedZoneOn() || !event.target.closest?.('.tile')) return;
  if (Date.now() >= rz.pausedUntil) toast('RedZone paused for 5 minutes while you choose.');
  rz.pausedUntil = Date.now() + PAUSE_MS;
}, true);

/* Pop out grid (laptop Chrome): the whole grid floats in an always-on-top window, laid out the
   same. A stream's corner speaker gives it the sound. Files, notes, box scores and Reader stories
   stay on the page (only this page can play a file). */
const GRID_POP_SKIP = new Set(['file', 'playlist', 'note', 'boxscore', 'reader']);
function popOutWholeGrid() {
  if (isGridPoppedOut()) { bringBackPopOut(); return; }
  const tracks = (list) => list.map((size) => `minmax(0, ${size}fr)`).join(' ');
  const tiles = ws.tiles.filter((tile) => isStream(tile) && isVisible(tile))
    .map((tile) => ({ tile, view: grid.viewFor(tile.id) }))
    .filter(({ tile, view }) => view?.source?.ok && !GRID_POP_SKIP.has(parseSource(tile.input).kind))
    .map(({ tile, view }) => ({
      view, name: labelOf(tile), muted: Boolean(tile.muted), volume: tile.volume ?? 100,
      area: `${tile.place.r + 1} / ${tile.place.c + 1} / span ${tile.place.rs} / span ${tile.place.cs}`,
    }));
  if (!tiles.length) { toast('Nothing here can float: files, notes and box scores stay on the page.'); return; }
  popOutGrid(tiles, {
    cols: tracks(ws.cols),
    rows: tracks(ws.rows),
    onSound(id) {
      for (const tile of ws.tiles) if (isStream(tile)) tile.muted = tile.id !== id;
      saveCurrent(ws);
    },
    onClosed() { commit(); },
  }).then(() => { if (tiles.length > 4) toast('Floating grid: drag its corner to make it bigger. It works best with up to 4 streams.'); })
    .catch(() => toast("Couldn't pop the grid out. Try again."));
}

/* X-Ray: what's on a tile, in depth. Opened by clicking a tile's hover card (laptop: a column
   beside the grid, in Game mode's place while open) or from the tile's sheet (phone). Series and
   shows from TVmaze (cast, this episode, previously on, next); TV channels add the listings;
   games get the score, win chance, scoring plays and ESPN's official clips (Replays), which play
   in a tile of their own that closes itself when the clip ends. */
var xr = { id: null, timer: null, replay: null, people: [], channelBack: null }; // eslint-disable-line no-var
const tvmazeCache = new Map(); // address → { at, value }

function tvmaze(url) {
  const kept = tvmazeCache.get(url);
  if (kept && Date.now() - kept.at < 86400000) return Promise.resolve(kept.value);
  return fetch(url).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null).then((value) => {
    tvmazeCache.set(url, { at: Date.now(), value });
    return value;
  });
}

function xrayHolder() {
  if (!onPhoneScreen()) return $('xray');
  let box = document.getElementById('xray-box');
  if (!box) {
    box = el('dialog', { id: 'xray-box', class: 'dialog tidy-box xray-box', aria: { label: 'X-Ray' } });
    box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
    box.addEventListener('close', () => closeXRay());
    document.body.append(box);
  }
  return box;
}

function openXRay(id) {
  const tile = tileById(id);
  if (!tile || !xrayAvailable(parseSource(tile.input))) return;
  if (deskOn) setDesk(false);
  closeLyrics();
  xr.id = id;
  xr.people = [];
  if (xr.channelBack?.id !== id) xr.channelBack = null;
  xr.epSeason = 0;
  clearInterval(xr.timer);
  const holder = xrayHolder();
  if (onPhoneScreen()) { if (!holder.open) openDialog(holder); } else {
    holder.hidden = false;
    $('gamebar').hidden = true;
    $('roombar').hidden = true;
  }
  drawXRay();
  // A live game keeps its score and clips current while X-Ray is open.
  xr.timer = setInterval(() => { if (xr.id && tileById(xr.id)?.event) drawXRay(); }, 60_000);
}

function closeXRay() {
  document.querySelector('#xray-box .xr-player')?.dispatchEvent(new Event('replay-done'));
  xr.id = null;
  xr.people = [];
  clearInterval(xr.timer);
  $('xray').hidden = true;
  $('xray').replaceChildren();
  const box = document.getElementById('xray-box');
  if (box?.open) box.close();
  // The room keeps the column when it is open; otherwise Game mode comes back.
  if (ws.room && !onPhoneScreen()) {
    $('gamebar').hidden = true;
    paintRoom();
    return;
  }
  $('gamebar').hidden = !(isGameOn() && !onPhoneScreen());
  if (!$('gamebar').hidden) { drawGamebar(); refreshGames(); }
}

/* ---------- Event Rooms ---------- */

const roomFeeds = () => visualOrder(ws).filter((tile) => tile.input && isStream(tile));

function roomFeedLive(tile) {
  if (!tile) return false;
  const match = tile.event ? tileMatch(tile) : null;
  if (match) return match.state === 'in';
  return Boolean(nowAndNext(labelOf(tile), parseSource(tile.input))?.current?.live);
}

function roomEventMeta(room) {
  if (room.notLive) return 'Not live · saved feeds';
  if (room.kind === 'game') {
    const match = espnMatchFor({ label: room.label, starts: room.starts });
    if (match) {
      const score = `${match.home.abbreviation || match.home.name} ${match.home.score}–${match.away.score} ${match.away.abbreviation || match.away.name}`;
      return [score, match.state === 'in' ? shortClock(match.detail) || match.detail : match.detail].filter(Boolean).join(' · ');
    }
    if (room.starts > Date.now()) return `Starts ${clock(room.starts)}`;
    return room.starts && Date.now() - room.starts > 4 * 3600000 ? 'Ended' : 'Live';
  }
  if (room.starts > Date.now()) return `Starts ${clock(room.starts)}`;
  if (room.ends > Date.now()) return `On now · until ${clock(room.ends)}`;
  return 'Ended';
}

function paintRoom() {
  const bar = $('roombar');
  const room = ws.room;
  if (!bar) return;
  bar.setAttribute('aria-label', 'Event Room');
  if (!room || homeOpen || onPhoneScreen() || xr.id || deskOn) { bar.hidden = true; return; }
  const feeds = roomFeeds();
  const main = feeds.find((tile) => tile.primary) || feeds[0] || null;
  const head = el('div', { class: 'gamebar-head roombar-head' },
    el('span', { class: 'gamebar-title', textContent: 'Event Room' }),
    iconButton('close', 'Close Event Room', () => exitRoom()));
  const body = el('div', { class: 'roombar-body' },
    el('div', { class: 'room-event' },
      el('p', { class: 'room-kicker', textContent: room.kind === 'game' ? 'Game' : room.starts > Date.now() ? 'Next' : 'On now' }),
      el('h2', { class: 'room-title', textContent: room.label }),
      el('p', { class: 'room-meta', textContent: roomEventMeta(room) }),
      el('p', { class: 'room-count', textContent: `${feeds.length} ${feeds.length === 1 ? 'feed' : 'feeds'}${main ? ` · Main: ${labelOf(main)}` : ''}` })),
    el('ul', { class: 'room-feeds' }, ...feeds.map((tile) => {
      const active = main?.id === tile.id;
      return el('li', {}, el('button', {
        type: 'button',
        class: `room-feed${active ? ' is-main' : ''}`,
        title: `Make ${labelOf(tile)} main`,
        on: { click: () => roomMain(tile.id) },
      },
      el('span', { class: `room-dot${roomFeedLive(tile) ? ' is-live' : ''}`, aria: { hidden: 'true' } }),
      el('span', { class: 'room-feed-text' },
        el('b', { textContent: labelOf(tile) }),
        el('small', { textContent: active ? 'Main · Sound' : tile.muted ? 'Muted' : 'Sound' })),
      active ? icon('crown', 14) : !tile.muted ? icon('sound', 14) : null));
    })),
    el('div', { class: 'room-actions' },
      el('button', { type: 'button', class: 'room-action', on: { click: () => retuneRoom() } }, icon('refresh', 14), el('span', { textContent: 'Re-tune' })),
      el('button', {
        type: 'button', class: 'room-action', disabled: feeds.length >= 4,
        title: feeds.length >= 4 ? 'A room holds four feeds' : 'Add a feed',
        on: { click: () => addRoomFeed() },
      }, icon('plus', 14), el('span', { textContent: 'Add feed' })),
      el('button', { type: 'button', class: 'room-action is-quiet', on: { click: () => exitRoom() } }, icon('back', 14), el('span', { textContent: 'Exit room' }))),
    el('p', { class: 'room-note', textContent: room.notLive ? 'The event is not live. These are the saved feeds.' : 'Click a feed to make it main and give it the sound.' }));
  bar.replaceChildren(head, body);
  bar.hidden = false;
  $('gamebar').hidden = true;
  $('xray').hidden = true;
}

function roomMain(id) {
  const tile = tileById(id);
  if (!tile || !isStream(tile)) return;
  setPrimary(ws, id);
  for (const other of roomFeeds()) {
    const muted = other.id !== id;
    if (other.muted === muted) continue;
    other.muted = muted;
    const view = grid.viewFor(other.id);
    view?.setMuted(muted);
    view?.syncControls();
  }
  mutePodcastForStream();
  commit();
  saveRoomNow();
}

function addRoomFeed() {
  if (!ws.room) return;
  if (roomFeeds().length >= 4) { toast('A room holds four feeds.'); return; }
  closePopovers();
  openSourceDialog({ mode: 'add' });
}

function saveRoomNow({ create = false } = {}) {
  const room = ws.room;
  if (!room) return false;
  const existing = listSaved().find((item) => item.workspace.room?.key === room.key);
  // Opening a room creates its saved layout. Later updates only refresh an existing one,
  // so deleting the saved room cannot be undone by the next retune/mute/feed click.
  if (!existing && !create) return false;
  return saveNamed(existing?.name || roomName(room), fitToStreams(ws));
}

/** Open an already-built room. Coverage and the tile menu share this. */
function openRoom(room) {
  if (!room) return false;
  roomToken += 1;
  if (deskOn) setDesk(false);
  if ($('guide-dialog').open) $('guide-dialog').close();
  closePopovers();
  if (xr.id) closeXRay();
  roomReturn = JSON.parse(JSON.stringify(ws));
  ws = workspaceForRoom(room);
  commit();
  const saved = saveRoomNow({ create: true });
  toast(saved ? 'Event Room opened.' : "Event Room opened, but this browser couldn't save it.", { label: 'Undo', run() { exitRoom(); } });
  return true;
}

async function openEventRoom(id) {
  const tile = tileById(id);
  if (!tile) return;
  const input = tile.input;
  const token = ++roomToken;
  const data = await loadGameData().catch(() => null);
  if (!data) { toast("Couldn't read the feeds right now."); return; }
  const current = tileById(id);
  if (token !== roomToken || !current || current.input !== input) return;
  const name = favoriteName(current.input) || current.title || labelOf(current);
  const room = roomForTile({
    name, input: current.input, title: current.title || '', event: current.event,
    tiles: ws.tiles, favorites: listFavorites(), data,
  });
  if (!room) {
    toast('No other feeds found for this event. Add another feed to the wall, then try again.');
    return;
  }
  openRoom(room);
}

function exitRoom() {
  if (!ws.room) return;
  roomToken += 1;
  const back = roomReturn;
  roomReturn = null;
  if (back) ws = back;
  else delete ws.room;
  commit();
  toast(back ? 'Back to your wall.' : 'Room closed.');
}

/* ---------- Live Room: a vertical rail beside the wall ---------- */

function liveRoomFeed(input, name = '', reels = false) {
  const source = parseSource(input);
  // The Vertical Room (notes/plans/vertical-room.md): TikTok of every kind, Shorts, Bluesky and Reels, not just lives.
  if (!isVerticalRoomSource(source, { reels })) return null;
  return {
    input,
    name: name || favoriteName(input) || source.label || (source.tiktoklive ? `@${source.tiktoklive.username}` : ''),
    ...(reels ? { reels: true } : {}),
  };
}

const VERTICAL_ROOM_KEY = 'multigrid.verticalroom.v1';
/** The room is kept so a reload brings it back (laptop). */
function saveVerticalRoom() {
  try {
    const saved = liveWs ? roomSnapshot(liveWs) : null;
    if (saved) localStorage.setItem(VERTICAL_ROOM_KEY, JSON.stringify(saved));
    else localStorage.removeItem(VERTICAL_ROOM_KEY);
  } catch { /* not kept */ }
}
function restoreVerticalRoom() {
  if (onPhoneScreen() || liveWs) return;
  try { liveWs = roomFromSnapshot(JSON.parse(localStorage.getItem(VERTICAL_ROOM_KEY) || 'null')); } catch { liveWs = null; }
}
/** TikTok and Reels never sit in a wall tile on the laptop: any that are there (an older saved layout, a synced
 *  workspace) move into the Vertical Room. */
function moveVerticalTilesToRoom() {
  if (onPhoneScreen()) return false;
  const moving = ws.tiles.filter((tile) => tile.input && isVerticalRoomSource(parseSource(tile.input), { reels: tile.reels === true }));
  if (!moving.length) return false;
  for (const tile of moving) {
    const feed = liveRoomFeed(tile.input, tile.title || '', tile.reels === true);
    removeTile(ws, tile.id);
    if (!feed) continue;
    if (!liveWs) liveWs = workspaceForLiveRoom([feed], 'single');
    else if (!liveWs.tiles.some((other) => other.input === feed.input)) addLiveRoomFeed(liveWs, feed);
  }
  saveCurrent(ws);
  return true;
}

function labelOfLiveTile(id) {
  const tile = liveWs?.tiles.find((candidate) => candidate.id === id);
  if (!tile?.input) return '';
  return favoriteName(tile.input) || tile.title || parseSource(tile.input).label || 'TikTok LIVE';
}

function paintLivePanel() {
  const panel = $('live-room');
  if (!panel) return;
  if (!liveWs) {
    panel.hidden = true;
    document.body.classList.remove('has-live-room');
    return;
  }
  panel.hidden = false;
  document.body.classList.toggle('has-live-room', !panel.classList.contains('is-under-home'));
}

/** The rail is only as wide as the lives need at the full stage height; no chrome reserves space. */
function sizeLivePanel() {
  if (!liveWs) return;
  const stage = $('live-room-stage');
  if (!stage) return;
  const strip = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--strip')) || 26;
  const rows = liveWs.rows.length || 1;
  const cols = liveWs.cols.length || 1;
  const bodyHeight = Math.max(1, (stage.clientHeight - rows * strip) / rows);
  const natural = Math.ceil(bodyHeight * (9 / 16) * cols + 2);
  const cap = Math.round(window.innerWidth * 0.62);
  const width = Math.max(160, Math.min(natural, cap));
  $('live-room').style.width = `${width}px`;
  requestAnimationFrame(() => {
    liveGrid.fit();
    grid.fit();
  });
}

function renderLivePanel() {
  const panel = $('live-room');
  if (!panel) return;
  if (!liveWs) {
    panel.hidden = true;
    document.body.classList.remove('has-live-room');
    liveGrid.clear();
    grid.fit();
    return;
  }
  panel.hidden = false;
  document.body.classList.toggle('has-live-room', !panel.classList.contains('is-under-home'));
  liveGrid.render(liveWs);
  saveVerticalRoom();
  syncDockButtons();
  renderSound();
  paintLivePanel();
  requestAnimationFrame(() => {
    liveGrid.fit();
    sizeLivePanel();
  });
}

function liveRoomLayoutRow() {
  if (!liveWs) return null;
  const current = liveRoomLayout(liveWs.liveRoom?.presetId).id;
  const row = el('div', { class: 'live-room-formats', role: 'group', aria: { label: 'Live Room layout' } });
  for (const item of LIVE_ROOM_LAYOUTS) {
    const preset = presetById(item.id);
    row.append(el('button', {
      type: 'button',
      class: `live-room-format${current === item.id ? ' is-on' : ''}`,
      title: `${item.label} layout`,
      aria: { label: `${item.label} layout`, pressed: String(current === item.id) },
      on: {
        click() {
          chooseLiveRoomLayout(item.id);
          // Whichever menu showed the formats (Live, TikTok or Reels) redraws with the new one marked.
          if (!$('tiktok-menu').hidden) buildTikTokMenu();
          else if (!$('reels-menu').hidden) buildReelsMenu();
          else buildLiveMenu();
        },
      },
    }, layoutDiagram(presetDiagram(preset), 26, 17)));
  }
  row.append(el('button', {
    type: 'button',
    class: 'live-room-format is-close',
    title: 'Close Vertical Room',
    aria: { label: 'Close Vertical Room' },
    on: { click: () => closeLivePanel() },
  }, icon('close', 15)));
  return row;
}

function openLiveRoom(input, name = '', reels = false) {
  const feed = liveRoomFeed(input, name, reels);
  if (!feed) return false;
  liveRoomAddMode = false;
  if (liveWs) return Boolean(addLiveToRoom(input, name, reels));
  if (onPhoneScreen()) {
    toast('The Live Room is for the laptop. Add a live to the wall on the phone.');
    return false;
  }
  if (deskOn) setDesk(false);
  if (xr.id) closeXRay();
  closePopovers();
  homeOpen = false;
  liveWs = workspaceForLiveRoom([feed], 'single');
  liveTab = 'tiktok';
  render();
  renderLivePanel();
  toast('Vertical Room open.', { label: 'Close', run: closeLivePanel });
  return true;
}

function closeLivePanel() {
  if (!liveWs) return;
  liveWs = null;
  liveRoomAddMode = false;
  $('live-room').hidden = true;
  // With the wall empty too, Home comes back.
  requestAnimationFrame(() => render());
  $('live-room').style.width = '';
  document.body.classList.remove('has-live-room');
  liveGrid.clear();
  closePopovers();
  grid.fit();
  saveVerticalRoom();
  toast('Vertical Room closed.');
}

/** Kept for anything that still calls the old room name. */
function addLiveToRoom(input, name = '', reels = false) {
  if (!liveWs) {
    openLiveRoom(input, name, reels);
    return liveWs?.tiles.find((tile) => tile.input === input)?.id || '';
  }
  const feed = liveRoomFeed(input, name, reels);
  if (!feed) return '';
  const existing = liveWs.tiles.find((tile) => tile.input === feed.input);
  if (existing) {
    replaceLiveRoomMain(liveWs, feed);
    closePopovers();
    renderLivePanel();
    return existing.id;
  }
  const id = addLiveRoomFeed(liveWs, feed);
  if (!id) {
    toast('The Vertical Room holds four. Remove one first.');
    return '';
  }
  closePopovers();
  renderLivePanel();
  return id;
}

function replaceLiveInRoom(input, name = '', reels = false) {
  if (!liveWs) {
    openLiveRoom(input, name, reels);
    return liveWs?.tiles.find((tile) => tile.input === input)?.id || '';
  }
  const feed = liveRoomFeed(input, name, reels);
  if (!feed) return '';
  const id = replaceLiveRoomMain(liveWs, feed);
  if (!id) return '';
  closePopovers();
  renderLivePanel();
  return id;
}

function removeLivePanelTile(id) {
  if (!liveWs) return;
  removeTile(liveWs, id);
  if (!liveWs.tiles.some((tile) => tile.input)) {
    closeLivePanel();
    return;
  }
  if (!liveWs.tiles.some((tile) => tile.input && tile.primary)) {
    const next = liveWs.tiles.find((tile) => tile.input && isVisible(tile));
    if (next) mainLiveRoomTile(liveWs, next.id);
  }
  renderLivePanel();
}

function toggleLivePanelMute(id) {
  const tile = liveWs?.tiles.find((candidate) => candidate.id === id);
  if (!tile) return;
  tile.muted = !tile.muted;
  if (!tile.muted) {
    if (!tile.volume) tile.volume = 50;
    for (const other of liveWs.tiles) {
      if (other === tile || !other.input) continue;
      other.muted = true;
      const view = liveGrid.viewFor(other.id);
      view?.setMuted(true);
      view?.syncControls();
    }
    // One sound (default on) also quietens the wall while this live has the sound.
    muteOthers(tile.id);
    commit();
  }
  const view = liveGrid.viewFor(tile.id);
  view?.setMuted(tile.muted);
  view?.setVolume?.(tile.volume);
  view?.syncControls();
}

function openLiveRoomPicker() {
  if (!liveWs) return;
  if (liveWs.tiles.filter((tile) => tile.input).length >= LIVE_ROOM_MAX) {
    toast('The Vertical Room holds four. Remove one first.');
    return;
  }
  closePopovers();
  liveRoomAddMode = true;
  liveTab = 'tiktok';
  togglePopover($('live-button'), $('live-menu'), buildLiveMenu);
}

function chooseLiveRoomLayout(id) {
  if (!liveWs) return;
  applyLiveRoomLayout(liveWs, id);
  renderLivePanel();
  const hidden = hiddenTiles(liveWs).length;
  if (hidden) toast(`${hidden} ${hidden === 1 ? 'is' : 'are'} hidden by this layout. Choose 2 × 2 to show them.`);
}

async function retuneRoom({ silent = false } = {}) {
  const room = ws.room;
  if (!room) return;
  const token = ++roomToken;
  const data = await loadGameData().catch(() => null);
  if (!data) { if (!silent) toast("Couldn't read the feeds right now."); return; }
  if (token !== roomToken || !ws.room || ws.room.key !== room.key) return;
  const mainInput = (roomFeeds().find((tile) => tile.primary) || roomFeeds()[0])?.input || '';
  let next = null;
  if (room.kind === 'game') {
    const game = data.games.find((item) => item.key === room.key)
      || data.games.find((item) => sameGame(item, { label: room.label, starts: room.starts }));
    if (game) next = roomForGame(game, data, { favorites: listFavorites(), tiles: ws.tiles, mainInput });
  } else {
    const row = data.guide.find((item) => titleKey(item.title) === titleKey(room.label)
      && Math.abs(Number(item.start) - Number(room.starts)) < 30 * 60000);
    if (row) next = roomForShow(row, data, { favorites: listFavorites(), tiles: ws.tiles, mainInput });
  }
  if (!next) {
    ws.room = { ...room, notLive: true };
    commit();
    if (!silent) toast('No live feeds found. The saved feeds stay.');
    return;
  }
  const previousPreset = ws.presetId;
  const previousReturn = roomReturn;
  ws = workspaceForRoom(next, { presetId: previousPreset });
  roomReturn = previousReturn;
  commit();
  saveRoomNow();
  if (!silent) toast(`Room updated · ${next.label}`);
}

const xrSection = (title, ...body) => el('section', { class: 'xr-section' }, el('h3', { class: 'xr-h', textContent: title }), ...body.filter(Boolean));

/** A JustWatch neighbour as a compact X-Ray row. */
function similarRow(item) {
  const atlantic = atlanticTarget(item.title, listFavorites());
  return el('li', {}, el('button', {
    type: 'button',
    class: 'xr-similar-row',
    title: atlantic?.label || 'Open in Atlantic',
    on: { click: () => { if (atlantic) openLink(atlantic.url); } },
  },
  item.image
    ? el('img', {
      class: 'xr-similar-art', src: item.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer',
      on: { error(event) { event.currentTarget.replaceWith(el('span', { class: 'xr-similar-art is-empty' }, icon('film', 16))); } },
    })
    : el('span', { class: 'xr-similar-art is-empty' }, icon('film', 16)),
  el('span', { class: 'xr-similar-text' },
    el('b', { textContent: item.title }),
    el('small', { textContent: [item.year || '', item.kind === 'film' ? 'Film' : 'Series'].filter(Boolean).join(' · ') }),
    scoreChip(item)),
  el('span', { class: 'xr-similar-open' }, icon('open', 13), el('span', { textContent: 'Atlantic' }))));
}

/* More like this is job-built for the Series favourites, so it works without the extension and
   on the phone. The extension remains the fallback for any other show. */
var similarJobLoad = null; // eslint-disable-line no-var
function similarJobFor(title, kind = 'show') {
  if (!similarJobLoad || Date.now() - similarJobLoad.at > 3600000) {
    similarJobLoad = { at: Date.now(), data: fetch('similar.json', { cache: 'no-cache' }).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null) };
  }
  return similarJobLoad.data.then((data) => data?.[kind === 'film' ? 'films' : 'shows']?.[titleKey(title)]?.items ?? null);
}

/** Hidden until a real answer arrives, so a missing extension never leaves a gap. */
function similarSection(tile, title) {
  const list = el('ul', { class: 'xr-similar-list' });
  const section = el('section', { class: 'xr-section', style: 'display:none' },
    el('h3', { class: 'xr-h', textContent: 'More like this' }),
    el('p', { class: 'xr-similar-reason', textContent: `Because you're watching ${title}` }),
    list);
  const show = (items) => {
    if (!items?.length || xr.id !== tile.id) return;
    if (!section.isConnected) { setTimeout(() => show(items), 30); return; }
    list.replaceChildren(...items.map(similarRow));
    section.style.display = '';
  };
  (async () => {
    const job = await similarJobFor(title);
    if (job?.length) { show(job); return; }
    const items = await similarFor({ title, kind: 'show' });
    show(items);
  })().catch(() => {});
  return section;
}

async function drawXRay() {
  const id = xr.id;
  const tile = tileById(id);
  const holder = xrayHolder();
  if (!tile) { closeXRay(); return; }
  const name = labelOf(tile);
  const source = parseSource(tile.input);
  const person = xr.people.at(-1) || null;
  const head = el('div', { class: 'xr-head' },
    person ? iconButton('back', `Back to ${xr.people.at(-2)?.name || name}`, closePerson) : null,
    el('span', { class: 'xr-title', textContent: person ? person.name : 'X-Ray' }),
    xr.channelBack?.id === id ? iconButton('back', 'Back to live', backToChannel) : null,
    iconButton('close', 'Close X-Ray', closeXRay));
  const body = el('div', { class: 'xr-body' }, el('p', { class: 'xr-loading', textContent: 'Loading…' }));
  if (!holder.querySelector('.xr-body')) holder.replaceChildren(head, body);
  const streamer = (source.kind === 'twitch' && source.twitch?.type === 'channel') || source.kind === 'kick';
  const channelSource = xr.channelBack?.id === id ? xr.channelBack.source : streamer ? source : null;
  const parts = await (person ? xrayPerson(tile, person) : tile.event ? xrayGame(tile, name)
    : channelSource ? xrayChannel(tile, channelSource)
      : source.kind === 'youtube' && (source.youtube?.id || source.youtube?.list) ? xrayYouTube(tile, name, source) : xrayShow(tile, name, source)).catch(() => []);
  if (xr.id !== id || (xr.people.at(-1) || null) !== person) return;
  const scroll = holder.querySelector('.xr-body')?.scrollTop ?? 0;
  const fresh = el('div', { class: 'xr-body' }, ...(parts.length ? parts : [el('p', { class: 'xr-loading', textContent: `Nothing more is known about ${name} yet.` })]));
  // A replay playing in the sheet (phone) stays put while the rest refreshes.
  holder.replaceChildren(...[head, holder.querySelector('.xr-player'), fresh].filter(Boolean));
  fresh.scrollTop = scroll;
}

/** A Twitch or Kick channel: identity, live status, last stream and recent clips. */
async function xrayChannel(tile, source) {
  const twitch = source.kind === 'twitch';
  const channel = twitch ? String(source.twitch?.id || '') : String(source.kick?.path || '').split('/')[0];
  if (!channel) return [];
  const [status, profile, clips] = await Promise.all([
    twitch ? twitchStatus(channel) : kickStatus(channel),
    twitch ? twitchProfile(channel) : Promise.resolve(null),
    twitch ? Promise.resolve([]) : kickClips(channel),
  ]);
  const allClips = twitch ? (profile?.clips || []) : clips;
  const platform = twitch ? 'Twitch' : 'Kick';
  const displayName = profile?.name || status?.name || channel;
  const avatar = profile?.avatar || status?.logo || status?.avatar || '';
  const banner = profile?.banner || status?.banner || '';
  const bio = profile?.bio || status?.bio || '';
  const followers = profile?.followers || status?.followers || 0;
  const createdAt = profile?.createdAt || status?.createdAt || 0;
  const partner = Boolean(status?.partner || status?.verified);
  const live = Boolean(status?.live);
  const dateText = (at) => (at ? new Date(at).toLocaleDateString([], { month: 'short', day: 'numeric' }) : '');
  const meta = [
    followers ? `${viewerCount(followers)} followers` : '',
    createdAt ? `On ${platform} since ${new Date(createdAt).getFullYear()}` : '',
  ].filter(Boolean);
  const verifiedLabel = twitch ? 'Twitch Partner' : 'Verified';
  const parts = [el('div', { class: 'xr-channel-card' },
    banner ? el('img', { class: 'xr-channel-banner', src: banner, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
    el('div', { class: 'xr-hero-text' },
      el('span', { class: 'xr-kicker', textContent: `${platform}${live ? ' · Live' : ' · Channel'}` }),
      el('div', { class: 'xr-yt-channel' },
        avatar ? el('img', { class: 'xr-yt-avatar', src: avatar, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
        el('span', { class: 'xr-similar-text' },
          el('span', { class: 'xr-channel-name' },
            el('b', { class: 'xr-name', textContent: displayName }),
            partner ? el('span', { class: 'xr-channel-verified', title: verifiedLabel, aria: { label: verifiedLabel } }, icon('check', 11)) : null),
          el('small', { textContent: `@${channel}` }))),
      meta.length ? el('small', { textContent: meta.join(' · ') }) : null,
      bio ? el('p', { class: 'xr-text', textContent: bio }) : null))];
  if (status) {
    parts.push(xrSection(live ? 'Live now' : 'Channel', live
      ? el('p', { class: 'xr-text', textContent: [status.title, status.game, status.viewers ? `${viewerCount(status.viewers)} watching` : '', status.startedAt ? `Started ${clock(status.startedAt)}` : ''].filter(Boolean).join(' · ') || 'Live' })
      : el('p', { class: 'xr-text', textContent: 'Offline right now.' })));
    if (!live && status.lastStream?.title) {
      parts.push(xrSection('Last stream', el('p', { class: 'xr-text', textContent: [status.lastStream.title, dateText(status.lastStream.startedAt)].filter(Boolean).join(' · ') })));
    }
  }
  if (allClips.length) {
    parts.push(xrSection('Recent clips', el('ul', { class: 'xr-clips' }, ...allClips.map((clip) => el('li', {},
      el('button', { type: 'button', class: 'xr-clip', title: `Play ${clip.title || 'clip'}`, on: { click: () => playChannelClip(tile, clip, source) } },
        el('span', { class: 'xr-clip-art' }, clip.thumb ? el('img', { src: clip.thumb, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null, el('span', { class: 'xr-clip-play' }, icon('play', 14))),
        el('span', { class: 'xr-clip-text' }, el('b', { textContent: clip.title || 'Clip' }), el('small', { textContent: [clip.seconds ? `${clip.seconds}s` : '', dateText(clip.createdAt)].filter(Boolean).join(' · ') }))))))));
  }
  return parts;
}

function showBackToLive() {
  const head = xrayHolder().querySelector('.xr-head');
  if (!head || head.querySelector('[aria-label="Back to live"]')) return;
  head.insertBefore(iconButton('back', 'Back to live', backToChannel), head.lastElementChild);
}

/** A clip replaces the channel in the same tile; X-Ray keeps a way back to the live stream. */
function playChannelClip(tile, clip, source) {
  if (!tile || !clip?.url || !tileById(tile.id)) return;
  const back = xr.channelBack?.id === tile.id ? xr.channelBack : { id: tile.id, input: tile.input, title: tile.title, favorite: tile.favorite, source };
  const id = addStream(clip.url, { mode: 'replace', id: tile.id }, clip.title || 'Clip', clip.url, null, { favorite: tile.favorite });
  if (!id) return;
  xr.channelBack = back;
  // The phone sheet covers the tile. Close it so the clip is visible; the toast keeps the way back.
  if (onPhoneScreen()) {
    closeXRay();
    toast(`Playing ${clip.title || 'clip'}.`, { label: 'Back to live', run: () => restoreChannel(back) });
    return;
  }
  showBackToLive();
  toast(`Playing ${clip.title || 'clip'}.`, { label: 'Back to live', run: backToChannel });
}

function restoreChannel(back) {
  if (!back) return;
  if (xr.channelBack?.id === back.id) xr.channelBack = null;
  if (!tileById(back.id)) return;
  addStream(back.input, { mode: 'replace', id: back.id }, back.title, back.input, null, { favorite: back.favorite });
}

function backToChannel() {
  const back = xr.channelBack;
  if (!back) return;
  xr.channelBack = null;
  xrayHolder().querySelector('.xr-head [aria-label="Back to live"]')?.remove();
  restoreChannel(back);
}

/** A show: its picture and story, this episode, previously on, cast, next episode; TV listings too. */
async function xrayShow(tile, name, source) {
  const parts = [];
  const listing = nowAndNext(name, source);
  const lookup = listing?.current?.title || name;
  // A film: any of the three movie links says so; otherwise TVmaze (shows only) not knowing it
  // and IMDb calling it a film does (a film in the library, or one on a channel now).
  const filmInfo = filmForInput(tile.input);
  if (filmInfo) {
    const film = await xrayFilm(tile, name, { tmdb: filmInfo.tmdb }, listing);
    if (film) return film;
  }
  const atlantic = atlanticTitle(tile.input);
  // An Atlantic series is matched exactly (its TMDB number → Wikidata → IMDb → TVmaze), else by name.
  const show = filmInfo ? null : ((atlantic?.kind === 'show' ? await exactShow(atlantic.tmdb) : null) || parseShow(await tvmaze(showSearchUrl(lookup))));
  if (!show || filmInfo) {
    const known = await imdbScore(lookup).catch(() => null);
    if (known?.kind === 'film' && (!show || normTitle(show.name) !== normTitle(titleOf(lookup).title))) {
      const film = await xrayFilm(tile, name, { imdb: known.id }, listing);
      if (film) return film;
    }
  }
  // The episode on screen: the page the tile is on now (kept current by the extension), else its saved place.
  const onNow = episodePage(tile.input, tile.page?.for === tile.input ? tile.page.href : '') || episodePage(tile.input, embedPlace(tile.input)?.page) || source.url || '';
  const episode = episodeOf(onNow);
  // The hero: the show's picture, name and story (or the channel's current show from the listings).
  const title = show?.name || listing?.current?.title || name;
  parts.push(el('div', { class: 'xr-hero' },
    show?.image ? el('img', { class: 'xr-poster', src: show.image, alt: '', referrerPolicy: 'no-referrer' }) : null,
    el('div', { class: 'xr-hero-text' },
      el('span', { class: 'xr-kicker', textContent: listing?.current ? `On ${name} now` : show?.network || name }),
      el('b', { class: 'xr-name', textContent: title }),
      listing?.current ? el('small', { textContent: `Until ${clock(listing.current.end)} · ${leftText((listing.current.end - Date.now()) / 1000)}` }) : null)));
  // Scores: IMDb (from scores/) with its vote count, and Rotten Tomatoes when the Top 10 has it.
  const scores = xrayScores(title, await imdbScore(title, { kind: listing && !show ? '' : 'show' }).catch(() => null));
  if (scores) parts.push(scores);
  let recap = null;
  let extrasClips = null;
  let similar = null;
  if (show) extrasClips = await extrasFor(show.name);
  if (show && !listing) {
    recap = await recapsFor(show.name);
    if (recap?.clip) parts.push(recapSection(tile, recap));
    similar = similarSection(tile, show.name);
  }
  const story = listing?.current?.about || show?.summary || '';
  // Episodes: every season and episode, tap to switch this tile (replaces This episode / Previously on).
  const seasons = episode && show && episodeLink(onNow || tile.input, 1, 1) ? parseEpisodes(await tvmaze(episodesUrl(show.id))) : [];
  if (seasons.length) {
    parts.push(episodesSection(tile, seasons, episode, onNow || tile.input));
    // Music in this episode fills in on its own (two reads of Tunefind), so X-Ray never waits for it.
    parts.push(episodeMusicSection(tile, show.name, episode));
  } else if (episode && show) {
    const [now, before] = await Promise.all([
      tvmaze(episodeUrl(show.id, episode.season, episode.episode)).then(parseEpisode),
      previousNumber(episode.season, episode.episode) ? tvmaze(episodeUrl(show.id, episode.season, episode.episode - 1)).then(parseEpisode) : null,
    ]);
    if (now) parts.push(xrSection('This episode', el('b', { class: 'xr-ep', textContent: `S${now.season} E${now.number} · ${now.name}` }), now.summary ? el('p', { class: 'xr-text', textContent: now.summary }) : null));
    if (before) parts.push(xrSection('Previously on', el('b', { class: 'xr-ep', textContent: `S${before.season} E${before.number} · ${before.name}` }), before.summary ? el('p', { class: 'xr-text', textContent: before.summary }) : null));
  } else if (story) {
    parts.push(xrSection('The story', el('p', { class: 'xr-text', textContent: story })));
  }
  // Extras: trailers, promos and interviews. A dedicated recap card replaces the Recap row.
  if (show) {
    const extras = extrasSection(tile, extrasClips ?? [], null, { skipRecap: Boolean(recap?.clip) });
    if (extras) parts.push(extras);
  }
  if (show?.cast.length) {
    parts.push(xrSection('Cast',
      castList(show.cast.map((role) => ({ name: role.name, photo: role.photo, character: role.character }))),
      show.castCount > show.cast.length && show.url ? el('a', { class: 'xr-more', href: `${show.url}/cast`, target: '_blank', rel: 'noopener noreferrer', textContent: 'Full cast on TVmaze' }) : null));
  }
  // Trivia goes after Cast (owner, Nov 29): the series' Wikipedia page from its IMDb id (TVmaze → Wikidata).
  if (show?.imdb && !listing) parts.push(triviaSection('', show.imdb));
  if (show && !listing) {
    parts.push(xrSection('Next episode', el('p', { class: 'xr-text', textContent: show.next ? `S${show.next.season} E${show.next.number} · ${show.next.name}${show.next.airdate ? ` · ${new Date(`${show.next.airdate}T12:00`).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}` : ''}` : 'No next episode announced.' })));
  }
  // A series franchise fills in on its own, after this show's next episode and before recommendations.
  if ((show?.imdb || atlantic?.tmdb) && !listing) {
    const key = `franchise:show:${show?.imdb || atlantic?.tmdb}`;
    const known = franchiseMemo(key);
    const section = known ? franchiseSection(known, show?.image || '') : null;
    parts.push(section || franchisePlaceholder(() => franchiseForShow(show, atlantic), show?.image || ''));
  }
  // Recommendations go last: the show's own recap, episode, extras, cast and next episode come first.
  if (similar) parts.push(similar);
  if (listing) {
    const later = showsBetween(name, source, Date.now(), Date.now() + 12 * 3600000).filter((item) => item.start > Date.now()).slice(0, 3);
    if (later.length) parts.push(xrSection(`Next on ${name}`, el('ul', { class: 'xr-list' }, ...later.map((item) => el('li', {}, el('b', { textContent: clock(item.start) }), el('span', { textContent: item.title }))))));
  }
  return parts;
}

/** An Atlantic series' TVmaze show, matched exactly: TMDB number → Wikidata → IMDb id → TVmaze. */
async function exactShow(tmdb) {
  const imdb = await filmsCached(`showimdb:${tmdb}`, () => askWikidata(imdbByTmdbTvQuery(tmdb)).then((answer) => (answer ? parseImdb(answer) || null : null)));
  if (!imdb) return null;
  const found = await tvmaze(lookupImdbUrl(imdb));
  return found?.id ? parseShow(await tvmaze(showByIdUrl(found.id))) : null;
}

/* Episodes in X-Ray (hand-off notes: notes/plans/episodes.md): season tabs, every episode with its
   picture, name, date and summary; the one on screen is marked Watching, earlier ones ticked; tap one
   and this tile switches to it (same favorite, same place and sound). */
function episodesSection(tile, seasons, current, address) {
  const shown = xr.epSeason && seasons.some((s) => s.season === xr.epSeason) ? xr.epSeason : (seasons.find((s) => s.season === current.season)?.season ?? seasons[0].season);
  const place = embedPlace(tile.input);
  const minutesIn = place && place.at > 60 && episodeOf(place.page || '')?.season === current.season && episodeOf(place.page || '')?.episode === current.episode ? Math.round(place.at / 60) : 0;
  const tabs = seasons.length > 1 ? el('div', { class: 'xr-seasons', role: 'tablist' }, ...seasons.map((s) => el('button', {
    type: 'button', role: 'tab', class: `xr-season${s.season === shown ? ' is-on' : ''}`, aria: { selected: String(s.season === shown) },
    textContent: `Season ${s.season}`,
    on: { click: () => { xr.epSeason = s.season; drawXRay(); } },
  }))) : null;
  const list = el('ol', { class: 'xr-eps' }, ...(seasons.find((s) => s.season === shown)?.episodes ?? []).map((ep) => {
    const mark = markOf(ep, current);
    const note = [airText(ep.airdate), mark === 'watching' ? (minutesIn ? `Watching · ${minutesIn} min in` : 'Watching') : mark === 'upcoming' ? 'Coming' : ''].filter(Boolean).join(' · ');
    return el('li', {}, el('button', {
      type: 'button', class: `xr-ep-row is-${mark || 'plain'}`, disabled: mark === 'upcoming' || mark === 'watching',
      aria: { label: `Season ${ep.season} episode ${ep.number}: ${ep.name}${mark === 'watching' ? ' (on screen)' : ''}` },
      on: { click: () => switchEpisode(tile, address, ep) },
    },
    el('span', { class: 'xr-ep-art' },
      ep.image ? el('img', { src: ep.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
      mark === 'watched' ? el('span', { class: 'xr-ep-tick' }, icon('check', 12)) : null),
    el('span', { class: 'xr-ep-text' },
      el('b', { textContent: `E${ep.number} · ${ep.name}` }),
      note ? el('small', { textContent: note }) : null,
      ep.summary ? el('span', { class: `xr-ep-sum${mark === 'watching' ? ' is-full' : ''}`, textContent: ep.summary }) : null)));
  }));
  // Opens with the episode on screen in view (the list scrolls on its own; the rest of X-Ray stays put).
  requestAnimationFrame(() => {
    const now = list.querySelector('.is-watching');
    if (now) list.scrollTop = Math.max(0, now.parentElement.offsetTop - 8);
  });
  return xrSection('Episodes', tabs, list);
}

/* Music in this episode (hand-off notes: notes/plans/episode-music.md): the songs Tunefind lists for
   the episode on screen, with their scene line and Play. Read through r.jina.ai: the season page
   (episode list with song counts), then the episode page; kept for the visit. */
const episodeSongs = new Map();
function songsForEpisode(showName, season, number) {
  const slug = showSlug(showName);
  const key = `${slug}|${season}|${number}`;
  if (!slug) return Promise.resolve([]);
  if (!episodeSongs.has(key)) {
    const read = (url) => fetch(url).then((answer) => (answer.ok ? answer.text() : '')).catch(() => '');
    const job = (async () => {
      const seasonPage = await read(tunefindSeasonUrl(slug, season));
      if (!seasonPage || tunefindMissing(seasonPage)) return [];
      const ep = parseTunefindSeason(seasonPage, slug, season).find((item) => item.number === number);
      if (!ep || !ep.tracks) return [];
      return parseEpisodeSongs(await read(tunefindEpisodeUrl(ep.page))).slice(0, 30);
    })();
    episodeSongs.set(key, job);
    job.then((songs) => { if (!songs.length) setTimeout(() => episodeSongs.delete(key), 10 * 60 * 1000); });
  }
  return episodeSongs.get(key);
}

function episodeMusicSection(tile, showName, current) {
  return songsSection('Music in this episode', songsForEpisode(showName, current.season, current.episode));
}

/** Music in this film: the same section, from the film's Tunefind page. */
const filmSongs = new Map();
function songsForFilm(name, year) {
  const key = `${name}|${year}`;
  if (!filmSongs.has(key)) {
    filmSongs.set(key, (async () => {
      for (const slug of filmSlugs(name, year)) {
        const page = await fetch(tunefindFilmUrl(slug)).then((answer) => (answer.ok ? answer.text() : '')).catch(() => '');
        if (page && !tunefindMissing(page)) return parseEpisodeSongs(page).slice(0, 30);
      }
      return [];
    })().catch(() => []));
  }
  return filmSongs.get(key);
}

/** A songs section that fills itself in when the songs arrive (hidden until then; gone if none). */
function songsSection(heading, songsPromise) {
  const list = el('ul', { class: 'xr-clips em-songs' });
  const section = xrSection(heading, el('p', { class: 'xr-loading em-note', textContent: 'Finding the songs…' }), list);
  section.hidden = true;
  songsPromise.then((songs) => {
    section.querySelector('.em-note')?.remove();
    if (!songs.length) { section.remove(); return; }
    list.replaceChildren(...songs.map((song) => episodeSongRow(song)));
    section.append(el('p', { class: 'ly-credit', textContent: 'Songs from Tunefind' }));
    section.hidden = false;
  });
  return section;
}

function episodeSongRow(song) {
  const note = el('small', { textContent: [song.artist, song.scene].filter(Boolean).join(' · ') });
  const art = el('span', { class: 'xr-clip-art em-art' }, el('span', { class: 'em-note-icon' }, icon('music', 18)), el('span', { class: 'xr-clip-play' }, icon('play', 14)));
  const button = el('button', { type: 'button', class: 'xr-clip em-song', on: { click: () => playEpisodeSong(song, button, note) } },
    art, el('span', { class: 'xr-clip-text' }, el('b', { textContent: song.title }), note));
  return el('li', {}, button);
}

const songLinks = new Map();
/** A song's YouTube video: a checked YouTube search first, then MusicBrainz's official links. */
function songLink(song) {
  const key = `${song.title}|${song.artist}`;
  if (!songLinks.has(key)) {
    songLinks.set(key, (async () => {
      // A YouTube search (read through r.jina.ai) whose top fitting result names the song and artist.
      const found = pickSearchVideo(await fetch(youtubeSearchUrl(song)).then((answer) => (answer.ok ? answer.text() : '')).catch(() => ''), song);
      if (found) return found;
      const artist = song.artist.split(/,| & | feat\.? | ft\.? /i)[0].trim();
      for (const candidate of rankRecordings(await askMB(mbSearchUrl({ title: song.title, artist })), { title: song.title }).slice(0, 3)) {
        const id = playableOf(await askMB(linksUrl(candidate.id)));
        if (id) return id;
      }
      return '';
    })().catch(() => ''));
  }
  return songLinks.get(key);
}

/** Plays a song from the episode like an X-Ray trailer (its own tile with the sound / the sheet). */
async function playEpisodeSong(song, button, note) {
  if (button.dataset.busy) return;
  button.dataset.busy = '1';
  const before = note.textContent;
  note.textContent = 'Finding the song…';
  const id = await songLink(song);
  delete button.dataset.busy;
  if (!id) { note.textContent = `${song.artist} · Not found to play`; button.disabled = true; return; }
  note.textContent = before;
  const art = button.querySelector('.em-art');
  if (art && !art.querySelector('img')) { art.classList.add('has-picture'); art.querySelector('.em-note-icon')?.remove(); }
  if (art && !art.querySelector('img')) art.prepend(el('img', { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }));
  const clip = { id, title: `${song.title} · ${song.artist}` };
  if (onPhoneScreen()) playExtraInSheet(clip);
  else playExtra(clip);
}

function switchEpisode(tile, address, ep) {
  const link = episodeLink(address, ep.season, ep.number);
  if (!link || !tileById(tile.id)) return;
  addStream(tile.input, { mode: 'replace', id: tile.id }, tile.title || '', link);
  // Same favorite, new page: only this tile's player restarts (its place and sound stay).
  grid.viewFor(tile.id)?.reload();
  xr.epSeason = ep.season;
  if (onPhoneScreen()) closeXRay();
  else setTimeout(() => { if (xr.id === tile.id) drawXRay(); }, 150);
}

/** A game: score, win chance, scoring plays and Replays (ESPN's clips). */
async function xrayGame(tile, name) {
  const match = espnMatchFor(tile.event);
  if (!match) {
    // Today's games may still be on their way; one quick wait, then whatever is known.
    tileScores = tileScores.length ? tileScores : await todaysGames().then((groups) => (groups ?? []).flatMap((group) => group.games ?? [])).catch(() => []);
  }
  const game = espnMatchFor(tile.event);
  if (!game) return xrayShow(tile, name, parseSource(tile.input));
  const summary = await fetch(`${ESPN_SITE}/${game.sport}/summary?event=${game.id}`, { cache: 'no-store' }).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null);
  return gameParts(tile, game, summary);
}

/** The game parts of X-Ray (score, win chance, Replays, scoring) for a game and its ESPN summary. */
function gameParts(tile, game, summary) {
  const order = game.sport !== 'soccer/all' ? [game.away, game.home] : [game.home, game.away];
  const sideOf = (side) => el('div', { class: 'xr-side' }, crestOf(side, 40), el('b', { textContent: side.abbr || side.name }), el('span', { class: 'xr-goals', textContent: game.state === 'pre' ? '' : String(side.score ?? '') }));
  const parts = [el('div', { class: 'xr-score' },
    sideOf(order[0]),
    el('span', { class: 'xr-clock' }, game.state === 'in' ? el('span', { class: 'ti-live', textContent: 'LIVE' }) : null, game.state === 'in' ? shortClock(game.detail) : game.state === 'pre' ? clock(game.start) : 'Final'),
    sideOf(order[1]))];
  const chance = winChance(summary);
  if (chance) {
    const left = order[0] === game.home ? chance.home : chance.away;
    parts.push(el('div', { class: 'xr-chance' },
      el('div', { class: 'xr-chance-bar' }, el('span', { style: `width:${left}%` })),
      el('div', { class: 'xr-chance-labels' }, el('span', { textContent: `${order[0].abbr || order[0].name} ${left}%` }), el('span', { textContent: `${100 - left}% ${order[1].abbr || order[1].name}` }))));
  }
  const clips = replayClips(summary);
  if (clips.length) {
    parts.push(xrSection('Replays', el('ul', { class: 'xr-clips' }, ...clips.slice(0, 12).map((clip) => el('li', {},
      el('button', { type: 'button', class: 'xr-clip', on: { click: () => playReplay(tile.id, clip) } },
        el('span', { class: 'xr-clip-art' }, clip.thumb ? el('img', { src: clip.thumb, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null, el('span', { class: 'xr-clip-play' }, icon('play', 14))),
        el('span', { class: 'xr-clip-text' }, el('b', { textContent: clip.title }), el('small', { textContent: [clip.published ? agoText(clip.published) : '', clip.seconds ? `${clip.seconds}s` : ''].filter(Boolean).join(' · ') }))))))));
  }
  const plays = scoringPlays(summary, game.sport);
  if (plays.length) parts.push(xrSection('Scoring', el('ul', { class: 'xr-list' }, ...plays.map((play) => el('li', {}, el('b', { textContent: [play.clock, play.team].filter(Boolean).join(' · ') }), el('span', { textContent: play.text }))))));
  return parts;
}

/* X-Ray for YouTube videos (hand-off notes: notes/plans/youtube-xray.md): what the video is about — a game's
   highlights (highlights.json) → that game; a news report (Watch the story's matches) → Read the story; a
   trailer → the film's or show's X-Ray — then the channel and More from this channel. */
const ytOembeds = new Map();
function ytOembed(id) {
  if (!ytOembeds.has(id)) ytOembeds.set(id, fetch(oembedUrl(id)).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null));
  return ytOembeds.get(id);
}
async function xrayYouTube(tile, name, source) {
  const info = grid.viewFor(tile.id)?.player?.info?.() || {};
  const id = info.id || source.youtube?.id || '';
  const about = id ? await ytOembed(id) : null;
  const title = info.title || about?.title || name;
  const handle = channelHandle(about);
  const parts = [];
  // A game's highlights: that game (finished games in your leagues).
  const found = id ? highlightGame(id, (await loadHighlights().catch(() => null))?.games) : null;
  const game = found ? await xrayPastGame(tile, found.key, found.game, id).catch(() => null) : null;
  if (game?.length) parts.push(...game);
  // A news report: the Reader story it was matched to, and the other outlets'.
  if (!parts.length && id) {
    const stories = storiesFor(id, (await loadIndex().catch(() => null))?.items);
    if (stories.length) parts.push(...readStoryParts(stories, title, about?.author_name || info.author, found ? 'Highlights' : 'News'));
  }
  // A trailer: the film's or show's X-Ray, found by the name before "Official Trailer".
  const trailer = parts.length ? null : trailerName(title);
  if (trailer) {
    const show = await xrayShow(tile, trailer.name, parseSource('')).catch(() => []);
    if (show.length) parts.push(...show);
  }
  if (!parts.length) {
    parts.push(el('div', { class: 'xr-hero' },
      id ? el('img', { class: 'xr-poster is-wide', src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt: '', referrerPolicy: 'no-referrer' }) : null,
      el('div', { class: 'xr-hero-text' },
        el('span', { class: 'xr-kicker', textContent: about?.author_name || info.author || 'YouTube' }),
        el('b', { class: 'xr-name', textContent: title }))));
  }
  const channel = handle ? youtubeChannelSection(tile, handle, id) : null;
  if (channel) parts.push(channel);
  return parts;
}

/** A finished game from highlights.json: its score and plays from ESPN's summary, and its other highlights. */
async function xrayPastGame(tile, key, game, playing) {
  const league = MY_LEAGUES.find((item) => item.name === game.league);
  if (!league) return null;
  const summary = await fetch(`${ESPN_SITE}/${league.path}/summary?event=${key}`).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null);
  const comp = summary?.header?.competitions?.[0];
  if (!comp) return null;
  const side = (who) => {
    const team = comp.competitors?.find((item) => item.homeAway === who)?.team || {};
    const entry = comp.competitors?.find((item) => item.homeAway === who) || {};
    return { abbr: team.abbreviation || '', name: team.shortDisplayName || team.displayName || '', full: team.displayName || '', logo: team.logos?.[0]?.href || team.logo || '', score: entry.score ?? '' };
  };
  const parts = gameParts(tile, {
    id: key, sport: league.path.startsWith('soccer/') ? 'soccer/all' : league.path, home: side('home'), away: side('away'),
    state: comp.status?.type?.state || 'post', detail: comp.status?.type?.shortDetail || 'Final', start: Date.parse(comp.date || '') || game.start,
  }, summary);
  const others = (game.videos || []).filter((video) => video.id !== playing && /^[\w-]{11}$/.test(video.id));
  if (others.length) {
    parts.splice(1, 0, xrSection('More highlights', el('ul', { class: 'xr-similar-list' }, ...others.map((video) => el('li', {}, el('button', {
      type: 'button', class: 'xr-similar-row', title: `Play ${video.title}`,
      on: { click: () => switchYouTube(tile, video.id, video.title) },
    }, el('img', { class: 'xr-similar-art', src: `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }),
    el('span', { class: 'xr-similar-text' }, el('b', { textContent: video.title }), el('small', { textContent: game.title }))))))));
  }
  return parts;
}

/** Read the story: the news report's Reader story, then the other outlets that reported it. */
function readStoryParts(stories, title, channel, kind = 'News') {
  const [lead, ...rest] = stories;
  const row = (item) => el('li', {}, el('button', {
    type: 'button', class: 'xr-similar-row', title: `Read: ${item.title}`,
    on: { click: () => { closeXRay(); openItem(item); } },
  },
  item.image ? el('img', { class: 'xr-similar-art', src: item.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.replaceWith(el('span', { class: 'xr-similar-art is-empty' }, icon('reader', 16))); } } })
    : el('span', { class: 'xr-similar-art is-empty' }, icon('reader', 16)),
  el('span', { class: 'xr-similar-text' }, el('b', { textContent: item.title }), el('small', { textContent: [item.source, ago(item.time)].filter(Boolean).join(' · ') }))));
  return [
    el('div', { class: 'xr-hero' }, el('div', { class: 'xr-hero-text' },
      el('span', { class: 'xr-kicker', textContent: channel ? `${kind} · ${channel}` : kind }),
      el('b', { class: 'xr-name', textContent: title }))),
    xrSection('Read the story', el('ul', { class: 'xr-similar-list' }, row(lead)), lead.summary ? el('p', { class: 'xr-story', textContent: lead.summary }) : null),
    rest.length ? xrSection('Also reported by', el('ul', { class: 'xr-similar-list' }, ...rest.slice(0, 6).map(row))) : null,
  ].filter(Boolean);
}

/** From YouTube: the channel (picture, name, subscribers) and its newest uploads; tap one to play it in this tile. */
function youtubeChannelSection(tile, handle, playing) {
  const list = el('ul', { class: 'xr-similar-list' });
  const head = el('div', { class: 'xr-yt-channel' });
  const section = xrSection('From YouTube', head, list);
  section.style.display = 'none';
  loadYouTubeChannel(handle).then((data) => {
    const videos = (data?.videos || []).filter((video) => video.id !== playing).slice(0, 8);
    if (!data?.header?.name) return;
    head.replaceChildren(
      data.header.avatar ? el('img', { class: 'xr-yt-avatar', src: data.header.avatar, alt: '', referrerPolicy: 'no-referrer' }) : el('span', { class: 'xr-yt-avatar' }, icon('play', 14)),
      el('span', { class: 'xr-similar-text' }, el('b', { textContent: data.header.name }), el('small', { textContent: [`@${data.header.handle || handle.replace(/^@/, '')}`, data.header.subscribers].filter(Boolean).join(' · ') })));
    if (videos.length) {
      list.replaceChildren(el('li', { class: 'xr-yt-more', textContent: 'More from this channel' }), ...videos.map((video) => el('li', {}, el('button', {
        type: 'button', class: 'xr-similar-row', title: `Play ${video.title}`,
        on: { click: () => switchYouTube(tile, video.id, video.title) },
      }, el('img', { class: 'xr-similar-art', src: video.cover || `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }),
      el('span', { class: 'xr-similar-text' }, el('b', { textContent: video.title }), el('small', { textContent: video.published || '' }))))));
    }
    section.style.display = '';
  }).catch(() => {});
  return section;
}

/** Plays another YouTube video in this tile (its place and sound stay); X-Ray follows it. */
function switchYouTube(tile, videoId, title = '') {
  if (!tileById(tile.id)) return;
  addStream(`https://www.youtube.com/watch?v=${videoId}`, { mode: 'replace', id: tile.id }, title);
  if (onPhoneScreen()) closeXRay();
  else setTimeout(() => { if (xr.id === tile.id) drawXRay(); }, 1500);
}

/* Trivia (hand-off notes: notes/plans/xray-trivia.md): behind-the-scenes facts from the title's Wikipedia
   production sections, filled in after X-Ray draws (hidden until there are at least 2). */
function triviaSection(wiki, imdb = '') {
  const list = el('ul', { class: 'xr-trivia' });
  const section = xrSection('Trivia', list, el('p', { class: 'ly-credit', textContent: 'From Wikipedia' }));
  section.style.display = 'none';
  (async () => {
    const page = wiki || (imdb ? await filmsCached(`article:${imdb}`, () => askWikidata(articleQuery(imdb)).then((answer) => (answer ? articleOf(answer) : null))) : '');
    if (!page) return;
    const facts = await filmsCached(`trivia:${page}`, () => wikiJson(wikiTextUrl(page)).then((answer) => (answer ? triviaFacts(extractOf(answer)) : null)));
    if (!facts || facts.length < 2) return;
    list.replaceChildren(...facts.map((fact) => el('li', {}, el('span', { class: 'xr-trivia-tag', textContent: fact.tag }), el('span', { textContent: fact.text }))));
    section.style.display = '';
  })().catch(() => {});
  return section;
}

/* Pick One (hand-off notes: notes/plans/pick-one.md): two cards, "Which would you rather watch?", 10 rounds,
   then 3 picks for tonight with Play and Add. The choices and Seen it marks are your taste (they sync), and
   The Multigrid Ten uses it. */
const PICK_KEY = 'multigrid.pickone.v1';
function pickTaste() {
  try { const taste = JSON.parse(localStorage.getItem(PICK_KEY) || 'null'); return taste && Array.isArray(taste.picks) ? { picks: taste.picks, seen: Array.isArray(taste.seen) ? taste.seen : [] } : emptyTaste(); } catch { return emptyTaste(); }
}
window.addEventListener('multigrid:pickone', () => { if (homeOpen && !document.getElementById('pick-box')?.open) drawHome(); });
function savePickTaste(taste) {
  try { localStorage.setItem(PICK_KEY, JSON.stringify(mergeTaste(taste, emptyTaste()))); } catch { /* full: kept for this visit */ }
  window.dispatchEvent(new CustomEvent('multigrid:pickone'));
}
/** The taste as the synced doc has it (another device's choices included); no sync event, no loop. */
function replacePickTaste(taste) {
  try { localStorage.setItem(PICK_KEY, JSON.stringify({ picks: taste.picks || [], seen: taste.seen || [] })); } catch { /* kept for this visit */ }
}
let pickSession = null;

/** The Ten row with Pick One just above it: a "Not sure what to watch?" card. */
function withPickOne(row) {
  const card = el('section', { class: 'home-row pick-promo' },
    el('button', { type: 'button', class: 'pick-promo-card', on: { click: () => openPickOne() } },
      el('span', { class: 'pick-promo-cards' }, el('span'), el('span')),
      el('span', { class: 'pick-promo-text' }, el('b', { textContent: 'Not sure what to watch?' }), el('small', { textContent: 'Pick One: choose between two, ten times, and get three picks for tonight.' })),
      el('span', { class: 'pick-promo-go', textContent: 'Pick One' })));
  // The card sits right above the Ten, so the Ten's heading needs no second Pick One button.
  if (!row) return card;
  return el('div', { class: 'pick-ten' }, card, row);
}

async function openPickOne(kind) {
  let box = document.getElementById('pick-box');
  if (!box) {
    box = el('dialog', { id: 'pick-box', class: 'dialog pick-box', aria: { label: 'Pick One' } });
    box.addEventListener('close', () => { pickSession = null; if (homeOpen) drawHome(); });
    document.body.append(box);
  }
  const catalog = await loadJob('catalog.json');
  const similar = await loadJob('similar.json').catch(() => null);
  const last = (() => { try { return localStorage.getItem(`${PICK_KEY}.kind`) || ''; } catch { return ''; } })();
  const want = kind ?? last;
  const favorites = listFavorites();
  // Your starting point: favourites, part-watched and finished titles (the Ten's taste), over the whole pool.
  const everything = [...(catalog?.titles ?? []), ...(catalog?.classics ?? [])];
  const base = tasteOf({ favorites, places: allPlaces(), watched: watchedTitles(), catalog: everything });
  const taste = pickTaste();
  const skip = new Set([...base.seen, ...taste.seen, ...favorites.map((item) => titleKey(item.name))]);
  pickSession = { kind: want, pool: poolOf(catalog, want), similar, base: base.weights, skip, shown: new Set(), round: 0, pair: null, picks: null, random: randomOf(Date.now()) };
  pickSession.pair = nextPair(pickSession.pool, { round: 0, weights: genreWeights(taste, pickSession.pool, pickSession.base), shown: pickSession.shown, skip, random: pickSession.random });
  drawPickOne();
  if (!box.open) openDialog(box);
}

function pickChoose(winner, loser) {
  const session = pickSession;
  if (!session) return;
  const taste = pickTaste();
  if (winner && loser) taste.picks.push({ w: winner.key, l: loser.key, at: Date.now() });
  savePickTaste(taste);
  session.pair?.forEach((entry) => session.shown.add(entry.key));
  if (winner) session.round += 1;
  const weights = genreWeights(taste, session.pool, session.base);
  if (session.round >= PICK_ROUNDS) {
    session.picks = picksFor(session.pool, { taste, weights, shown: session.shown, skip: session.skip, similar: session.similar });
    session.pair = null;
  } else {
    // Keep going skips the broad opening pairs: it already knows your lean.
    session.pair = nextPair(session.pool, { round: session.round + (session.more ? 4 : 0), weights, shown: session.shown, skip: session.skip, random: session.random });
    if (!session.pair) session.picks = picksFor(session.pool, { taste, weights, shown: session.shown, skip: session.skip, similar: session.similar });
  }
  drawPickOne();
}

function pickSeen(entry) {
  const taste = pickTaste();
  taste.seen.push(entry.key);
  savePickTaste(taste);
  pickSession?.skip.add(entry.key);
  // A new pair, without counting a round.
  pickChoose(null, null);
}

async function pickPlay(entry) {
  toast(`Finding ${entry.title}…`);
  const answer = await searchTmdbTitles(entry.title, entry.kind).catch(() => null);
  const match = answer ? bestTmdbMatch(answer.items, { title: entry.title, year: entry.year, kind: entry.kind }) : null;
  if (!match) { openSeriesSearch({ query: entry.title, kind: entry.kind, year: entry.year }); return; }
  document.getElementById('pick-box')?.close();
  closeHomeForPlay();
  playTitle({ tmdb: String(match.id), kind: entry.kind, name: entry.title });
}
function closeHomeForPlay() { homeOpen = false; }

function pickCard(entry, other) {
  const meta = [entry.year, (entry.genres || []).slice(0, 2).join(' · ')].filter(Boolean).join(' · ');
  return el('div', { class: 'pick-side' },
    el('button', { type: 'button', class: 'pick-card', title: `I'd rather watch ${entry.title}`, on: { click: () => pickChoose(entry, other) } },
      el('img', { src: entry.image, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }),
      el('span', { class: 'pick-card-text' },
        el('b', { textContent: entry.title }),
        el('small', { textContent: meta }),
        el('small', { class: 'pick-card-score', textContent: scoreLine(entry) || '' }))),
    el('button', { type: 'button', class: 'pick-seen', textContent: 'Seen it', on: { click: () => pickSeen(entry) } }));
}

function drawPickOne() {
  const box = document.getElementById('pick-box');
  const session = pickSession;
  if (!box || !session) return;
  const tab = (key, label) => el('button', { type: 'button', role: 'tab', class: `matches-tab${session.kind === key ? ' is-on' : ''}`, aria: { selected: String(session.kind === key) }, textContent: label, on: { click: () => { try { localStorage.setItem(`${PICK_KEY}.kind`, key); } catch { /* fine */ } openPickOne(key); } } });
  const head = el('div', { class: 'pick-head' },
    el('h2', { textContent: 'Pick One' }),
    el('div', { class: 'addp-pills pick-kinds', role: 'tablist' }, tab('film', 'Films'), tab('show', 'Series'), tab('', 'Both')),
    iconButton('close', 'Close', () => box.close()));
  let body;
  if (session.picks) {
    body = el('div', { class: 'pick-body' },
      el('p', { class: 'pick-question', textContent: session.picks.length ? 'Your picks for tonight' : 'That was everything for now.' }),
      el('ul', { class: 'pick-results' }, ...session.picks.map((entry) => {
        const add = homeAddAction({ title: entry.title, year: entry.year, kind: entry.kind });
        return el('li', { class: 'pick-result' },
          el('span', { class: 'pick-result-art' }, el('img', { src: entry.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } })),
          el('span', { class: 'pick-result-text' },
            el('b', { textContent: entry.title }),
            el('small', { textContent: [entry.year, entry.kind === 'film' ? 'Film' : 'Series', (entry.genres || []).slice(0, 2).join(' · ')].filter(Boolean).join(' · ') }),
            el('small', { textContent: scoreLine(entry) || '' }),
            entry.desc ? el('span', { class: 'pick-result-desc', textContent: entry.desc }) : null),
          el('span', { class: 'pick-result-actions' },
            el('button', { type: 'button', class: 'pick-btn', textContent: 'Play', on: { click: () => pickPlay(entry) } }),
            el('button', { type: 'button', class: 'pick-btn', textContent: add.label, on: { click: () => { add.run(); } } })));
      })),
      el('div', { class: 'pick-foot' }, el('button', { type: 'button', class: 'pick-btn', textContent: 'Keep going', on: { click: () => { session.round = 0; session.more = true; session.picks = null; pickChoose(null, null); } } })));
  } else if (session.pair) {
    const [a, b] = session.pair;
    body = el('div', { class: 'pick-body' },
      el('p', { class: 'pick-question' }, 'Which would you rather watch?', el('small', { textContent: `${session.round + 1} of ${PICK_ROUNDS}` })),
      el('div', { class: 'pick-pair' }, pickCard(a, b), el('span', { class: 'pick-or', textContent: 'or' }), pickCard(b, a)),
      el('div', { class: 'pick-foot' }, el('button', { type: 'button', class: 'pick-btn', textContent: 'Neither', on: { click: () => pickChoose(null, null) } })));
  } else {
    body = el('div', { class: 'pick-body' }, el('p', { class: 'pick-question', textContent: 'Titles are still loading. Try again in a minute.' }));
  }
  box.replaceChildren(head, body);
}

/* Fans also like (hand-off notes: notes/plans/fans-also-like.md): artists similar to yours (ListenBrainz) that
   you don't have, their pictures and top songs (Deezer), their albums (MusicBrainz, as New releases). All read
   through r.jina.ai, cached a week (multigrid.fans.v1). */
const FAL_KEY = 'multigrid.fans.v1';
const FAL_WEEK = 7 * DAY;
let falKept = null;
function falCache() {
  if (!falKept) { try { falKept = JSON.parse(localStorage.getItem(FAL_KEY) || '{}') || {}; } catch { falKept = {}; } }
  return falKept;
}
function falKeep(key, value) {
  const cache = falCache();
  cache[key] = { at: Date.now(), value };
  try { localStorage.setItem(FAL_KEY, JSON.stringify(cache)); } catch { /* full: kept for this visit */ }
}
const falAsks = new Map();
/** A cached (a week) read through the reader, one at a time like the reader's other callers. */
function falAsk(key, url, parse) {
  const kept = falCache()[key];
  if (kept && Date.now() - kept.at < FAL_WEEK) return Promise.resolve(kept.value);
  if (!falAsks.has(key)) {
    falAsks.set(key, fetch(url, { headers: FAL_HEADERS }).then((answer) => (answer.ok ? answer.text() : '')).then((text) => {
      const value = parse(falJson(text));
      if (value) falKeep(key, value);
      return value;
    }).catch(() => null).finally(() => falAsks.delete(key)));
  }
  return falAsks.get(key);
}
const falMine = () => musicLibrary().map((entry) => entry.channel.name);
/** Your artist's MusicBrainz id: New releases' cache, else one MusicBrainz search. */
async function falMbid(name) {
  const known = nrCache().ids?.[String(name).toLowerCase()]?.id;
  if (known) return known;
  const answer = await askMB(artistSearchUrl(name), { quiet: true });
  return answer ? pickArtist(answer, name) : '';
}
const falSimilar = (mbid) => (mbid ? falAsk(`sim:${mbid}`, similarUrl(mbid), (answer) => parseSimilar(answer)) : Promise.resolve(null));
const falDeezer = (name) => falAsk(`dz:${String(name).toLowerCase()}`, deezerSearchUrl(name), (answer) => pickDeezer(answer, name) || { none: true });
const falTop = (id) => falAsk(`top:${id}`, deezerTopUrl(id), (answer) => parseTop(answer));

function falPicture(name, cls = 'music-artist-art is-cover fal-art') {
  const holder = el('span', { class: cls }, icon('music', 18));
  falDeezer(name).then((artist) => {
    if (artist?.picture) holder.append(el('img', { src: artist.picture, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }));
  });
  return holder;
}
function falRow(artist, note, from) {
  return el('li', {}, el('button', {
    type: 'button', class: 'music-artist-pick', title: `Open ${artist.name}`,
    on: { click() { musicMenuView = { mode: 'discover', artist: { name: artist.name, mbid: artist.mbid }, from }; buildMusicMenu(); } },
  },
  falPicture(artist.name),
  el('span', { class: 'music-artist-text' }, el('b', { textContent: artist.name }), el('small', { textContent: note })),
  icon('next', 14)));
}

/** Fans also like: up to 6 artists similar to this one that aren't yours (filled in when they arrive). */
function fansSection(name, mbid, from) {
  const list = el('ul', {});
  const section = el('section', { class: 'music-artist-section' }, el('h3', { textContent: 'Fans also like' }), list);
  section.hidden = true;
  (async () => {
    const similar = await falSimilar(mbid || await falMbid(name));
    const six = fansAlsoLike(similar || [], falMine());
    if (!six.length || !section.isConnected && !document.body.contains(section)) return;
    list.replaceChildren(...six.map((artist) => falRow(artist, artist.comment || 'Artist', from)));
    section.hidden = false;
  })().catch(() => {});
  return section;
}

/** An artist you don't have: picture and fans, top songs (Play), albums (Play, Add to Music), and who's like them. */
function discoverBody(artist) {
  const hero = el('div', { class: 'music-artist-hero' }, falPicture(artist.name, 'music-artist-art is-cover fal-hero-art'),
    el('div', {}, el('span', { textContent: 'Artist' }), el('b', { textContent: artist.name }), el('small', { class: 'fal-fans', textContent: '' })));
  const songs = el('ul', {});
  const songsSection = el('section', { class: 'music-artist-section' }, el('h3', { textContent: 'Top songs' }), songs);
  const albums = el('ul', {});
  const albumsSection = el('section', { class: 'music-artist-section' }, el('h3', { textContent: 'Albums' }), albums);
  songsSection.hidden = true;
  albumsSection.hidden = true;
  const folder = String(artist.name).toUpperCase();
  (async () => {
    const deezer = await falDeezer(artist.name);
    if (deezer?.fans) hero.querySelector('.fal-fans').textContent = `${fansText(deezer.fans)} on Deezer`;
    const top = deezer?.id ? await falTop(deezer.id) : null;
    if (top?.length) {
      songs.replaceChildren(...top.map((track, index) => el('li', {}, el('button', {
        type: 'button', class: 'music-artist-pick music-track', title: `Play ${track.title}`,
        on: { click(event) { falPlaySong(track, artist, event.currentTarget); } },
      }, el('span', { class: 'music-track-num', textContent: String(index + 1) }),
      el('span', { class: 'music-artist-text' }, el('b', { textContent: track.title }), el('small', { textContent: track.album || 'Song' })),
      icon('play', 14)))));
      songsSection.hidden = false;
    }
  })().catch(() => {});
  (async () => {
    const mbid = artist.mbid || await falMbid(artist.name);
    if (!mbid) return;
    const answer = await askMB(releasesUrl(mbid, 0), { quiet: true });
    const list = releasesOf(answer ? [answer] : []).filter((release) => release.kind !== 'Single').slice(0, 6);
    if (!list.length) return;
    albums.replaceChildren(...list.map((release) => {
      const item = { ...release, artist: artist.name, folder };
      return el('li', { class: 'nr-item' },
        nrCover(item),
        el('span', { class: 'music-artist-text' }, el('b', { textContent: release.title }), el('small', { textContent: releaseLine(release) })),
        el('span', { class: 'nr-actions' },
          el('button', { type: 'button', class: 'nr-btn', textContent: 'Play', on: { click(event) { playNewRelease(item, event.currentTarget); } } }),
          el('button', { type: 'button', class: 'nr-btn', textContent: 'Add to Music', on: { click(event) { falAddAlbum(item, event.currentTarget); } } })));
    }));
    albumsSection.hidden = false;
  })().catch(() => {});
  return el('div', {}, hero, songsSection, albumsSection, fansSection(artist.name, artist.mbid, musicMenuView));
}

/** Add to Music for an artist you don't have: the album, and their YouTube channel so their card appears. */
async function falAddAlbum(item, button) {
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = 'Adding…';
  try {
    const pick = await nrFind(item);
    if (!pick?.list) { toast(`${item.title}: not found on YouTube Music.`); return; }
    const album = nrAlbum(item, pick.list);
    // The artist's channel: from the album's first song (its official channel, or YouTube's "Topic" one).
    const first = pick.video || (await loadYouTubePlaylist(pick.list).catch(() => null))?.tracks?.[0]?.id || '';
    const about = first ? await ytOembed(first) : null;
    // A "Topic" channel comes as /channel/UC…; an official one as /@handle (its id read from its page).
    const direct = String(about?.author_url || '').match(/\/channel\/(UC[\w-]{22})/)?.[1] || '';
    const handle = direct ? '' : channelHandle(about);
    const channel = direct || (handle ? (await loadYouTubeChannel(handle).catch(() => null))?.header?.id : '');
    if (!channel) { toast(`Couldn't find ${capsToTitle(item.folder)}'s YouTube channel.`); return; }
    saveFavorite(`https://www.youtube.com/channel/${channel}/videos`, item.folder, 'MUSIC');
    saveFavorite(album.input, album.name, 'MUSIC', undefined, album.poster);
    refreshFavorites();
    toast(`Added ${item.title}: ${capsToTitle(item.folder)} is in your Music now.`);
    button.textContent = 'Added';
    return;
  } finally {
    if (button.textContent !== 'Added') { button.disabled = false; button.textContent = 'Add to Music'; }
  }
}

/** A top song: its official video (the YouTube search Music already uses) in the Music player. */
async function falPlaySong(track, artist, button) {
  const note = button.querySelector('small');
  const before = note?.textContent;
  if (note) note.textContent = 'Finding the song…';
  const id = await songLink({ title: track.title, artist: artist.name }).catch(() => '');
  if (note) note.textContent = before;
  if (!id) { toast(`${track.title}: not found to play.`); return; }
  const group = { channel: { name: String(artist.name).toUpperCase(), input: '' }, albums: [] };
  beginMusic(group, { input: `https://www.youtube.com/watch?v=${id}`, name: track.title, poster: track.cover }, [{ id, title: track.title, cover: track.cover || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, url: `https://www.youtube.com/watch?v=${id}` }], 0, 0);
}

/** For you: artists similar to several of yours (each of your artists' similar list, a week old at most). */
const fy = { rows: new Map(), busy: false, day: '', running: null };
/** Resolves when the look-up (this one, or one already running) is done, so callers can wait for the rows. */
function checkForYou() {
  if (fy.running) return fy.running;
  if (fy.day === nrToday()) return Promise.resolve();
  fy.running = checkForYouNow().finally(() => { fy.running = null; });
  return fy.running;
}
async function checkForYouNow() {
  fy.busy = true;
  try {
    for (const entry of musicLibrary()) {
      const name = entry.channel.name;
      const similar = await falSimilar(await falMbid(name));
      if (similar) fy.rows.set(name, similar);
    }
    fy.day = nrToday();
  } finally { fy.busy = false; }
  if (!$('music-menu').hidden && musicMenuView.mode === 'root' && musicRootTab === 'foryou') buildMusicMenu();
}
function forYouShelf() {
  const list = forYou([...fy.rows].map(([artist, similar]) => ({ artist, similar })), falMine());
  const promo = pickArtistsPromo();
  if (!list.length) return el('div', {}, promo, el('p', { class: 'music-empty', textContent: fy.busy ? 'Finding artists like yours…' : 'Nothing yet. Add a few artists to the MUSIC folder.' }));
  const like = (names) => `Like ${names.slice(0, 3).map((name) => capsToTitle(name)).join(', ')}${names.length > 3 ? ` +${names.length - 3}` : ''}`;
  return el('div', {}, promo, el('section', { class: 'music-artist-section' }, el('ul', {}, ...list.map((artist) => falRow(artist, like(artist.because), { mode: 'root' })))));
}

/* Pick One for artists (notes/plans/pick-artists.md): two artists you don't have, tap the one you'd rather follow,
   10 rounds, then Artists for you with + Add. Hover (laptop) / hold (phone) plays 30 seconds of their top song. */
const ARTIST_PICK_KEY = 'multigrid.pickartists.v1';
function artistTaste() {
  try {
    const taste = JSON.parse(localStorage.getItem(ARTIST_PICK_KEY) || 'null');
    return taste && Array.isArray(taste.picks) ? { picks: taste.picks, known: Array.isArray(taste.known) ? taste.known : [] } : emptyArtistTaste();
  } catch { return emptyArtistTaste(); }
}
function saveArtistTaste(taste) {
  try { localStorage.setItem(ARTIST_PICK_KEY, JSON.stringify(mergeArtistTaste(taste, emptyArtistTaste()))); } catch { /* kept for this visit */ }
  window.dispatchEvent(new CustomEvent('multigrid:pickartists'));
}
/** The taste as the synced doc has it; no sync event, no loop. */
function replaceArtistTaste(taste) {
  try { localStorage.setItem(ARTIST_PICK_KEY, JSON.stringify({ picks: taste.picks || [], known: taste.known || [] })); } catch { /* kept for this visit */ }
}
let artistSession = null;
// December's charts fill with old Christmas songs; their singers aren't artists to discover.
const HOLIDAY_SONG = /christmas|xmas|jingle|holiday|santa|snow|sleigh|mistletoe|rudolph|navidad|feliz|winter wonderland|silent night|noel|reindeer/i;
let artistClip = null;
const falTopClips = (id) => falAsk(`top2:${id}`, deezerTopUrl(id), (answer) => parseTop(answer));

function pickArtistsPromo() {
  return el('button', { type: 'button', class: 'pick-promo-card pa-promo', on: { click: () => openPickArtists() } },
    el('span', { class: 'pick-promo-cards' }, el('span'), el('span')),
    el('span', { class: 'pick-promo-text' }, el('b', { textContent: 'Find new artists' }), el('small', { textContent: 'Pick One: choose between two artists, ten times, and add the ones you like.' })),
    el('span', { class: 'pick-promo-go', textContent: 'Pick One' }));
}

function stopArtistClip() {
  if (artistClip) { artistClip.pause(); artistClip.removeAttribute('src'); artistClip.load?.(); }
}
function playArtistClip(url) {
  if (!url) return;
  if (!artistClip) artistClip = new Audio();
  // Music and podcasts wait while a clip plays.
  if (musicState && !musicPaused) musicPause();
  if (podcastAudio && !podcastAudio.paused) podcastAudio.pause();
  artistClip.src = url;
  artistClip.volume = 0.9;
  artistClip.play().catch(() => {});
}

async function openPickArtists() {
  let box = document.getElementById('pick-artists-box');
  if (!box) {
    box = el('dialog', { id: 'pick-artists-box', class: 'dialog pick-box pa-box', aria: { label: 'Find new artists' } });
    box.addEventListener('close', () => { stopArtistClip(); artistSession = null; });
    document.body.append(box);
  }
  artistSession = { loading: true, pool: [], shown: new Set(), round: 0, pair: null, results: null, similarOf: new Map(), random: randomOf(Date.now()), more: false };
  drawPickArtists();
  if (!box.open) openDialog(box);
  if (!fy.rows.size) await checkForYou().catch(() => {});
  const charts = await loadJob('charts.json').catch(() => null);
  const chartNames = [...new Set((charts?.charts ?? []).flatMap((chart) => (chart.entries ?? []).slice(0, 25).filter((entry) => !HOLIDAY_SONG.test(`${entry.title} ${entry.artist}`)).map((entry) => leadArtist(entry.artist))).filter(Boolean))];
  if (!artistSession) return;
  const taste = artistTaste();
  artistSession.pool = artistPool([...fy.rows].map(([artist, similar]) => ({ artist, similar })), chartNames, falMine(), taste.known);
  artistSession.loading = false;
  artistNext();
}

function artistNear(taste) { return artistNeighbours(taste, artistSession?.similarOf); }

function artistNext() {
  const session = artistSession;
  if (!session) return;
  const taste = artistTaste();
  const near = artistNear(taste);
  if (session.round >= ARTIST_ROUNDS) {
    session.results = artistsForYou(session.pool, { taste, near });
    session.pair = null;
  } else {
    session.pair = nextArtistPair(session.pool, { round: session.round + (session.more ? 4 : 0), taste, near, shown: session.shown, random: session.random });
    if (!session.pair) session.results = artistsForYou(session.pool, { taste, near });
  }
  drawPickArtists();
}

/** The artist you picked: their own similar artists join the pool and steer the next pairs. */
async function artistLearn(item) {
  const session = artistSession;
  const mbid = item.mbid || await falMbid(item.name).catch(() => '');
  const similar = mbid ? await falSimilar(mbid) : null;
  if (!similar || artistSession !== session) return;
  session.similarOf.set(item.key, similar);
  const known = new Set(session.pool.map((entry) => entry.key));
  for (const extra of artistPool([{ artist: item.name, similar }], [], falMine(), artistTaste().known)) {
    if (!known.has(extra.key)) session.pool.push(extra);
  }
}

function artistChoose(winner, loser) {
  const session = artistSession;
  if (!session) return;
  stopArtistClip();
  if (winner && loser) {
    const taste = artistTaste();
    taste.picks.push({ w: winner.key, l: loser.key, at: Date.now() });
    saveArtistTaste(taste);
    artistLearn(winner);
    session.round += 1;
  }
  session.pair?.forEach((item) => session.shown.add(item.key));
  artistNext();
}

function artistKnown(item) {
  const taste = artistTaste();
  taste.known.push(item.key);
  saveArtistTaste(taste);
  if (artistSession) artistSession.pool = artistSession.pool.filter((entry) => entry.key !== item.key);
  artistChoose(null, null);
}

const artistNote = (item) => (item.because.length
  ? `Like ${item.because.slice(0, 2).map((name) => capsToTitle(name)).join(', ')}${item.because.length > 2 ? ` +${item.because.length - 2}` : ''}`
  : item.chart ? 'On the charts' : '');

/** Picture, best-known song and its clip, filled in when Deezer answers. */
function artistDetails(item, { picture, song, onClip }) {
  falDeezer(item.name).then(async (artist) => {
    if (artist?.picture && picture) picture.append(el('img', { src: artist.picture, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }));
    const top = artist?.id ? await falTopClips(artist.id) : null;
    item.tops = artistOwnSongs(top, item);
    const first = item.tops[0];
    if (first) {
      item.top = first;
      if (song) song.textContent = `♪ ${first.title}`;
      onClip?.(first.preview || '');
    }
  });
}

function artistCard(item, other) {
  const picture = el('span', { class: 'pa-photo' });
  const song = el('small', { class: 'pa-song', textContent: '' });
  let clip = '';
  let held = false;
  let timer = null;
  const card = el('button', { type: 'button', class: 'pick-card pa-card', title: `I'd rather follow ${item.name}` },
    picture,
    el('span', { class: 'pick-card-text' }, el('b', { textContent: item.name }), el('small', { textContent: artistNote(item) }), song));
  // Laptop: hover plays the clip. Phone: press and hold plays it; letting go stops it (and isn't a pick).
  card.addEventListener('mouseenter', () => { if (!onPhoneScreen()) playArtistClip(clip); });
  card.addEventListener('mouseleave', () => { if (!onPhoneScreen()) stopArtistClip(); });
  card.addEventListener('contextmenu', (event) => event.preventDefault());
  card.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    held = false;
    clearTimeout(timer);
    timer = setTimeout(() => { held = true; playArtistClip(clip); }, 300);
  });
  const release = () => { clearTimeout(timer); if (held) stopArtistClip(); };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);
  card.addEventListener('click', () => {
    if (held) { held = false; return; }
    artistChoose(item, other);
  });
  artistDetails(item, { picture, song, onClip: (url) => { clip = url; card.dataset.clip = url ? 'yes' : 'no'; } });
  return el('div', { class: 'pick-side' }, card,
    el('button', { type: 'button', class: 'pick-seen', textContent: 'Already know them', on: { click: () => artistKnown(item) } }));
}

/** Their own songs first (Deezer's top list includes ones they're only featured on, like GloRilla's "Sticky"). */
function artistOwnSongs(top, item) {
  const list = Array.isArray(top) ? top : [];
  return [...list.filter((song) => artistKey(song.artist) === item.key), ...list.filter((song) => artistKey(song.artist) !== item.key)];
}

/** + Add: the artist's YouTube channel (from their top song's official video) and their best-known album. */
async function pickAddArtist(item, button) {
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = 'Adding…';
  const folder = String(item.name).toUpperCase();
  try {
    if (!item.tops) {
      const artist = await falDeezer(item.name);
      item.tops = artistOwnSongs(artist?.id ? await falTopClips(artist.id) : null, item);
    }
    // Up to three of their songs, until one's official video names their channel.
    let song = null;
    let id = '';
    let channel = '';
    for (const candidate of (item.tops || []).slice(0, 3)) {
      const video = await songLink({ title: candidate.title, artist: item.name }).catch(() => '');
      const about = video ? await ytOembed(video) : null;
      // Their channel only ("LilWayneVEVO", "Lil Wayne - Topic"), never the main artist of a song they're on.
      const squash = (text) => artistKey(text).replace(/ /g, '');
      if (!about || !squash(about.author_name).includes(squash(item.name))) continue;
      const direct = String(about?.author_url || '').match(/\/channel\/(UC[\w-]{22})/)?.[1] || '';
      const handle = direct ? '' : channelHandle(about);
      const found = direct || (handle ? (await loadYouTubeChannel(handle).catch(() => null))?.header?.id : '');
      if (found) { song = candidate; id = video; channel = found; break; }
    }
    if (!channel) { toast(`Couldn't find ${item.name}'s YouTube channel.`); return; }
    saveFavorite(`https://www.youtube.com/channel/${channel}/videos`, folder, 'MUSIC');
    // Their best-known album; if YouTube Music has none by that name, the song itself as a single. An artist
    // card needs one or the other to show in Music.
    let album = false;
    if (song?.album && artistKey(song.album) !== artistKey(song.title)) {
      const pick = await nrFind({ id: `pa:${item.key}:${artistKey(song.album)}`, title: song.album, artist: item.name, kind: 'Album', folder }).catch(() => null);
      if (pick?.list) { saveFavorite(`https://music.youtube.com/playlist?list=${pick.list}`, `${folder} · ${song.album.toUpperCase()}`, 'MUSIC', undefined, song.cover || undefined); album = true; }
    }
    if (!album) saveFavorite(`https://www.youtube.com/watch?v=${id}`, `${folder} · ${song.title.toUpperCase()}`, 'MUSIC', undefined, song.cover || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    refreshFavorites();
    toast(`${item.name} is in your Music now.`);
    button.textContent = 'Added';
  } finally {
    if (button.textContent !== 'Added') { button.disabled = false; button.textContent = '+ Add'; }
  }
}

function drawPickArtists() {
  const box = document.getElementById('pick-artists-box');
  const session = artistSession;
  if (!box || !session) return;
  const head = el('div', { class: 'pick-head' },
    el('h2', { textContent: 'Find new artists' }),
    el('span', { class: 'pick-kinds' }),
    iconButton('close', 'Close', () => box.close()));
  let body;
  if (session.loading) {
    body = el('div', { class: 'pick-body' }, el('p', { class: 'pick-question', textContent: 'Finding artists like yours…' }));
  } else if (session.results) {
    body = el('div', { class: 'pick-body' },
      el('p', { class: 'pick-question', textContent: session.results.length ? 'Artists for you' : 'That was everyone for now.' }),
      el('ul', { class: 'pick-results' }, ...session.results.map((item) => {
        const picture = el('span', { class: 'pick-result-art pa-result-art' });
        const song = el('small', { textContent: '' });
        artistDetails(item, { picture, song });
        const added = falMine().some((name) => artistKey(name) === item.key);
        return el('li', { class: 'pick-result' }, picture,
          el('span', { class: 'pick-result-text' }, el('b', { textContent: item.name }), el('small', { textContent: artistNote(item) }), song),
          el('span', { class: 'pick-result-actions' },
            el('button', { type: 'button', class: 'pick-btn', textContent: 'Play top song', on: { async click(event) {
              const button = event.currentTarget;
              if (!item.top) { const artist = await falDeezer(item.name); item.top = artistOwnSongs(artist?.id ? await falTopClips(artist.id) : null, item)[0] || null; }
              if (!item.top) { toast(`${item.name}: no song found.`); return; }
              stopArtistClip();
              falPlaySong(item.top, { name: item.name }, button);
            } } }),
            el('button', { type: 'button', class: 'pick-btn pa-add', textContent: added ? 'Added' : '+ Add', disabled: added, on: { click: (event) => pickAddArtist(item, event.currentTarget) } })));
      })),
      el('div', { class: 'pick-foot' }, el('button', { type: 'button', class: 'pick-btn', textContent: 'Keep going', on: { click: () => { session.round = 0; session.more = true; session.results = null; artistNext(); } } })));
  } else if (session.pair) {
    const [a, b] = session.pair;
    body = el('div', { class: 'pick-body' },
      el('p', { class: 'pick-question' }, 'Which would you rather follow?', el('small', { textContent: `${session.round + 1} of ${ARTIST_ROUNDS}` })),
      el('p', { class: 'pa-hint', textContent: onPhoneScreen() ? 'Press and hold a card to hear them.' : 'Point at a card to hear them.' }),
      el('div', { class: 'pick-pair' }, artistCard(a, b), el('span', { class: 'pick-or', textContent: 'or' }), artistCard(b, a)),
      el('div', { class: 'pick-foot' }, el('button', { type: 'button', class: 'pick-btn', textContent: 'Neither', on: { click: () => artistChoose(null, null) } })));
  } else {
    body = el('div', { class: 'pick-body' }, el('p', { class: 'pick-question', textContent: 'Add a few artists to the MUSIC folder first, then try again.' }));
  }
  box.replaceChildren(head, body);
}

/** A replay plays in a tile of its own beside the game, with the sound; it closes itself at the end. */
function playReplay(gameId, clip) {
  // On the phone the replay plays right in the X-Ray sheet, so you never leave it.
  if (onPhoneScreen()) { playReplayInSheet(clip); return; }
  if (xr.replay) endReplay();
  // Kept by stream, not tile: adding the replay's tile can change the layout and every tile's id.
  const mutes = Object.fromEntries(ws.tiles.filter(isStream).map((tile) => [tile.input, Boolean(tile.muted)]));
  const id = addStream(clip.url, { mode: 'add' }, clip.title);
  if (!id) return;
  xr.replay = { id, gameId, mutes };
  for (const tile of muteableTiles()) {
    if (tile.id === id) continue;
    if (!tile.muted) { tile.muted = true; grid.viewFor(tile.id)?.setMuted(true); }
  }
  const tile = tileById(id);
  if (tile) { tile.muted = false; tile.volume = tile.volume || 100; }
  commit();
  // Sound on as soon as its player exists, and away when the clip ends.
  let tries = 0;
  const hook = () => {
    const view = grid.viewFor(id);
    const video = view?.player?.el instanceof HTMLVideoElement ? view.player.el : view?.player?.media;
    if (!(video instanceof HTMLVideoElement)) {
      // A clip that can't play closes itself rather than leaving a broken tile.
      if (view?.root.querySelector('.tile-error') && xr.replay?.id === id) { endReplay(); toast("That replay couldn't play."); return; }
      if (tries++ < 40 && xr.replay?.id === id) setTimeout(hook, 250);
      return;
    }
    view.setMuted(false);
    video.addEventListener('ended', () => { if (xr.replay?.id === id) endReplay(); }, { once: true });
    video.addEventListener('error', () => { if (xr.replay?.id === id) { endReplay(); toast("That replay couldn't play."); } }, { once: true });
  };
  hook();
}

function playReplayInSheet(clip) {
  const holder = xrayHolder();
  holder.querySelector('.xr-player')?.dispatchEvent(new Event('replay-done'));
  const mutes = Object.fromEntries(ws.tiles.filter(isStream).map((tile) => [tile.id, Boolean(tile.muted)]));
  for (const tile of muteableTiles()) if (!tile.muted) { tile.muted = true; grid.viewFor(tile.id)?.setMuted(true); }
  const video = el('video', { src: clip.url, autoplay: true, playsInline: true, controls: true, poster: clip.thumb || '' });
  const player = el('div', { class: 'xr-player' }, video,
    el('div', { class: 'xr-player-bar' }, el('b', { textContent: clip.title }), iconButton('close', 'Close replay', () => player.dispatchEvent(new Event('replay-done')))));
  let done = false;
  player.addEventListener('replay-done', () => {
    if (done) return;
    done = true;
    video.pause();
    player.remove();
    for (const tile of ws.tiles.filter(isStream)) {
      if (!(tile.id in mutes) || tile.muted === mutes[tile.id]) continue;
      tile.muted = mutes[tile.id];
      grid.viewFor(tile.id)?.setMuted(tile.muted);
    }
    commit();
  });
  video.addEventListener('ended', () => player.dispatchEvent(new Event('replay-done')), { once: true });
  video.addEventListener('error', () => { player.dispatchEvent(new Event('replay-done')); toast("That replay couldn't play."); }, { once: true });
  holder.querySelector('.xr-head')?.after(player);
  holder.querySelector('.xr-body')?.scrollTo({ top: 0 });
  video.play().catch(() => {});
}

function endReplay() {
  const replay = xr.replay;
  if (!replay) return;
  xr.replay = null;
  if (tileById(replay.id)) removeTile(ws, replay.id);
  for (const tile of ws.tiles.filter(isStream)) {
    if (!(tile.input in replay.mutes) || tile.muted === replay.mutes[tile.input]) continue;
    tile.muted = replay.mutes[tile.input];
    grid.viewFor(tile.id)?.setMuted(tile.muted);
  }
  commit();
}

/* X-Ray for films, and "tap any face" (hand-off notes: notes/plans/xray-films-extras.md).
   TVmaze knows shows only; films and people come from Wikidata (src/films.js), the story and
   posters from Wikipedia. Tapping a cast member opens their page inside X-Ray (a back arrow
   returns); every title on it can play in Atlantic, which uses the same TMDB numbers. Answers
   are kept a week in multigrid.films.v1. */
const FILMS_KEY = 'multigrid.films.v1';
var filmsKept = null; // eslint-disable-line no-var
function filmsCached(key, make) {
  if (!filmsKept) { try { filmsKept = JSON.parse(localStorage.getItem(FILMS_KEY) || '{}') || {}; } catch { filmsKept = {}; } }
  const kept = filmsKept[key];
  if (kept && Date.now() - kept.at < 7 * 86400000) return Promise.resolve(kept.value);
  return Promise.resolve().then(make).then((value) => {
    if (value) {
      filmsKept[key] = { at: Date.now(), value };
      const keys = Object.keys(filmsKept);
      if (keys.length > 120) keys.sort((a, b) => filmsKept[a].at - filmsKept[b].at).slice(0, keys.length - 120).forEach((old) => delete filmsKept[old]);
      try { localStorage.setItem(FILMS_KEY, JSON.stringify(filmsKept)); } catch { /* not remembered */ }
    }
    return value ?? null;
  }).catch(() => null);
}
const askWikidata = (query) => fetch(sparqlUrl(query)).then((answer) => (answer.ok ? answer.json() : null));
/** Wikipedia's API answers "too many requests" now and then: one retry after a pause. */
const wikiJson = (url) => fetch(url).then((answer) => (answer.status === 429 ? new Promise((done) => setTimeout(done, 1500)).then(() => fetch(url)) : answer)).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null);
const filmSummary = (page) => (page ? filmsCached(`wiki:${page}`, () => fetch(wikiSummaryUrl(page)).then((answer) => (answer.ok ? answer.json() : null)).then((answer) => (answer ? parseWikiSummary(answer) : null))) : Promise.resolve(null));

/** X-Ray's Scores section: IMDb with its vote count, Rotten Tomatoes when the Top 10 has it. */
function xrayScores(title, imdb) {
  const top = topScoresFor(title);
  if (!imdb && !Number.isFinite(top.rt)) return null;
  return xrSection('Scores', el('div', { class: 'xr-scores' },
    scoreChip({ imdb: top.imdb ?? imdb?.rating ?? null, rt: top.rt ?? null, fresh: top.fresh }),
    imdb ? el('small', { textContent: `${votesText(imdb.votes)} IMDb ratings${top.fresh ? ' · Certified Fresh' : ''}` }) : null,
    imdb ? el('a', { class: 'xr-more', href: `https://www.imdb.com/title/${imdb.id}/`, target: '_blank', rel: 'noopener noreferrer', textContent: 'IMDb page' }) : null));
}

/** A cast as faces; each one opens that person's page. */
function castList(people) {
  return el('ul', { class: 'xr-cast' }, ...people.map((person) => el('li', {},
    el('button', { type: 'button', class: 'xr-person', aria: { label: `${person.name}: their films and shows` }, on: { click: () => openPerson(person) } },
      person.photo ? el('img', { src: person.photo, alt: '', referrerPolicy: 'no-referrer', loading: 'lazy', on: { error(event) { event.currentTarget.replaceWith(el('span', { class: 'xr-face', textContent: person.name.slice(0, 1) })); } } }) : el('span', { class: 'xr-face', textContent: person.name.slice(0, 1) }),
      el('b', { textContent: person.name }),
      person.character ? el('small', { textContent: person.character }) : null))));
}

/** A trailer or extra as a clip row, played like a Replay. */
function extraClip(tile, clip) {
  return el('li', {}, el('button', { type: 'button', class: 'xr-clip', on: { click: () => playExtra(clip) } },
    el('span', { class: 'xr-clip-art' }, el('img', { src: `https://i.ytimg.com/vi/${clip.id}/hqdefault.jpg`, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }), el('span', { class: 'xr-clip-play' }, icon('play', 14))),
    el('span', { class: 'xr-clip-text' }, el('b', { textContent: clip.title }), clip.note ? el('small', { textContent: clip.note }) : null)));
}

/* Extras: trailers, recaps, promos and cast interviews for the shows and films in the Top 10s,
   Today and Favorites, found on YouTube by a job (tools/build-extras.mjs → extras.json). */
var extrasLoad = null; // eslint-disable-line no-var
function extrasFor(title) {
  if (!extrasLoad || Date.now() - extrasLoad.at > 3600000) {
    extrasLoad = { at: Date.now(), data: fetch('extras.json', { cache: 'no-cache' }).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null) };
  }
  return extrasLoad.data.then((data) => data?.titles?.[normTitle(titleOf(title).title)]?.clips ?? []);
}
var recapsLoad = null; // eslint-disable-line no-var
/** The season recap job's entry for a show, or null. */
function recapsFor(title) {
  if (!recapsLoad || Date.now() - recapsLoad.at > 3600000) {
    recapsLoad = { at: Date.now(), data: fetch('recaps.json', { cache: 'no-cache' }).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null) };
  }
  return recapsLoad.data.then((data) => data?.shows?.[normTitle(titleOf(title).title)] ?? null);
}
const clipLength = (total) => (total ? `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}` : '');
/** The one season recap for a show, above the rest of X-Ray. */
function recapSection(tile, recap) {
  if (!recap?.clip) return null;
  const season = Number(recap.season) || Number(recap.latest) || 0;
  const note = [
    recap.series ? 'All seasons' : season ? `Season ${season}` : '',
    !recap.series && Number(recap.next) > season ? `before season ${recap.next}` : '',
    recap.clip.channel,
    clipLength(recap.clip.seconds),
  ].filter(Boolean).join(' · ');
  return xrSection(recap.series ? 'Series recap' : 'Season recap', el('ul', { class: 'xr-clips' }, extraClip(tile, {
    id: recap.clip.id,
    title: recap.clip.title,
    note,
  })));
}
/** The Extras section; a film's official trailer from Wikidata leads when the job found no trailer. */
function extrasSection(tile, clips, trailer = null, { skipRecap = false } = {}) {
  const list = clips.filter((clip) => !(skipRecap && clip.kind === 'Recap'));
  if (trailer && !list.some((clip) => clip.id === trailer.id || clip.kind === 'Trailer')) {
    list.unshift({ ...trailer, kind: 'Trailer' });
  }
  if (!list.length) return null;
  // Recap first, then the rest by kind. Headings make the list readable instead of one mixed strip.
  const order = ['Recap', 'Trailer', 'Featurette', 'Promo', 'Interview'];
  const labels = { Recap: 'Season recap', Trailer: 'Trailers', Featurette: 'Behind the scenes', Promo: 'Promos', Interview: 'Interviews', Other: 'More' };
  const groups = new Map();
  for (const clip of list) {
    const kind = order.includes(clip.kind) ? clip.kind : 'Other';
    groups.set(kind, [...(groups.get(kind) ?? []), clip]);
  }
  const sections = [...order, 'Other'].filter((kind) => groups.get(kind)?.length).map((kind) => el('div', { class: 'xr-extra-group' },
    el('h4', { class: 'xr-subh', textContent: labels[kind] }),
    el('ul', { class: 'xr-clips' }, ...groups.get(kind).map((clip) => extraClip(tile, {
      id: clip.id,
      title: clip.title,
      note: clip.note || [clip.channel, clipLength(clip.seconds)].filter(Boolean).join(' · '),
    })))));
  return xrSection('Extras', ...sections);
}

const filmExtraLists = new Map();
/** Behind the scenes and cast interviews for any film, from one YouTube search read via r.jina.ai. */
function filmExtras(film) {
  const key = `${film.name}|${film.year}`;
  if (!filmExtraLists.has(key)) {
    filmExtraLists.set(key, fetch(extrasSearchUrl(film)).then((answer) => (answer.ok ? answer.text() : '')).then((text) => pickFilmExtras(text, film)).catch(() => []));
  }
  return filmExtraLists.get(key);
}

/**
 * More like this for a film: JustWatch's similar films (the weekly job covers every film MULTIGRID shows),
 * else "More from <director>" and "More with <lead actor>" from Wikidata, playable in Atlantic.
 * Hidden until something arrives.
 */
function filmMoreSection(tile, film, lead) {
  const section = el('section', { class: 'xr-section', style: 'display:none' }, el('h3', { class: 'xr-h', textContent: 'More like this' }));
  const reveal = (...children) => {
    if (!children.length || xr.id !== tile.id) return;
    section.append(...children);
    section.style.display = '';
  };
  (async () => {
    const job = await similarJobFor(film.name, 'film');
    if (job?.length) {
      reveal(el('p', { class: 'xr-similar-reason', textContent: `Because you're watching ${film.name}` }), el('ul', { class: 'xr-similar-list' }, ...job.map(similarRow)));
      return;
    }
    const shelves = [];
    const shelf = async (heading, titles) => {
      const list = titles.filter((title) => title.tmdb !== film.tmdb).slice(0, 6);
      if (!list.length) return;
      const pages = list.map((title) => title.wiki).filter(Boolean);
      const posters = pages.length ? new Map(Object.entries(await filmsCached(`posters:${pages.join('|')}`, () => wikiJson(wikiImagesUrl(pages)).then((answer) => (answer ? Object.fromEntries(parseWikiImages(answer)) : null))) || {})) : new Map();
      shelves.push(el('h4', { class: 'xr-subh', textContent: heading }), el('ul', { class: 'xr-titles' }, ...list.map((title) => titleCard(title, posters.get(title.wiki) || ''))));
    };
    if (film.directors[0]) {
      const works = await filmsCached(`dirworks:${film.id}`, () => askWikidata(directorWorksQuery(film.id)).then((answer) => (answer ? parseTitles(answer) : null)));
      if (works?.length) await shelf(`More from ${film.directors[0]}`, works.slice().sort((a, b) => b.year - a.year));
    }
    if (lead?.id) {
      const person = await filmsCached(`person:${lead.id}`, () => Promise.all([askWikidata(personInfoQuery(lead.id)), askWikidata(personWorksQuery(lead.id))]).then(([info, works]) => (info && works ? parsePerson(info, works, lead.id) : null)));
      if (person?.titles?.length) await shelf(`More with ${lead.name}`, person.titles);
    }
    reveal(...shelves);
  })().catch(() => {});
  return section;
}

/* ---------- Franchises in X-Ray ---------- */

const FRANCHISE_READER = 'https://r.jina.ai/';
const franchiseMemory = new Map();
const franchiseOrders = new Map();
const franchiseMemo = (key) => franchiseMemory.get(key) || null;

function franchiseReader(url, html = false) {
  return fetch(`${FRANCHISE_READER}${url}`, {
    headers: html ? { 'X-Return-Format': 'html', Accept: 'text/html' } : {},
    cache: 'no-cache',
    signal: AbortSignal.timeout?.(30000),
  }).then((answer) => (answer.ok ? answer.text() : '')).catch(() => '');
}

async function franchiseForFilm(film) {
  const tmdb = String(film?.tmdb || '');
  if (!tmdb) return null;
  const key = `franchise:film:${tmdb}`;
  if (franchiseMemory.has(key)) return franchiseMemory.get(key);
  const found = await filmsCached(key, async () => {
    const answer = await askWikidata(franchiseCandidatesQuery({
      q: film.id, imdb: film.imdb, tmdb, kind: 'film',
    }));
    const candidates = parseFranchiseCandidates(answer);
    let best = null;
    for (const candidate of candidates) {
      const parts = parseFranchiseParts(await askWikidata(franchisePartsQuery(candidate.id)))
        .filter((entry) => entry.kind === 'film' && entry.tmdb);
      if (parts.length >= 2 && parts.some((entry) => entry.tmdb === tmdb)
        && parts.length > (best?.entries.length || 0)) {
        best = { source: 'wikidata', id: candidate.id, name: candidate.name, entries: parts };
      }
    }
    if (best) return { ...best, currentKey: franchiseKey('film', tmdb) };

    const html = await franchiseReader(`https://www.themoviedb.org/movie/${tmdb}`, true);
    const collectionId = collectionIdFromMovieHtml(html);
    if (!collectionId) return null;
    const collection = parseTmdbCollection(await franchiseReader(`https://www.themoviedb.org/collection/${collectionId}`));
    if (!collection || !collection.entries.some((entry) => entry.tmdb === tmdb)) return null;
    collection.id = collectionId;
    return { ...collection, currentKey: franchiseKey('film', tmdb) };
  });
  franchiseMemory.set(key, found || null);
  return found;
}

async function franchiseForShow(show, atlantic) {
  const imdb = String(show?.imdb || '');
  const tmdb = String(atlantic?.tmdb || '');
  if (!imdb && !tmdb) return null;
  const key = `franchise:show:${imdb || tmdb}`;
  if (franchiseMemory.has(key)) return franchiseMemory.get(key);
  const found = await filmsCached(key, async () => {
    const answer = await askWikidata(franchiseCandidatesQuery({ imdb, tmdb, kind: 'show' }));
    const candidates = parseFranchiseCandidates(answer);
    let best = null;
    for (const candidate of candidates) {
      const parts = parseFranchiseParts(await askWikidata(franchisePartsQuery(candidate.id)))
        .filter((entry) => entry.tmdb);
      const current = parts.find((entry) => (imdb && entry.imdb === imdb) || (tmdb && entry.tmdb === tmdb));
      if (current && parts.length >= 2 && parts.length > (best?.entries.length || 0)) {
        best = {
          source: 'wikidata', id: candidate.id, name: candidate.name,
          entries: parts, currentKey: current.key,
        };
      }
    }
    return best;
  });
  franchiseMemory.set(key, found || null);
  return found;
}

function franchiseSaved(entry) {
  return listFavorites().find((item) => {
    const info = titleFavoriteInfo(item.input);
    return info && info.kind === entry.kind && Number(info.tmdb) === Number(entry.tmdb);
  }) || null;
}

function franchiseSavedInput(entry) {
  const favorite = franchiseSaved(entry);
  if (favorite) return favorite.input;
  return listPlaces(60).find((place) => {
    const info = titleFavoriteInfo(place.input);
    return info && info.kind === entry.kind && Number(info.tmdb) === Number(entry.tmdb);
  })?.input || '';
}

function franchiseProgress(entry) {
  const saved = franchiseSavedInput(entry);
  if (entry.kind === 'film') return filmProgress(saved || atlanticMovieUrl(entry.tmdb));
  return seriesProgress(saved || atlanticUrl(entry.tmdb, 1, 1)) || '';
}

function franchiseWatched(entry) {
  const key = titleKey(entry.title);
  return watchedTitles().some((name) => titleKey(name) === key);
}

function franchisePoster(entry) {
  if (entry.poster) return Promise.resolve(entry.poster);
  const key = `franchiseposter:${entry.kind}:${entry.kind === 'film' ? entry.tmdb : entry.imdb || entry.tmdb}`;
  return filmsCached(key, async () => {
    if (entry.kind === 'film') {
      return parseMoviePoster(await franchiseReader(`https://www.themoviedb.org/movie/${entry.tmdb}`));
    }
    if (!entry.imdb) return '';
    const show = await tvmaze(lookupImdbUrl(entry.imdb));
    return show?.image?.original || show?.image?.medium || '';
  }).then((url) => {
    if (url) entry.poster = url;
    return url;
  });
}

function franchiseAction(entry, refresh = null) {
  if (isFuture(entry)) return { label: `Coming ${shortDate(entry.release)}`, disabled: true, run: null };
  const saved = franchiseSavedInput(entry);
  if (saved) return {
    label: 'Play here',
    disabled: false,
    run: () => {
      const tile = tileById(xr.id);
      if (!tile) return;
      const favorite = franchiseSaved(entry)?.input || undefined;
      closeXRay();
      addStream(saved, { mode: 'replace', id: tile.id }, entry.title, saved, null, { favorite });
    },
  };
  return {
    label: entry.kind === 'film' ? 'Add to Movies' : 'Add to Series',
    disabled: false,
    run: () => {
      const added = addTitleFavorite({
        id: entry.tmdb, kind: entry.kind, title: entry.title, poster: entry.poster || '',
      }, { source: 'atlantic' });
      if (added) refresh?.();
    },
  };
}

function franchiseCard(entry, currentKey, observer, refresh = null) {
  const saved = Boolean(franchiseSavedInput(entry));
  const future = isFuture(entry);
  const current = entry.key === currentKey;
  const art = el('span', { class: 'xr-franchise-art' });
  if (entry.poster) {
    const image = el('img', { src: entry.poster, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
    image.addEventListener('error', () => image.remove(), { once: true });
    art.append(image);
  } else {
    art.append(icon(entry.kind === 'film' ? 'film' : 'play', 18));
    observer?.observe(art, entry);
  }
  const score = el('span', { class: 'xr-franchise-score' });
  imdbScore(entry.title, { year: entry.year, kind: entry.kind }).then((found) => {
    if (found?.rating && score.isConnected) score.replaceChildren(scoreChip({ imdb: found.rating }));
  }).catch(() => {});
  const state = franchiseState(entry, {
    currentKey,
    progress: franchiseProgress(entry),
    watched: franchiseWatched(entry),
  });
  const button = el('button', {
    type: 'button',
    disabled: current || future,
    class: `xr-franchise-card${current ? ' is-current' : ''}${future ? ' is-future' : ''}${saved ? ' is-saved' : ''}`,
    title: current ? `${entry.title} · playing` : future ? `${entry.title} · coming ${shortDate(entry.release)}` : `${entry.title} · ${saved ? 'play here' : 'add to your library'}`,
    aria: { label: `${entry.title}${current ? ' · this one' : future ? ' · coming soon' : ''}` },
    on: {
      click: () => {
        if (!current && !future) franchiseAction(entry, refresh).run?.();
      },
    },
  }, art,
  el('b', { textContent: entry.title }),
  el('small', { textContent: [entry.year || '', entry.kind === 'film' ? 'Film' : 'Series'].filter(Boolean).join(' · ') }),
  el('small', { class: 'xr-franchise-state', textContent: state }),
  score);
  return button;
}

function franchiseSection(franchise, currentPoster = '') {
  if (!franchise?.entries?.length || !franchise.currentKey) return null;
  const currentEntry = franchise.entries.find((entry) => entry.key === franchise.currentKey);
  if (!currentEntry) return null;
  if (currentPoster && !currentEntry.poster) currentEntry.poster = currentPoster;
  let order = franchiseOrders.get(franchise.id) || 'release';
  const section = el('section', { class: 'xr-section xr-franchise' });
  let posterObserver = null;
  const refresh = () => draw();

  const draw = () => {
    posterObserver?.disconnect();
    posterObserver = null;
    const ordered = orderFranchise(franchise.entries, franchise.id, order)
      || orderFranchise(franchise.entries, franchise.id, 'release');
    if (!ordered?.length) return;
    const at = ordered.findIndex((entry) => entry.key === franchise.currentKey);
    const next = at >= 0 ? nextEntry(ordered, franchise.currentKey) : null;
    const story = hasStoryOrder(franchise.id, franchise.entries);
    const head = el('div', { class: 'xr-franchise-head' },
      el('h3', { class: 'xr-h', textContent: franchise.name || 'Franchise' }),
      el('small', { class: 'xr-franchise-count', textContent: `${ordered.length} ${ordered.length === 1 ? 'entry' : 'entries'}` }));
    const choices = story ? el('div', { class: 'xr-franchise-order' },
      el('button', {
        type: 'button', class: `xr-franchise-order-btn${order === 'release' ? ' is-on' : ''}`,
        textContent: 'Release order',
        on: { click: () => { if (order === 'release') return; order = 'release'; franchiseOrders.set(franchise.id, order); draw(); } },
      }),
      el('button', {
        type: 'button', class: `xr-franchise-order-btn${order === 'story' ? ' is-on' : ''}`,
        textContent: 'Story order',
        on: { click: () => { if (order === 'story') return; order = 'story'; franchiseOrders.set(franchise.id, order); draw(); } },
      })) : el('small', { class: 'xr-franchise-order-note', textContent: 'Release order' });
    const nextAction = next ? franchiseAction(next, refresh) : null;
    const nextLine = next
      ? el('div', { class: 'xr-franchise-next' },
        el('span', { class: 'xr-franchise-next-text' },
          el('small', { textContent: 'Next' }),
          el('b', { textContent: next.title })),
        nextAction.disabled
          ? el('span', { class: 'xr-franchise-coming', textContent: nextAction.label })
          : el('button', {
            type: 'button', class: 'xr-franchise-play',
            on: { click: nextAction.run },
          }, nextAction.label))
      : el('p', { class: 'xr-franchise-end', textContent: 'You are at the end of this franchise.' });
    const list = el('ul', { class: 'xr-franchise-list' });
    const observer = new IntersectionObserver((items) => {
      for (const item of items) {
        if (!item.isIntersecting) continue;
        const art = item.target;
        const entry = art._franchiseEntry;
        if (!entry || art.dataset.posterAsked) continue;
        art.dataset.posterAsked = '1';
        franchisePoster(entry).then((url) => {
          if (!url || !art.isConnected) return;
          const image = el('img', { src: url, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
          image.addEventListener('error', () => image.remove(), { once: true });
          art.replaceChildren(image);
        }).catch(() => {});
        observer.unobserve(art);
      }
    }, { root: section.closest('.xr-body') || null, rootMargin: '160px' });
    posterObserver = observer;
    for (const entry of ordered) {
      const card = franchiseCard(entry, franchise.currentKey, {
        observe(node) {
          node._franchiseEntry = entry;
          observer.observe(node);
        },
      }, refresh);
      list.append(el('li', {}, card));
    }
    section.replaceChildren(head, choices, nextLine, list);
    requestAnimationFrame(() => {
      const active = list.querySelector('.is-current');
      if (!active) return;
      const listBox = list.getBoundingClientRect();
      const cardBox = active.getBoundingClientRect();
      list.scrollLeft += cardBox.left - listBox.left - (list.clientWidth - cardBox.width) / 2;
    });
  };
  draw();
  return section;
}

function franchisePlaceholder(load, currentPoster = '') {
  const tileId = xr.id;
  const section = el('section', { class: 'xr-section' },
    el('p', { class: 'xr-loading', textContent: 'Finding the franchise…' }));
  load().then((franchise) => {
    const built = franchise ? franchiseSection(franchise, currentPoster) : null;
    if (built && section.isConnected) {
      section.replaceWith(built);
      return;
    }
    if (franchise && !section.isConnected && xr.id === tileId) drawXRay();
    else section.remove();
  }).catch(() => section.remove());
  return section;
}

/** A film: poster, year, runtime, director, the story, scores, the trailer and the cast. */
async function xrayFilm(tile, name, ref, listing) {
  const film = await filmsCached(`film:${ref.tmdb || ref.imdb}`, () => askWikidata(filmQuery(ref)).then(parseFilm));
  if (!film?.id || !film.name) return null;
  const [summary, cast, imdb] = await Promise.all([
    filmSummary(film.wiki),
    filmsCached(`cast:${film.id}`, () => askWikidata(castQuery(film.id)).then((answer) => (answer ? parseCast(answer) : null))),
    imdbScore(film.name, { year: film.year, kind: 'film' }).catch(() => null),
  ]);
  const parts = [el('div', { class: 'xr-hero' },
    summary?.image ? el('img', { class: 'xr-poster', src: summary.image, alt: '', referrerPolicy: 'no-referrer' }) : null,
    el('div', { class: 'xr-hero-text' },
      el('span', { class: 'xr-kicker', textContent: listing?.current ? `On ${name} now` : 'Film' }),
      el('b', { class: 'xr-name', textContent: film.name }),
      el('small', { textContent: [film.year || '', runtimeText(film.minutes), ...film.genres.slice(0, 2).map((genre) => genre.replace(/ film$/, '').replace(/^./, (letter) => letter.toUpperCase()))].filter(Boolean).join(' · ') }),
      film.directors.length ? el('small', { textContent: `Directed by ${film.directors.join(', ')}` }) : null,
      listing?.current ? el('small', { textContent: `Until ${clock(listing.current.end)} · ${leftText((listing.current.end - Date.now()) / 1000)}` }) : null))];
  const scores = xrayScores(film.name, imdb);
  if (scores) parts.push(scores);
  if (summary?.text) {
    // The opening of Wikipedia's summary (about three sentences); the rest is a tap away.
    const sentences = summary.text.match(/[^.!?]+[.!?]+(\s|$)/g) || [summary.text];
    let story = '';
    for (const sentence of sentences) { if (story && story.length + sentence.length > 420) break; story += sentence; }
    parts.push(xrSection('The story', el('p', { class: 'xr-text', textContent: story.trim() }),
      film.wiki ? el('a', { class: 'xr-more', href: `https://en.wikipedia.org/wiki/${film.wiki}`, target: '_blank', rel: 'noopener noreferrer', textContent: 'More on Wikipedia' }) : null));
  }
  // Extras: the trailer and the job's clips at once; behind the scenes and interviews for any film join
  // when one YouTube search (via r.jina.ai) answers, so X-Ray never waits for it.
  const trailer = film.trailer ? { id: film.trailer, title: `${film.name}: official trailer`, note: 'Trailer · YouTube' } : null;
  const known = await extrasFor(film.name);
  let extras = extrasSection(tile, known, trailer) || Object.assign(xrSection('Extras'), { hidden: true });
  parts.push(extras);
  filmExtras(film).then((more) => {
    const fresh = more.filter((clip) => !known.some((have) => have.id === clip.id) && clip.id !== trailer?.id);
    if (!fresh.length || !extras.isConnected) return;
    const rebuilt = extrasSection(tile, [...known, ...fresh], trailer);
    if (rebuilt) { extras.replaceWith(rebuilt); extras = rebuilt; }
  });
  // Music in this film fills in on its own, like Music in this episode.
  parts.push(songsSection('Music in this film', songsForFilm(film.name, film.year)));
  if (cast?.length) parts.push(xrSection('Cast', castList(cast.slice(0, 12))));
  // Trivia goes after Cast (owner, Nov 29).
  if (film.wiki) parts.push(triviaSection(film.wiki));
  // The franchise row fills in on its own; it never holds up the film's own details.
  if (film.tmdb) {
    const known = franchiseMemo(`franchise:film:${film.tmdb}`);
    const section = known ? franchiseSection(known, summary?.image || '') : null;
    parts.push(section || franchisePlaceholder(() => franchiseForFilm(film), summary?.image || ''));
  }
  // More like this goes last, as for series.
  // Wikidata doesn't keep billing order; the film's Wikipedia summary names its lead ("… leads an ensemble cast").
  const story = summary?.text || '';
  const lead = (cast ?? []).map((person) => ({ person, at: story.indexOf(person.name) })).filter((entry) => entry.at >= 0).sort((a, b) => a.at - b.at)[0]?.person || cast?.[0];
  parts.push(filmMoreSection(tile, film, lead));
  return parts;
}

function openPerson(person) {
  xr.people = [...xr.people, person];
  const holder = xrayHolder();
  holder.querySelector('.xr-body')?.replaceChildren(el('p', { class: 'xr-loading', textContent: 'Loading…' }));
  holder.querySelector('.xr-body')?.scrollTo({ top: 0 });
  drawXRay();
}

function closePerson() {
  xr.people = xr.people.slice(0, -1);
  const holder = xrayHolder();
  holder.querySelector('.xr-body')?.replaceChildren(el('p', { class: 'xr-loading', textContent: 'Loading…' }));
  drawXRay();
}

/** A person's page: who they are, what they're known for, and everything else they're in. */
async function xrayPerson(tile, who) {
  // A person opened from search may be a director, writer or creator, so look beyond cast credits.
  const search = Boolean(who.search);
  const suffix = search ? ':search' : '';
  const id = who.id || await filmsCached(`pid:${who.name}${suffix}`, () => askWikidata(personByNameQuery(who.name, { search })).then((answer) => (answer ? parsePersonId(answer) || null : null)));
  const person = id ? await filmsCached(`person:${id}${suffix}`, () => Promise.all([askWikidata(personInfoQuery(id)), askWikidata(personWorksQuery(id, { search }))]).then(([info, works]) => (info && works ? parsePerson(info, works, id) : null))) : null;
  if (!person) return [el('p', { class: 'xr-loading', textContent: `Nothing more is known about ${who.name} yet.` })];
  // Their Wikipedia intro names the roles they're known for.
  const intro = person.wiki ? await filmsCached(`intro:${person.wiki}`, () => wikiJson(wikiIntroUrl(person.wiki)).then((answer) => (answer ? parseIntro(answer) || null : null))) : '';
  const { known, more } = knownFor(person.titles, intro || '');
  const pages = [...known, ...more].map((title) => title.wiki).filter(Boolean);
  const posters = pages.length ? new Map(Object.entries(await filmsCached(`posters:${id}`, () => wikiJson(wikiImagesUrl(pages)).then((answer) => (answer ? Object.fromEntries(parseWikiImages(answer)) : null))) || {})) : new Map();
  const photo = person.photo || who.photo || '';
  const parts = [el('div', { class: 'xr-hero xr-who' },
    photo ? el('img', { class: 'xr-portrait', src: photo, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
    el('div', { class: 'xr-hero-text' },
      el('span', { class: 'xr-kicker', textContent: who.character ? `Plays ${who.character}` : who.department || (who.search ? 'Person' : 'Cast') }),
      el('b', { class: 'xr-name', textContent: person.name || who.name }),
      person.about ? el('small', { textContent: person.about.replace(/^./, (letter) => letter.toUpperCase()) }) : null,
      person.wiki ? el('a', { class: 'xr-more', href: `https://en.wikipedia.org/wiki/${person.wiki}`, target: '_blank', rel: 'noopener noreferrer', textContent: 'Wikipedia' }) : null))];
  const shelf = (titles) => el('ul', { class: 'xr-titles' }, ...titles.map((title) => titleCard(title, posters.get(title.wiki) || '')));
  if (known.length) parts.push(xrSection('Known for', shelf(known)));
  if (more.length) parts.push(xrSection(`More with ${(person.name || who.name).split(' ')[0]}`, shelf(more)));
  if (!person.titles.length) parts.push(el('p', { class: 'xr-text', textContent: 'No films or shows of theirs can be played yet.' }));
  return parts;
}

/** A title on a person's page: poster, name, year and kind, IMDb score, and Play. */
function titleCard(title, poster) {
  const score = el('span', { class: 'xr-title-score' });
  imdbScore(title.name, { year: title.year, kind: title.kind }).then((found) => { if (found?.rating) score.replaceChildren(scoreChip({ imdb: found.rating })); }).catch(() => {});
  return el('li', {}, el('button', { type: 'button', class: 'xr-titlecard', aria: { label: `Play ${title.name}` }, on: { click: () => playTitle(title) } },
    el('span', { class: 'xr-titlecard-art' },
      // The name sits behind the poster: it shows only when there's no picture.
      el('span', { class: 'xr-titlecard-name', textContent: title.name }),
      poster ? el('img', { src: poster, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
      el('span', { class: 'xr-clip-play' }, icon('play', 14))),
    el('b', { textContent: title.name }),
    el('small', { textContent: [title.year || '', title.kind === 'show' ? 'Series' : 'Film'].filter(Boolean).join(' · ') }),
    score));
}

/** Play a title from a person's page: where you left off if it's in Favorites or Continue watching, else Atlantic. */
function playTitle(title) {
  const same = (input) => {
    const found = titleFavoriteInfo(input);
    return found && Number(found.tmdb) === Number(title.tmdb) && found.kind === title.kind;
  };
  const saved = listPlaces(50).find((place) => same(place.input))?.input || listFavorites().find((item) => same(item.input))?.input;
  const input = saved || atlanticLink(title);
  if (!input) return;
  const id = addStream(input, { mode: 'add' }, title.name);
  if (!id) return;
  if (onPhoneScreen()) closeXRay();
  else toast(`${title.name} added`);
}

/** A trailer or extra plays like a Replay: a tile of its own with the sound, gone when it ends (laptop); in the sheet (phone). */
function playExtra(clip) {
  const url = `https://www.youtube.com/watch?v=${clip.id}`;
  if (onPhoneScreen()) { playExtraInSheet(clip); return; }
  if (xr.replay) endReplay();
  // Kept by stream, not tile: adding the replay's tile can change the layout and every tile's id.
  const mutes = Object.fromEntries(ws.tiles.filter(isStream).map((tile) => [tile.input, Boolean(tile.muted)]));
  const id = addStream(url, { mode: 'add' }, clip.title);
  if (!id) return;
  xr.replay = { id, gameId: null, mutes };
  for (const tile of muteableTiles()) {
    if (tile.id === id) continue;
    if (!tile.muted) { tile.muted = true; grid.viewFor(tile.id)?.setMuted(true); }
  }
  const tile = tileById(id);
  if (tile) { tile.muted = false; tile.volume = tile.volume || 100; }
  commit();
  let tries = 0;
  const hook = () => {
    if (xr.replay?.id !== id) return;
    const view = grid.viewFor(id);
    if (view?.root.querySelector('.tile-error')) { endReplay(); toast("That video couldn't play."); return; }
    if (!view?.player || !('onEnded' in view.player)) { if (tries++ < 40) setTimeout(hook, 250); return; }
    view.setMuted(false);
    view.player.onEnded = () => { if (xr.replay?.id === id) endReplay(); };
  };
  hook();
}

function playExtraInSheet(clip, holder = xrayHolder()) {
  holder.querySelector('.xr-player')?.dispatchEvent(new Event('replay-done'));
  const mutes = Object.fromEntries(ws.tiles.filter(isStream).map((tile) => [tile.id, Boolean(tile.muted)]));
  for (const tile of muteableTiles()) if (!tile.muted) { tile.muted = true; grid.viewFor(tile.id)?.setMuted(true); }
  // YouTube's own player, with its "ended" message (enablejsapi) so it closes itself.
  const frame = el('iframe', { src: `https://www.youtube.com/embed/${clip.id}?autoplay=1&playsinline=1&enablejsapi=1&rel=0&origin=${encodeURIComponent(location.origin)}`, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, title: clip.title });
  const player = el('div', { class: 'xr-player' }, frame,
    el('div', { class: 'xr-player-bar' }, el('b', { textContent: clip.title }), iconButton('close', 'Close video', () => player.dispatchEvent(new Event('replay-done')))));
  const onMessage = (event) => {
    if (event.source !== frame.contentWindow) return;
    let data = event.data;
    try { if (typeof data === 'string') data = JSON.parse(data); } catch { return; }
    if (data?.event === 'onStateChange' && data.info === 0) player.dispatchEvent(new Event('replay-done'));
    if (data?.event === 'infoDelivery' && data.info?.playerState === 0) player.dispatchEvent(new Event('replay-done'));
  };
  frame.addEventListener('load', () => frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'xr', channel: 'widget' }), '*'));
  window.addEventListener('message', onMessage);
  let done = false;
  player.addEventListener('replay-done', () => {
    if (done) return;
    done = true;
    window.removeEventListener('message', onMessage);
    player.remove();
    for (const tile of ws.tiles.filter(isStream)) {
      if (!(tile.id in mutes) || tile.muted === mutes[tile.id]) continue;
      tile.muted = mutes[tile.id];
      grid.viewFor(tile.id)?.setMuted(tile.muted);
    }
    commit();
  });
  holder.querySelector('.xr-head')?.after(player);
  holder.querySelector('.xr-body')?.scrollTo({ top: 0 });
}

/* The Dock (laptop): move the mouse to the very bottom edge and a slim bar of favorites slides up.
   Click one to add it; drag it onto a tile to swap that tile to it, or onto an empty slot to fill
   it. Pinned favorites first, then the most opened in the last 30 days, then recent streams
   (dock.js). The drag works like dragging a tile: pointer capture plus elementFromPoint, so it
   passes over streams without covering them. Hand-off notes: notes/plans/dock.md. */
var dockHideTimer = null; // eslint-disable-line no-var
var dockDragging = false; // eslint-disable-line no-var

function dockElements() {
  let dock = document.getElementById('dock');
  if (!dock) {
    dock = el('div', { id: 'dock', class: 'dock', hidden: true, role: 'toolbar', aria: { label: 'Dock: your favorites' } });
    dock.addEventListener('mouseenter', () => clearTimeout(dockHideTimer));
    dock.addEventListener('mouseleave', () => { if (!dockDragging) hideDockSoon(); });
    document.body.append(dock);
    // The edge that opens it: a thin strip along the bottom, cut around Twitch tiles (anything
    // over a Twitch picture stops it).
    const edge = el('div', { id: 'dock-edge', class: 'dock-edge' });
    edge.addEventListener('mouseenter', () => showDock());
    document.body.append(edge);
  }
  return dock;
}

function dockBottom() {
  const ticker = $('ticker');
  return ticker && !ticker.hidden ? ticker.getBoundingClientRect().height : 0;
}

/** The opening edge: the dock's own centered width, in pieces that skip Twitch tiles. */
function placeDockEdge() {
  dockElements();
  const edge = $('dock-edge');
  const { favorites, recent } = dockSources();
  const count = dockItems(loadDock(), favorites, recent).length;
  const off = onPhoneScreen() || !streamCount(ws) || !count;
  edge.hidden = off;
  if (off) return;
  const width = window.innerWidth;
  // 12 slots plus gaps and padding, with 12 px of hit padding on each side.
  const dockWidth = Math.min(width, count * 84 + Math.max(0, count - 1) * 8 + 20 + 24);
  const dockLeft = (width - dockWidth) / 2;
  const dockRight = dockLeft + dockWidth;
  const twitch = ws.tiles.filter((tile) => isVisible(tile) && parseSource(tile.input).kind === 'twitch')
    .map((tile) => grid.viewFor(tile.id)?.root.getBoundingClientRect()).filter(Boolean)
    .filter((rect) => rect.bottom >= window.innerHeight - 8)
    .map((rect) => [Math.max(0, rect.left), Math.min(width, rect.right)]).sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let from = 0;
  for (const [left, right] of twitch) { if (left > from) gaps.push([from, left]); from = Math.max(from, right); }
  if (from < width) gaps.push([from, width]);
  const pieces = gaps
    .map(([left, right]) => [Math.max(left, dockLeft), Math.min(right, dockRight)])
    .filter(([left, right]) => right > left);
  // Always the very bottom of the screen (over the ticker's edge when it's on).
  edge.style.bottom = '0px';
  edge.hidden = !pieces.length;
  edge.replaceChildren(...pieces.map(([left, right]) => el('span', { style: `left:${left}px;width:${right - left}px` })));
}

function showDock() {
  if (onPhoneScreen() || document.querySelector('dialog[open]')) return;
  clearTimeout(dockHideTimer);
  const dock = dockElements();
  drawDock();
  if (!dock.children.length) return;
  dock.style.bottom = `${dockBottom() + 10}px`;
  dock.hidden = false;
  requestAnimationFrame(() => dock.classList.add('is-open'));
}

function hideDockSoon() {
  clearTimeout(dockHideTimer);
  dockHideTimer = setTimeout(() => {
    const dock = document.getElementById('dock');
    if (!dock || dockDragging) return;
    dock.classList.remove('is-open');
    dock.querySelector('.dock-menu')?.remove();
    setTimeout(() => { if (!dock.classList.contains('is-open')) dock.hidden = true; }, 160);
  }, 1000);
}

const DOCK_FULL = 'The Dock is full. Unpin or remove a tile first.';

/** Pins or unpins a dock item; a new pin needs a free slot. */
function setDockPin(item) {
  const data = loadDock();
  if (isDockPinned(data, item.input)) {
    saveDock(dockUnpin(data, item.input));
    drawDock();
    toast(`${item.name} is unpinned.`);
    return;
  }
  if (!canPinToDock(data, item.input)) {
    toast(DOCK_FULL);
    return;
  }
  saveDock(dockPin(data, item.input));
  drawDock();
  toast(`${item.name} is pinned to the Dock.`);
}

/** Adds the tile to the unpinned part of the Dock without saving it to Favorites. */
function addTileToDock(tile) {
  const data = loadDock();
  const name = labelOf(tile);
  if (isDockPinned(data, tile.input) || isDockAdded(data, tile.input)) return;
  if (!freeDockSlots(data)) {
    toast(DOCK_FULL);
    return;
  }
  saveDock(addToDock(data, tile.input, name));
  drawDock();
  toast(`${name} is in the Dock.`);
}

function removeTileFromDock(tile) {
  const name = labelOf(tile);
  saveDock(removeFromDock(loadDock(), tile.input));
  drawDock();
  toast(`${name} is off the Dock.`);
}

/** The bookmark on a tile: add it unpinned, or take its manual slot away. */
function toggleTileDock(tile) {
  const data = loadDock();
  if (isDockAdded(data, tile.input)) removeTileFromDock(tile);
  else addTileToDock(tile);
}

function syncDockButtons() {
  const data = loadDock();
  for (const tile of ws.tiles) {
    if (!tile.input) continue;
    grid.viewFor(tile.id)?.syncDockButton?.(isDockAdded(data, tile.input), isDockPinned(data, tile.input));
  }
  for (const tile of liveWs?.tiles ?? []) {
    if (!tile.input) continue;
    liveGrid.viewFor(tile.id)?.syncDockButton?.(isDockAdded(data, tile.input), isDockPinned(data, tile.input));
  }
}

function dockSources() {
  const favorites = listFavorites().filter((item) => !isPodcastShowInput(item.input) && !item.input.startsWith('local:'));
  const recent = [...listRecent().map((item) => item.input), ...listPlaces(12).map((place) => place.input)];
  return { favorites, recent };
}

function drawDock() {
  syncDockButtons();
  drawPhoneDock();
  const dock = document.getElementById('dock');
  if (!dock) return;
  const { favorites, recent } = dockSources();
  const items = dockItems(loadDock(), favorites, recent)
    .map((item) => ({ ...item, name: displayNameFor(item.input, item.name) }));
  dock.replaceChildren(...items.map((item) => dockItem(item)));
  placeDockEdge();
}

function dockItem(item) {
  const source = parseSource(item.input);
  const listing = nowAndNext(item.name, source);
  const live = Boolean(listing?.current?.live);
  const slot = el('div', { class: 'dock-slot' });
  slot.dataset.input = item.input;
  slot.dataset.pinned = String(item.pinned);
  const button = el('button', {
    type: 'button',
    class: `dock-item${item.pinned ? ' is-pinned' : ''}`,
    title: [item.name, listing?.current?.title].filter(Boolean).join(' · '),
    aria: { label: `${item.name}${listing?.current ? `, on now: ${listing.current.title}` : ''}` },
  }, favoriteArt(item, source), live ? el('span', { class: 'dock-live', textContent: 'LIVE' }) : null, el('span', { class: 'dock-name', textContent: item.name }));
  // Press and drag onto a tile to swap it, onto a pinned item to pin/reorder it, or just click to add.
  button.addEventListener('dragstart', (event) => event.preventDefault());
  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    // Pictures would start the browser's own image drag, which cancels this one.
    event.preventDefault();
    document.getElementById('dock')?.querySelector('.dock-menu')?.remove();
    const startX = event.clientX;
    const startY = event.clientY;
    let dragging = false;
    let target = null;
    let reorderTarget = null;
    let reorderAfter = false;
    const ghost = el('div', { class: 'dock-ghost' }, favoriteArt(item, source));
    const clearReorder = () => {
      reorderTarget?.classList.remove('is-reorder-before', 'is-reorder-after');
      reorderTarget = null;
    };
    button.setPointerCapture(event.pointerId);
    const dockBox = document.getElementById('dock')?.getBoundingClientRect();
    const move = (moveEvent) => {
      if (!dragging && Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < 4) return;
      if (!dragging) { dragging = true; dockDragging = true; coverage.add(); document.body.append(ghost); }
      ghost.style.left = `${moveEvent.clientX}px`;
      ghost.style.top = `${moveEvent.clientY}px`;
      const under = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
      // A hand wobbles while dragging. Keep the nearest pinned slot live while the pointer is
      // anywhere around the dock, not only when it is exactly over a slot. Higher up, a tile
      // drop still wins, so dragging onto a stream works as before.
      const nearDock = dockBox
        && moveEvent.clientX >= dockBox.left - 24 && moveEvent.clientX <= dockBox.right + 24
        && moveEvent.clientY >= dockBox.top - 48 && moveEvent.clientY <= dockBox.bottom + 40;
      let nextReorder = null;
      if (nearDock) {
        let best = null;
        for (const candidate of document.getElementById('dock')?.querySelectorAll('.dock-slot[data-pinned="true"][data-input]') ?? []) {
          if (candidate === slot) continue;
          const rect = candidate.getBoundingClientRect();
          const distance = Math.abs(rect.left + rect.width / 2 - moveEvent.clientX);
          if (!best || distance < best.distance) best = { candidate, distance };
        }
        nextReorder = best?.candidate ?? null;
      } else {
        const underSlot = under?.closest('.dock-slot');
        nextReorder = underSlot && underSlot !== slot && underSlot.dataset.pinned === 'true' && underSlot.dataset.input
          ? underSlot : null;
      }
      if (nextReorder !== reorderTarget) {
        clearReorder();
        reorderTarget = nextReorder;
        if (reorderTarget) {
          target?.classList.remove('dock-target');
          target = null;
        }
      }
      if (reorderTarget) {
        const rect = reorderTarget.getBoundingClientRect();
        reorderAfter = moveEvent.clientX > rect.left + rect.width / 2;
        reorderTarget.classList.toggle('is-reorder-before', !reorderAfter);
        reorderTarget.classList.toggle('is-reorder-after', reorderAfter);
      }
      const underTile = reorderTarget ? null : under?.closest('.tile');
      if (underTile !== target) { target?.classList.remove('dock-target'); target = underTile; target?.classList.add('dock-target'); }
    };
    const up = (upEvent) => {
      button.removeEventListener('pointermove', move);
      button.removeEventListener('pointerup', up);
      button.removeEventListener('pointercancel', up);
      const droppedSlot = reorderTarget;
      const droppedAfter = reorderAfter;
      clearReorder();
      target?.classList.remove('dock-target');
      ghost.remove();
      if (dragging) {
        coverage.remove();
        dockDragging = false;
        if (droppedSlot) {
          let data = loadDock();
          // An item added or picked automatically becomes a pin when dropped on the pin row.
          if (!isDockPinned(data, item.input)) data = dockPin(data, item.input);
          saveDock(reorderDockPin(data, item.input, droppedSlot.dataset.input, droppedAfter));
          drawDock();
        } else if (target) {
          const tile = ws.tiles.find((candidate) => grid.viewFor(candidate.id)?.root === target);
          if (tile) addStream(item.input, { mode: tile.input ? 'replace' : 'fill', id: tile.id });
          hideDockSoon();
        }
      } else if (upEvent.type === 'pointerup') {
        // A press without a drag is a click: add it. A cancelled press does nothing.
        addStream(item.input);
      }
    };
    button.addEventListener('pointermove', move);
    button.addEventListener('pointerup', up);
    button.addEventListener('pointercancel', up);
  });
  button.addEventListener('contextmenu', (event) => { event.preventDefault(); dockMenu(button, item); });
  const more = el('button', { type: 'button', class: 'dock-more', title: `Options for ${item.name}`, aria: { label: `Options for ${item.name}` }, on: { click(event) { event.stopPropagation(); dockMenu(button, item); } } }, icon('more', 12));
  slot.append(button, more);
  return slot;
}

function dockMenu(button, item) {
  const dock = document.getElementById('dock');
  dock.querySelector('.dock-menu')?.remove();
  const data = loadDock();
  const pinned = isDockPinned(data, item.input);
  const manual = isDockAdded(data, item.input);
  const order = data.pins.indexOf(item.input);
  const menu = el('div', { class: 'dock-menu' });
  const choice = (label, run) => menu.append(el('button', {
    type: 'button', textContent: label,
    on: { click() { menu.remove(); run(); } },
  }));
  if (pinned) {
    if (order > 0) choice('Move left', () => { saveDock(moveDockPin(loadDock(), item.input, -1)); drawDock(); });
    if (order >= 0 && order < data.pins.length - 1) choice('Move right', () => { saveDock(moveDockPin(loadDock(), item.input, 1)); drawDock(); });
    choice('Unpin from Dock', () => setDockPin(item));
    if (manual) choice('Remove from Dock', () => {
      saveDock(removeFromDock(loadDock(), item.input));
      drawDock();
      toast(`${item.name} is off the Dock.`);
    });
  } else {
    choice('Pin to Dock', () => setDockPin(item));
    if (manual) choice('Remove from Dock', () => {
      saveDock(removeFromDock(loadDock(), item.input));
      drawDock();
      toast(`${item.name} is off the Dock.`);
    });
  }
  const rect = button.getBoundingClientRect();
  const box = dock.getBoundingClientRect();
  menu.style.left = `${rect.left - box.left + rect.width / 2}px`;
  dock.append(menu);
}

window.addEventListener('resize', () => placeDockEdge());

/* Phone Dock (notes/plans/phone-dock.md): hold the Watch tab for the laptop Dock's 12 slots, in a 4 × 3 panel just
   above the tab bar. Tap plays (like a Dock click on the laptop); hold an item for Pin / Move / Remove. */
const PHONE_DOCK_HOLD = 450;
let phoneDock = null;

function closePhoneDock() {
  phoneDock?.scrim.remove();
  phoneDock?.panel.remove();
  phoneDock = null;
}

function openPhoneDock() {
  closePhoneDock();
  const bar = $('tabbar');
  const bottom = bar ? Math.max(0, window.innerHeight - bar.getBoundingClientRect().top) : 0;
  const scrim = el('div', { class: 'phone-dock-scrim' });
  scrim.style.bottom = `${bottom}px`;
  scrim.addEventListener('pointerdown', (event) => { event.preventDefault(); closePhoneDock(); });
  const panel = el('div', { class: 'phone-dock', role: 'dialog', aria: { label: 'Dock' } });
  panel.style.bottom = `${bottom}px`;
  // Swipe the panel down to close it.
  panel.addEventListener('touchstart', (event) => { panel.dataset.y = String(event.touches[0].clientY); }, { passive: true });
  panel.addEventListener('touchend', (event) => {
    const start = Number(panel.dataset.y);
    if (Number.isFinite(start) && event.changedTouches[0].clientY - start > 60) closePhoneDock();
  });
  document.body.append(scrim, panel);
  phoneDock = { scrim, panel };
  drawPhoneDock();
}

function drawPhoneDock() {
  if (!phoneDock) return;
  const { favorites, recent } = dockSources();
  const items = dockItems(loadDock(), favorites, recent)
    .map((item) => ({ ...item, name: displayNameFor(item.input, item.name) }));
  const grid = el('div', { class: 'phone-dock-grid' }, ...items.map((item) => phoneDockItem(item)));
  phoneDock.panel.replaceChildren(
    el('div', { class: 'phone-dock-head' }, el('b', { textContent: 'Dock' }), el('small', { textContent: 'Hold one to pin, move or remove it' })),
    items.length ? grid : el('p', { class: 'phone-dock-empty', textContent: 'Save a few favorites and they show up here.' }));
}

function phoneDockItem(item) {
  const source = parseSource(item.input);
  const live = Boolean(nowAndNext(item.name, source)?.current?.live);
  const button = el('button', {
    type: 'button',
    class: `phone-dock-item${item.pinned ? ' is-pinned' : ''}`,
    aria: { label: item.name },
  }, el('span', { class: 'phone-dock-art' }, favoriteArt(item, source)), live ? el('span', { class: 'dock-live', textContent: 'LIVE' }) : null,
  el('span', { class: 'phone-dock-name', textContent: item.name }));
  let timer = null;
  let held = false;
  button.addEventListener('contextmenu', (event) => event.preventDefault());
  button.addEventListener('pointerdown', () => {
    held = false;
    clearTimeout(timer);
    timer = setTimeout(() => { held = true; phoneDockMenu(item); }, PHONE_DOCK_HOLD);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => clearTimeout(timer));
  button.addEventListener('click', () => {
    if (held) { held = false; return; }
    closePhoneDock();
    addStream(item.input);
  });
  return button;
}

function phoneDockMenu(item) {
  if (!phoneDock) return;
  const data = loadDock();
  const pinned = isDockPinned(data, item.input);
  const order = data.pins.indexOf(item.input);
  const back = () => drawPhoneDock();
  const choice = (label, run) => el('button', { type: 'button', class: 'phone-dock-choice', textContent: label, on: { click() { run(); drawDock(); } } });
  phoneDock.panel.replaceChildren(
    el('div', { class: 'phone-dock-head' }, el('b', { textContent: item.name }), el('small', { textContent: pinned ? 'Pinned' : 'In the Dock' })),
    el('div', { class: 'phone-dock-menu' },
      choice(pinned ? 'Unpin' : 'Pin', () => setDockPin(item)),
      pinned && order > 0 ? choice('Move left', () => saveDock(moveDockPin(loadDock(), item.input, -1))) : null,
      pinned && order < data.pins.length - 1 ? choice('Move right', () => saveDock(moveDockPin(loadDock(), item.input, 1))) : null,
      choice('Remove from Dock', () => { saveDock(removeFromDock(loadDock(), item.input)); toast(`${item.name} is off the Dock.`); }),
      el('button', { type: 'button', class: 'phone-dock-choice is-quiet', textContent: 'Back', on: { click: back } })));
}

// Hold Watch to open it; a normal tap on Watch does what it always did.
{
  const watchTab = document.querySelector('#tabbar [data-tab="watch"]');
  let timer = null;
  let opened = false;
  watchTab?.addEventListener('contextmenu', (event) => event.preventDefault());
  watchTab?.addEventListener('pointerdown', () => {
    opened = false;
    clearTimeout(timer);
    timer = setTimeout(() => { opened = true; closePopovers(); openPhoneDock(); }, PHONE_DOCK_HOLD);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) watchTab?.addEventListener(type, () => clearTimeout(timer));
  watchTab?.addEventListener('click', (event) => {
    if (!opened) { closePhoneDock(); return; }
    opened = false;
    event.stopImmediatePropagation();
    event.preventDefault();
  });
  // Any other tab closes it.
  $('tabbar')?.addEventListener('click', (event) => { if (!event.target.closest('[data-tab="watch"]')) closePhoneDock(); }, true);
}

/* Game mode: live scores beside the grid, on the laptop in a column of its own (so it never
   covers a stream) and on a phone in the bottom ticker. Only on when switched on. */
const GAME_KEY = 'multigrid.gamemode.v1';
const isGameOn = () => { try { return localStorage.getItem(GAME_KEY) === 'on'; } catch { return false; } };
const onPhoneScreen = () => document.body.classList.contains('is-phone');
let gameTimer = null;
let gameGroups = null;
// Scores or Odds: Game mode's two tabs, remembered. Odds are only asked for while that tab is open.
const GAME_TAB_KEY = 'multigrid.gametab.v1';
let gameTab = (() => { try { const saved = localStorage.getItem(GAME_TAB_KEY); return saved === 'odds' || saved === 'matchday' ? saved : 'scores'; } catch { return 'scores'; } })();
let gameOdds = null;

/** Game mode on or off without a note (Matchday turns it on for its match centre). */
function setGameOn(on) {
  try { localStorage.setItem(GAME_KEY, on ? 'on' : 'off'); } catch { /* not remembered */ }
  syncGameMode();
  commit();
}

function toggleGameMode() {
  try { localStorage.setItem(GAME_KEY, isGameOn() ? 'off' : 'on'); } catch { /* not remembered */ }
  toast(isGameOn() ? 'Game mode on: live scores for your leagues.' : 'Game mode off.');
  if (isGameOn() && deskOn) setDesk(false);
  syncGameMode();
  commit();
}

/** The ticker's scores while Game mode is on: every live game, your teams first, and the next kick-off. */
async function gameTickerScores() {
  const groups = await todaysGames();
  const games = groups.flatMap((group) => group.games);
  const seen = new Set();
  const live = games.filter((game) => game.state === 'in' && !seen.has(game.id) && seen.add(game.id));
  const next = games.filter((game) => game.state === 'pre').sort((a, b) => a.start - b.start)[0] || null;
  return { live, next };
}

/* One game in Game mode. Every row has the same shape: a game on one of your channels has no
   Watch button; tapping the row opens the stream, and a small play mark replaces the arrow. */
/** What a game is called on its Box score tile: "Man City vs Fulham", or "Bucks at 76ers". */
const gameName = (match) => (match.sport === 'soccer/all' ? `${match.home.name} vs ${match.away.name}` : `${match.away.name} at ${match.home.name}`);
const openBoxScore = (match) => { closePopovers(); addStream(boxScoreInput(match.sport, match.id, gameName(match))); };

/** In a game's details, anywhere: open its box score as a tile. */
function boxScoreLink(match) {
  return el('button', { type: 'button', class: 'mrow-boxlink', on: { click: () => openBoxScore(match) } }, icon('table', 14), el('span', { textContent: 'Open the box score as a tile' }));
}

function gameRow(game) {
  const row = matchRow(game);
  // Every row has the same small Box score button on the right, so the rows stay uniform.
  const boxButton = el('span', { class: 'mrow-box', role: 'button', tabIndex: 0, title: 'Open the box score as a tile', aria: { label: `Box score: ${gameName(game)}` },
    on: { click(event) { event.stopPropagation(); openBoxScore(game); }, keydown(event) { if (event.key === 'Enter') { event.stopPropagation(); openBoxScore(game); } } } }, icon('table', 15));
  row.querySelector('.mrow-hl')?.remove();
  row.querySelector('.mrow-end')?.prepend(boxButton);
  const watch = row.querySelector('.match-watch');
  if (!watch) return row;
  watch.remove();
  row.querySelector('.mrow-chevron')?.replaceChildren(icon('play', 16));
  row.querySelector('.mrow-main')?.addEventListener('click', (event) => {
    if (event.target.closest('.mrow-box')) return;
    event.stopImmediatePropagation();
    watch.click();
  }, { capture: true });
  return row;
}

/* A game on the Odds tab: the same row as on Scores, with each team's chance to win where the
   score would be. Soccer has a third line for the draw. Every chance sits in one column. */
function oddsRow(game) {
  const row = gameRow(game);
  row.classList.add('is-odds');
  const odds = gameOdds?.get(game.id) ?? null;
  const chances = [odds?.home, odds?.away];
  const top = Math.max(...[...chances, odds?.draw].filter(Number.isFinite));
  const chance = (value) => el('span', { class: `mrow-score mrow-chance${Number.isFinite(value) && value === top ? ' is-fav' : ''}`, textContent: odds ? chanceText(value) : '–' });
  row.querySelectorAll('.mrow-main .mrow-team').forEach((line, index) => {
    line.querySelector('.mrow-score')?.remove();
    line.append(chance(chances[index]));
  });
  if (game.sport === 'soccer/all') {
    row.querySelector('.mrow-main .mrow-teams')?.append(el('span', { class: 'mrow-team mrow-draw' },
      el('span', { class: 'mrow-crest-gap' }), el('span', { class: 'mrow-name', textContent: 'Draw' }), chance(odds?.draw)));
  }
  return row;
}

async function refreshOdds() {
  if (gameTab !== 'odds' || !gameGroups) return;
  try { gameOdds = await loadOdds(gameGroups); } catch { /* keep the last odds */ }
  if (!$('gamebar').hidden && gameTab === 'odds') drawGamebar();
}

function chooseGameTab(tab) {
  if (tab === gameTab) return;
  gameTab = tab;
  try { localStorage.setItem(GAME_TAB_KEY, tab); } catch { /* not remembered */ }
  drawGamebar();
  refreshOdds();
}

function drawGamebar() {
  const bar = $('gamebar');
  const head = el('div', { class: 'gamebar-head' },
    el('span', { class: 'gamebar-title', textContent: 'Game mode' }),
    iconButton('close', 'Turn Game mode off', toggleGameMode));
  // On match day your team's match centre comes first.
  const matchday = mdPhase() !== 'off';
  // The Matchday tab is kept while its match loads; until then (or on other days) Scores shows.
  const shown = gameTab === 'matchday' && !matchday ? 'scores' : gameTab;
  const tabs = el('div', { class: 'gamebar-tabs addp-pills', role: 'tablist' }, ...[...(matchday ? [['matchday', mdPhase() === 'fulltime' ? 'Post-match' : md.team.short]] : []), ['scores', 'Scores'], ['odds', 'Odds']].map(([key, label]) => el('button', {
    type: 'button', role: 'tab', class: `matches-tab${shown === key ? ' is-on' : ''}`, aria: { selected: String(shown === key) }, textContent: label,
    on: { click: () => chooseGameTab(key) },
  })));
  if (shown === 'matchday') {
    const scrollTop = bar.querySelector('.gamebar-body')?.scrollTop ?? 0;
    const centre = el('div', { class: 'gamebar-body is-matchday' }, matchCentre());
    bar.replaceChildren(head, tabs, centre);
    centre.scrollTop = scrollTop;
    return;
  }
  if (!gameGroups) {
    bar.replaceChildren(head, tabs, el('p', { class: 'match-quiet', textContent: 'Loading scores…' }));
    return;
  }
  const odds = shown === 'odds';
  // Odds are for games still to be decided: a finished game's market is closed, so it isn't listed.
  const groups = odds ? gameGroups.map(({ title, games }) => ({ title, games: games.filter((game) => game.state !== 'post') })).filter(({ games }) => games.length) : gameGroups;
  const empty = !gameGroups.length ? 'No more games today in your leagues.' : 'Every game today is finished.';
  const scroll = bar.querySelector('.gamebar-body')?.scrollTop ?? 0;
  const body = el('div', { class: `gamebar-body${odds ? ' is-odds' : ''}` }, ...(groups.length
    ? groups.map(({ title, games }) => el('section', { class: 'gamebar-group' },
      el('h4', { class: 'match-day', textContent: title }),
      el('ul', { class: 'mrow-list' }, ...games.map(odds ? oddsRow : gameRow))))
    : [el('p', { class: 'match-quiet is-empty', textContent: empty })]),
  odds && groups.length ? el('p', { class: 'gamebar-source', textContent: gameOdds ? 'Chance to win · Polymarket' : 'Loading odds…' }) : null);
  bar.replaceChildren(head, tabs, body);
  body.scrollTop = scroll;
}

async function refreshGames() {
  try { gameGroups = await todaysGames(); } catch { /* keep the last scores */ }
  if (!$('gamebar').hidden) drawGamebar();
  refreshOdds();
  // Every 30 seconds while a game is on, every five minutes otherwise.
  const live = (gameGroups ?? []).some((group) => group.games.some((game) => game.state === 'in'));
  clearTimeout(gameTimer);
  if (isGameOn() && !onPhoneScreen()) gameTimer = setTimeout(refreshGames, live ? 30000 : 300000);
}

function syncGameMode() {
  const column = isGameOn() && !onPhoneScreen() && !ws.room && !deskOn;
  if (column === !$('gamebar').hidden) return;
  $('gamebar').hidden = !column;
  clearTimeout(gameTimer);
  if (column) {
    drawGamebar();
    refreshGames();
  }
}

/* The ticker: shown while it's switched on (or Game mode is on, on a phone) and something is in the grid. */
let ticker = null;
let tickerShown = null;
function syncTicker(hasStreams) {
  syncGameMode();
  const want = (isTickerOn() || (isGameOn() && onPhoneScreen())) && hasStreams;
  if (want === tickerShown) return;
  tickerShown = want;
  ticker ??= createTicker($('ticker'), {
    clock,
    shortDay: (time) => shortDay(time),
    onOpenStory: (item) => openItem(item),
    onOpenMatches: () => (mdPhase() !== 'off' ? openMatchday() : $('matches-button').click()),
    loadScores: () => (isGameOn() ? gameTickerScores() : tickerScores()),
    gameMode: () => isGameOn(),
  });
  ticker.show(want);
  setTimeout(placeDockEdge, 50);
}

function toggleTicker() {
  setTickerOn(!isTickerOn());
  commit();
}

function toggleOneSound() {
  const on = !isOneSound();
  setOneSound(on);
  // Turning it on while several are playing keeps the first one that is, in grid order.
  if (on) {
    const keep = muteableTiles().find((tile) => !tile.muted);
    if (keep) muteOthers(keep.id);
  }
  commit();
  toast(on ? 'One sound: turning a stream or podcast on now turns the others off.' : 'Any number of streams and the podcast can have sound now.');
}

function toggleMute(id) {
  const tile = tileById(id);
  tile.muted = !tile.muted;
  const view = grid.viewFor(id);
  // Sound coming back at zero would look like the button did nothing.
  if (!tile.muted && tile.volume === 0) {
    tile.volume = 50;
    view?.setVolume(tile.volume);
  }
  view?.setMuted(tile.muted);
  if (!tile.muted) muteOthers(id);
  commit();
}

/** A Vertical Room video's volume from the sound row. */
function changeRoomVolume(id, volume) {
  const tile = roomTileById(id);
  if (!tile) return;
  const view = liveGrid.viewFor(id);
  tile.volume = volume;
  view?.setVolume?.(volume);
  const muted = volume === 0;
  if (muted !== tile.muted) {
    if (muted) { tile.muted = true; view?.setMuted(true); } else toggleLivePanelMute(id);
  }
  view?.syncControls();
  renderSound();
}

/** The slider moving. Saved when it's let go, because this fires for every step. */
function changeVolume(id, volume) {
  const tile = tileById(id);
  const view = grid.viewFor(id);
  tile.volume = volume;
  view?.setVolume(volume);
  const muted = volume === 0;
  if (muted !== tile.muted) {
    tile.muted = muted;
    view?.setMuted(muted);
    if (!muted) muteOthers(id);
  }
  view?.syncControls();
  renderSound();
}

function muteAll() {
  const reachable = muteableTiles();
  const muted = reachable.some((tile) => !tile.muted)
    || podcastAssignedSound()
    || Boolean(musicState && !musicState.muted)
    || Boolean(audioDock && !audioDock.muted);
  // Asking for every stream's sound means One sound has to step aside.
  if (!muted && isOneSound()) setOneSound(false);
  for (const tile of reachable) {
    if (tile.muted !== muted) {
      tile.muted = muted;
      grid.viewFor(tile.id)?.setMuted(muted);
    }
  }
  const podcastChanged = setPodcastMuted(muted);
  const musicChanged = setMusicMuted(muted);
  const audioChanged = audioDock ? setAudioDockMuted(muted) : false;
  commit();
  const others = ws.tiles.filter((tile) => isVisible(tile) && isStream(tile) && !reachable.includes(tile));
  const playing = others.filter((tile) => grid.viewFor(tile.id)?.player && !grid.viewFor(tile.id).player.silent);
  if (!reachable.length) {
    if (audioChanged) toast(muted ? 'Video audio muted.' : 'Video audio unmuted.');
    else if (musicChanged) toast(muted ? 'Music muted.' : 'Music unmuted.');
    else if (podcastChanged) toast(muted ? 'Podcast muted.' : 'Podcast unmuted.');
    else toast('None of these tiles have sound that can be controlled from here.');
  } else if (playing.length) {
    const names = playing.slice(0, 2).map(labelOf).join(', ');
    const more = playing.length > 2 ? ` and ${playing.length - 2} more` : '';
    toast(`${muted ? 'Muted' : 'Unmuted'} ${reachable.length}. Sound can't be controlled from here for ${names}${more}.`);
  }
}

/* ---------- Adding, replacing, removing ---------- */

function addStream(input, target = { mode: 'add' }, title = '', page = '', event = null, options = {}) {
  homeOpen = false;
  // A series opens the episode it's on, still as its favorite, from anywhere it's picked.
  const moved = episodePage(input, page || embedPlace(input)?.page);
  const eventLink = tileEventFrom(event);
  const pageOf = () => (moved ? { for: input, href: moved } : undefined);
  const favoriteLink = typeof options?.favorite === 'string' && options.favorite.trim() && options.favorite.trim() !== input
    ? options.favorite.trim()
    : '';
  const source = parseSource(input);
  if (target.mode === 'replace' && xr?.channelBack?.id === target.id && xr.channelBack.input !== input) xr.channelBack = null;
  const savedFavorite = listFavorites().find((item) => item.input === input);
  const reels = Boolean(target.reels) || (isWebsite(input) && isReelsFolder(savedFavorite?.group));
  // The Vertical Room (laptop; notes/plans/vertical-room.md): TikTok, Shorts, Bluesky and Reels open beside the wall,
  // never in a tile. A plain open switches the room's main picture; "another"/+ adds one beside it.
  if (!onPhoneScreen() && isVerticalRoomSource(source, { reels })) {
    const name = title || favoriteName(input) || '';
    const id = target.newLive === true || target.newTile === true ? addLiveToRoom(input, name, reels) : replaceLiveInRoom(input, name, reels);
    // Opened from Home: leave Home so it shows.
    render();
    return id || null;
  }
  // A podcast is audio, so it plays in the dock instead of taking a tile.
  if (source.kind === 'audio') {
    openPodcast(input, { title: title || favoriteName(input) || '', from: '' });
    return null;
  }
  // A followed show opens its episode list in the Podcasts tab, never a tile.
  if (source.kind === 'podcastshow') {
    addFolder = PODCASTS;
    podShow = favoriteName(input) || '';
    if ($('source-dialog').open) fillAddFavorites($('source-favorites'));
    return null;
  }
  // Website embeds often carry the match in their URL; use that as a useful label.
  const autoTitle = title || (source.kind === 'iframe' ? eventLabelFor(input) : '');
  // Reels, Live, TikTok and profiles share one tall tile. Picking any of them swaps the
  // source in that tile; only the Live menu's new-tile action opts out.
  const vertical = reels || isVerticalSource(source);
  let mode = target.mode;
  let replaceId = target.id;
  if (mode === 'add' && vertical && target.newLive !== true && target.newTile !== true) {
    const existing = sharedVerticalTile(ws);
    if (existing) {
      mode = 'replace';
      replaceId = existing.id;
    }
  }
  if (mode !== 'replace' && streamCount(ws) >= MAX_STREAMS) {
    toast(`${MAX_STREAMS} streams is the most a workspace can hold. Remove one first.`);
    return;
  }
  let addedId = null;
  let oldSource = null;
  if (mode === 'replace') {
    const tile = tileById(replaceId);
    if (tile) {
      if (tile.input) oldSource = { input: tile.input, name: labelOf(tile) };
      tile.input = input;
      tile.title = autoTitle || undefined;
      tile.page = pageOf();
      if (favoriteLink) tile.favorite = favoriteLink;
      else delete tile.favorite;
      if (reels) tile.reels = true;
      else delete tile.reels;
      if (eventLink) tile.event = eventLink;
      else delete tile.event;
      addedId = tile.id;
    }
  } else {
    let slot = mode === 'fill' ? tileById(replaceId) : null;
    if (!slot || isStream(slot)) slot = makeRoom(ws);
    if (slot.input) oldSource = { input: slot.input, name: labelOf(slot) };
    slot.input = input;
    slot.title = autoTitle || undefined;
    slot.page = pageOf();
    if (favoriteLink) slot.favorite = favoriteLink;
    else delete slot.favorite;
    if (reels) slot.reels = true;
    else delete slot.reels;
    if (eventLink) slot.event = eventLink;
    else delete slot.event;
    slot.muted = true;
    slot.volume = 100;
    addedId = slot.id;
    // A new vertical source gets the tall column when there is no shared one yet.
    const phone = phoneTile(ws);
    if (vertical && (!isPhoneLayout(ws) || !phone)) phoneColumn(ws, slot.id);
  }
  // An X account is kept in Favorites, in a Twitter folder, so the feed can be found again.
  if (source.kind === 'x' && source.x?.profile && favoriteName(input) === null) {
    saveFavorite(input, `@${source.x.profile}`, 'Twitter');
  }
  ws.started = true;
  commit();
  if (ws.room) saveRoomNow();
  const added = tileById(addedId);
  if (added) {
    noteRecent(input, labelOf(added));
    saveDock(noteDockOpen(loadDock(), input));
    rememberTileSource(added, { input: added.input, name: title || favoriteName(input) || labelOf(added) });
    if (oldSource) rememberTileSource(added, oldSource);
    if (!eventLink && (source.kind === 'iframe' || source.kind === 'hls')) {
      detectTileGame(added).then((game) => {
        if (!game) return;
        const current = tileById(addedId);
        if (!current || current.input !== input || current.event) return;
        current.event = gameLink(game);
        commit();
      }).catch(() => {});
    }
  }
  // YouTube only gives the video's title through its small public card, so ask for it.
  if (!title && source.kind === 'youtube' && source.youtube.id) {
    youtubeTitle(source.youtube.id).then((found) => {
      if (!found) return;
      const current = tileById(addedId);
      if (!current || current.input !== input) return;
      current.title = found;
      commit();
    });
  }
  return addedId;
}

function removeStream(id) {
  removeTile(ws, id);
  commit();
  if (ws.room) saveRoomNow();
}

/* ---------- Channel surf ---------- */

/** The tile the arrow keys change: the one last touched, else the primary, else the first. */
function tunedTile() {
  const tuned = tunedId ? tileById(tunedId) : null;
  if (tuned && isVisible(tuned) && isStream(tuned)) return tuned;
  const primary = ws.tiles.find((tile) => tile.primary && isVisible(tile) && isStream(tile));
  return primary || ws.tiles.find((tile) => isVisible(tile) && isStream(tile)) || null;
}

/* The hover card over a tile (laptop): what's on, time left, the score. The scores come from
   ESPN's scoreboard (the same one Sports uses), fetched only for a tile that knows its game. */
let tileScores = [];
let tileScoresAt = 0;
const scoreWatchers = new Set(); // redraw these when fresh scores arrive
scoreWatchers.add(() => grid.refreshInfo?.());
scoreWatchers.add(() => renderPhoneBar());
scoreWatchers.add(() => paintRoom());

/** Today's ESPN games, fetched at most every 30 seconds and only when something asks. */
function espnScores() {
  if (Date.now() - tileScoresAt > 30_000) {
    tileScoresAt = Date.now();
    todaysGames().then((groups) => {
      tileScores = (groups ?? []).flatMap((group) => group.games ?? []);
      for (const redraw of scoreWatchers) redraw();
    }).catch(() => {});
  }
  return tileScores;
}

/** The ESPN game for a game link or a listed game ({ label, starts }). */
function espnMatchFor(event) {
  if (!event?.label) return null;
  const target = { label: event.label, starts: event.starts };
  return espnScores().find((match) => sameGame(target, { home: { name: match.home.full || match.home.name }, away: { name: match.away.full || match.away.name }, starts: match.start })) ?? null;
}

const tileMatch = (tile) => espnMatchFor(tile?.event);
const withClock = (match) => (match ? { ...match, clock: match.state === 'in' ? shortClock(match.detail) : match.detail } : null);

/** What's known about a stream, as the card data (tileCard) plus its picture. */
function streamCard({ input, name, event = null, player = null, phone = false }) {
  const source = parseSource(input);
  if (!source.ok) return null;
  const info = nowAndNext(name, source);
  const card = tileCard({
    // The phone can't hover, so YouTube's own title isn't on show there: its bar says it.
    kind: phone && source.kind === 'youtube' ? 'video' : source.kind,
    name,
    match: withClock(espnMatchFor(event)),
    guide: info?.current ? info : null,
    series: seriesProgress(input) || episodeLine(input),
    film: filmForInput(input) ? 'Film' : '',
    player,
  });
  if (!card) return null;
  const favorite = listFavorites().find((item) => item.input === input);
  const art = () => favoriteArt({ name, input, group: favorite?.group ?? '', logo: favorite?.logo ?? '', poster: favorite?.poster ?? '' }, source);
  return { card, art };
}

/** "S1 E3" for a series page, from its address, or ''. */
function episodeLine(input) {
  const episode = episodeOf(episodePage(input, embedPlace(input)?.page) || parseSource(input).url || '');
  return episode ? `S${episode.season} E${episode.episode}` : '';
}

/** The card itself: the logo with LIVE under it, then the score or the show, then the lines. */
function cardElement({ card, art }, { first = '' } = {}) {
  const picture = card.score ? null : art();
  const side = (team) => el('span', { class: 'ti-side' }, team.logo ? el('img', { class: 'ti-crest', src: crest(team.logo, 44), alt: '', referrerPolicy: 'no-referrer' }) : null, el('b', { textContent: team.name }), team.score !== '' ? el('span', { class: 'ti-goals', textContent: team.score }) : null);
  // LIVE sits under the logo; with no logo, at the end of the first line.
  const live = () => (card.live ? el('span', { class: 'ti-live', textContent: 'LIVE' }) : null);
  const head = card.score
    ? el('div', { class: 'ti-score' }, ...card.score.order.map((key) => side(card.score[key])), card.score.clock ? el('span', { class: 'ti-clock', textContent: card.score.clock }) : null, live())
    : card.title ? el('div', { class: 'ti-head' }, el('b', { class: 'ti-title', textContent: card.title }), picture ? null : live()) : null;
  return el('div', { class: 'ti-card' },
    picture ? el('span', { class: 'ti-side-col' }, el('span', { class: 'ti-art' }, picture), live()) : null,
    el('div', { class: 'ti-text' },
      first ? el('span', { class: 'ti-first', textContent: first }) : null,
      head,
      ...card.lines.map((line) => el('small', { textContent: line }))));
}

function tileInfoCard(id, player) {
  const tile = tileById(id);
  if (!tile || onPhoneScreen() || !xrayAvailable(parseSource(tile.input))) return null;
  const data = streamCard({ input: tile.input, name: labelOf(tile), event: tile.event, player });
  return data ? cardElement(data) : null;
}


/** Steps one favorite along in the tuned tile, staying inside its folder when it has one. */
function surfChannels(step, id = null) {
  const tile = (id ? tileById(id) : null) || tunedTile();
  closePopovers();
  if (!tile || !isStream(tile) || !isVisible(tile)) {
    toast('Click a tile first, then surf with the arrow keys.');
    return;
  }
  const all = listFavorites().sort(byName).filter((item) => !isPodcastShowInput(item.input));
  if (!all.length) {
    toast('Add some favorites first.');
    return;
  }
  const phone = phoneTile(ws);
  const current = all.find((item) => item.input === tile.input);
  let pool = all;
  if (phone && tile.id === phone.id) {
    // A vertical column keeps its shape only for another feed of the same kind.
    if (parseSource(tile.input).kind === 'blueskyvideos') {
      toast('Use Back and Next in the tile to move through Bluesky videos.');
      return;
    }
    const reel = tile.reels === true;
    const live = parseSource(tile.input).kind === 'tiktoklive';
    pool = listFavorites().filter((item) => {
      if (reel) return isReelsFolder(item.group);
      const source = parseSource(item.input);
      if (live) return source.kind === 'tiktoklive';
      return source.kind === 'tiktok' && Boolean(source.tiktok?.profile);
    });
    if (!pool.length) {
      toast(reel ? 'No REELS favorites to surf.' : live ? 'No TikTok LIVE favorites to surf.' : 'No TikTok accounts in Favorites to surf.');
      return;
    }
  } else if (current?.group) {
    pool = all.filter((item) => item.group && item.group.toLowerCase() === current.group.toLowerCase());
  }
  if (pool.length < 2) {
    toast(current?.group ? `Only one favorite in ${current.group}.` : 'Add more favorites to surf.');
    return;
  }
  const at = pool.findIndex((item) => item.input === tile.input);
  const index = at < 0 ? (step > 0 ? 0 : pool.length - 1) : (at + step + pool.length) % pool.length;
  const target = pool[index];
  addStream(target.input, { mode: 'replace', id: tile.id });
  tunedId = tile.id;
  const position = `${index + 1} / ${pool.length}`;
  const data = streamCard({ input: target.input, name: target.name });
  grid.noteCard(tile.id, data ? cardElement(data, { first: `${position} · ${target.name}` })
    : el('div', { class: 'ti-card' }, el('div', { class: 'ti-text' }, el('span', { class: 'ti-first', textContent: position }), el('b', { class: 'ti-title', textContent: target.name }))));
}

// Up and down are free on the bare grid; boxes, dialogs and menus keep their own keys.
window.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const target = event.target;
  if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (document.querySelector('dialog[open]')) return;
  event.preventDefault();
  surfChannels(event.key === 'ArrowDown' ? 1 : -1);
});

/* ---------- Favorites ---------- */

/** Account feeds (TikTok, X) have their own menus, so the favorites lists leave them out. */
const isAccountSource = (source) => (source.kind === 'tiktok' && Boolean(source.tiktok?.profile))
  || (source.kind === 'x' && Boolean(source.x?.profile));
const STORAGE_FULL = "Couldn't save. This browser's storage may be full or turned off.";

/** Tile labels and both favorites lists read from saved favorites, so all of them redraw. */
function refreshFavorites() {
  ensureLiveFolder();
  render();
  syncGuideButton();
  syncLiveButton();
  syncMusicButton();
  if ($('source-dialog').open) renderAddFavorites($('source-favorites'), () => sourceTarget);
}

const REELS_FOLDER = 'REELS';
const isReelsFolder = (folder) => String(folder || '').trim().toLocaleLowerCase() === 'reels';
const isWebsite = (input) => parseSource(input).kind === 'iframe';
/** REELS favorites in the order they were arranged, not alphabetical. */
// Reels rows: websites saved in REELS, and saved Shorts topics (Topic feeds: `shortsearch:<topic>` favourites in REELS).
const reelFavorites = () => listFavorites()
  .filter((item) => isReelsFolder(item.group) && (isWebsite(item.input) || Boolean(topicOf(item.input))));

/* ---------- Saved live channels ---------- */

const LIVE_FOLDER = 'Live';
const isLiveFolder = (folder) => String(folder || '').trim().toLocaleLowerCase() === 'live';
const liveFolderName = () => listFolders().find(isLiveFolder) ?? LIVE_FOLDER;

const LIVE_TABS = [
  { id: 'tiktok', label: 'TikTok', folder: LIVE_FOLDER },
  { id: 'twitch', label: 'Twitch', folder: 'Twitch' },
  { id: 'kick', label: 'Kick', folder: 'Kick' },
  { id: 'youtube', label: 'YouTube', folder: 'YouTube' },
];
let liveTab = 'tiktok';
const liveTileIds = { twitch: '', kick: '', youtube: '' };

const folderNamed = (name) => listFolders().find((folder) => folder.trim().toLocaleLowerCase() === name.toLocaleLowerCase()) ?? '';
const liveFolderFor = (platform) => {
  if (platform === 'tiktok') return liveFolderName();
  const tab = LIVE_TABS.find((item) => item.id === platform);
  return folderNamed(tab?.folder || platform) || tab?.folder || platform;
};

/** Keeps every saved live in the one Live folder, including favorites from before it existed. */
function ensureLiveFolder() {
  const list = listFavorites();
  const folder = liveFolderName();
  let changed = false;
  for (const item of list) {
    if (parseSource(item.input).kind !== 'tiktoklive') continue;
    if (item.group !== folder) {
      item.group = folder;
      changed = true;
    }
  }
  if (changed && !replaceFavorites(list)) toast(STORAGE_FULL);
}

const isVerticalSource = (source) => source.kind === 'tiktoklive' || source.kind === 'blueskyvideos'
  || source.kind === 'youtubeshorts'
  || source.kind === 'tiktokprofile'
  || (source.kind === 'tiktok' && Boolean(source.tiktok?.profile));

/** The one tall tile Reels, Live, TikTok and profiles share. */
const sharedVerticalTile = (workspace) => {
  const phone = phoneTile(workspace);
  const tiles = workspace.tiles.filter((tile) => isStream(tile) && isVisible(tile)
    && (tile.reels === true || isVerticalSource(parseSource(tile.input))));
  if (phone && tiles.includes(phone)) return phone;
  // An older profile tile in a normal grid slot is not the tall viewer; opening a profile
  // should move it into one instead of replacing that wide tile in place.
  return tiles.find((tile) => parseSource(tile.input).kind !== 'tiktokprofile') ?? null;
};

const liveStatus = new Map();
// The last answers are kept, so opening MULTIGRID shows what was live a few minutes ago at once (marked `stale`,
// shown lighter) while the fresh checks come in (owner, Nov 30: "why does it take so long to look up lives").
const LIVE_STATUS_KEY = 'multigrid.livestatus.v1';
try {
  const kept = JSON.parse(localStorage.getItem(LIVE_STATUS_KEY) || '{}') || {};
  for (const [key, status] of Object.entries(kept)) {
    if (status && Date.now() - (status.at || 0) < 6 * 60 * 60 * 1000) liveStatus.set(key, { ...status, stale: true });
  }
} catch { /* nothing kept */ }
let liveSoonTimer = 0;
/** Each answer shows as soon as it comes, not when every channel has answered. */
const afterLiveStatusesSoon = () => { clearTimeout(liveSoonTimer); liveSoonTimer = setTimeout(() => afterLiveStatuses(), 250); };
let liveSignature = '';
let liveMenuSignature = '';
let livePollBusy = false;
let youtubePollBusy = false;
let youtubeRetryTimer = null;

/**
 * Every saved channel the Live menu can show. TikTok comes from the Live folder, Twitch and
 * Kick from their own folders, YouTube from the YOUTUBE folder's channel links.
 */
const savedLiveAccounts = (platform = '') => {
  const folders = {
    twitch: folderNamed('twitch'),
    kick: folderNamed('kick'),
    youtube: folderNamed('youtube'),
  };
  const wanted = platform ? String(platform).toLocaleLowerCase() : '';
  const seen = new Set();
  const accounts = [];
  for (const item of listFavorites()) {
    const account = liveAccountFor(item.input);
    if (!account) continue;
    if (wanted && account.platform !== wanted) continue;
    if (account.platform !== 'tiktok') {
      const folder = folders[account.platform];
      if (!folder || String(item.group || '').toLocaleLowerCase() !== folder.toLocaleLowerCase()) continue;
    }
    if (seen.has(account.key)) continue;
    seen.add(account.key);
    accounts.push({
      ...account,
      item,
      username: account.handle,
      // A YouTube channel favourite is often its uploads feed. The Live menu always opens
      // the channel's /live link, which plays whichever broadcast is on now.
      liveInput: account.platform === 'youtube'
        ? `https://www.youtube.com/channel/${account.handle}/live`
        : item.input,
    });
  }
  return accounts;
};

const liveStatusFor = (input) => {
  const key = liveAccountFor(input)?.key || '';
  return key ? liveStatus.get(key) || null : null;
};

const liveStatusBadge = (status) => {
  if (!status) return el('span', { class: 'live-badge is-small is-offline', textContent: 'Checking' });
  const badge = status.live ? liveTag() : el('span', { class: 'live-badge is-small is-offline', textContent: 'Offline' });
  // From the last visit, until this visit's check answers: shown lighter.
  if (status.stale) { badge.classList.add('is-stale'); badge.title = 'Last check — updating'; }
  return badge;
};

const liveArt = (status, className = 'fart', platform = 'tiktok') => {
  const picture = status?.avatar || status?.logo;
  if (picture) {
    return el('span', { class: `${className} is-avatar` },
      el('img', { class: 'fart-face', src: picture, alt: '', referrerPolicy: 'no-referrer' }));
  }
  const fallback = platform === 'twitch' ? 'live' : platform === 'kick' ? 'play' : platform === 'youtube' ? 'play' : 'phone';
  return el('span', { class: `${className} is-icon` }, icon(fallback, 20));
};

function syncLiveButton() {
  const button = $('live-button');
  if (!button) return;
  const count = savedLiveAccounts().filter((account) => liveStatus.get(account.key)?.live).length;
  button.classList.toggle('has-live', count > 0);
  const badge = $('live-count');
  if (badge) {
    badge.hidden = count === 0;
    badge.textContent = String(count);
  }
  button.title = count ? `Live · ${count} on now` : 'Live';
  button.setAttribute('aria-label', count ? `Live, ${count} on now` : 'Live');
}

/** Redraws the badge, cards and open menu only when a status, title or viewer count changed. */
function afterLiveStatuses() {
  syncLiveButton();
  try {
    const keep = {};
    // Every account's last answer is kept until its own fresh check replaces it, so a refresh never turns a LIVE back
    // into "Checking…" (a kept one keeps its original time).
    for (const [key, status] of liveStatus) {
      keep[key] = { live: Boolean(status?.live), title: status?.title || '', viewers: status?.viewers || 0, name: status?.name || '', username: status?.username || '', avatar: status?.avatar || status?.logo || '', at: status?.at || Date.now() };
    }
    if (Object.keys(keep).length) localStorage.setItem(LIVE_STATUS_KEY, JSON.stringify(keep));
  } catch { /* not kept */ }
  const accounts = savedLiveAccounts();
  const cardSignature = JSON.stringify(accounts.map((account) => {
    const status = liveStatus.get(account.key);
    return [account.key, Boolean(status?.live), status?.title || '', status?.username || '', Boolean(status?.stale)];
  }));
  const menuSignature = JSON.stringify(accounts.map((account) => {
    const status = liveStatus.get(account.key);
    return [account.key, Boolean(status?.live), status?.title || '', status?.username || '', status?.name || '', status?.viewers || 0, Boolean(status?.stale)];
  }));
  const cardChanged = cardSignature !== liveSignature;
  if (cardChanged) {
    liveSignature = cardSignature;
    refreshFavorites();
  }
  if (!$('live-menu').hidden && !$('live-username')?.value
    && (cardChanged || menuSignature !== liveMenuSignature)) {
    liveMenuSignature = menuSignature;
    buildLiveMenu();
  }
}

/** Twitch, Kick and TikTok: the quick checks. YouTube is slower, so it runs on its own. */
let lastLiveCheck = 0;
async function refreshLiveStatuses() {
  if (livePollBusy || document.hidden) return;
  const accounts = savedLiveAccounts();
  if (!accounts.length) {
    if (liveStatus.size) {
      liveStatus.clear();
      liveSignature = '';
      liveMenuSignature = '';
      refreshFavorites();
    }
    syncLiveButton();
    return;
  }
  livePollBusy = true;
  try {
    const wanted = new Set(accounts.map((account) => account.key));
    for (const key of [...liveStatus.keys()]) if (!wanted.has(key)) liveStatus.delete(key);
    const sound = document.documentElement.dataset.multigridSound === '1';
    // YouTube is checked at the same time, not after (it reads two at a time through the reader).
    refreshYouTubeStatuses(accounts.filter((account) => account.platform === 'youtube'));
    // Only the Live folder decides what's checked: starred TikTok accounts are a different thing (owner, Nov 30).
    // Every account, six at a time (there used to be a cap of 20 — accounts past it were never checked).
    const quick = accounts.filter((account) => account.platform !== 'youtube');
    let nextAccount = 0;
    const checkOne = async (account) => {
      let reply = null;
      if (account.platform === 'tiktok') {
        if (!sound) return;
        reply = await lookupTikTokLive(account.username);
      } else if (account.platform === 'twitch') {
        reply = await twitchStatus(account.username);
        if (reply) reply = { ...reply, avatar: reply.avatar || reply.logo || '' };
      } else if (account.platform === 'kick') {
        reply = await kickStatus(account.username);
      }
      if (reply && !reply.error) { liveStatus.set(account.key, { ...reply, at: Date.now() }); afterLiveStatusesSoon(); }
    };
    const worker = async () => { while (nextAccount < quick.length) await checkOne(quick[nextAccount++]).catch(() => {}); };
    await Promise.all(Array.from({ length: 6 }, worker));
    lastLiveCheck = Date.now();
  } finally {
    livePollBusy = false;
  }
  afterLiveStatuses();
}

/** YouTube statuses are read two at a time by youtube-live.js and kept for five minutes. */
async function refreshYouTubeStatuses(accounts = savedLiveAccounts('youtube'), { force = false } = {}) {
  if (youtubePollBusy || document.hidden || !accounts.length) return;
  youtubePollBusy = true;
  try {
    await Promise.all(accounts.slice(0, 40).map(async (account) => {
      const reply = await youtubeLiveStatus(account.username, account.item.name, { force });
      if (reply) { liveStatus.set(account.key, { ...reply, at: Date.now() }); afterLiveStatusesSoon(); }
    }));
  } finally {
    youtubePollBusy = false;
  }
  afterLiveStatuses();
  const missing = accounts.filter((account) => !liveStatus.has(account.key));
  if (missing.length && !youtubeRetryTimer) {
    // A reader miss is not an offline channel. Try those again once, sooner than the minute poll.
    youtubeRetryTimer = setTimeout(() => {
      youtubeRetryTimer = null;
      refreshYouTubeStatuses(missing);
    }, 20000);
  }
}

function tiktokUsernameFrom(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const asUrl = /^(https?:\/\/|(?:www\.)?tiktok\.com\/)/i.test(text);
  const source = parseSource(asUrl ? text : `https://www.tiktok.com/@${text.replace(/^@/, '')}`);
  return source.kind === 'tiktok' && source.tiktok?.profile ? source.tiktok.profile : '';
}

/** Opens a native, read-only TikTok profile in the shared vertical viewer, with no site in a frame. */
function openTikTokProfile(name) {
  const input = `tiktokprofile:${name}`;
  const wanted = String(name).toLocaleLowerCase();
  const existing = ws.tiles.find((tile) => {
    if (!tile.place || !tile.input) return false;
    const source = parseSource(tile.input);
    return source.kind === 'tiktokprofile' && source.tiktokprofile.username.toLocaleLowerCase() === wanted;
  });
  if (existing) {
    // A profile saved before profiles used the vertical viewer moves into it, not a second tile.
    if (phoneTile(ws)?.id === existing.id) {
      toast(`@${name}'s profile is already open.`);
      return;
    }
    removeStream(existing.id);
  }
  addStream(input, { mode: 'add' });
}

let tiktokMenuFeedsAsked = false;
let tiktokAvatarObserver = null;

function editFavorite(input, suggestedName, anchor) {
  const current = listFavorites().find((item) => item.input === input);
  const folders = listFolders();
  const isLive = parseSource(input).kind === 'tiktoklive';
  // A website can be saved straight into Reels from this box.
  if (parseSource(input).kind === 'iframe' && !folders.some(isReelsFolder)) folders.push(REELS_FOLDER);
  openFavoriteBox({
    anchor,
    title: current ? 'Edit favorite' : 'Add to favorites',
    name: current?.name ?? suggestedName,
    folder: isLive ? liveFolderName() : current?.group ?? '',
    folders,
    removable: Boolean(current),
    // The Dock holds any favorite but files on this device and podcast shows (as dockSources).
    dockPinned: input.startsWith('local:') || isPodcastShowInput(input) ? null : isDockPinned(loadDock(), input),
    onSave(name, folder, { dockPinned } = {}) {
      if (!saveFavorite(input, name, isLive ? liveFolderName() : folder)) {
        toast(STORAGE_FULL);
        return;
      }
      if (typeof dockPinned === 'boolean' && dockPinned !== isDockPinned(loadDock(), input)) setDockPin({ input, name });
      if (isReelsFolder(folder) && isWebsite(input)) {
        const tile = ws.tiles.find((candidate) => candidate.input === input);
        const existing = ws.tiles.find((candidate) => candidate.reels === true
          && isStream(candidate) && isVisible(candidate) && candidate !== tile);
        if (tile && existing) {
          // The one Reel tile takes the newly saved site; the extra tile goes and
          // the layout stays a vertical column rather than shrinking to a plain grid.
          addStream(input, { mode: 'replace', id: existing.id, reels: true });
          removeTile(ws, tile.id);
          phoneColumn(ws, existing.id);
          commit();
        } else if (tile) {
          tile.reels = true;
          if (!isPhoneLayout(ws) || !phoneTile(ws)) phoneColumn(ws, tile.id);
          commit();
        }
      }
      refreshFavorites();
      if (parseSource(input).kind === 'tiktoklive') refreshLiveStatuses();
    },
    onRemove() {
      removeFavorite(input);
      refreshFavorites();
    },
  });
}

function favoriteRow(item, getTarget) {
  const row = el('li', { class: 'saved-row' });
  const source = parseSource(item.input);
  const status = source.kind === 'tiktoklive' ? liveStatusFor(item.input) : null;
  const showNormal = () => {
    row.replaceChildren(
      el('button', {
        type: 'button',
        class: 'saved-open',
        title: `Add ${item.name}`,
        on: {
          click() {
            const target = getTarget();
            if ($('source-dialog').open) $('source-dialog').close();
            addStream(item.input, target);
          },
        },
      }, el('span', { class: 'favorite-name-line' }, el('b', { textContent: item.name }), status ? liveStatusBadge(status) : null), onNowLine(item)),
      el('span', { class: 'row-actions' },
        iconButton('pencil', 'Edit', (event) => editFavorite(item.input, item.name, event.currentTarget)),
        iconButton('trash', 'Remove from favorites', showConfirm)));
  };
  const showConfirm = () => {
    row.replaceChildren(
      el('span', { class: 'favorite-confirm', textContent: `Remove ${item.name}?` }),
      el('button', {
        type: 'button',
        class: 'text-button favorite-confirm-action',
        textContent: 'Remove',
        on: {
          click() {
            removeFavorite(item.input);
            refreshFavorites();
          },
        },
      }),
      el('button', { type: 'button', class: 'favorite-confirm-action', textContent: 'Keep', on: { click: showNormal } }));
  };
  showNormal();
  return row;
}

/** A folder's delete confirmation, with Undo. Returns the row's children. */
function folderDeleteParts(folder, count, onCancel, closeDialog = false) {
  const before = listFavorites();
  const plural = count === 1 ? 'favorite' : 'favorites';
  return [
    el('span', { class: 'favorite-confirm folder-confirm', textContent: `Delete ${folder} and ${count} ${plural}?`, title: `Delete ${folder} and its ${count} ${plural}` }),
    el('button', {
      type: 'button',
      class: 'text-button favorite-confirm-action',
      textContent: 'Delete',
      on: {
        click() {
          const removed = deleteFolder(folder);
          if (!removed) { toast(STORAGE_FULL); onCancel(); return; }
          // Add stream's dialog sits above the toast, so leave it before offering Undo.
          if (closeDialog && $('source-dialog').open) $('source-dialog').close();
          refreshFavorites();
          toast(`Deleted ${folder} and ${removed} ${removed === 1 ? 'favorite' : 'favorites'}.`, {
            label: 'Undo',
            run() { if (!replaceFavorites(before)) toast(STORAGE_FULL); refreshFavorites(); },
          });
        },
      },
    }),
    el('button', { type: 'button', class: 'favorite-confirm-action', textContent: 'Keep', on: { click: onCancel } }),
  ];
}

/** One folder: its name opens and closes it, and the edit buttons rename or delete it in place. */
function folderSection(folder, items, getTarget, searching = false) {
  const groups = !searching && folder.toLocaleLowerCase() === 'music' ? musicArtistGroups(items) : [];
  const grouped = new Set(groups.flatMap((group) => [group.channel.input, ...group.albums.map((album) => album.input), ...group.singles.map((single) => single.input)]));
  const list = el('ul', { class: 'saved-list favorites-list' },
    ...groups.map((group) => musicArtistRow(group, getTarget)),
    ...items.filter((item) => !grouped.has(item.input)).map((item) => favoriteRow(item, getTarget)));
  const head = el('div', { class: 'saved-row folder-head' });
  // While searching, folders open so matches show, and opening or closing one isn't remembered.
  let searchClosed = false;
  const showNormal = () => {
    const closed = searching ? searchClosed : isFolderClosed(folder);
    list.hidden = closed;
    const toggle = el('button', {
      type: 'button',
      class: `folder-toggle${closed ? ' is-closed' : ''}`,
      title: closed ? `Open ${folder}` : `Close ${folder}`,
      aria: { expanded: String(!closed) },
      on: {
        click() {
          if (searching) searchClosed = !closed;
          else setFolderClosed(folder, !closed);
          showNormal();
          if ($('source-dialog').open && !$('welcome').hidden) renderFavorites($('welcome-favorites'), () => ({ mode: 'add' }));
          head.querySelector('.folder-toggle').focus();
        },
      },
    }, icon('chevron', 14), el('b', { textContent: folder }), el('small', { textContent: String(items.length) }));
    head.replaceChildren(toggle, el('span', { class: 'row-actions' },
      iconButton('pencil', 'Rename folder', showRename),
      iconButton('trash', `Delete ${folder}`, showDelete)));
  };
  const showDelete = () => head.replaceChildren(...folderDeleteParts(folder, items.length, showNormal));
  const showRename = () => {
    const input = el('input', { type: 'text', value: folder, maxLength: 40, aria: { label: 'Folder name' } });
    let finished = false;
    const finish = (save) => {
      if (finished) return;
      finished = true;
      const name = input.value.trim();
      if (save && name && name !== folder) {
        if (!renameFolder(folder, name)) toast(STORAGE_FULL);
        refreshFavorites();
      } else {
        showNormal();
      }
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        finish(true);
      } else if (event.key === 'Escape') {
        // Esc cancels the rename, not the whole Add stream box.
        event.preventDefault();
        event.stopPropagation();
        finish(false);
      }
    });
    input.addEventListener('blur', () => finish(true));
    head.replaceChildren(input);
    input.select();
  };
  showNormal();
  return el('section', { class: 'folder' }, head, list);
}

/** Fills one of the two places favorites appear. Hidden entirely when there are none. */
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true });

/** The search box belongs to its holder and outlives redraws, so typing never loses its place. */
function favoritesSearch(holder) {
  if (holder.search) return holder.search;
  const input = el('input', {
    type: 'search',
    placeholder: 'Search favorites',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: false,
    enterKeyHint: 'search',
    aria: { label: 'Search favorites' },
  });
  const clear = iconButton('close', 'Clear search', () => {
    input.value = '';
    fillFavorites(holder);
    input.focus();
  });
  const wrap = el('div', { class: 'favorites-search' }, icon('search', 14), input, clear);
  input.addEventListener('input', () => fillFavorites(holder));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') event.preventDefault();
    if (event.key === 'Escape' && input.value) {
      // Esc empties the search first, rather than closing Add stream.
      event.preventDefault();
      event.stopPropagation();
      input.value = '';
      fillFavorites(holder);
    }
  });
  holder.search = { wrap, input, clear };
  return holder.search;
}

/** The list under the search box: everything, or what matches a name or a folder name. */
function fillFavorites(holder) {
  const { input, clear } = favoritesSearch(holder);
  const query = input.value.trim().toLocaleLowerCase();
  clear.hidden = !query;
  const matches = (text) => text.toLocaleLowerCase().includes(query);
  const favorites = listFavorites().sort(byName)
    .filter((item) => !isPodcastShowInput(item.input))
    .filter((item) => !query || matches(item.name) || (item.group && matches(item.group)));
  const getTarget = holder.getTarget;
  const loose = favorites.filter((item) => !item.group);
  const old = holder.querySelector('.favorites-body');
  const scroll = old?.scrollTop ?? 0;
  const folders = listFolders()
    .map((folder) => [folder, favorites.filter((item) => item.group.toLocaleLowerCase() === folder.toLocaleLowerCase())])
    .filter(([, items]) => items.length);
  const body = el('div', { class: 'favorites-body' },
    loose.length ? el('ul', { class: 'saved-list favorites-list' }, ...loose.map((item) => favoriteRow(item, getTarget))) : null,
    ...folders.map(([folder, items]) => folderSection(folder, items, getTarget, Boolean(query))),
    favorites.length ? null : el('p', { class: 'favorites-empty', textContent: 'No favorites match' }));
  if (old) old.replaceWith(body);
  body.scrollTop = query ? 0 : scroll;
  return body;
}

/** Fills one of the two places favorites appear. Hidden entirely when there are none. */
function renderFavorites(holder, getTarget) {
  holder.hidden = listFavorites().filter((item) => !isPodcastShowInput(item.input)).length === 0;
  holder.getTarget = getTarget;
  const { wrap } = favoritesSearch(holder);
  const send = syncButton();
  const head = el('div', { class: 'favorites-head' }, el('h2', { class: 'favorites-title', textContent: 'Favorites' }), send);
  const current = holder.querySelector('.favorites-body');
  if (current && holder.firstElementChild?.classList.contains('favorites-head')) {
    holder.firstElementChild.replaceWith(head);
    fillFavorites(holder);
  } else {
    holder.replaceChildren(head, wrap, el('div', { class: 'favorites-body' }));
    fillFavorites(holder);
  }
}

/* ---------- Add stream: Podcasts shelf ---------- */

// The shelf opens on the show with the newest episode each time Add stream opens.
let podShow = '';

/** "53 min", or "1 hr 16 min". */
function lengthText(total) {
  const minutes = Math.max(1, Math.round(total / 60));
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} hr ${rest} min` : `${minutes / 60} hr`;
}

/** New, 23 min left, or Played, from what this device remembers. */
function episodeState(item) {
  const key = `audio:${item.audio}`;
  if (isPlayed(key)) return { text: 'Played', cls: 'is-played' };
  const place = savedPlace(key);
  const length = place?.length || item.length;
  if (place && length) return { text: timeLeft(length - place.at), cls: 'is-partway', percent: (place.at / length) * 100 };
  return { text: 'New', cls: 'is-new' };
}

function episodeRow(item, { art = false, show = false, rank = null } = {}) {
  const state = episodeState(item);
  const meta = [show ? item.source : '', item.time ? dayLabel(item.time) : '', item.length ? lengthText(item.length) : '']
    .filter(Boolean).join(' · ');
  const artNode = art
    ? el('span', { class: 'pod-art' })
    : null;
  if (artNode) {
    if (item.image) {
      const img = el('img', { src: item.image, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
      img.addEventListener('error', () => artNode.replaceChildren(icon('sound', 16)), { once: true });
      artNode.append(img);
    } else {
      artNode.append(icon('sound', 16));
    }
  }
  return el('li', {}, el('button', {
    type: 'button',
    class: `pod-ep ${state.cls}`,
    title: item.title,
    on: {
      click() {
        if ($('podcast-box')?.open) $('podcast-box').close();
        if ($('source-dialog').open) $('source-dialog').close();
        openPodcast(audioInput(`${item.source}: ${item.title}`, item.audio), { title: item.title, image: item.image, from: item.source });
      },
    },
  },
  rank ? el('span', { class: 'pod-rank', textContent: String(rank) }) : null,
  artNode,
  el('span', { class: 'pod-text' },
    el('b', { class: 'pod-title', textContent: item.title }),
    el('small', { class: 'pod-meta', textContent: meta })),
  el('span', { class: 'pod-state' },
    state.cls === 'is-played' ? icon('check', 14) : null,
    el('span', { textContent: state.text })),
  state.percent ? el('span', { class: 'pod-bar' }, el('span', { style: `width:${Math.min(100, Math.max(2, state.percent)).toFixed(1)}%` })) : null));
}

/* TV shows and movies from folders on this computer, in one tab inside Favorites. */
const LIBRARY = '\u0001library';
const LIBRARY_SECTION_KEY = 'multigrid.librarysection.v1';
const libraryAvailable = () => librarySupported() && !onPhone();
const readLibrarySection = () => {
  try { return localStorage.getItem(LIBRARY_SECTION_KEY) === 'movies' ? 'movies' : 'tv'; } catch { return 'tv'; }
};
let librarySection = readLibrarySection();
let libraryData = null;
let libraryLoading = false;
let libraryScanning = false;
let libraryNeedsPermission = false;
let libraryError = '';
let libraryShow = '';
let librarySeason = 0;
let libraryMeta = null;
let libraryMetaToken = 0;
let libraryDetailToken = 0;
let libraryOpenChecked = false;
let libraryTimer = 0;

/* Podcasts live in Favorites as their own tab: the shows as cards, then a show's episodes. */
const PODCASTS = '\u0001podcasts';
// On a phone held upright, saved layouts are a tab in Favorites, since there's no Layout button.
const LAYOUTS = '\u0001layouts';
const layoutsTab = () => grid.isStacked;
// Recently watched: the last 10 streams opened on this device, live channels included, newest first.
const RECENT = '\u0001recent';
const RECENT_KEY = 'multigrid.recent.v1';
const RECENT_MAX = 10;
const NOT_RECENT = new Set(['file', 'note', 'audio', 'reader', 'boxscore', 'podcastshow']);
function listRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter((item) => item && typeof item.input === 'string' && typeof item.name === 'string') : [];
  } catch {
    return [];
  }
}
function noteRecent(input, name) {
  if (!input || NOT_RECENT.has(parseSource(input).kind) || input.startsWith('local:')) return;
  const list = [{ input, name, at: Date.now() }, ...listRecent().filter((item) => item.input !== input)].slice(0, RECENT_MAX);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* not remembered */ }
}
let podEpisodes = [];

/** Podcast episodes from the Reader's feeds, newest first. Favorites redraw once they arrive. */
function loadPodcasts(holder) {
  loadIndex().then((data) => {
    const episodes = (data?.items ?? []).filter((item) => item.kind === 'podcast' && item.audio).sort((a, b) => b.time - a.time);
    const before = podEpisodes.map((item) => item.id).join();
    podEpisodes = episodes;
    if (before !== episodes.map((item) => item.id).join() && holder.isConnected && $('source-dialog').open) fillAddFavorites(holder);
  }).catch(() => {});
}
const readerShows = () => [...new Set(podEpisodes.map((item) => item.source))];

/** Shows followed through Apple's directory. They live as hidden favourites, so they sync. */
function followedShows() {
  return listFavorites()
    .filter((item) => isPodcastShowInput(item.input))
    .map((item) => ({
      name: item.name,
      id: showIdFromInput(item.input),
      art: item.logo || item.poster || '',
      input: item.input,
    }))
    .filter((show) => show.name && show.id);
}

const isReaderShow = (name) => readerShows().some((show) => sameShowName(show, name));
const podShows = () => {
  // Shows you followed come first; the Reader's feeds follow.
  const followedNames = followedShows().map((show) => show.name);
  const names = [
    ...followedNames,
    ...readerShows().filter((name) => !followedNames.some((show) => sameShowName(show, name))),
  ];
  const unique = [];
  for (const name of names) {
    if (name && !unique.some((show) => sameShowName(show, name))) unique.push(name);
  }
  return unique;
};

function showCard(show, holder) {
  const newest = podEpisodes.find((item) => sameShowName(item.source, show));
  const followed = followedShows().find((item) => sameShowName(item.name, show));
  const image = newest?.image || followed?.art || '';
  const art = el('span', { class: 'fart is-icon' }, icon('sound', 20));
  if (image) {
    art.className = 'fart is-picture';
    artPicture(art, image, () => { art.className = 'fart is-icon'; art.replaceChildren(icon('sound', 20)); });
  }
  return el('li', { class: 'fcard podcast-card' }, el('button', {
    type: 'button',
    class: 'fcard-main',
    title: `Episodes of ${show}`,
    on: { click() { addFolder = PODCASTS; podShow = show; holder.addSearch.input.value = ''; fillAddFavorites(holder); } },
  },
  art,
  el('span', { class: 'fcard-text' },
    el('b', { textContent: show, title: show }),
    newest
      ? el('small', {}, el('span', { class: 'fcard-kind', textContent: dayLabel(newest.time) }), el('span', { class: 'fcard-now', textContent: newest.title, title: newest.title }))
      : el('small', {}, el('span', { class: 'fcard-kind', textContent: 'Podcast' })))));
}

function podcastFindButton() {
  return el('button', { type: 'button', class: 'pod-find', on: { click: openPodcastBox } },
    icon('search', 15), el('span', { textContent: 'Find a podcast' }));
}

const ITUNES_SHOW_TTL = 30 * 60 * 1000;
const itunesShows = new Map();
const itunesAsks = new Map();

function appleSearchUrl(name) {
  return `https://podcasts.apple.com/ca/search?term=${encodeURIComponent(name)}`;
}

/** Follow or unfollow a show; the hidden favourite is what syncs it to the other device. */
function podcastFollowButton(show) {
  const input = followedShowInput(show.id);
  let undoTimer = 0;
  const following = () => listFavorites().some((item) => item.input === input);
  const button = el('button', {
    type: 'button',
    class: 'ch-add pod-follow',
    textContent: following() ? 'Following' : 'Follow',
    title: following() ? `Stop following ${show.name}` : `Follow ${show.name}`,
  });
  const paint = () => {
    clearTimeout(undoTimer);
    button.textContent = following() ? 'Following' : 'Follow';
    button.title = following() ? `Stop following ${show.name}` : `Follow ${show.name}`;
    button.classList.toggle('is-following', following());
  };
  button.addEventListener('click', () => {
    if (following()) {
      if (!removeFavorite(input)) { toast(STORAGE_FULL); return; }
      // The dialog hides a toast, so Undo lives on the button itself for a few seconds.
      button.textContent = 'Undo';
      button.title = `Undo unfollowing ${show.name}`;
      button.classList.remove('is-following');
      clearTimeout(undoTimer);
      undoTimer = setTimeout(() => { paint(); refreshFavorites(); }, 8000);
      return;
    }
    if (!saveFavorite(input, show.name, '', show.art)) { toast(STORAGE_FULL); return; }
    toast(`Following ${show.name}.`);
    paint();
    refreshFavorites();
  });
  paint();
  return button;
}

function podcastShowArt(image, className = 'pod-show-art') {
  const art = el('span', { class: className }, icon('sound', 22));
  if (image) artPicture(art, image, () => art.replaceChildren(icon('sound', 22)));
  return art;
}

function podcastShowHead(show, extra = null) {
  const actions = el('span', { class: 'pod-show-actions' });
  if (extra) actions.append(extra);
  const apple = el('a', {
    class: 'pod-open',
    href: show.appleUrl || appleSearchUrl(show.name),
    target: '_blank',
    rel: 'noopener',
    textContent: 'Apple Podcasts',
  });
  actions.append(apple);
  return el('div', { class: 'pod-show-head' },
    podcastShowArt(show.art),
    el('span', { class: 'pod-show-text' },
      el('b', { textContent: show.name, title: show.name }),
      el('small', { textContent: show.author || 'Podcast' })),
    actions);
}

/** A followed show's episodes, fetched the first time it is opened and cached for 30 minutes. */
function itunesShowView(followed, holder) {
  const cached = itunesShows.get(followed.id);
  const fresh = cached && Date.now() - cached.at < ITUNES_SHOW_TTL;
  const asked = itunesAsks.get(followed.id);
  if (!fresh && asked !== 'loading' && asked !== 'error') {
    itunesAsks.set(followed.id, 'loading');
    lookupShowEpisodes(followed.id).then((episodes) => {
      itunesShows.set(followed.id, { at: Date.now(), episodes });
      itunesAsks.delete(followed.id);
    }).catch(() => {
      itunesAsks.set(followed.id, 'error');
    }).finally(() => {
      if ($('source-dialog').open && addFolder === PODCASTS && sameShowName(podShow, followed.name)) {
        fillAddFavorites($('source-favorites'));
      }
    });
  }
  const follow = podcastFollowButton(followed);
  let body;
  if (fresh && cached.episodes.length) {
    body = el('ul', { class: 'pod-list' }, ...cached.episodes.map((item) => episodeRow(item)));
  } else if (fresh) {
    body = el('p', { class: 'favorites-empty', textContent: 'No free episodes found for this show.' });
  } else if (asked === 'error') {
    body = el('div', {},
      el('p', { class: 'favorites-empty', textContent: "Apple didn't answer." }),
      el('button', {
        type: 'button',
        class: 'text-button',
        textContent: 'Try again',
        on: {
          click() {
            itunesAsks.delete(followed.id);
            itunesShows.delete(followed.id);
            fillAddFavorites(holder);
          },
        },
      }));
  } else {
    body = el('p', { class: 'favorites-empty', textContent: 'Loading episodes…' });
  }
  return el('div', { class: 'pod-view' },
    el('button', {
      type: 'button',
      class: 'pod-back',
      on: { click() { podShow = ''; fillAddFavorites(holder); } },
    }, icon('back', 14), el('span', { textContent: 'Podcasts' }), el('b', { textContent: followed.name })),
    podcastShowHead(followed, follow),
    body);
}

/** The Podcasts tab: every show, or one show's episodes with a way back. */
function podcastsView(holder) {
  const shown = podShow ? podShows().find((name) => sameShowName(name, podShow)) : '';
  if (shown) {
    podShow = shown;
    const reader = podEpisodes.filter((item) => sameShowName(item.source, shown));
    if (reader.length) {
      return el('div', { class: 'pod-view' },
        el('button', { type: 'button', class: 'pod-back', on: { click() { podShow = ''; fillAddFavorites(holder); } } }, icon('back', 14), el('span', { textContent: 'Podcasts' }), el('b', { textContent: shown })),
        el('ul', { class: 'pod-list' }, ...reader.map((item) => episodeRow(item))));
    }
    const followed = followedShows().find((item) => sameShowName(item.name, shown));
    if (followed) return itunesShowView(followed, holder);
  }
  podShow = '';
  const shows = podShows();
  return el('div', { class: 'pod-view' },
    el('div', { class: 'pod-tools' }, podcastFindButton()),
    shows.length
      ? el('ul', { class: 'addp-grid' }, ...shows.map((show) => showCard(show, holder)))
      : el('p', { class: 'favorites-empty', textContent: 'No podcasts yet. Find one with the button above.' }));
}

/* ---------- Podcast directory dialog ---------- */

function podcastSearchShowRow(show, box, state, draw) {
  const art = el('span', { class: 'ch-logo pod-logo' }, icon('sound', 18));
  if (show.art) artPicture(art, show.art, () => art.replaceChildren(icon('sound', 18)));
  const actions = el('span', { class: 'pod-row-actions' });
  if (isReaderShow(show.name)) {
    actions.append(el('button', {
      type: 'button',
      class: 'ch-add',
      textContent: 'In your feeds',
      on: {
        click() {
          box.close();
          addFolder = PODCASTS;
          podShow = show.name;
          fillAddFavorites($('source-favorites'));
        },
      },
    }));
  } else {
    actions.append(podcastFollowButton(show));
    actions.append(el('button', {
      type: 'button',
      class: 'ch-add',
      textContent: 'Episodes',
      on: {
        click() {
          state.show = show;
          state.showEpisodes = [];
          state.showError = '';
          loadPodcastDialogShow(show, state, draw);
        },
      },
    }));
  }
  return el('li', { class: 'ch-row pod-row' },
    art,
    el('span', { class: 'ch-text' },
      el('b', { textContent: show.name, title: show.name }),
      el('small', { textContent: show.author || 'Podcast' })),
    actions);
}

function loadPodcastDialogShow(show, state, draw) {
  const token = ++state.showToken;
  state.showStatus = 'loading';
  state.showError = '';
  draw();
  lookupShowEpisodes(show.id).then((episodes) => {
    if (token !== state.showToken || state.show?.id !== show.id) return;
    state.showEpisodes = episodes;
    state.showStatus = 'done';
    draw();
  }).catch((error) => {
    if (token !== state.showToken || state.show?.id !== show.id) return;
    state.showStatus = 'error';
    state.showError = error?.message || "Apple didn't answer.";
    draw();
  });
}

function podcastDialogShow(show, state, draw) {
  const list = state.showStatus === 'done'
    ? (state.showEpisodes.length
      ? el('ul', { class: 'pod-list pod-dialog-list' }, ...state.showEpisodes.map((item) => episodeRow(item, { art: true })))
      : el('p', { class: 'favorites-empty', textContent: 'No free episodes found for this show.' }))
    : state.showStatus === 'error'
      ? el('div', {},
        el('p', { class: 'favorites-empty', textContent: state.showError }),
        el('button', {
          type: 'button',
          class: 'text-button',
          textContent: 'Try again',
          on: { click() { loadPodcastDialogShow(show, state, draw); } },
        }))
      : el('p', { class: 'favorites-empty', textContent: 'Loading episodes…' });
  return el('div', { class: 'pod-dialog-show' },
    el('button', {
      type: 'button',
      class: 'pod-back',
      on: { click() { state.show = null; state.showStatus = 'idle'; draw(); } },
    }, icon('back', 14), el('span', { textContent: 'Search results' })),
    podcastShowHead(show, podcastFollowButton(show)),
    list);
}

function podcastChartShowRow(show, box, state, draw) {
  const art = el('span', { class: 'ch-logo pod-logo' }, icon('sound', 18));
  if (show.art) artPicture(art, show.art, () => art.replaceChildren(icon('sound', 18)));
  const sub = [show.author, show.genre].filter(Boolean).join(' · ') || 'Podcast';
  return el('li', {}, el('button', {
    type: 'button',
    class: 'ch-row pod-row chart-row',
    title: `Open ${show.name}`,
    on: {
      click() {
        if (isReaderShow(show.name)) {
          box.close();
          addFolder = PODCASTS;
          podShow = show.name;
          fillAddFavorites($('source-favorites'));
          return;
        }
        state.show = show;
        state.showEpisodes = [];
        state.showError = '';
        loadPodcastDialogShow(show, state, draw);
      },
    },
  },
  el('span', { class: 'pod-rank', textContent: String(show.rank) }),
  art,
  el('span', { class: 'ch-text' },
    el('b', { textContent: show.name, title: show.name }),
    el('small', { textContent: sub }))));
}

function openPodcastBox() {
  const box = $('podcast-box');
  if (box.open) return;
  const state = {
    tab: 'shows',
    query: '',
    shows: [],
    episodes: [],
    status: 'idle',
    error: '',
    chart: null,
    chartStatus: 'loading',
    chartTab: 'shows',
    show: null,
    showStatus: 'idle',
    showEpisodes: [],
    showError: '',
    showToken: 0,
    token: 0,
    timer: 0,
    controller: null,
  };
  const heading = el('h2', { textContent: 'Find a podcast' });
  const search = el('input', {
    type: 'search',
    class: 'ch-search',
    placeholder: 'Search podcasts or episodes',
    autocomplete: 'off',
    aria: { label: 'Search podcasts' },
  });
  const tabs = el('div', { class: 'ch-tabs', role: 'tablist', aria: { label: 'Podcast search type' } });
  const count = el('p', { class: 'ch-count' });
  const results = el('div', { class: 'ch-results pod-results' });
  const foot = el('p', { class: 'ch-note' },
    'Podcast search from ',
    el('a', { href: 'https://podcasts.apple.com/', target: '_blank', rel: 'noopener' }, 'Apple Podcasts'),
    '.');

  const drawTabs = () => {
    const chartMode = state.query.trim().length < 2;
    const options = chartMode
      ? [['shows', 'Top shows'], ['episodes', 'Trending']]
      : [['shows', 'Shows'], ['episodes', 'Episodes']];
    const active = chartMode ? state.chartTab : state.tab;
    tabs.replaceChildren(...options.map(([id, label]) => el('button', {
      type: 'button',
      role: 'tab',
      class: `ch-tab${active === id ? ' is-on' : ''}`,
      aria: { selected: String(active === id) },
      textContent: label,
      on: {
        click() {
          if (chartMode) {
            if (state.chartTab === id) return;
            state.chartTab = id;
            draw();
            return;
          }
          if (state.tab === id) return;
          state.tab = id;
          state.show = null;
          state.status = state.query.trim().length >= 2 ? 'loading' : 'idle';
          draw();
          runSearch();
        },
      },
    })));
  };

  const draw = () => {
    const inShow = Boolean(state.show);
    search.hidden = inShow;
    tabs.hidden = inShow;
    count.hidden = inShow;
    heading.textContent = inShow ? state.show.name : 'Find a podcast';
    if (inShow) {
      results.replaceChildren(podcastDialogShow(state.show, state, draw));
      return;
    }
    drawTabs();
    if (state.query.trim().length < 2) {
      if (state.chartStatus === 'loading') {
        count.textContent = 'Loading charts…';
        results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Loading top podcasts…' }));
        return;
      }
      if (!state.chart) {
        count.textContent = '';
        results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Search for a show, or a topic like “Toronto”.' }));
        return;
      }
      const chartTab = state.chartTab;
      const list = chartTab === 'shows' ? state.chart.shows : state.chart.episodes;
      const what = chartTab === 'shows' ? 'top show' : 'trending episode';
      count.textContent = `${list.length} ${what}${list.length === 1 ? '' : 's'} · Updated ${clock(state.chart.updated)}`;
      results.replaceChildren(list.length
        ? el('ul', { class: 'pod-list pod-dialog-list' }, ...list.map((item) => (chartTab === 'shows'
          ? podcastChartShowRow(item, box, state, draw)
          : episodeRow(item, { art: true, show: true, rank: item.rank }))))
        : el('p', { class: 'ch-empty', textContent: chartTab === 'shows' ? 'No chart data right now.' : 'No trending episodes right now.' }));
      return;
    }
    if (state.status === 'loading') {
      count.textContent = 'Searching…';
      results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Searching Apple Podcasts…' }));
      return;
    }
    if (state.status === 'error') {
      count.textContent = '';
      results.replaceChildren(
        el('p', { class: 'ch-empty', textContent: state.error }),
        el('button', { type: 'button', class: 'text-button', textContent: 'Try again', on: { click: runSearch } }));
      return;
    }
    if (state.status !== 'done') {
      count.textContent = '';
      results.replaceChildren(el('p', { class: 'ch-empty', textContent: 'Search for a show, or a topic like “Toronto”.' }));
      return;
    }
    if (state.tab === 'shows') {
      count.textContent = `${state.shows.length} show${state.shows.length === 1 ? '' : 's'}`;
      results.replaceChildren(state.shows.length
        ? el('ul', { class: 'pod-list pod-dialog-list' }, ...state.shows.map((show) => podcastSearchShowRow(show, box, state, draw)))
        : el('p', { class: 'ch-empty', textContent: 'No shows match.' }));
    } else {
      count.textContent = `${state.episodes.length} episode${state.episodes.length === 1 ? '' : 's'}`;
      results.replaceChildren(state.episodes.length
        ? el('ul', { class: 'pod-list pod-dialog-list' }, ...state.episodes.map((item) => episodeRow(item, { art: true, show: true })))
        : el('p', { class: 'ch-empty', textContent: 'No playable episodes match.' }));
    }
  };

  const runSearch = async () => {
    const query = state.query.trim();
    if (query.length < 2) {
      state.status = 'idle';
      state.shows = [];
      state.episodes = [];
      draw();
      return;
    }
    const token = ++state.token;
    state.controller?.abort();
    state.controller = new AbortController();
    state.status = 'loading';
    draw();
    try {
      const list = state.tab === 'shows'
        ? await searchShows(query, { signal: state.controller.signal })
        : await searchEpisodes(query, { signal: state.controller.signal });
      if (token !== state.token) return;
      if (state.tab === 'shows') state.shows = list;
      else state.episodes = list;
      state.status = 'done';
    } catch (error) {
      if (token !== state.token || error?.name === 'AbortError') return;
      state.status = 'error';
      state.error = error?.message || "Apple didn't answer.";
    }
    draw();
  };

  search.addEventListener('input', () => {
    state.query = search.value;
    state.show = null;
    clearTimeout(state.timer);
    state.controller?.abort();
    state.token++;
    if (state.query.trim().length < 2) {
      state.status = 'idle';
      state.shows = [];
      state.episodes = [];
      draw();
      return;
    }
    // Clear stale rows straight away; a fast tap must not pick an old result.
    state.status = 'loading';
    state.error = '';
    draw();
    state.timer = setTimeout(runSearch, 350);
  });
  search.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    clearTimeout(state.timer);
    state.query = search.value;
    runSearch();
  });

  const loadCharts = () => {
    if (!state.chart) state.chartStatus = 'loading';
    draw();
    loadPodcastCharts().then((chart) => {
      if (!box.open) return;
      state.chart = chart;
      state.chartStatus = chart ? 'done' : 'empty';
      draw();
    }).catch(() => {
      if (!box.open) return;
      state.chart = null;
      state.chartStatus = 'empty';
      draw();
    });
  };

  box.onclose = () => {
    clearTimeout(state.timer);
    state.controller?.abort();
    state.token++;
    state.showToken++;
  };
  box.replaceChildren(
    el('div', { class: 'ch-head' }, heading, iconButton('close', 'Close', () => box.close())),
    search,
    tabs,
    count,
    results,
    foot);
  openDialog(box);
  loadCharts();
  if (!document.body.classList.contains('is-phone')) search.focus();
}

onPlacesChange(() => { if ($('source-dialog').open && addFolder === PODCASTS) fillAddFavorites($('source-favorites')); });

/* ---------- Favorites: the local library tab ---------- */

const libraryFileKey = (entry) => `file:${entry.name}:${entry.size || 0}`;
const libraryRedraw = () => {
  if ($('source-dialog').open && addFolder === LIBRARY) fillAddFavorites($('source-favorites'));
};

/** The first episode not played; if every one is played, the first. */
function nextUpForShow(show) {
  for (const season of show.seasons || []) {
    for (const [index, episode] of season.episodes.entries()) {
      if (!isPlayed(libraryFileKey(episode))) return { season, episode, index };
    }
  }
  const season = show.seasons?.[0];
  return season?.episodes?.length ? { season, episode: season.episodes[0], index: 0 } : null;
}

function librarySectionTabs() {
  const tab = (value, label) => el('button', {
    type: 'button',
    class: `matches-tab${librarySection === value ? ' is-on' : ''}`,
    textContent: label,
    on: {
      click() {
        if (librarySection === value) return;
        librarySection = value;
        try { localStorage.setItem(LIBRARY_SECTION_KEY, value); } catch { /* not remembered */ }
        libraryData = null;
        libraryLoading = false;
        libraryScanning = false;
        libraryNeedsPermission = false;
        libraryError = '';
        libraryOpenChecked = false;
        libraryShow = '';
        librarySeason = 0;
        libraryMeta = null;
        libraryMetaToken += 1;
        fillAddFavorites($('source-favorites'));
      },
    },
  });
  return el('div', { class: 'matches-tabs lib-modes' }, tab('tv', 'TV'), tab('movies', 'MOVIES'));
}

function startLibraryTimer() {
  if (libraryTimer) return;
  libraryTimer = setInterval(() => {
    if (!$('source-dialog').open || addFolder !== LIBRARY || !libraryData || libraryScanning || libraryNeedsPermission) return;
    refreshLibraryNow(false);
  }, 5 * 60 * 1000);
}

function ensureLibrary() {
  if (!libraryAvailable() || libraryLoading) return;
  if (!libraryData) {
    if (libraryOpenChecked) return;
    const section = librarySection;
    libraryLoading = true;
    libraryOpenChecked = true;
    loadLibrary(section).then((data) => {
      if (librarySection !== section) return;
      libraryLoading = false;
      libraryData = data;
      libraryNeedsPermission = Boolean(data?.needsPermission);
      libraryRedraw();
    }).catch(() => {
      if (librarySection !== section) return;
      libraryLoading = false;
      libraryError = 'The library could not be read.';
      libraryRedraw();
    });
    return;
  }
  if (libraryOpenChecked) return;
  libraryOpenChecked = true;
  if (!libraryNeedsPermission && Date.now() - (libraryData.scannedAt || 0) > 5 * 60 * 1000) refreshLibraryNow(false);
}

function refreshLibraryNow(request = false) {
  if (libraryScanning) return;
  const section = librarySection;
  // A manual Refresh also retries posters that were cached as empty after a failed lookup.
  if (section === 'movies' && request) clearMoviePosters();
  libraryScanning = true;
  libraryError = '';
  libraryRedraw();
  refreshLibrary({ request, kind: section }).then((data) => {
    if (librarySection !== section) return;
    libraryScanning = false;
    if (data?.missing) {
      libraryData = null;
      libraryNeedsPermission = false;
    } else if (data?.needsPermission) {
      libraryNeedsPermission = true;
    } else if (data?.shows || data?.movies) {
      libraryData = data;
      libraryNeedsPermission = false;
      libraryError = '';
    }
    libraryOpenChecked = true;
    libraryRedraw();
  }).catch(() => {
    if (librarySection !== section) return;
    libraryScanning = false;
    libraryError = "The library folder couldn't be read.";
    libraryRedraw();
  });
}

function chooseLibraryNow() {
  if (!libraryAvailable() || libraryLoading) return;
  const section = librarySection;
  libraryLoading = true;
  libraryError = '';
  libraryRedraw();
  chooseLibrary(section).then((data) => {
    if (librarySection !== section) return;
    libraryLoading = false;
    libraryData = data;
    libraryNeedsPermission = false;
    libraryOpenChecked = true;
    libraryShow = '';
    librarySeason = 0;
    libraryMeta = null;
    libraryMetaToken += 1;
    libraryRedraw();
  }).catch((error) => {
    if (librarySection !== section) return;
    libraryLoading = false;
    if (error?.name !== 'AbortError') libraryError = "That folder couldn't be opened.";
    libraryRedraw();
  });
}

function forgetLibraryNow() {
  const section = librarySection;
  forgetLibrary(section).then(() => {
    if (librarySection !== section) return;
    libraryData = null;
    libraryShow = '';
    librarySeason = 0;
    libraryMeta = null;
    libraryMetaToken += 1;
    libraryNeedsPermission = false;
    libraryError = '';
    libraryOpenChecked = true;
    libraryRedraw();
  });
}

function libraryIntro() {
  const movies = librarySection === 'movies';
  return el('div', { class: 'lib-intro' },
    el('p', { textContent: movies
      ? 'Choose the movie folder on this computer. MULTIGRID lists each movie without copying or uploading anything.'
      : 'Choose the TV folder on this computer. MULTIGRID lists the shows and episodes without copying or uploading anything.' }),
    el('button', { type: 'button', class: 'addp-file', on: { click: chooseLibraryNow } },
      icon('upload', 16), el('span', { textContent: movies ? 'Choose your movie folder' : 'Choose your TV folder' })),
    el('p', { class: 'lib-note', textContent: 'Chrome on this computer only. Files stay where they are.' }));
}

function libraryReconnect() {
  return el('div', { class: 'lib-intro' },
    el('p', { textContent: 'The folder needs permission again. Nothing was moved; Chrome just wants one click.' }),
    el('button', { type: 'button', class: 'addp-file', on: { click: () => refreshLibraryNow(true) } },
      icon('upload', 16), el('span', { textContent: 'Reconnect folder' })),
    el('button', { type: 'button', class: 'text-button', on: { click: chooseLibraryNow } }, 'Choose another folder'));
}

function libraryHead() {
  const movies = librarySection === 'movies';
  return el('div', { class: 'lib-head' },
    el('h3', { class: 'addp-label', textContent: 'Library' }),
    el('button', {
      type: 'button',
      class: 'text-button lib-refresh',
      disabled: libraryScanning,
      on: { click: () => refreshLibraryNow(true) },
    }, libraryScanning ? 'Scanning…' : 'Refresh'),
    el('button', { type: 'button', class: 'text-button', on: { click: chooseLibraryNow } }, movies ? 'Change movie folder' : 'Change TV folder'),
    el('button', { type: 'button', class: 'text-button', on: { click: forgetLibraryNow } }, movies ? 'Forget movies' : 'Forget TV'));
}

function loadLibraryShowMeta(name) {
  if (!name) return;
  if (libraryMeta?.name === name) return;
  const token = ++libraryMetaToken;
  libraryMeta = { name, status: 'loading', data: null };
  loadShowMeta(name).then((data) => {
    if (token !== libraryMetaToken) return;
    libraryMeta = { name, status: data ? 'done' : 'empty', data };
    if (libraryShow === name && $('source-dialog').open && addFolder === LIBRARY) {
      fillAddFavorites($('source-favorites'));
    }
  }).catch(() => {
    if (token !== libraryMetaToken) return;
    libraryMeta = { name, status: 'empty', data: null };
  });
}

function libraryShowCard(show) {
  const art = el('span', { class: 'fart is-icon' }, icon('film', 20));
  posterFor(show.name).then((found) => {
    if (!found || (!found.wide && !found.poster)) return;
    const url = found.wide ? shrunk(found.wide, 640, 360) : found.poster;
    if (!url) return;
    art.className = 'fart is-picture';
    artPicture(art, url, () => {
      art.className = 'fart is-icon';
      art.replaceChildren(icon('film', 20));
    }, true);
  });
  const next = nextUpForShow(show);
  const seasons = show.seasons.length;
  const scoreLine = el('small', { class: 'fcard-score' });
  attachScore(scoreLine, show.name, { kind: 'show' });
  return el('li', { class: 'fcard' }, el('button', {
    type: 'button',
    class: 'fcard-main',
    title: `Open ${show.name}`,
    on: {
      click() {
        libraryShow = show.name;
        librarySeason = next?.season.number || show.seasons[0]?.number || 1;
        loadLibraryShowMeta(show.name);
        fillAddFavorites($('source-favorites'));
      },
    },
  },
  art,
  el('span', { class: 'fcard-text' },
    el('b', { textContent: show.name, title: show.name }),
    scoreLine,
    el('small', {},
      el('span', { class: 'fcard-kind', textContent: `${seasons} season${seasons === 1 ? '' : 's'}` }),
      el('span', {
        class: 'fcard-now',
        textContent: next ? `Next: ${next.episode.label || next.episode.title}` : 'All played',
        title: next ? next.episode.title : 'All played',
      })))));
}

function libraryEpisodeRow(show, season, episode, index, meta = null) {
  const key = libraryFileKey(episode);
  const place = savedPlace(key);
  const played = isPlayed(key);
  const state = played
    ? { text: 'Played', cls: 'is-played' }
    : place
      ? { text: place.length ? timeLeft(place.length - place.at) : 'In progress', cls: 'is-partway', percent: place.length ? (place.at / place.length) * 100 : 0 }
      : { text: 'New', cls: 'is-new' };
  const tv = episodeMeta(meta, season.number, episode.episode);
  const displayTitle = tv?.title || episode.title;
  const air = tv?.airdate ? dayLabel(Date.parse(`${tv.airdate}T12:00:00`)) : '';
  const metaText = [
    episode.label && episode.label !== displayTitle ? episode.label : '',
    air || (episode.modified ? dayLabel(episode.modified) : ''),
  ].filter(Boolean).join(' · ');
  return el('li', {}, el('button', {
    type: 'button',
    class: `pod-ep ${state.cls}`,
    title: displayTitle,
    on: { click: () => libraryPlay(show, season, index) },
  },
  el('span', { class: 'pod-text' },
    el('b', { class: 'pod-title', textContent: displayTitle }),
    el('small', { class: 'pod-meta', textContent: metaText }),
    tv?.summary ? el('small', { class: 'lib-summary', textContent: tv.summary }) : null),
  el('span', { class: 'pod-state' },
    played ? icon('check', 14) : null,
    el('span', { textContent: state.text })),
  state.percent ? el('span', { class: 'pod-bar' }, el('span', { style: `width:${Math.min(100, Math.max(2, state.percent)).toFixed(1)}%` })) : null));
}

async function libraryPlay(show, season, startIndex) {
  const target = sourceTarget || { mode: 'add' };
  const chosen = [];
  let skipped = 0;
  for (const episode of season.episodes.slice(startIndex)) {
    const entry = await fileForEntry(episode, 'tv');
    if (entry?.needsPermission) {
      libraryNeedsPermission = true;
      toast('Reconnect the library folder first.');
      libraryRedraw();
      return;
    }
    if (entry?.file) chosen.push(entry);
    else skipped += 1;
  }
  if (!chosen.length) {
    toast("Couldn't open those episodes. Refresh the library.");
    return;
  }
  if ($('source-dialog').open) $('source-dialog').close();
  const items = registerFiles(chosen);
  addStream(playlistInput(items), target, items[0]?.name);
  if (skipped) toast(`${skipped} episode${skipped === 1 ? '' : 's'} couldn't be opened and ${skipped === 1 ? 'was' : 'were'} skipped.`);
}

function libraryMovieState(movie) {
  const key = libraryFileKey(movie);
  if (isPlayed(key)) return 'Played';
  const place = savedPlace(key);
  if (place) return place.length ? timeLeft(place.length - place.at) : 'In progress';
  return 'New';
}

function openMovieDetails(movie) {
  const box = $('library-detail');
  if (!box) return;
  if (box.open) box.close();
  const token = ++libraryDetailToken;
  const head = el('div', { class: 'ch-head' },
    el('h2', { textContent: movie.title }),
    iconButton('close', 'Close', () => box.close()));
  const sub = el('p', { class: 'lib-detail-sub', textContent: [movie.year || '', 'Movie'].filter(Boolean).join(' · ') });
  const body = el('div', { class: 'lib-detail-body' }, el('p', { textContent: 'Looking up details…' }));
  box.replaceChildren(head, sub, body);
  openDialog(box);
  loadMovieMeta(movie.title, movie.year).then((meta) => {
    if (!box.open || token !== libraryDetailToken) return;
    if (!meta) {
      body.replaceChildren(el('p', { class: 'lib-cast', textContent: 'No extra details found for this movie.' }));
      return;
    }
    const parts = [];
    if (meta.runtime) parts.push(el('p', { class: 'lib-detail-sub', textContent: meta.runtime }));
    if (meta.plot) parts.push(el('p', { textContent: meta.plot }));
    if (meta.cast.length) parts.push(el('p', { class: 'lib-cast' }, el('b', { textContent: 'Cast: ' }), meta.cast.join(', ')));
    if (meta.url) parts.push(el('p', {}, el('a', { class: 'pod-open', href: meta.url, target: '_blank', rel: 'noopener' }, 'Wikipedia')));
    body.replaceChildren(...(parts.length ? parts : [el('p', { class: 'lib-cast', textContent: 'No extra details found for this movie.' })]));
  });
}

function libraryMovieCard(movie) {
  const art = el('span', { class: 'fart is-icon' }, icon('film', 20));
  moviePoster(movie, 'movies').then((url) => {
    if (!url) return;
    art.className = 'fart is-picture';
    artPicture(art, url, () => {
      art.className = 'fart is-icon';
      art.replaceChildren(icon('film', 20));
    }, true);
  });
  const scoreLine = el('small', { class: 'fcard-score' });
  attachScore(scoreLine, movie.title, { kind: 'film', year: movie.year || 0 });
  return el('li', { class: 'fcard movie-card' }, el('button', {
    type: 'button',
    class: 'fcard-main',
    title: `Play ${movie.title}`,
    on: { click: () => libraryMoviePlay(movie) },
  },
  art,
  el('span', { class: 'fcard-text' },
    el('b', { textContent: movie.title, title: movie.title }),
    scoreLine,
    el('small', {},
      el('span', { class: 'fcard-kind', textContent: movie.year ? String(movie.year) : 'Movie' }),
      el('span', { class: 'fcard-now', textContent: libraryMovieState(movie) })))),
  el('button', {
    type: 'button',
    class: 'lib-info',
    title: `Details for ${movie.title}`,
    aria: { label: `Details for ${movie.title}` },
    on: { click: () => openMovieDetails(movie) },
  }, icon('help', 14), el('span', { textContent: 'Details' })));
}

function libraryMoviesView(query = '') {
  const movies = libraryData?.movies || [];
  const matching = query ? movies.filter((movie) => movie.title.toLocaleLowerCase().includes(query)) : movies;
  return matching.length
    ? el('ul', { class: 'addp-grid movie-grid' }, ...matching.map(libraryMovieCard))
    : el('p', { class: 'favorites-empty', textContent: query ? 'No movies match' : 'No movie files found in this folder.' });
}

async function libraryMoviePlay(movie) {
  const target = sourceTarget || { mode: 'add' };
  const entry = await fileForEntry(movie, 'movies');
  if (entry?.needsPermission) {
    libraryNeedsPermission = true;
    toast('Reconnect the movie folder first.');
    libraryRedraw();
    return;
  }
  if (!entry?.file) {
    toast("Couldn't open that movie. Refresh the library.");
    return;
  }
  if ($('source-dialog').open) $('source-dialog').close();
  addStream(registerChosen(entry), target, movie.title);
}

function libraryView(holder, query = '') {
  ensureLibrary();
  startLibraryTimer();
  const tabs = librarySectionTabs();
  if (libraryLoading && !libraryData) return el('div', {}, tabs, el('p', { class: 'favorites-empty', textContent: 'Reading your folder…' }));
  if (libraryError) {
    return el('div', {}, tabs, el('div', { class: 'lib-intro' },
      el('p', { textContent: libraryError }),
      el('button', { type: 'button', class: 'addp-file', on: { click: () => refreshLibraryNow(true) } },
        icon('refresh', 16), el('span', { textContent: 'Try again' }))));
  }
  if (!libraryData) return el('div', {}, tabs, libraryIntro());
  if (libraryNeedsPermission) return el('div', {}, tabs, libraryReconnect());
  const head = libraryHead();
  if (librarySection === 'movies') return el('div', {}, tabs, head, libraryMoviesView(query));

  const shows = libraryData.shows || [];
  if (libraryShow) {
    const show = shows.find((item) => item.name === libraryShow);
    if (show) {
      const next = nextUpForShow(show);
      const meta = libraryMeta?.name === show.name ? libraryMeta.data : null;
      const nextMeta = next ? episodeMeta(meta, next.season.number, next.episode.episode) : null;
      let season = show.seasons.find((item) => item.number === librarySeason)
        || show.seasons.find((item) => item.number === next?.season.number)
        || show.seasons[0];
      if (!season) season = { number: 1, episodes: [] };
      return el('div', {}, tabs, head,
        el('button', { type: 'button', class: 'pod-back', on: { click: () => { libraryShow = ''; fillAddFavorites($('source-favorites')); } } },
          icon('back', 14), el('span', { textContent: 'Library' }), el('b', { textContent: show.name })),
        el('div', { class: 'matches-tabs lib-seasons' }, ...show.seasons.map((item) => el('button', {
          type: 'button',
          class: `matches-tab${item.number === season.number ? ' is-on' : ''}`,
          textContent: `S${item.number}`,
          on: { click: () => { librarySeason = item.number; fillAddFavorites($('source-favorites')); } },
        }))),
        next ? el('button', {
          type: 'button',
          class: 'addp-file lib-next',
          on: { click: () => libraryPlay(show, next.season, next.index) },
        }, icon('play', 16), el('span', { textContent: `Next up · ${nextMeta?.title || next.episode.label || next.episode.title}` })) : null,
        season.episodes.length
          ? el('ul', { class: 'pod-list' }, ...season.episodes.map((episode, index) => libraryEpisodeRow(show, season, episode, index, meta)))
          : el('p', { class: 'favorites-empty', textContent: 'No episodes in this season.' }));
    }
    libraryShow = '';
  }
  const matching = query ? shows.filter((show) => show.name.toLocaleLowerCase().includes(query)) : shows;
  return el('div', {}, tabs, head,
    matching.length
      ? el('ul', { class: 'addp-grid' }, ...matching.map(libraryShowCard))
      : el('p', { class: 'favorites-empty', textContent: query ? 'No shows match' : 'No video files found in this folder.' }));
}

/* ---------- Podcast dock ---------- */

const PODCAST_STORE = 'multigrid.podcast.v1';
const PODCAST_SPEEDS = [1, 1.25, 1.5, 1.75, 2];
let podcastState = null;
let podcastAudio = null;
let podcastUI = null;
let podcastSwitching = false;
let podcastScrubbing = false;
let podcastScrubWasPlaying = false;

const readPodcastStore = () => {
  try { return JSON.parse(localStorage.getItem(PODCAST_STORE) || 'null'); } catch { return null; }
};
const writePodcastStore = (value) => {
  try {
    if (value) localStorage.setItem(PODCAST_STORE, JSON.stringify(value));
    else localStorage.removeItem(PODCAST_STORE);
  } catch { /* not remembered */ }
};
const savePodcastStore = () => {
  if (!podcastState) return;
  writePodcastStore({
    input: podcastState.input,
    title: podcastState.title,
    image: podcastState.image,
    from: podcastState.from,
    speed: podcastState.speed,
    muted: podcastState.muted,
  });
};
const podcastKey = () => (podcastState ? `audio:${podcastState.url}` : '');
const savePodcastPlace = () => {
  if (!podcastAudio || !podcastState || !Number.isFinite(podcastAudio.duration)) return;
  notePlace(podcastKey(), podcastAudio.currentTime, podcastAudio.duration, {
    input: podcastState.input, name: podcastState.title, from: podcastState.from,
  });
};

function updatePodcastProgress() {
  if (!podcastUI || !podcastAudio) return;
  const { fill, thumb } = podcastUI;
  const length = podcastAudio.duration;
  const share = Number.isFinite(length) && length > 0 ? Math.min(1, Math.max(0, podcastAudio.currentTime / length)) : 0;
  fill.style.width = `${share * 100}%`;
  // Keep the whole thumb inside the bar, even at the very start or end.
  const width = podcastUI.progress?.getBoundingClientRect().width || 0;
  thumb.style.left = width ? `${Math.min(Math.max(share * width, 6), width - 6)}px` : `${share * 100}%`;
  if ('mediaSession' in navigator && Number.isFinite(length) && length > 0) {
    try {
      navigator.mediaSession.setPositionState({
        duration: length,
        playbackRate: podcastAudio.playbackRate,
        position: Math.min(length, Math.max(0, podcastAudio.currentTime)),
      });
    } catch { /* lock-screen details are a bonus */ }
  }
}

function updatePodcastDock() {
  if (!podcastUI || !podcastState || !podcastAudio) return;
  const { art, name, sub, play, speed, mute } = podcastUI;
  name.textContent = podcastState.title;
  name.title = podcastState.title;
  sub.textContent = podcastState.from || 'Podcast';
  art.replaceChildren();
  if (/^https:\/\//.test(podcastState.image)) {
    art.append(el('img', { src: podcastState.image, alt: '', referrerPolicy: 'no-referrer' }));
  } else {
    art.append(icon('sound', 18));
  }
  const paused = podcastAudio.paused;
  play.replaceChildren(icon(paused ? 'play' : 'pause'));
  play.title = paused ? 'Play' : 'Pause';
  play.setAttribute('aria-label', play.title);
  speed.textContent = `${podcastState.speed}×`;
  mute.replaceChildren(icon(podcastState.muted ? 'muted' : 'sound'));
  mute.title = podcastState.muted ? 'Unmute podcast' : 'Mute podcast';
  mute.setAttribute('aria-label', mute.title);
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: podcastState.title,
        artist: podcastState.from || 'Podcast',
        artwork: /^https:\/\//.test(podcastState.image) ? [{ src: podcastState.image }] : [],
      });
      navigator.mediaSession.playbackState = paused ? 'paused' : 'playing';
    } catch { /* lock-screen details are a bonus */ }
  }
  updatePodcastProgress();
}

function togglePodcast() {
  if (!podcastAudio) return;
  if (podcastAudio.paused) podcastAudio.play().catch(() => {});
  else podcastAudio.pause();
}

function seekPodcast(seconds) {
  if (!podcastAudio || !Number.isFinite(podcastAudio.duration)) return;
  podcastAudio.currentTime = Math.max(0, Math.min(podcastAudio.duration - 1, podcastAudio.currentTime + seconds));
}

function cyclePodcastSpeed() {
  if (!podcastState || !podcastAudio) return;
  const at = PODCAST_SPEEDS.indexOf(podcastState.speed);
  podcastState.speed = PODCAST_SPEEDS[(at + 1) % PODCAST_SPEEDS.length];
  podcastAudio.playbackRate = podcastState.speed;
  savePodcastStore();
  updatePodcastDock();
}

function togglePodcastMute() {
  if (!podcastState || !podcastAudio) return;
  const next = !podcastState.muted;
  if (!setPodcastMuted(next)) return;
  // Sound coming back on the podcast is the one sound, so the streams let it through.
  if (!next) muteStreamsForPodcast();
}

function closePodcast() {
  if (!podcastAudio) return;
  savePodcastPlace();
  podcastAudio.pause();
  podcastAudio.removeAttribute('src');
  podcastAudio.load();
  podcastState = null;
  writePodcastStore(null);
  $('podcast-dock').hidden = true;
  renderSound();
}

function drawPodcastDock() {
  const dock = $('podcast-dock');
  if (!podcastState) {
    dock.hidden = true;
    return;
  }
  if (!podcastAudio) {
    podcastAudio = document.createElement('audio');
    podcastAudio.preload = 'metadata';
    podcastAudio.addEventListener('loadedmetadata', () => {
      const point = resumePoint(podcastKey());
      if (point > 0 && point < podcastAudio.duration - 5) podcastAudio.currentTime = point;
      updatePodcastDock();
    });
    podcastAudio.addEventListener('timeupdate', () => {
      updatePodcastProgress();
      if (Date.now() - (podcastAudio.lastKeep || 0) < 10000) return;
      podcastAudio.lastKeep = Date.now();
      savePodcastPlace();
    });
    podcastAudio.addEventListener('pause', () => {
      // A pause caused by moving to another episode was saved before the swap.
      if (!podcastSwitching) savePodcastPlace();
      podcastSwitching = false;
      updatePodcastDock();
    });
    podcastAudio.addEventListener('play', () => {
      muteStreamsForPodcast();
      updatePodcastDock();
      renderSound();
    });
    podcastAudio.addEventListener('ended', () => {
      // A finished episode isn't waiting to be resumed on the next visit.
      writePodcastStore(null);
      updatePodcastDock();
    });
    podcastAudio.addEventListener('error', () => {
      if (podcastAudio.getAttribute('src')) toast("That episode didn't load. Its server may be offline.");
    });
    const art = el('span', { class: 'pod-art' });
    const name = el('b', { class: 'pod-name' });
    const sub = el('small', { class: 'pod-sub' });
    const back = iconButton('back10', 'Back 10 seconds', () => seekPodcast(-10));
    const play = iconButton('play', 'Play', togglePodcast);
    play.classList.add('pod-play');
    const forward = iconButton('fwd10', 'Forward 10 seconds', () => seekPodcast(10));
    const speed = el('button', { type: 'button', class: 'pod-speed', title: 'Playback speed', aria: { label: 'Playback speed' }, on: { click: cyclePodcastSpeed } }, '1×');
    const mute = iconButton('sound', 'Mute podcast', togglePodcastMute);
    const close = iconButton('close', 'Close podcast', closePodcast);
    const fill = el('span', { class: 'pod-progress-fill' });
    const thumb = el('span', { class: 'pod-progress-thumb' });
    const shareAt = (event) => {
      const bounds = progress.getBoundingClientRect();
      return Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    };
    const scrubTo = (event) => {
      if (!podcastAudio || !Number.isFinite(podcastAudio.duration)) return;
      podcastAudio.currentTime = shareAt(event) * podcastAudio.duration;
      updatePodcastProgress();
    };
    const endScrub = (event) => {
      if (!podcastScrubbing) return;
      podcastScrubbing = false;
      progress.classList.remove('is-scrubbing');
      try { progress.releasePointerCapture?.(event.pointerId); } catch { /* already released */ }
      savePodcastPlace();
      if (podcastScrubWasPlaying) podcastAudio.play().catch(() => {});
      updatePodcastDock();
    };
    const progress = el('button', {
      type: 'button',
      class: 'pod-progress',
      title: 'Seek in this episode — drag to scrub',
      aria: { label: 'Seek in this episode' },
      on: {
        pointerdown(event) {
          if (!podcastAudio || !Number.isFinite(podcastAudio.duration)) return;
          event.preventDefault();
          podcastScrubbing = true;
          podcastScrubWasPlaying = !podcastAudio.paused;
          if (podcastScrubWasPlaying) podcastAudio.pause();
          progress.classList.add('is-scrubbing');
          try { progress.setPointerCapture?.(event.pointerId); } catch { /* not captured */ }
          scrubTo(event);
        },
        pointermove(event) {
          if (!podcastScrubbing) return;
          event.preventDefault();
          scrubTo(event);
        },
        pointerup: endScrub,
        pointercancel: endScrub,
        keydown(event) {
          if (!podcastAudio || !Number.isFinite(podcastAudio.duration)) return;
          const step = event.shiftKey ? 30 : 5;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            seekPodcast(event.key === 'ArrowLeft' ? -step : step);
            savePodcastPlace();
            updatePodcastProgress();
          } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            podcastAudio.currentTime = event.key === 'Home' ? 0 : Math.max(0, podcastAudio.duration - 5);
            savePodcastPlace();
            updatePodcastProgress();
          }
        },
      },
    }, fill, thumb);
    dock.replaceChildren(
      art,
      el('span', { class: 'pod-text' }, name, sub),
      el('span', { class: 'pod-controls' }, back, play, forward, speed, mute, close),
      progress);
    // Kept in the page so its media controls and lock-screen details work everywhere.
    podcastAudio.hidden = true;
    dock.append(podcastAudio);
    podcastUI = { art, name, sub, play, speed, mute, progress, fill, thumb };
    if ('mediaSession' in navigator) {
      const handle = (action, handler) => { try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* not supported */ } };
      handle('play', () => podcastAudio.play().catch(() => {}));
      handle('pause', () => podcastAudio.pause());
      handle('seekbackward', () => seekPodcast(-10));
      handle('seekforward', () => seekPodcast(10));
    }
  }
  dock.hidden = false;
  updatePodcastDock();
}

/** Plays a podcast in the dock. `restore` opens quietly at the saved place. */
function openPodcast(input, extra = {}) {
  const source = parseSource(input);
  if (!source.ok || source.kind !== 'audio') return;
  if (audioDock) closeAudioDock({ restoreDocks: false });
  const restore = Boolean(extra.restore);
  if (musicState) musicPause();
  if (podcastState && podcastAudio && podcastState.url === source.url) {
    drawPodcastDock();
    if (!restore) {
      if (podcastAudio.ended) podcastAudio.currentTime = 0;
      podcastAudio.play().catch(() => {});
    }
    return;
  }
  if (podcastAudio) {
    savePodcastPlace();
    if (!podcastAudio.paused) podcastSwitching = true;
    podcastAudio.pause();
  }
  const saved = readPodcastStore();
  const previous = saved && saved.input === input ? saved : null;
  const text = (value) => (typeof value === 'string' ? value : '');
  podcastState = {
    input,
    url: source.url,
    title: extra.title || text(previous?.title) || source.label,
    image: extra.image || text(previous?.image),
    from: extra.from || text(previous?.from),
    speed: PODCAST_SPEEDS.includes(previous?.speed) ? previous.speed : 1,
    muted: Boolean(previous?.muted),
  };
  drawPodcastDock();
  podcastAudio.src = source.url;
  podcastAudio.playbackRate = podcastState.speed;
  podcastAudio.muted = podcastState.muted;
  podcastAudio.load();
  savePodcastStore();
  if (!restore) podcastAudio.play().catch(() => {});
  renderSound();
}

function restorePodcast() {
  const saved = readPodcastStore();
  if (!saved?.input) return;
  openPodcast(saved.input, { title: saved.title, image: saved.image, from: saved.from, restore: true });
}

// Save the place when the tab is put away, so closing mid-episode loses nothing.
window.addEventListener('pagehide', savePodcastPlace);
document.addEventListener('visibilitychange', () => { if (document.hidden) savePodcastPlace(); });


/* ---------- Music player ---------- */

const MUSIC_STORE = 'multigrid.music.v1';
const musicTracks = new Map();
const musicTrackAsks = new Set();
let musicState = null;
let musicPlayer = null;
let musicMenuView = { mode: 'root' };
let musicRootTab = 'artists'; // Music menu: 'artists' | 'new' (New from your artists)
let musicPaused = true;
let musicScrubbing = false;
let musicVolumeSliding = false;
let musicTimer = null;
let musicPendingSeek = 0;
let musicLastSave = 0;
const AUDIO_DOCK_STORE = 'multigrid.audiodock.v1';
// var, not let: the sound renderer can run before this part of the file has run.
var audioDock = null; // eslint-disable-line no-var
var audioDockUI = null; // eslint-disable-line no-var
var audioDockTimer = null; // eslint-disable-line no-var

const ON_SCREEN_KEY = 'multigrid.onscreen.v1';
const ON_STAGE_KEY = 'multigrid.onstage.v1';
const ON_STAGE_TTL = 7 * 24 * 60 * 60 * 1000;
const onScreenLoading = new Set();
const onScreenPending = new Map();
const onScreenTrailers = new Map();
const onStageLoading = new Set();

const readOnScreen = () => {
  try { return JSON.parse(localStorage.getItem(ON_SCREEN_KEY) || '{}') || {}; } catch { return {}; }
};
const writeOnScreen = (value) => {
  try { localStorage.setItem(ON_SCREEN_KEY, JSON.stringify(value)); } catch { /* not remembered */ }
};
const onScreenEntry = (key) => readOnScreen().artists?.[key] || {};
const storeOnScreen = (key, patch) => {
  const store = readOnScreen();
  const artists = store.artists && typeof store.artists === 'object' ? store.artists : {};
  artists[key] = { ...(artists[key] || {}), ...patch };
  writeOnScreen({ v: 1, artists });
};

const readOnStage = () => {
  try { return JSON.parse(localStorage.getItem(ON_STAGE_KEY) || '{}') || {}; } catch { return {}; }
};
const writeOnStage = (value) => {
  try { localStorage.setItem(ON_STAGE_KEY, JSON.stringify(value)); } catch { /* not remembered */ }
};
const onStageEntry = (key) => readOnStage().artists?.[key] || {};
const storeOnStage = (key, patch) => {
  const store = readOnStage();
  const artists = store.artists && typeof store.artists === 'object' ? store.artists : {};
  artists[key] = { ...(artists[key] || {}), ...patch };
  writeOnStage({ v: 1, artists });
};

const musicLibrary = () => musicArtistGroups(listFavorites().filter((item) => item.group.toLocaleLowerCase() === 'music'));
const musicListOf = (album) => parseSource(album?.input || '').youtube?.list || '';
const musicCurrentTrack = () => musicState?.tracks?.[musicState.index] || null;
const musicAlbumFromState = () => (musicState ? { input: musicState.albumInput, name: musicState.albumName, poster: musicState.cover, videos: Boolean(musicState.videos) } : null);
const musicGroupFromState = () => (musicState ? { channel: { name: musicState.artist, input: '' }, albums: [] } : null);
const musicClock = (value) => {
  const seconds = Math.max(0, Math.round(Number(value) || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
const readMusicStore = () => {
  try { return JSON.parse(localStorage.getItem(MUSIC_STORE) || 'null'); } catch { return null; }
};
const writeMusicStore = (value) => {
  try {
    if (value) localStorage.setItem(MUSIC_STORE, JSON.stringify(value));
    else localStorage.removeItem(MUSIC_STORE);
  } catch { /* not remembered */ }
};
const saveMusic = () => {
  if (!musicState) { writeMusicStore(null); return; }
  const info = musicPlayer?.info?.();
  if (info && Number.isFinite(info.at)) musicState.at = Math.max(0, Math.floor(info.at));
  writeMusicStore({
    albumInput: musicState.albumInput,
    albumName: musicState.albumName,
    artist: musicState.artist,
    list: musicState.list,
    tracks: musicState.tracks,
    index: musicState.index,
    at: musicState.at,
    volume: musicState.volume,
    muted: musicState.muted,
    trackTitle: musicState.trackTitle,
    cover: musicState.cover,
  });
};

function syncMusicButton() {
  const button = $('music-button');
  if (!button) return;
  button.hidden = !musicLibrary().length && !musicState;
  button.classList.toggle('is-playing', Boolean(musicState && !musicPaused));
  button.classList.toggle('has-music', Boolean(musicState));
}

function musicPause() {
  // A song still starting counts as paused in the dock, but the player is told to stop all the same.
  if (!musicPlayer && musicPaused) return;
  musicPaused = true;
  musicPlayer?.setPaused(true);
  saveMusic();
  paintMusic();
}

function musicToggle() {
  if (!musicState) return;
  if (!musicPlayer) {
    beginMusic(musicGroupFromState(), musicAlbumFromState(), musicState.tracks, musicState.index, musicState.at);
    return;
  }
  const next = musicPaused;
  musicPaused = !next;
  // The phone's ready-made player waits muted; it gets its sound in this same tap.
  if (next) { musicPlayer.setVolume(Number(musicState.volume) || 100); musicPlayer.setMuted(Boolean(musicState.muted)); }
  musicPlayer.setPaused(!next);
  paintMusic();
  saveMusic();
}

function musicStep(delta) {
  if (!musicState) return;
  const button = musicState.list ? musicPlayer?.stripButtons?.[delta < 0 ? 0 : 2] : null;
  if (button && !button.hidden) { button.click(); return; }
  if (musicState.tracks.length) {
    const index = Math.max(0, Math.min(musicState.tracks.length - 1, musicState.index + delta));
    if (index !== musicState.index) beginMusic(musicGroupFromState(), musicAlbumFromState(), musicState.tracks, index, 0);
    return;
  }
  button?.click();
}

function musicToggleMute() {
  if (!musicState) return;
  musicState.muted = !musicState.muted;
  musicPlayer?.setMuted(musicState.muted);
  saveMusic();
  paintMusic();
  renderSound();
}

function setMusicMuted(muted) {
  if (!musicState || musicState.muted === muted) return false;
  musicState.muted = muted;
  musicPlayer?.setMuted(muted);
  saveMusic();
  paintMusic();
  renderSound();
  return true;
}

function musicSetVolume(value) {
  if (!musicState) return;
  const volume = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  musicState.volume = volume;
  musicPlayer?.setVolume(volume);
  if (volume === 0) musicState.muted = true;
  else if (musicState.muted) musicState.muted = false;
  if (musicPlayer) musicPlayer.setMuted(musicState.muted);
  saveMusic();
  paintMusic();
}

function seekMusic(value) {
  const info = musicPlayer?.info?.();
  if (!info) return;
  const target = Math.max(0, Number(value) || 0);
  if (Math.abs(target - (info.at || 0)) > 0.5) musicPlayer.seekBy(target - (info.at || 0));
  paintMusic();
}

function closeMusic() {
  closeLyrics();
  clearInterval(musicTimer);
  musicTimer = null;
  musicPlayer?.destroy();
  musicPlayer = null;
  musicState = null;
  musicPaused = true;
  musicPendingSeek = 0;
  writeMusicStore(null);
  const dock = $('music-dock');
  if (dock) {
    dock.hidden = true;
    dock.classList.remove('has-video');
  }
  syncMusicButton();
  paintMusic();
  renderSound();
}

function startMusicTimer() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (!musicPlayer || !musicState) return;
    const info = musicPlayer.info?.();
    if (!info) return;
    if (musicPendingSeek && Number(info.length) > 0) {
      const delta = musicPendingSeek - (Number(info.at) || 0);
      if (Math.abs(delta) > 2) musicPlayer.seekBy(delta);
      musicPendingSeek = 0;
    }
    // The player's own playlist place, only when this music is a playlist (a queue of videos, like Music videos,
    // has none; the phone's ready-made player can still carry an old album's count).
    const counter = musicState.list && !musicPlayer.stripButtons?.[1]?.hidden ? musicPlayer.stripButtons?.[1]?.textContent || '' : '';
    const shown = Number(counter.split('/')[0]);
    if (Number.isInteger(shown) && shown > 0 && musicState.tracks.length) {
      const index = shown - 1;
      if (index >= 0 && index < musicState.tracks.length && index !== musicState.index) {
        musicState.index = index;
        musicState.trackTitle = musicState.tracks[index].title;
        musicState.cover = musicState.tracks[index].cover || musicState.cover;
      }
    }
    if (!musicState.tracks.length && info.title) musicState.trackTitle = info.title;
    if (Date.now() - musicLastSave > 10000 && !musicPaused) {
      musicLastSave = Date.now();
      saveMusic();
    }
    paintMusic();
  }, 1000);
}

const isPhoneScreen = () => document.body.classList.contains('is-phone');

/** The Music player's YouTube player. What it describes comes from musicState, so the phone's ready-made
 * player stays right when it is handed a new song. */
function makeMusicPlayer(source, { muted, volume, autoplay }) {
  return createPlayer(source, {
    muted,
    volume,
    autoplay,
    env,
    describe: () => {
      const track = musicCurrentTrack();
      return { input: track?.url || `https://www.youtube.com/playlist?list=${musicState?.list || ''}`, name: track?.title || musicState?.albumName || 'Music' };
    },
    onError(message) { if (musicState) toast(message); },
    onCapability() { paintMusic(); syncMusicButton(); },
    onPlayState(paused) {
      if (!musicState) return;
      musicPaused = paused;
      paintMusic(); saveMusic(); renderSound(); syncMusicButton();
    },
  });
}

/** Phone: make the Music player's YouTube player ahead of time, silent and not playing, in the dock's video
 * slot (moving an iframe reloads it, so it is made where it will play). A song tap then starts it inside
 * the tap, which the iPhone allows (plan notes/plans/phone-music.md). */
function warmMusicPlayer() {
  if (!isPhoneScreen() || musicPlayer || audioDock) return;
  let url = '';
  if (musicState?.list) {
    const track = musicCurrentTrack();
    url = track?.id
      ? `https://www.youtube.com/watch?v=${track.id}&list=${musicState.list}&index=${musicState.index + 1}`
      : `https://www.youtube.com/playlist?list=${musicState.list}`;
  } else {
    const album = musicLibrary().flatMap((group) => group.albums).find((item) => musicListOf(item));
    if (album) url = `https://www.youtube.com/playlist?list=${musicListOf(album)}`;
  }
  const source = url ? parseSource(url) : null;
  if (!source?.ok) return;
  musicPlayer = makeMusicPlayer(source, { muted: true, volume: Number(musicState?.volume) || 100, autoplay: false });
  if (!musicPlayer) return;
  drawMusicDock();
  musicPlayer.start();
  if (musicState) {
    musicPendingSeek = Number(musicState.at) || 0;
    startMusicTimer();
  }
}

function beginMusic(group, album, tracks, index, at = 0) {
  if (audioDock) closeAudioDock({ restoreDocks: false });
  const list = musicListOf(album);
  const queue = Array.isArray(tracks) ? tracks : [];
  // A single (New from your artists) plays as one video, with no playlist.
  if (!list && !queue[0]?.id) { toast('This album has no YouTube playlist.'); return; }
  const chosen = Number.isInteger(index) ? Math.min(Math.max(0, index), Math.max(0, queue.length - 1)) : 0;
  const track = queue[chosen] || null;
  const url = track
    ? (list ? `https://www.youtube.com/watch?v=${track.id}&list=${list}&index=${chosen + 1}` : `https://www.youtube.com/watch?v=${track.id}`)
    : `https://www.youtube.com/playlist?list=${list}`;
  const source = parseSource(url);
  if (!source.ok) { toast(source.error || "That music link can't play here."); return; }
  const volume = Number(musicState?.volume) || 100;
  const muted = Boolean(musicState?.muted);
  // Phone: the ready-made player takes the song inside this tap, which is the only way the iPhone lets it
  // start with sound. Anywhere else (or if it isn't ready yet) a new player starts as before.
  const reuse = isPhoneScreen() && Boolean(musicPlayer?.ready?.());
  if (!reuse) {
    musicPlayer?.destroy();
    musicPlayer = null;
  }
  musicState = {
    albumInput: album.input,
    albumName: album.name || musicState?.albumName || 'Music',
    artist: group.channel.name,
    list,
    tracks: queue,
    index: chosen,
    at: Number(at) || 0,
    volume,
    muted,
    trackTitle: track?.title || album.name || 'Music',
    cover: track?.cover || album.poster || '',
    // Music videos (notes/plans/music-videos.md): the dock offers Watch big.
    videos: Boolean(album.videos),
  };
  // The dock shows Play until YouTube says the song is playing: the iPhone can refuse to start it,
  // and a Pause button over a silent player made the first tap do nothing (plan notes/plans/phone-music.md).
  musicPaused = true;
  musicPendingSeek = Number(at) || 0;
  if (reuse) {
    musicPlayer.loadNow({ id: track?.id || '', list, index: track && list ? chosen : 0 }, { muted, volume });
    if (podcastAudio && !podcastAudio.paused) podcastAudio.pause();
    drawMusicDock();
  } else {
    musicPlayer = makeMusicPlayer(source, { muted, volume, autoplay: true });
    if (!musicPlayer) {
      musicState = null;
      toast("That song couldn't start.");
      syncMusicButton();
      return;
    }
    if (podcastAudio && !podcastAudio.paused) podcastAudio.pause();
    drawMusicDock();
    const holder = $('music-dock')?.querySelector('.music-video');
    if (holder) holder.replaceChildren(musicPlayer.el);
    musicPlayer.start();
    musicPlayer.setVolume(volume);
    musicPlayer.setMuted(muted);
  }
  if (!queue.length) {
    musicTracks.set(list, { loading: true });
    hydrateMusicTracks(list, musicPlayer);
  }
  startMusicTimer();
  saveMusic();
  paintMusic();
  syncMusicButton();
  if (musicMenuView.mode === 'album' && musicMenuView.album?.input === album.input) buildMusicMenu();
}

/** The artist's saved singles in the Music menu: tap one and the Music player plays that song. */
function musicSinglesSection(group) {
  if (!group.singles?.length) return null;
  return el('section', { class: 'music-artist-section' },
    el('h3', { textContent: 'Singles' }),
    el('ul', {}, ...group.singles.map((single) => {
      const id = parseSource(single.input).youtube?.id;
      const title = musicAlbumTitle(group.channel.name, single.name);
      return el('li', {}, el('button', {
        type: 'button', class: 'music-artist-pick', title: `Play ${title}`,
        on: { click() { beginMusic(group, { input: single.input, name: title, poster: single.poster }, [{ id, title, cover: single.poster || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, url: single.input }], 0, 0); } },
      },
      musicAlbumArt(single),
      el('span', { class: 'music-artist-text' }, el('b', { textContent: title }), el('small', { textContent: 'Single' })),
      icon('play', 14)));
    })));
}

/* On Screen: the films and series a MUSIC artist appears in, from TMDB's curated Known For shelf.
   One search + one person page per artist, kept seven days. A trailer is looked up only when its
   card is clicked; no trailer opens the existing Find a title search instead of a dead end. */
async function loadOnScreen(group, forcedId = 0) {
  const key = onScreenKey(group.channel.name);
  if (!key || ON_SCREEN_BANDS.has(key) || onScreenLoading.has(key)) return;
  const entry = onScreenEntry(key);
  if (!forcedId && entry.at && Date.now() - entry.at < CREDITS_TTL) return;
  onScreenLoading.add(key);
  try {
    let id = Number(forcedId) || Number(entry.tmdbId) || ON_SCREEN_IDS[key] || 0;
    if (!id) {
      const answer = await searchTmdbPeople(group.channel.name);
      if (answer.failed) return;
      const picked = pickArtistPerson(answer.items, group.channel.name);
      if (picked?.person) {
        id = picked.person.id;
      } else if (picked?.candidates?.length) {
        onScreenPending.set(key, picked.candidates);
        return;
      } else {
        storeOnScreen(key, { at: Date.now(), credits: [] });
        return;
      }
      storeOnScreen(key, { tmdbId: id, idAt: Date.now() });
    }
    const response = await fetch(personPageUrl(id), {
      cache: 'no-store',
      headers: { 'x-respond-with': 'html' },
      signal: AbortSignal.timeout?.(25000),
    });
    if (!response.ok) return;
    const credits = onScreenCredits(await response.text());
    storeOnScreen(key, { tmdbId: id, at: Date.now(), credits });
  } catch {
    // Keep any older credits; the next artist-page open tries again. No error banner.
  } finally {
    onScreenLoading.delete(key);
  }
}

function onScreenPersonRow(person, onPick) {
  const art = el('span', { class: 'music-artist-art is-face' }, icon('person', 20));
  if (person.photo) {
    const image = el('img', { src: person.photo, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
    image.addEventListener('error', () => image.remove(), { once: true });
    art.append(image);
  }
  return el('li', {}, el('button', {
    type: 'button', class: 'music-artist-pick', title: `This is ${person.name}`,
    on: { click: onPick },
  },
  art,
  el('span', { class: 'music-artist-text' },
    el('b', { textContent: person.name }),
    el('small', { textContent: [person.department, person.knownFor].filter(Boolean).join(' · ') })),
  icon('next', 14)));
}

function onScreenCard(credit) {
  const kind = credit.type === 'show' ? 'show' : 'film';
  const favorite = savedTitleFavorite(credit.title, kind);
  const place = listPlaces(50).find((item) => titleKey(item.name) === titleKey(credit.title));
  const saved = favorite || place;
  const action = saved ? 'Play' : 'Trailer';
  const note = [credit.year || '', kind === 'show' ? 'Series' : 'Film', action].filter(Boolean).join(' · ');
  const art = el('span', { class: 'xr-titlecard-art' },
    el('span', { class: 'xr-titlecard-name', textContent: credit.title }),
    credit.poster ? el('img', { src: credit.poster, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
    el('span', { class: 'xr-clip-play' }, icon(saved ? 'play' : 'film', 14)));
  return el('li', {}, el('button', {
    type: 'button', class: 'xr-titlecard on-screen-card',
    title: `${action} ${credit.title}${credit.role && credit.role.toLocaleLowerCase() !== 'self' ? ` as ${credit.role}` : ''}`,
    on: { click: () => openOnScreenCredit(credit, kind, saved) },
  },
  art,
  el('b', { textContent: credit.title }),
  el('small', { textContent: note })));
}

async function onScreenTrailer(credit) {
  const key = `${credit.type}:${credit.id}`;
  if (onScreenTrailers.has(key)) return onScreenTrailers.get(key);
  let clip = null;
  const known = await extrasFor(credit.title).catch(() => []);
  const trailer = known.find((item) => item.kind === 'Trailer') || known.find((item) => /trailer/i.test(item.title || ''));
  if (trailer) {
    clip = { id: trailer.id, title: trailer.title, note: trailer.note || 'Trailer · YouTube' };
  } else {
    try {
      const response = await fetch(trailerSearchUrl(credit), { cache: 'no-store', signal: AbortSignal.timeout?.(20000) });
      if (response.ok) {
        const id = pickTrailer(await response.text(), credit);
        if (id) clip = { id, title: `${credit.title}: trailer`, note: 'Trailer · YouTube' };
      }
    } catch {
      // The Find a title fallback below is still useful.
    }
  }
  onScreenTrailers.set(key, clip);
  return clip;
}

async function openOnScreenCredit(credit, kind, saved) {
  const input = saved?.input || savedTitleFavorite(credit.title, kind)?.input
    || listPlaces(50).find((item) => titleKey(item.name) === titleKey(credit.title))?.input;
  if (input) {
    closePopovers();
    addStream(input, { mode: 'add' }, credit.title);
    return;
  }
  const clip = await onScreenTrailer(credit);
  if (clip) { closePopovers(); playExtra(clip); return; }
  closePopovers();
  openSeriesSearch({ query: credit.title, kind: 'any' });
}

function onScreenSection(group) {
  const section = el('section', { class: 'music-artist-section on-screen', aria: { label: 'On Screen' } });
  const key = onScreenKey(group.channel.name);
  const draw = () => {
    if (ON_SCREEN_BANDS.has(key)) { section.hidden = true; return; }
    const entry = onScreenEntry(key);
    const pending = onScreenPending.get(key);
    const head = el('h3', { textContent: 'On Screen' });
    if (pending?.length) {
      const skip = el('button', {
        type: 'button', class: 'on-screen-skip', textContent: 'Not this person',
        on: { click() { onScreenPending.delete(key); storeOnScreen(key, { at: Date.now(), credits: [] }); draw(); } },
      });
      section.hidden = false;
      section.replaceChildren(
        head,
        el('p', { class: 'on-screen-note', textContent: `Which ${group.channel.name}?` }),
        el('ul', {}, ...pending.map((person) => onScreenPersonRow(person, () => {
          onScreenPending.delete(key);
          storeOnScreen(key, { tmdbId: person.id, idAt: Date.now() });
          draw();
          loadOnScreen(group, person.id).then(draw).catch(() => {});
        }))),
        skip);
      return;
    }
    if (entry.credits?.length) {
      section.hidden = false;
      section.replaceChildren(head, el('ul', { class: 'on-screen-grid' }, ...entry.credits.map(onScreenCard)));
      if (Date.now() - entry.at > CREDITS_TTL && !onScreenLoading.has(key)) loadOnScreen(group).then(draw).catch(() => {});
      return;
    }
    if (entry.at && Date.now() - entry.at < CREDITS_TTL) { section.hidden = true; return; }
    if (onScreenLoading.has(key)) {
      section.hidden = false;
      section.replaceChildren(head, el('p', { class: 'on-screen-note', textContent: 'Checking screen credits…' }));
      return;
    }
    section.hidden = true;
    loadOnScreen(group).then(draw).catch(() => {});
  };
  draw();
  return section;
}

/* On Stage: live performances/concerts/sessions from one YouTube search, kept seven days. */
async function loadOnStage(group) {
  const key = onScreenKey(group.channel.name);
  if (!key || onStageLoading.has(key)) return;
  const entry = onStageEntry(key);
  if (entry.at && Date.now() - entry.at < ON_STAGE_TTL) return;
  onStageLoading.add(key);
  try {
    const response = await fetch(onStageSearchUrl(group.channel.name), {
      cache: 'no-store',
      signal: AbortSignal.timeout?.(20000),
    });
    if (!response.ok) return;
    const items = pickLivePerformances(await response.text(), group.channel.name);
    storeOnStage(key, { at: Date.now(), items });
  } catch {
    // Hide; the next artist-page open tries again. No error banner.
  } finally {
    onStageLoading.delete(key);
  }
}

function onStageRow(item) {
  const art = el('span', { class: 'music-artist-art is-video' }, icon('play', 18));
  const image = el('img', {
    src: `https://i.ytimg.com/vi/${encodeURIComponent(item.id)}/hqdefault.jpg`,
    alt: '', loading: 'lazy', referrerPolicy: 'no-referrer',
    on: { error(event) { event.currentTarget.remove(); } },
  });
  art.append(image);
  return el('li', {}, el('button', {
    type: 'button', class: 'music-artist-pick on-stage-row', title: `Play ${item.title}`,
    on: { click: () => { closePopovers(); playExtra({ id: item.id, title: item.title, note: 'Live · YouTube' }); } },
  },
  art,
  el('span', { class: 'music-artist-text' }, el('b', { textContent: item.title }), el('small', { textContent: 'Live · YouTube' })),
  icon('play', 14)));
}

/* Music videos (notes/plans/music-videos.md): an artist's official videos from one YouTube search plus their channel's
   newest uploads, kept a day (multigrid.musicvideos.v1). Tap plays in the Music player; Play all plays them in a row. */
const MV_KEY = 'multigrid.musicvideos.v2';
const mvLoading = new Map();
const mvStore = () => { try { return JSON.parse(localStorage.getItem(MV_KEY) || '{}') || {}; } catch { return {}; } };
const mvChannelId = (group) => String(group?.channel?.input || '').match(/\/channel\/(UC[\w-]{22})/)?.[1] || '';
function mvCached(group) {
  const entry = mvStore()[onScreenKey(group.channel.name)];
  // A look-up whose channel read failed is kept an hour only, so the newest uploads are asked for again soon.
  const keep = entry?.partial ? DAY / 24 : DAY;
  return entry && Date.now() - entry.at < keep ? entry.videos : null;
}
function mvLoad(group) {
  const key = onScreenKey(group.channel.name);
  if (mvLoading.has(key)) return mvLoading.get(key);
  const name = capsToTitle(group.channel.name);
  const channelId = mvChannelId(group);
  const ask = (async () => {
    const [page, firstChannel] = await Promise.all([
      fetch(videoSearchUrl(name), { headers: { 'X-Return-Format': 'html', Accept: 'text/html' } }).then((answer) => (answer.ok ? answer.text() : '')).catch(() => ''),
      channelId ? loadYouTubeChannel(channelId, { tab: 'videos' }).catch(() => null) : null,
    ]);
    // The channel's newest uploads are what catch a video posted this week: one more try if the reader failed.
    const channel = firstChannel || (channelId ? await loadYouTubeChannel(channelId, { tab: 'videos', force: true }).catch(() => null) : null);
    const search = readYouTubeSearch(page);
    if (!search && !channel) return null; // nothing came back: ask again next time
    const videos = musicVideos({ uploads: channel?.videos ?? [], search: search ?? [] }, name, channelId)
      // YouTube's plain 16:9 picture: the search page's own links are signed and can stop working.
      .map(({ id, title, published }) => ({ id, title: videoSongTitle(title, name), cover: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, published }));
    const store = mvStore();
    store[key] = { at: Date.now(), videos, ...(channelId && !channel?.videos?.length ? { partial: true } : {}) };
    try { localStorage.setItem(MV_KEY, JSON.stringify(store)); } catch { /* kept for this visit */ }
    return videos;
  })().finally(() => mvLoading.delete(key));
  mvLoading.set(key, ask);
  return ask;
}

/* Watch big: the music video playing in the dock moves to a tile of its own (full width on the phone), at the same
   moment; that tile's Back to the Music player button returns it, with the rest of the videos queued. */
let mvBig = null;
function isMusicBig(id) { return Boolean(mvBig && (mvBig.pending || mvBig.id === id)); }
function musicWatchBig() {
  if (!musicState?.videos) return;
  const track = musicCurrentTrack();
  if (!track?.id) return;
  const at = Math.floor(Number(musicPlayer?.info?.()?.at) || 0);
  const state = { ...musicState, at };
  if (isPhoneScreen() && musicPlayer) {
    // Phone: keep the player, paused and hidden (the ready-made state), so Back can start it inside the tap —
    // the iPhone won't start a new player with sound (notes/plans/phone-music.md).
    closeLyrics();
    clearInterval(musicTimer);
    musicTimer = null;
    musicPlayer.setPaused(true);
    musicState = null;
    musicPaused = true;
    writeMusicStore(null);
    drawMusicDock();
    syncMusicButton();
    paintMusic();
    renderSound();
  } else closeMusic();
  mvBig = { pending: true, state };
  const id = addStream(`https://www.youtube.com/watch?v=${track.id}${at > 2 ? `&t=${at}s` : ''}`, { mode: 'add' }, track.title);
  if (!id) { mvBig = null; return; }
  mvBig = { id, state };
  const tile = tileById(id);
  if (tile) { tile.muted = false; tile.volume = state.volume || 100; commit(); grid.viewFor(id)?.setMuted(false); }
}
function musicBack(id) {
  const big = mvBig;
  if (!big || big.id !== id) return;
  const at = Math.floor(Number(grid.viewFor(id)?.player?.info?.()?.at) || big.state.at || 0);
  removeTile(ws, id);
  commit();
  mvBig = null;
  const state = big.state;
  beginMusic({ channel: { name: state.artist, input: '' }, albums: [] }, { input: state.albumInput, name: state.albumName, poster: state.cover, videos: true }, state.tracks, state.index, at);
}

/** The videos as a Music player queue: each one a "song" whose video is the official video. */
const mvTracks = (videos) => videos.map((video) => ({ id: video.id, title: video.title, cover: video.cover, url: `https://www.youtube.com/watch?v=${video.id}` }));
function mvPlay(group, videos, index) {
  const tracks = mvTracks(videos);
  const first = tracks[index] || tracks[0];
  if (!first) return;
  beginMusic(group, { input: first.url, name: 'Music videos', poster: first.cover, videos: true }, tracks, index);
}

/** New music videos: each of your artists' official videos from the last 30 days, newest first. Looked up once a day
   (one artist at a time, in the background); the row and the Music tab use what's kept. */
const MV_DAY_KEY = 'multigrid.musicvideos.day';
let mvChecking = false;
let mvLastRun = 0; // a failing artist is asked again at most every 10 minutes, not on every Home redraw
/** Every artist's official videos, newest first across them all (`recent` = only the last 30 days). */
function newMusicVideos({ recent = false, max = 20 } = {}) {
  const out = [];
  for (const group of musicLibrary()) {
    const all = mvCached(group) || mvStore()[onScreenKey(group.channel.name)]?.videos || [];
    const list = recent ? recentVideos(all) : all;
    list.forEach((video) => out.push({ video, group, list, isNew: videoAge(video.published) <= 30 }));
  }
  return out.sort((a, b) => videoAge(a.video.published) - videoAge(b.video.published)).slice(0, max);
}
async function checkNewVideos() {
  const today = nrToday();
  if (mvChecking) return;
  try { if (localStorage.getItem(MV_DAY_KEY) === today && musicLibrary().every((group) => mvCached(group))) return; } catch { /* ask */ }
  if (Date.now() - mvLastRun < 10 * 60 * 1000) return;
  mvLastRun = Date.now();
  mvChecking = true;
  try {
    for (const group of musicLibrary()) {
      if (!mvCached(group)) await mvLoad(group).catch(() => null);
    }
    try { localStorage.setItem(MV_DAY_KEY, today); } catch { /* ask again */ }
  } finally { mvChecking = false; }
  // Home shows on its own when the wall is empty (homeOpen is false then), so check what's on screen.
  if (homeOpen || document.body.classList.contains('is-wall')) drawHome();
  if (!$('music-menu').hidden && musicMenuView.mode === 'root') buildMusicMenu();
}
function newVideoCards() {
  checkNewVideos();
  return newMusicVideos().map(({ video, group, list, isNew }) => ({
    key: `mv:${video.id}`, label: 'Latest music videos', title: video.title,
    meta: `${capsToTitle(group.channel.name)} · ${video.published}`, cardMeta: `${capsToTitle(group.channel.name)} · ${video.published}`,
    backdrop: video.cover,
    art: () => el('span', { class: 'title-card mv-home-card' }, el('img', { src: video.cover, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }), el('span', { class: 'title-card-kind', textContent: isNew ? 'New' : 'Video' }), el('span', { class: 'title-card-name', textContent: video.title })),
    playLabel: 'Play',
    play: () => mvPlay(group, list, list.indexOf(video)),
  }));
}
/** The Music → New releases tab's strip of them. */
function newVideosStrip() {
  const items = newMusicVideos({ recent: true });
  if (!items.length) return null;
  return el('section', { class: 'music-artist-section mv-section' },
    el('div', { class: 'mv-head' }, el('h3', { textContent: 'New music videos' })),
    el('ul', { class: 'mv-list' }, ...items.map(({ video, group, list }) => el('li', {}, el('button', {
      type: 'button', class: 'mv-card', title: `Play ${video.title}`,
      on: { click: () => mvPlay(group, list, list.indexOf(video)) },
    },
    el('span', { class: 'mv-thumb' }, el('img', { src: video.cover, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } })),
    el('b', { textContent: video.title }),
    el('small', { textContent: `${capsToTitle(group.channel.name)} · ${video.published}` }))))));
}

function musicVideosSection(group) {
  const section = el('section', { class: 'music-artist-section mv-section', aria: { label: 'Music videos' } });
  const draw = (videos) => {
    if (!videos?.length) { section.hidden = true; return; }
    section.hidden = false;
    section.replaceChildren(
      el('div', { class: 'mv-head' },
        el('h3', { textContent: 'Music videos' }),
        el('button', { type: 'button', class: 'nr-btn', textContent: 'Play all', on: { click: () => mvPlay(group, videos, 0) } })),
      el('ul', { class: 'mv-list' }, ...videos.map((video, index) => el('li', {}, el('button', {
        type: 'button', class: 'mv-card', title: `Play ${video.title}`,
        on: { click: () => mvPlay(group, videos, index) },
      },
      el('span', { class: 'mv-thumb' }, el('img', { src: video.cover, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } })),
      el('b', { textContent: video.title }),
      el('small', { textContent: video.published || '' }))))));
  };
  const cached = mvCached(group);
  if (cached) draw(cached);
  else { section.hidden = true; mvLoad(group).then(draw).catch(() => {}); }
  return section;
}

function onStageSection(group) {
  const section = el('section', { class: 'music-artist-section on-stage', aria: { label: 'On Stage' } });
  const key = onScreenKey(group.channel.name);
  const draw = () => {
    const entry = onStageEntry(key);
    if (entry.items?.length) {
      section.hidden = false;
      section.replaceChildren(
        el('h3', { textContent: 'On Stage' }),
        el('ul', {}, ...entry.items.map(onStageRow)));
      if (Date.now() - entry.at > ON_STAGE_TTL && !onStageLoading.has(key)) loadOnStage(group).then(draw).catch(() => {});
      return;
    }
    if (entry.at && Date.now() - entry.at < ON_STAGE_TTL) { section.hidden = true; return; }
    if (onStageLoading.has(key)) { section.hidden = true; return; }
    section.hidden = true;
    loadOnStage(group).then(draw).catch(() => {});
  };
  draw();
  return section;
}

function musicArtistArt(group) {
  const holder = el('span', { class: 'music-artist-art' });
  holder.append(favoriteArt(group.channel, parseSource(group.channel.input), true));
  return holder;
}

function musicAlbumArt(album) {
  const holder = el('span', { class: 'music-artist-art is-cover' });
  if (album?.poster) holder.append(el('img', { src: album.poster, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }));
  else holder.append(icon('music', 20));
  return holder;
}

function musicNowArt(cover) {
  const holder = el('span', { class: 'music-now-art' });
  if (cover) {
    const img = el('img', { src: cover, alt: '', referrerPolicy: 'no-referrer' });
    img.addEventListener('error', () => { holder.replaceChildren(icon('music', 18)); }, { once: true });
    holder.append(img);
  } else holder.append(icon('music', 18));
  return holder;
}

function musicSeekInput() {
  const input = el('input', {
    type: 'range', min: '0', max: '0', step: '1', value: '0',
    class: 'music-now-seek', aria: { label: 'Seek in this song' },
  });
  input.addEventListener('pointerdown', () => { musicScrubbing = true; });
  input.addEventListener('input', () => seekMusic(Number(input.value)));
  input.addEventListener('pointerup', () => { musicScrubbing = false; });
  input.addEventListener('pointercancel', () => { musicScrubbing = false; });
  input.addEventListener('change', () => { musicScrubbing = false; });
  return input;
}

function musicVolumeInput() {
  const input = el('input', {
    type: 'range', min: '0', max: '100', step: '1', value: '100',
    class: 'music-now-volume', aria: { label: 'Music volume' },
  });
  input.addEventListener('pointerdown', () => { musicVolumeSliding = true; });
  input.addEventListener('input', () => musicSetVolume(input.value));
  input.addEventListener('pointerup', () => { musicVolumeSliding = false; });
  input.addEventListener('pointercancel', () => { musicVolumeSliding = false; });
  input.addEventListener('change', () => { musicVolumeSliding = false; });
  return input;
}

function musicControls({ compact = false } = {}) {
  const prev = iconButton('back', 'Previous song', () => musicStep(-1));
  prev.classList.add('music-now-prev');
  const play = iconButton('play', 'Play', musicToggle);
  play.classList.add('music-now-play');
  const next = iconButton('next', 'Next song', () => musicStep(1));
  next.classList.add('music-now-next');
  const mute = iconButton('sound', 'Volume', () => {});
  mute.classList.add('music-now-mute');
  const volumePop = el('div', { class: 'music-volume-pop', hidden: true, role: 'dialog', aria: { label: 'Music volume' } }, musicVolumeInput());
  const volumeWrap = el('span', { class: 'music-volume-wrap' }, mute, volumePop);
  mute.addEventListener('click', (event) => {
    event.stopPropagation();
    volumePop.hidden = !volumePop.hidden;
    mute.setAttribute('aria-expanded', String(!volumePop.hidden));
  });
  const open = compact ? null : iconButton('music', 'Open music', openMusicMenu);
  open?.classList.add('music-now-open');
  const close = compact ? null : iconButton('close', 'Close music player', closeMusic);
  close?.classList.add('music-now-close');
  // Lyrics: shown once LRCLIB has words for the song playing (lyricsButtonSync).
  const lyrics = iconButton('lyrics', 'Lyrics and credits', toggleLyrics);
  lyrics.classList.add('music-now-lyrics');
  lyrics.hidden = !lyr.key;
  return el('span', { class: 'music-now-controls' }, prev, play, next, volumeWrap, lyrics, open, close);
}

/* Lyrics (hand-off notes: notes/plans/lyrics.md). The words for the song playing, from LRCLIB:
   asked once per song as it starts (one request, a search only if that finds nothing), kept for
   the visit. The Lyrics button shows once there are words. Laptop: the right-hand column (X-Ray's
   slot, never over a stream); phone: a sheet. Timed lyrics follow the song (current line white),
   a tap jumps there, scrolling by hand pauses following for 5 seconds. A video longer or shorter
   than the song by over 3 s (intro, skit) gets the words without timing. */
var lyr = { key: '', data: null, asking: '', open: false, at: -2, heldUntil: 0, timer: null, waitUntil: 0 }; // eslint-disable-line no-var
const lyricsCache = new Map();

function lyricsSong() {
  const track = musicCurrentTrack();
  if (!musicState) return null;
  const artist = musicState.artist || '';
  const title = cleanTitle(track?.title || musicState.trackTitle || '', artist);
  if (!title || !artist) return null;
  const length = Number(musicPlayer?.info?.()?.length) || 0;
  return { title, artist, album: (musicState.albumName || '').replace(new RegExp(`^${artist.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[·:-]\\s*`, 'i'), ''), length, key: `${artist}|${title}` };
}

async function askLrclib(url) {
  if (Date.now() < lyr.waitUntil) await new Promise((done) => setTimeout(done, lyr.waitUntil - Date.now()));
  const answer = await fetch(url, { headers: LRCLIB_HEADERS });
  if (answer.status === 429 || answer.status === 503) {
    // LRCLIB asks us to wait; say so and try once more after that.
    lyr.waitUntil = Date.now() + retryDelay(answer.headers.get('Retry-After'));
    paintLyricsNote('Lyrics in a moment…');
    await new Promise((done) => setTimeout(done, lyr.waitUntil - Date.now()));
    const again = await fetch(url, { headers: LRCLIB_HEADERS });
    return again.ok ? again.json() : null;
  }
  return answer.ok ? answer.json() : null;
}

async function findLyrics(song) {
  if (lyricsCache.has(song.key)) return lyricsCache.get(song.key);
  let record = await askLrclib(getUrl(song)).catch(() => null);
  if (!record || record.statusCode) record = bestMatch(await askLrclib(searchUrl(song)).catch(() => null), song);
  lyricsCache.set(song.key, record || null);
  return record || null;
}

/** Called whenever the player repaints: asks for a new song's words, and moves the view along. */
function lyricsForSong() {
  const song = lyricsSong();
  if (!song) { if (lyr.key) { lyr.key = ''; lyr.data = null; lyricsButtonSync(); } return; }
  if (song.key !== lyr.key) {
    lyr.key = song.key;
    lyr.data = null;
    lyr.at = -2;
    lyricsButtonSync();
    if (lyr.open) drawLyrics();
  }
  // Wait for the player to know the song's length (an exact match needs it), at most a few seconds.
  if (!lyr.data && lyr.asking !== song.key && (song.length || !lyr.lengthWait || Date.now() > lyr.lengthWait)) {
    if (!song.length && !lyr.lengthWait) { lyr.lengthWait = Date.now() + 5000; return; }
    lyr.lengthWait = 0;
    lyr.asking = song.key;
    findLyrics(song).then((record) => {
      if (lyr.key !== song.key) return;
      lyr.data = lyricsFor(record, { length: Number(musicPlayer?.info?.()?.length) || song.length });
      lyr.record = record;
      lyricsButtonSync();
      if (lyr.open) drawLyrics();
    });
  }
  if (lyr.open) followLyrics();
}

function lyricsButtonSync() {
  // Lyrics when LRCLIB has words; About (credits, samples) can be asked for any song.
  const has = Boolean(lyr.key);
  for (const button of document.querySelectorAll('.music-now-lyrics')) {
    button.hidden = !has;
    button.classList.toggle('is-on', has && lyr.open);
    button.setAttribute('aria-pressed', String(has && lyr.open));
  }
}

function lyricsHolder() {
  if (!onPhoneScreen()) return $('lyrics');
  let box = document.getElementById('lyrics-box');
  if (!box) {
    box = el('dialog', { id: 'lyrics-box', class: 'dialog tidy-box xray-box lyrics-box', aria: { label: 'Lyrics' } });
    box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
    box.addEventListener('close', () => closeLyrics());
    document.body.append(box);
  }
  return box;
}

function toggleLyrics() {
  if (lyr.open) { closeLyrics(); return; }
  if (!lyr.key) return;
  if (xr.id) closeXRay();
  lyr.open = true;
  // Lyrics first when there are words; otherwise About (credits and samples).
  lyr.tab = lyr.data && lyr.data.kind !== 'instrumental' ? 'lyrics' : lyr.data ? 'about' : 'lyrics';
  const holder = lyricsHolder();
  if (onPhoneScreen()) { if (!holder.open) openDialog(holder); } else {
    holder.hidden = false;
    $('gamebar').hidden = true;
    $('roombar').hidden = true;
  }
  drawLyrics();
  lyricsButtonSync();
  // The words keep up with the song between the player's own repaints.
  clearInterval(lyr.timer);
  lyr.timer = setInterval(() => { if (lyr.open) followLyrics(); }, 250);
}

function closeLyrics() {
  if (!lyr.open) return;
  lyr.open = false;
  clearInterval(lyr.timer);
  const aside = $('lyrics');
  if (aside) { aside.hidden = true; aside.replaceChildren(); }
  const box = document.getElementById('lyrics-box');
  if (box?.open) box.close();
  $('gamebar').hidden = !(isGameOn() && !onPhoneScreen());
  lyricsButtonSync();
}

function paintLyricsNote(text) {
  const note = lyricsHolder()?.querySelector('.ly-note');
  if (note) note.textContent = text;
}

function drawLyrics() {
  const holder = lyricsHolder();
  const song = lyricsSong();
  const tab = (key, label) => el('button', { type: 'button', role: 'tab', class: `matches-tab${lyr.tab === key ? ' is-on' : ''}`, aria: { selected: String(lyr.tab === key) }, textContent: label, on: { click: () => { lyr.tab = key; drawLyrics(); } } });
  const head = el('div', { class: 'xr-head ly-head' },
    el('div', { class: 'addp-pills ly-tabs', role: 'tablist' }, tab('lyrics', 'Lyrics'), tab('about', 'About')),
    iconButton('close', 'Close lyrics', closeLyrics));
  if (lyr.tab === 'about') { drawSongAbout(holder, head, song); return; }
  const top = el('div', { class: 'ly-song' },
    el('b', { textContent: song?.title || 'Music' }),
    el('small', { textContent: song?.artist || '' }));
  const data = lyr.data;
  let words;
  if (!data) words = el('p', { class: 'ly-note', textContent: 'Finding the lyrics…' });
  else if (data.kind === 'instrumental') words = el('p', { class: 'ly-note', textContent: 'Instrumental' });
  else if (data.kind === 'plain') words = el('div', { class: 'ly-plain' }, ...data.text.split(/\n{2,}/).map((verse) => el('p', { textContent: verse })));
  else {
    words = el('ol', { class: 'ly-lines' }, ...data.lines.map((line, index) => el('li', {},
      el('button', { type: 'button', class: `ly-line${line.text ? '' : ' is-gap'}`, on: { click: () => { seekMusic(Math.max(0, line.at - 0.05)); lyr.heldUntil = 0; lyr.at = -2; followLyrics(); } } },
        line.text || '♪'))));
  }
  const body = el('div', { class: 'xr-body ly-body' }, top, words, el('p', { class: 'ly-credit', textContent: data?.kind === 'plain' && lyr.record?.syncedLyrics ? 'Lyrics from LRCLIB · shown without timing: this video is longer or shorter than the song.' : 'Lyrics from LRCLIB' }));
  // Scrolling by hand pauses following for 5 seconds.
  body.addEventListener('wheel', () => { lyr.heldUntil = Date.now() + 5000; }, { passive: true });
  body.addEventListener('touchmove', () => { lyr.heldUntil = Date.now() + 5000; }, { passive: true });
  // The phone sheet covers the screen, so the player's controls come with it.
  const controls = onPhoneScreen() ? el('div', { class: 'ly-controls' }, musicControls({ compact: true })) : null;
  holder.replaceChildren(...[head, controls, body].filter(Boolean));
  paintMusic();
  lyr.at = -2;
  followLyrics();
}

/* Music X-Ray: the About tab (hand-off notes: notes/plans/music-xray.md). Credits, writers, samples
   and what sampled it from MusicBrainz, the album's story from Wikipedia. Asked only when About is
   opened, one request at a time at least 1.1 s apart (MusicBrainz allows about one a second), kept
   for the visit. */
let mbLast = 0;
async function askMB(url, { quiet = false } = {}) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const wait = mbLast + MB_GAP - Date.now();
    if (wait > 0) await new Promise((done) => setTimeout(done, wait));
    mbLast = Date.now();
    const answer = await fetch(url).catch(() => null);
    if (answer?.ok) return answer.json();
    // 503 = over the rate: wait a little longer and try again.
    if (answer && answer.status !== 503) return null;
    if (!quiet) paintAboutNote('More in a moment…');
    await new Promise((done) => setTimeout(done, 2000 * (attempt + 1)));
  }
  return null;
}
/* New from your artists (Music; hand-off notes: notes/plans/new-releases.md). New albums, EPs and
   singles from the MUSIC folder's artists, and albums missing from their cards, from MusicBrainz:
   each artist's id is kept a month, its release list a day, asked in the background one at a time
   (the askMB queue). Play / Add find the official YouTube Music playlist with one YouTube search. */
const NR_KEY = 'multigrid.newreleases.v1';
const nr = { items: null, busy: false, day: '' };
const nrFound = new Map();
const nrToday = () => new Date().toISOString().slice(0, 10);
function nrCache() {
  try { const cache = JSON.parse(localStorage.getItem(NR_KEY)); return cache && typeof cache === 'object' ? cache : {}; } catch { return {}; }
}
function nrKeep(cache) {
  try { localStorage.setItem(NR_KEY, JSON.stringify(cache)); } catch { /* full: asked again next time */ }
}
/** Folder names are capitals ("THE WEEKND"); shown as "The Weeknd". */
const nrArtist = (name) => capsToTitle(name);
function nrItemsFrom(cache, groups) {
  const lists = groups.map((group) => {
    const id = cache.ids?.[group.channel.name.toLowerCase()]?.id;
    const releases = id ? cache.releases?.[id]?.list : null;
    if (!releases) return [];
    const have = group.albums.map((album) => musicAlbumTitle(group.channel.name, album.name));
    return newFor(nrArtist(group.channel.name), releases, have).map((item) => ({ ...item, folder: group.channel.name }));
  });
  return mergeNew(lists);
}
async function checkNewReleases() {
  const groups = musicLibrary();
  if (!groups.length || nr.busy || nr.day === nrToday()) return;
  nr.busy = true;
  const cache = nrCache();
  cache.ids ||= {};
  cache.releases ||= {};
  nr.items = nrItemsFrom(cache, groups);
  // The shelf fills in artist by artist as answers come.
  const show = () => {
    const before = JSON.stringify(nr.items);
    nr.items = nrItemsFrom(cache, musicLibrary());
    if (JSON.stringify(nr.items) !== before) nrRepaint();
  };
  let missed = false;
  try {
    for (const group of groups) {
      const name = group.channel.name;
      let found = cache.ids[name.toLowerCase()];
      // An artist kept a month; one not found is asked again the next day (the search improved Nov 29).
      if (!found || Date.now() - found.at > (found.id ? 30 : 1) * DAY || (!found.id && found.at < Date.parse('2026-11-30'))) {
        const answer = await askMB(artistSearchUrl(name), { quiet: true });
        if (!answer) { missed = true; continue; }
        found = cache.ids[name.toLowerCase()] = { id: pickArtist(answer, name), at: Date.now() };
        nrKeep(cache);
      }
      if (!found.id || cache.releases[found.id]?.day === nrToday()) continue;
      const answers = [];
      let offset = 0;
      let cut = false;
      do {
        const answer = await askMB(releasesUrl(found.id, offset), { quiet: true });
        if (!answer) { missed = true; cut = true; break; }
        answers.push(answer);
        offset = nextOffset(answer, offset);
      } while (offset);
      if (!answers.length) continue;
      // A list cut short is shown but asked again.
      cache.releases[found.id] = { day: cut ? '' : nrToday(), list: releasesOf(answers).map(({ id, title, kind, date }) => ({ id, title, kind, date })) };
      nrKeep(cache);
      show();
    }
    // Asked again next time Music or Home opens if MusicBrainz didn't answer for someone.
    if (!missed) nr.day = nrToday();
  } finally {
    nr.busy = false;
  }
  show();
}
function nrRepaint() {
  if (!$('music-menu').hidden && musicMenuView.mode === 'root') buildMusicMenu();
  if (homeOpen) drawHome();
}
/** Already in that artist's card. */
const nrAdded = (item) => musicLibrary().some((group) => group.channel.name === item.folder
  && (item.kind === 'Single' ? group.singles : group.albums).some((saved) => sameTitle(musicAlbumTitle(group.channel.name, saved.name), item.title)));
async function nrFind(item) {
  if (!nrFound.has(item.id)) {
    const read = (url) => fetch(url).then((answer) => (answer.ok ? answer.text() : '')).catch(() => '');
    // A single: its official video, else (a second search) its official YouTube Music single playlist.
    nrFound.set(item.id, read(albumSearchUrl(item)).then((page) => pickRelease(page, item)
      || (item.kind === 'Single' ? read(singleSearchUrl(item)).then((next) => pickRelease(next, item)) : null)));
  }
  const pick = await nrFound.get(item.id);
  if (!pick) nrFound.delete(item.id); // ask again next time: YouTube's results vary between reads
  return pick;
}
const nrAlbum = (item, list) => ({ input: `https://music.youtube.com/playlist?list=${list}`, name: `${item.folder} · ${item.title.toUpperCase()}`, poster: coverUrl(item.id) });
async function playNewRelease(item, button) {
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = 'Finding…';
  const pick = await nrFind(item);
  button.disabled = false;
  button.textContent = 'Play';
  if (!pick) { toast(`${item.title}: not found to play.`); return; }
  const group = musicLibrary().find((entry) => entry.channel.name === item.folder) || { channel: { name: item.folder, input: '' }, albums: [] };
  if (pick.list) beginMusic(group, nrAlbum(item, pick.list), [], 0, 0);
  else beginMusic(group, { input: `https://www.youtube.com/watch?v=${pick.video}`, name: item.title, poster: coverUrl(item.id) }, [{ id: pick.video, title: item.title, cover: `https://i.ytimg.com/vi/${pick.video}/hqdefault.jpg`, url: `https://www.youtube.com/watch?v=${pick.video}` }], 0, 0);
}
async function addNewRelease(item, button) {
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = 'Finding…';
  const pick = await nrFind(item);
  button.disabled = false;
  button.textContent = 'Add to Music';
  const folder = musicLibrary().find((entry) => entry.channel.name === item.folder)?.channel.group || 'MUSIC';
  if (item.kind === 'Single') {
    // A single is saved as its song's video ("ARTIST · TITLE"), so the card files it under Singles.
    if (!pick?.video) { toast(`${item.title}: not found on YouTube.`); return; }
    saveFavorite(`https://www.youtube.com/watch?v=${pick.video}`, `${item.folder} · ${item.title.toUpperCase()}`, folder, undefined, coverUrl(item.id));
  } else {
    if (!pick?.list) { toast(`${item.title}: not found on YouTube Music.`); return; }
    const album = nrAlbum(item, pick.list);
    saveFavorite(album.input, album.name, folder, undefined, album.poster);
  }
  refreshFavorites();
  toast(`Added ${item.title} to ${nrArtist(item.folder)}.`);
  nrRepaint();
}
function nrCover(item, cls = 'music-artist-art is-cover') {
  return el('span', { class: cls }, icon('music', 18), el('img', {
    src: coverUrl(item.id), alt: '', loading: 'lazy', referrerPolicy: 'no-referrer',
    on: { error(event) { event.target.remove(); } },
  }));
}
/** The shelf at the top of the Music menu. */
function newReleasesShelf() {
  if (!nr.items?.length) return null;
  return el('section', { class: 'music-artist-section nr-shelf' },
    el('ul', {}, ...nr.items.map((item) => {
      const added = nrAdded(item);
      return el('li', { class: 'nr-item' },
        nrCover(item),
        el('span', { class: 'music-artist-text' },
          el('b', {}, item.isNew ? el('span', { class: 'nr-badge', textContent: 'NEW' }) : null, item.title),
          el('small', { textContent: `${item.artist} · ${releaseLine(item)}` })),
        el('span', { class: 'nr-actions' },
          el('button', { type: 'button', class: 'nr-btn', textContent: 'Play', on: { click(event) { playNewRelease(item, event.currentTarget); } } }),
          added ? el('span', { class: 'nr-added', textContent: 'Added' })
              : el('button', { type: 'button', class: 'nr-btn', textContent: 'Add to Music', on: { click(event) { addNewRelease(item, event.currentTarget); } } })));
    })));
}
/** The Home row: the same items as cards. */
function newReleaseCards() {
  checkNewReleases();
  return (nr.items ?? []).map((item) => ({
    key: `nr:${item.id}`, label: 'New releases', title: item.title,
    meta: `${item.artist} · ${releaseLine(item)}`, cardMeta: `${item.artist} · ${releaseLine(item)}`,
    backdrop: coverUrl(item.id),
    art: () => el('span', { class: 'title-card nr-card' }, nrCover(item, 'nr-card-art'), el('span', { class: 'title-card-kind', textContent: item.isNew ? 'New' : item.kind }), el('span', { class: 'title-card-name', textContent: item.title })),
    playLabel: 'Play',
    play: () => playNewRelease(item, { disabled: false }),
  }));
}
function paintAboutNote(text) {
  const note = lyricsHolder()?.querySelector('.ab-note');
  if (note) note.textContent = text;
}
// Names in the MUSIC folder are in capitals ("KANYE WEST · GRADUATION"); Wikipedia's pages aren't.
const capsToTitle = (text) => (text && text === text.toUpperCase() ? text.toLowerCase().replace(/(^|[\s(\-/"'])(\p{L})/gu, (all, gap, letter) => gap + letter.toUpperCase()) : text);
const songAbouts = new Map();

function songAbout(song) {
  if (songAbouts.has(song.key)) return songAbouts.get(song.key);
  const job = (async () => {
    const ranked = rankRecordings(await askMB(mbSearchUrl(song)), { title: song.title, album: song.album, length: song.length });
    let rec = null;
    for (const candidate of ranked.slice(0, 2)) {
      rec = await askMB(recordingUrl(candidate.id));
      if (rec && creditsOf(rec).length) break;
    }
    if (!rec) return { found: false };
    const workId = workIdOf(rec);
    const work = workId ? await askMB(workUrl(workId)) : null;
    const mine = musicLibrary().map((group) => group.channel?.name || '').filter(Boolean);
    const samples = samplesOf(rec).slice(0, 4);
    const sampledBy = sampledByOf(rec, mine);
    // A playable link (and the year) for each sample, one lookup each.
    for (const item of [...samples, ...sampledBy.mine]) {
      const links = await askMB(linksUrl(item.id));
      item.play = playableOf(links);
      item.year = Number(String(links?.['first-release-date'] || '').slice(0, 4)) || item.year;
    }
    // The album's story, when Wikipedia's page really is the album.
    let story = null;
    const album = capsToTitle(song.album);
    const artist = capsToTitle(song.artist);
    for (const page of album ? [`${album} (${artist} album)`, `${album} (album)`, album] : []) {
      const summary = await wikiJson(wikiSummaryUrl(page));
      if (summary && isAlbumSummary(summary)) { story = summary; break; }
    }
    // The song's own Wikipedia page, for Trivia: the work's (or recording's) Wikidata link, else a checked title guess.
    let songPage = '';
    const qid = wikidataIdOf(work) || wikidataIdOf(rec);
    if (qid) songPage = enwikiOf(await wikiJson(enwikiUrl(qid)), qid);
    if (!songPage) {
      const title = capsToTitle(song.title);
      for (const page of [`${title} (${artist} song)`, `${title} (song)`, title]) {
        const summary = await wikiJson(wikiSummaryUrl(page));
        if (summary && isSongSummary(summary, artist)) { songPage = summary.titles?.canonical || page; break; }
      }
    }
    const albumPage = story?.titles?.canonical || '';
    return { found: true, id: rec.id, credits: creditsOf(rec, work), samples, sampledBy, year: albumYear(rec, song.album), story, songPage, albumPage };
  })().catch(() => ({ found: false }));
  songAbouts.set(song.key, job);
  job.then((about) => { if (!about?.found) songAbouts.delete(song.key); });
  return job;
}

/** A sample plays like an X-Ray trailer; the album pauses where it is. */
function playSample(item) {
  if (!item.play) return;
  musicPause();
  const clip = { id: item.play, title: `${item.title} · ${item.artist}` };
  if (onPhoneScreen()) playExtraInSheet(clip, lyricsHolder());
  else playExtra(clip);
}

function sampleRow(item) {
  return el('li', {}, el('button', { type: 'button', class: 'xr-clip ab-song', disabled: !item.play, on: { click: () => playSample(item) } },
    el('span', { class: 'xr-clip-art' }, item.play ? el('img', { src: `https://i.ytimg.com/vi/${item.play}/hqdefault.jpg`, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null, item.play ? el('span', { class: 'xr-clip-play' }, icon('play', 14)) : null),
    el('span', { class: 'xr-clip-text' }, el('b', { textContent: item.title }), el('small', { textContent: [item.artist, item.year || ''].filter(Boolean).join(' · ') }))));
}

async function drawSongAbout(holder, head, song) {
  const controls = onPhoneScreen() ? el('div', { class: 'ly-controls' }, musicControls({ compact: true })) : null;
  const top = el('div', { class: 'ly-song' }, el('b', { textContent: song?.title || 'Music' }), el('small', { textContent: song?.artist || '' }));
  const body = el('div', { class: 'xr-body ly-body ab-body' }, top, el('p', { class: 'ab-note ly-note', textContent: 'Finding the credits…' }));
  holder.replaceChildren(...[head, controls, body].filter(Boolean));
  paintMusic();
  if (!song) return;
  const about = await songAbout(song);
  if (!lyr.open || lyr.tab !== 'about' || lyricsSong()?.key !== song.key) return;
  const parts = [top];
  if (!about.found) parts.push(el('p', { class: 'ly-note', textContent: 'Nothing is known about this song yet.' }));
  else {
    if (about.credits.length) {
      parts.push(xrSection('Credits', el('dl', { class: 'ab-credits' }, ...about.credits.flatMap(({ role, names }) => [
        el('dt', { textContent: role }),
        el('dd', { textContent: names.slice(0, 8).join(', ') + (names.length > 8 ? `  + ${names.length - 8} more` : '') })]))));
    }
    if (about.samples.length) parts.push(xrSection('Samples', el('ul', { class: 'xr-clips' }, ...about.samples.map(sampleRow))));
    if (about.sampledBy.mine.length || about.sampledBy.others) {
      parts.push(xrSection('Sampled by',
        about.sampledBy.mine.length ? el('ul', { class: 'xr-clips' }, ...about.sampledBy.mine.map(sampleRow)) : null,
        about.sampledBy.others ? el('a', { class: 'xr-more', href: mbPage(about.id), target: '_blank', rel: 'noopener noreferrer', textContent: `+ ${about.sampledBy.others} more on MusicBrainz` }) : null));
    }
    if (about.story?.extract) {
      const sentences = about.story.extract.match(/[^.!?]+[.!?]+(\s|$)/g) || [about.story.extract];
      let text = '';
      for (const sentence of sentences) { if (text && text.length + sentence.length > 420) break; text += sentence; }
      const cover = musicCurrentTrack()?.cover || musicState?.cover || about.story.thumbnail?.source || '';
      parts.push(xrSection('The album',
        el('div', { class: 'ab-album' },
          cover ? el('img', { src: cover, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
          el('div', {}, el('b', { textContent: about.story.title || capsToTitle(song.album) }), el('small', { textContent: [about.year || '', about.story.description || ''].filter(Boolean).join(' · ') }))),
        el('p', { class: 'xr-text', textContent: text.trim() }),
        about.story.content_urls?.desktop?.page ? el('a', { class: 'xr-more', href: about.story.content_urls.desktop.page, target: '_blank', rel: 'noopener noreferrer', textContent: 'More on Wikipedia' }) : null));
    }
    if (about.songPage || about.albumPage) parts.push(songTriviaSection(about));
    parts.push(el('p', { class: 'ly-credit', textContent: about.story ? 'Credits from MusicBrainz · album story from Wikipedia' : 'Credits from MusicBrainz' }));
  }
  body.replaceChildren(...parts);
}

/** Trivia for the song (notes/plans/song-trivia.md): its article's making-of facts, else up to 4 from the album's. */
function songTriviaSection(about) {
  const list = el('ul', { class: 'xr-trivia' });
  const section = xrSection('Trivia', list, el('p', { class: 'ly-credit', textContent: 'From Wikipedia' }));
  section.style.display = 'none';
  const factsOf = (page, options) => filmsCached(`songtrivia:${page}:${options.max}`, () => wikiJson(wikiTextUrl(page)).then((answer) => (answer ? triviaFacts(extractOf(answer), options) : null)));
  (async () => {
    let facts = about.songPage ? await factsOf(about.songPage, { kind: 'song', max: 8 }) : null;
    if (!facts || facts.length < 2) {
      const album = about.albumPage ? await factsOf(about.albumPage, { kind: 'song', max: 4 }) : null;
      facts = [...(facts || []), ...(album || []).map((fact) => ({ ...fact, tag: 'Album' }))];
    }
    if (!facts || facts.length < 2) return;
    list.replaceChildren(...facts.map((fact) => el('li', {}, el('span', { class: 'xr-trivia-tag', textContent: fact.tag }), el('span', { textContent: fact.text }))));
    section.style.display = '';
  })().catch(() => {});
  return section;
}

function followLyrics() {
  if (lyr.data?.kind !== 'synced') return;
  const holder = lyricsHolder();
  const list = holder?.querySelector('.ly-lines');
  if (!list) return;
  const at = Number(musicPlayer?.info?.()?.at) || 0;
  const index = currentLine(lyr.data.lines, at);
  if (index === lyr.at) return;
  lyr.at = index;
  const items = list.children;
  for (let i = 0; i < items.length; i += 1) {
    const button = items[i].firstChild;
    button.classList.toggle('is-now', i === index);
    button.classList.toggle('is-past', i < index);
  }
  if (Date.now() < lyr.heldUntil || index < 0) return;
  // Instant, no animation: the current line sits about a third of the way down.
  const body = holder.querySelector('.ly-body');
  const line = items[index];
  if (body && line) body.scrollTop = Math.max(0, line.offsetTop - body.clientHeight / 3);
}

function musicNowBar() {
  if (!musicState) return el('div', { class: 'music-now is-empty' }, el('span', { textContent: 'Choose a song to start the player.' }));
  const seek = musicSeekInput();
  const time = el('small', { class: 'music-now-time' });
  const title = el('b', { class: 'music-now-title' });
  const sub = el('small', { class: 'music-now-artist' });
  return el('div', { class: 'music-now is-menu' },
    el('span', { class: 'music-now-art' }),
    el('span', { class: 'music-now-text' }, title, sub),
    musicControls(),
    el('span', { class: 'music-now-line' }, seek, time));
}

function drawMusicDock() {
  const dock = $('music-dock');
  if (!dock) return;
  if (!musicState && !musicPlayer) { dock.hidden = true; return; }
  if (!dock.dataset.ready) {
    const holder = el('span', { class: 'music-video' });
    const title = el('b', { class: 'music-now-title' });
    const sub = el('small', { class: 'music-now-artist' });
    const seek = musicSeekInput();
    const time = el('small', { class: 'music-now-time' });
    const controls = musicControls({ compact: true });
    const open = iconButton('music', 'Open music', openMusicMenu);
    open.classList.add('music-now-open');
    const close = iconButton('close', 'Close music player', closeMusic);
    close.classList.add('music-now-close');
    const big = iconButton('expand', 'Watch big', musicWatchBig);
    big.classList.add('music-now-big');
    controls.append(big, open, close);
    dock.replaceChildren(
      holder,
      el('span', { class: 'music-now-art' }),
      el('span', { class: 'music-now-text' }, title, sub),
      controls,
      el('span', { class: 'music-now-line' }, seek, time));
    dock.dataset.ready = '1';
  }
  const holder = dock.querySelector('.music-video');
  if (holder && musicPlayer?.el && holder.firstChild !== musicPlayer.el) holder.replaceChildren(musicPlayer.el);
  dock.classList.toggle('has-video', Boolean(musicPlayer?.el));
  // The phone's ready-made player waits in a hidden dock until a song is chosen.
  dock.hidden = !musicState;
  paintMusic();
}

function paintMusic() {
  const state = musicState;
  const track = musicCurrentTrack();
  const title = track?.title || state?.trackTitle || '';
  const artist = state?.artist || '';
  const cover = track?.cover || state?.cover || '';
  const info = musicPlayer?.info?.() || null;
  const playing = Boolean(state && !musicPaused);
  for (const node of document.querySelectorAll('.music-now-title')) node.textContent = title || 'Music';
  for (const node of document.querySelectorAll('.music-now-artist')) node.textContent = artist || (state ? 'Music' : '');
  for (const node of document.querySelectorAll('.music-now-art')) {
    if (!node.isConnected) continue;
    if (node.dataset.cover === cover || (!cover && node.dataset.cover === 'icon')) continue;
    node.dataset.cover = cover || 'icon';
    node.replaceChildren();
    if (cover) {
      const img = el('img', { src: cover, alt: '', referrerPolicy: 'no-referrer' });
      img.addEventListener('error', () => { node.replaceChildren(icon('music', 18)); }, { once: true });
      node.append(img);
    } else node.append(icon('music', 18));
  }
  for (const node of document.querySelectorAll('.music-now-play')) {
    node.replaceChildren(icon(playing ? 'pause' : 'play'));
    node.title = playing ? 'Pause' : 'Play';
    node.setAttribute('aria-label', node.title);
    node.disabled = !state;
  }
  for (const node of document.querySelectorAll('.music-now-prev, .music-now-next')) node.disabled = !state;
  for (const node of document.querySelectorAll('.music-now-big')) node.hidden = !state?.videos;
  for (const node of document.querySelectorAll('.music-now-mute')) {
    node.replaceChildren(icon(state?.muted ? 'muted' : 'sound'));
    node.title = 'Volume';
    node.setAttribute('aria-label', 'Volume');
    node.disabled = !state;
  }
  for (const node of document.querySelectorAll('.music-now-seek')) {
    const length = Number(info?.length) || 0;
    node.max = String(Math.round(length));
    if (!musicScrubbing) node.value = String(Math.max(0, Math.round(Number(info?.at) || 0)));
    node.disabled = !length;
  }
  for (const node of document.querySelectorAll('.music-now-time')) {
    node.textContent = info && Number(info.length) > 0 ? `${musicClock(info.at)} / ${musicClock(info.length)}` : '';
  }
  for (const node of document.querySelectorAll('.music-now-volume')) {
    if (!musicVolumeSliding) node.value = String(state?.muted ? 0 : state?.volume ?? 100);
    node.disabled = !state;
  }
  for (const node of document.querySelectorAll('[data-music-track]')) {
    const [list, index] = node.dataset.musicTrack.split('|');
    node.classList.toggle('is-current', Boolean(state && state.list === list && state.index === Number(index)));
  }
  const button = $('music-button');
  button?.classList.toggle('is-playing', playing);
  button?.classList.toggle('has-music', Boolean(state));
  $('music-dock')?.classList.toggle('has-video', Boolean(musicPlayer?.el));
  lyricsForSong();
}

const musicTitleAsks = new Map();
function musicOembedTitle(id) {
  if (musicTitleAsks.has(id)) return musicTitleAsks.get(id);
  const ask = fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout?.(6000) })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => data?.title || '')
    .catch(() => '');
  musicTitleAsks.set(id, ask);
  return ask;
}

function loadMusicTracks(album, group) {
  const list = musicListOf(album);
  if (!list) { musicTracks.set('', { error: true }); buildMusicMenu(); return; }
  if (musicTrackAsks.has(list)) return;
  musicTrackAsks.add(list);
  musicTracks.set(list, { loading: true });
  const done = () => {
    musicTrackAsks.delete(list);
    if (musicMenuView.mode === 'album' && musicMenuView.album?.input === album.input) buildMusicMenu();
  };
  loadYouTubePlaylist(list)
    .then((data) => {
      musicTracks.set(list, { tracks: data.tracks, title: data.title });
      done();
    })
    .catch(() => {
      musicTracks.set(list, { error: true });
      done();
    });
}

/** A YouTube Music album page may not be readable; once its player plays, its own list can fill the songs. */
function hydrateMusicTracks(list, player) {
  if (!list || !player) return;
  const started = Date.now();
  const menuOnThisAlbum = () => musicMenuView.mode === 'album' && musicListOf(musicMenuView.album) === list;
  const giveUp = () => {
    if (musicPlayer !== player || !musicState || musicState.list !== list || musicState.tracks.length) return;
    musicTracks.set(list, { error: true });
    if (menuOnThisAlbum()) buildMusicMenu();
  };
  const timer = setInterval(async () => {
    if (musicPlayer !== player || !musicState || musicState.list !== list) { clearInterval(timer); return; }
    if (musicState.tracks.length) { clearInterval(timer); return; }
    const ids = [...new Set((player.playlist?.() || []).filter(Boolean))];
    // The iframe can take its time asking YouTube for the list; wait for it rather than
    // showing an error over a player that is already working.
    if (!ids.length && Date.now() - started < 20000) return;
    clearInterval(timer);
    if (!ids.length) { giveUp(); return; }
    const tracks = await Promise.all(ids.map(async (id, index) => ({
      id,
      url: `https://www.youtube.com/watch?v=${id}`,
      title: (await musicOembedTitle(id)) || `Song ${index + 1}`,
      length: '',
      cover: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      index: index + 1,
    })));
    if (musicPlayer !== player || !musicState || musicState.list !== list) return;
    const counter = Number((player.stripButtons?.[1]?.textContent || '').split('/')[0]);
    musicState.tracks = tracks;
    if (Number.isInteger(counter) && counter > 0) musicState.index = Math.min(counter - 1, tracks.length - 1);
    musicState.trackTitle = tracks[musicState.index]?.title || musicState.trackTitle;
    musicState.cover = tracks[musicState.index]?.cover || musicState.cover;
    musicTracks.set(list, { tracks });
    saveMusic();
    paintMusic();
    if (menuOnThisAlbum()) buildMusicMenu();
  }, 600);
}

function buildMusicMenu() {
  const menu = $('music-menu');
  const groups = musicLibrary();
  const mode = musicMenuView.mode;
  if (mode !== 'root' && mode !== 'discover' && !musicMenuView.group) musicMenuView = { mode: 'root' };
  const group = musicMenuView.group || null;
  const album = musicMenuView.album || null;
  const title = musicMenuView.mode === 'album' && album ? musicAlbumTitle(group.channel.name, album.name)
    : musicMenuView.mode === 'artist' && group ? group.channel.name
      : musicMenuView.mode === 'discover' ? musicMenuView.artist.name : 'Music';
  const back = musicMenuView.mode === 'root' ? null : iconButton('back', 'Back', () => {
    musicMenuView = musicMenuView.mode === 'album' ? { mode: 'artist', group }
      : musicMenuView.mode === 'discover' && musicMenuView.from ? musicMenuView.from : { mode: 'root' };
    buildMusicMenu();
  });
  const head = el('div', { class: 'music-head' },
    back,
    el('span', { class: 'music-head-text' },
      el('b', { textContent: title }),
      el('small', { textContent: musicMenuView.mode === 'album' ? `${group.channel.name} · Album` : musicMenuView.mode === 'artist' || musicMenuView.mode === 'discover' ? 'Artist' : `${groups.length} artist${groups.length === 1 ? '' : 's'}` })),
    iconButton('close', 'Close', () => closePopovers()));
  let body;
  if (musicMenuView.mode === 'root') {
    checkNewReleases();
    // Two tabs (owner, Nov 29): the artists, and New from your artists, so the new list doesn't push the
    // artists down. The New tab shows only when there is something.
    checkNewVideos();
    const hasNew = Boolean(nr.items?.length) || newMusicVideos({ recent: true }).length > 0;
    if (!hasNew && musicRootTab === 'new') musicRootTab = 'artists';
    checkForYou();
    const tab = (key, label) => el('button', { type: 'button', role: 'tab', class: `matches-tab${musicRootTab === key ? ' is-on' : ''}`, aria: { selected: String(musicRootTab === key) }, textContent: label, on: { click: () => { musicRootTab = key; buildMusicMenu(); } } });
    const tabs = el('div', { class: 'addp-pills music-tabs', role: 'tablist' }, tab('artists', 'Artists'), hasNew ? tab('new', `New releases · ${(nr.items?.length || 0) + newMusicVideos({ recent: true }).length}`) : null, tab('foryou', 'For you'));
    body = !groups.length ? null
      : musicRootTab === 'new' ? el('div', {}, tabs, newVideosStrip(), newReleasesShelf())
      : musicRootTab === 'foryou' ? el('div', {}, tabs, forYouShelf())
      : el('div', {}, tabs, el('section', { class: 'music-artist-section' },
        null,
        el('ul', {}, ...groups.map((entry) => el('li', {},
          el('button', {
            type: 'button', class: 'music-artist-pick', title: `Open ${entry.channel.name}`,
            on: { click() { musicMenuView = { mode: 'artist', group: entry }; buildMusicMenu(); } },
          },
          musicArtistArt(entry),
          el('span', { class: 'music-artist-text' }, el('b', { textContent: entry.channel.name }), el('small', { textContent: musicCountText(entry) })),
          icon('next', 14)))))));
    body ||= el('p', { class: 'music-empty', textContent: 'No music yet. Add an artist channel and its albums to the MUSIC folder.' });
  } else if (musicMenuView.mode === 'artist') {
    body = el('div', {},
      el('div', { class: 'music-artist-hero' },
        favoriteArt(group.channel, parseSource(group.channel.input), true),
        el('div', {}, el('span', { textContent: 'Artist' }), el('b', { textContent: group.channel.name }), el('small', { textContent: musicCountText(group) }))),
      !group.albums.length ? null : el('section', { class: 'music-artist-section' },
        el('h3', { textContent: 'Albums' }),
        el('ul', {}, ...group.albums.map((item) => el('li', {},
          el('button', {
            type: 'button', class: 'music-artist-pick', title: `Open ${musicAlbumTitle(group.channel.name, item.name)}`,
            on: { click() { musicMenuView = { mode: 'album', group, album: item }; buildMusicMenu(); } },
          },
          musicAlbumArt(item),
          el('span', { class: 'music-artist-text' }, el('b', { textContent: musicAlbumTitle(group.channel.name, item.name) }), el('small', { textContent: 'Album playlist' })),
          icon('next', 14)))))),
      musicSinglesSection(group),
      musicVideosSection(group),
      onScreenSection(group),
      onStageSection(group),
      fansSection(group.channel.name, null, { mode: 'artist', group }));
  } else if (musicMenuView.mode === 'discover') {
    body = discoverBody(musicMenuView.artist);
  } else {
    const list = musicListOf(album);
    const cached = musicTracks.get(list)
      || (musicState?.list === list && musicState.tracks.length ? { tracks: musicState.tracks } : null);
    let songs;
    if (cached?.tracks) {
      songs = el('section', { class: 'music-artist-section' },
        el('h3', { textContent: 'Songs' }),
        el('ul', {}, ...cached.tracks.map((track, index) => {
          const row = el('button', {
            type: 'button', class: 'music-artist-pick music-track', title: `Play ${track.title}`,
            on: { click() { beginMusic(group, album, cached.tracks, index, 0); } },
          },
          el('span', { class: 'music-track-num', textContent: String(index + 1) }),
          el('span', { class: 'music-artist-text' }, el('b', { textContent: track.title }), el('small', { textContent: track.length || 'Song' })),
          icon('play', 14));
          row.dataset.musicTrack = `${list}|${index}`;
          return el('li', {}, row);
        })));
    } else if (cached?.error) {
      songs = el('div', { class: 'music-empty' },
        el('p', { textContent: "Couldn't load the song list. Play album and the songs will fill in, or try again." }),
        el('div', { class: 'music-empty-actions' },
          el('button', { type: 'button', class: 'music-play-album', textContent: 'Play album', on: { click: () => beginMusic(group, album, [], 0, 0) } }),
          el('button', {
            type: 'button', class: 'music-retry', textContent: 'Try again',
            on: { click() { musicTracks.delete(list); buildMusicMenu(); } },
          })));
    } else {
      songs = el('p', { class: 'music-empty', textContent: 'Loading songs…' });
      if (list && !musicTrackAsks.has(list) && !cached?.loading) loadMusicTracks(album, group);
    }
    body = el('div', {},
      el('div', { class: 'music-artist-hero' },
        musicAlbumArt(album),
        el('div', {}, el('span', { textContent: 'Album' }), el('b', { textContent: musicAlbumTitle(group.channel.name, album.name) }), el('small', { textContent: `${group.channel.name}${cached?.tracks?.length ? ` · ${cached.tracks.length} songs` : ''}` }))),
      songs);
  }
  menu.replaceChildren(head, el('div', { class: 'music-body' }, body), musicNowBar());
  paintMusic();
}

function openMusicMenu() {
  if (!$('music-menu').hidden) { closePopovers(); return; }
  togglePopover($('music-button'), $('music-menu'), buildMusicMenu);
  warmMusicPlayer();
}

function restoreMusic() {
  const saved = readMusicStore();
  if (!saved?.list || !saved.albumInput) return;
  const tracks = Array.isArray(saved.tracks) ? saved.tracks.filter((track) => track && track.id) : [];
  const index = Math.min(Math.max(0, Number(saved.index) || 0), Math.max(0, tracks.length - 1));
  musicState = {
    albumInput: saved.albumInput,
    albumName: saved.albumName || 'Music',
    artist: saved.artist || 'Music',
    list: saved.list,
    tracks,
    index,
    at: Math.max(0, Number(saved.at) || 0),
    volume: Number.isFinite(Number(saved.volume)) ? Math.min(100, Math.max(0, Number(saved.volume))) : 100,
    muted: Boolean(saved.muted),
    trackTitle: tracks[index]?.title || saved.trackTitle || saved.albumName || 'Music',
    cover: tracks[index]?.cover || saved.cover || '',
  };
  musicPaused = true;
  drawMusicDock();
  syncMusicButton();
  paintMusic();
  warmMusicPlayer();
}

/* ---------- Audio Dock: a video player in the music dock slot ---------- */

const readAudioDock = () => {
  try { return JSON.parse(localStorage.getItem(AUDIO_DOCK_STORE) || 'null'); } catch { return null; }
};
const writeAudioDock = (value) => {
  try {
    if (value) localStorage.setItem(AUDIO_DOCK_STORE, JSON.stringify(value));
    else localStorage.removeItem(AUDIO_DOCK_STORE);
  } catch { /* not remembered */ }
};

function audioDockCan(id) {
  const tile = tileById(id);
  if (!tile?.input) return false;
  const view = grid.viewFor(id);
  const source = view?.source || parseSource(tile.input);
  return canListen(source, {
    phone: onPhoneScreen(),
    room: Boolean(ws.room),
    pip: isPipPreset(ws.presetId),
    tv: document.body.classList.contains('is-tv'),
    fullscreen: document.body.classList.contains('is-fullscreen'),
  });
}

function audioDockElement() {
  if (audioDockUI) return audioDockUI;
  const dock = el('section', { id: 'audio-dock', class: 'music-dock audio-dock', hidden: true, aria: { label: 'Video audio player' } });
  const holder = el('span', { class: 'music-video audio-dock-video' });
  const title = el('b', { class: 'adock-title' });
  const sub = el('small', { class: 'adock-sub' });
  const play = el('button', { type: 'button', class: 'adock-play', aria: { label: 'Pause' } }, icon('pause'));
  const mute = el('button', { type: 'button', class: 'adock-mute', aria: { label: 'Volume' } }, icon('sound'));
  const back = el('button', { type: 'button', class: 'adock-back', title: 'Back to video', aria: { label: 'Back to video' } }, icon('tiles', 14), el('span', { textContent: 'Video' }));
  const close = el('button', { type: 'button', class: 'adock-close', title: 'Close audio player', aria: { label: 'Close audio player' } }, icon('close', 14));
  const seek = el('input', { type: 'range', class: 'adock-seek', min: '0', max: '0', value: '0', aria: { label: 'Seek in this video' } });
  const time = el('small', { class: 'adock-time' });
  const volume = el('input', { type: 'range', class: 'adock-volume', min: '0', max: '100', value: '100', aria: { label: 'Audio volume' } });
  const volumePop = el('span', { class: 'adock-volume-pop', hidden: true }, volume);
  const volumeWrap = el('span', { class: 'adock-volume-wrap' }, mute, volumePop);
  const controls = el('span', { class: 'adock-controls' }, play, volumeWrap, back, close);
  dock.append(holder, el('span', { class: 'adock-text' }, title, sub), controls, el('span', { class: 'adock-line' }, seek, time));
  $('music-dock')?.after(dock);

  play.addEventListener('click', () => toggleAudioDock());
  mute.addEventListener('click', () => { volumePop.hidden = !volumePop.hidden; mute.setAttribute('aria-expanded', String(!volumePop.hidden)); });
  volume.addEventListener('input', () => setAudioDockVolume(Number(volume.value)));
  back.addEventListener('click', () => returnAudioDock());
  close.addEventListener('click', () => closeAudioDock());
  seek.addEventListener('input', () => {
    if (!audioDock?.player || audioDock.live) return;
    audioDock.at = Number(seek.value) || 0;
    audioDock.player.seekBy(audioDock.at - (audioDock.player.info?.()?.at || 0));
    audioDockPaint();
  });
  audioDockUI = { dock, holder, title, sub, play, mute, back, close, seek, time, volume, volumePop };
  return audioDockUI;
}

function audioDockStopTimer() {
  clearInterval(audioDockTimer);
  audioDockTimer = null;
}

function audioDockStartTimer() {
  audioDockStopTimer();
  audioDockTimer = setInterval(() => { if (audioDock) audioDockPaint(); }, 1000);
}

function audioDockSave() {
  if (!audioDock) { writeAudioDock(null); return; }
  const info = audioDock.player?.info?.() || {};
  if (!audioDock.live && Number.isFinite(info.at)) audioDock.at = Math.max(0, info.at);
  writeAudioDock({
    input: audioDock.input,
    title: audioDock.title,
    at: audioDock.at,
    volume: audioDock.volume,
    muted: audioDock.muted,
    live: audioDock.live,
    paused: audioDock.paused,
  });
}

function audioDockPaint() {
  const ui = audioDockUI;
  if (!ui) return;
  if (!audioDock) { ui.dock.hidden = true; return; }
  const info = audioDock.player?.info?.() || {};
  const length = Number(info.length) || 0;
  if (!audioDock.live && Number.isFinite(info.at)) audioDock.at = Math.max(0, info.at);
  if (!favoriteName(audioDock.input) && info.title) audioDock.title = info.title;
  const kind = { youtube: 'YouTube', twitch: 'Twitch', kick: 'Kick', hls: 'HLS', iframe: 'Website', file: 'Video file' }[audioDock.source?.kind] || audioDock.source?.label || '';
  ui.title.textContent = audioDock.title || 'Video';
  ui.sub.textContent = [audioDock.live ? 'LIVE' : '', info.author || kind].filter(Boolean).join(' · ');
  const canPause = Boolean(audioDock.player?.canPause);
  const canMute = Boolean(audioDock.player?.canMute);
  ui.play.replaceChildren(icon(audioDock.paused ? 'play' : 'pause'));
  ui.play.title = audioDock.paused ? 'Play' : 'Pause';
  ui.play.setAttribute('aria-label', ui.play.title);
  ui.play.disabled = !canPause;
  ui.mute.replaceChildren(icon(audioDock.muted ? 'muted' : 'sound'));
  ui.mute.disabled = !canMute;
  ui.volume.disabled = !canMute;
  ui.volume.value = String(audioDock.muted ? 0 : audioDock.volume);
  ui.seek.max = String(Math.max(0, Math.round(length)));
  ui.seek.value = String(Math.max(0, Math.round(audioDock.at)));
  ui.seek.disabled = audioDock.live || !length;
  ui.time.textContent = audioDock.live ? 'LIVE' : length ? `${musicClock(info.at)} / ${musicClock(length)}` : '';
  $('music-dock').hidden = true;
  $('podcast-dock').hidden = true;
  ui.dock.hidden = false;
}

function toggleAudioDock() {
  if (!audioDock?.player) return;
  audioDock.paused = !audioDock.paused;
  audioDock.player.setPaused?.(audioDock.paused);
  audioDockPaint();
  audioDockSave();
  renderSound();
}

function setAudioDockMuted(next) {
  if (!audioDock?.player) return false;
  audioDock.muted = Boolean(next);
  audioDock.player.setMuted?.(audioDock.muted);
  audioDockPaint();
  audioDockSave();
  renderSound();
  return true;
}

function setAudioDockVolume(value) {
  if (!audioDock?.player) return;
  audioDock.volume = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  audioDock.muted = audioDock.volume === 0;
  audioDock.player.setVolume?.(audioDock.volume);
  audioDock.player.setMuted?.(audioDock.muted);
  audioDockPaint();
  audioDockSave();
  renderSound();
}

function closeAudioDock({ restoreDocks = true } = {}) {
  audioDockStopTimer();
  const player = audioDock?.player;
  audioDock = null;
  player?.destroy?.();
  writeAudioDock(null);
  if (audioDockUI) {
    audioDockUI.dock.hidden = true;
    audioDockUI.holder.replaceChildren();
    audioDockUI.volumePop.hidden = true;
  }
  if (restoreDocks) {
    if (musicState) drawMusicDock();
    else $('music-dock').hidden = true;
    if (podcastState) drawPodcastDock();
  }
  renderSound();
}

function audioDockFailed(message) {
  const failed = audioDock;
  if (!failed) return;
  closeAudioDock({ restoreDocks: false });
  if (message) toast(message);
  if (failed.input) addStream(failed.input, { mode: 'add' }, failed.title);
}

function drawAudioDock({ autoplay = false } = {}) {
  const ui = audioDockElement();
  if (!audioDock) { ui.dock.hidden = true; return false; }
  audioDock.player?.destroy?.();
  audioDock.player = null;
  ui.holder.replaceChildren();
  let player = null;
  try {
    player = createPlayer(audioDock.source, {
      muted: audioDock.muted,
      volume: audioDock.volume,
      autoplay,
      env,
      describe: () => ({ input: audioDock.input, name: audioDock.title }),
      onCapability: () => audioDockPaint(),
      onPlayState: (paused) => {
        if (!audioDock) return;
        audioDock.paused = paused;
        audioDockPaint();
        audioDockSave();
        renderSound();
      },
      onError: (message) => audioDockFailed(message),
    });
  } catch {
    player = null;
  }
  if (!player || !audioDock) {
    player?.destroy?.();
    if (!player) audioDockFailed('This source cannot play in the audio dock.');
    return false;
  }
  audioDock.player = player;
  ui.holder.append(player.el);
  audioDock.paused = !autoplay;
  player.start();
  player.setVolume?.(audioDock.volume);
  player.setMuted?.(audioDock.muted);
  if (!autoplay) player.setPaused?.(true);
  if (!audioDock.live && audioDock.at > 0) {
    const at = audioDock.at;
    setTimeout(() => {
      if (audioDock?.player === player && !audioDock.live) player.seekBy(at - (player.info?.()?.at || 0));
    }, 700);
  }
  ui.dock.hidden = false;
  audioDockStartTimer();
  audioDockPaint();
  audioDockSave();
  renderSound();
  return true;
}

function muteTilesForAudioDock() {
  if (!isOneSound()) return;
  for (const tile of muteableTiles()) {
    if (tile.muted) continue;
    tile.muted = true;
    const view = grid.viewFor(tile.id);
    view?.setMuted(true);
    view?.syncControls();
  }
  commit();
}

/** Move a supported tile into the dock, leaving its grid slot empty. */
function sendToAudioDock(id) {
  const tile = tileById(id);
  const view = grid.viewFor(id);
  if (!audioDockCan(id)) return false;
  const info = view.player?.info?.() || {};
  const page = view.page || (tile.page?.for === tile.input ? tile.page.href : '');
  const input = page || tile.input;
  const source = page ? parseSource(page) : view.source;
  if (!canListen(source)) return false;
  const place = source.kind === 'iframe' ? { live: false, at: 0 } : dockPlace(info);
  const title = labelOf(tile);
  const volume = Math.max(0, Math.min(100, Number(tile.volume) || 100));
  closePopovers();
  if (musicState) musicPause();
  if (podcastAudio && !podcastAudio.paused) podcastAudio.pause();
  if (audioDock) closeAudioDock({ restoreDocks: false });
  ws = removeTile(ws, id, { keepSlot: true });
  commit();
  audioDock = { input, title, source, volume, muted: false, live: place.live, at: place.at, paused: false, player: null };
  muteTilesForAudioDock();
  drawAudioDock({ autoplay: true });
  return true;
}

/** Put the audio source back on the wall, in the first free slot. */
function returnAudioDock() {
  if (!audioDock) return;
  if (streamCount(ws) >= MAX_STREAMS) {
    toast('No free tile to bring this back to. Remove or free one first.');
    return;
  }
  const state = audioDock;
  const info = state.player?.info?.() || {};
  const at = state.live ? 0 : Math.max(0, Number(info.at) || state.at || 0);
  const paused = state.paused;
  closeAudioDock({ restoreDocks: false });
  const added = addStream(state.input, { mode: 'add' }, state.title);
  if (!added) {
    toast('The audio player is closed, but the source could not return to the wall.');
    return;
  }
  const tile = tileById(added);
  if (tile) {
    tile.muted = false;
    grid.viewFor(added)?.setMuted(false);
  }
  if (!state.live && at > 0) {
    const view = grid.viewFor(added);
    setTimeout(() => view?.player?.seekBy?.(at - (view.player.info?.()?.at || 0)), 700);
  }
  if (paused) {
    const view = grid.viewFor(added);
    view && (view.paused = true);
    view?.player?.setPaused(true);
  }
  commit();
  renderSound();
}

function restoreAudioDock() {
  const saved = readAudioDock();
  if (!saved?.input) return;
  const source = parseSource(saved.input);
  if (!canListen(source)) { writeAudioDock(null); return; }
  audioDock = {
    input: saved.input,
    title: saved.title || source.label,
    source,
    volume: Math.max(0, Math.min(100, Number(saved.volume) || 100)),
    muted: Boolean(saved.muted),
    live: Boolean(saved.live),
    at: Math.max(0, Number(saved.at) || 0),
    paused: true,
    player: null,
  };
  drawAudioDock({ autoplay: false });
}

document.addEventListener('pointerdown', (event) => {
  for (const pop of document.querySelectorAll('.adock-volume-pop:not([hidden])')) {
    if (!pop.closest('.adock-volume-wrap')?.contains(event.target)) pop.hidden = true;
  }
});

document.addEventListener('pointerdown', (event) => {
  for (const pop of document.querySelectorAll('.music-volume-pop:not([hidden])')) {
    if (!pop.closest('.music-volume-wrap')?.contains(event.target)) pop.hidden = true;
  }
});

window.addEventListener('pagehide', saveMusic);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveMusic(); });

/* ---------- Add stream: favorites as cards ---------- */

let addFolder = '';
const KIND_NAMES = {
  youtube: 'YouTube', youtubechannel: 'YouTube channel', youtubeshorts: 'SHORTS', twitch: 'Twitch', tiktok: 'TikTok', tiktokprofile: 'TikTok profile', tiktoklive: 'TikTok Live', blueskyvideos: 'Bluesky videos', kick: 'Kick', x: 'X', file: 'Video file',
  playlist: 'Video playlist', hls: 'Live stream', iframe: 'Website', audio: 'Podcast', reader: 'Story', note: 'Note',
  podcastshow: 'Podcast',
};
const kindName = (item, source) => (nowAndNext(item.name, source) ? 'TV' : KIND_NAMES[source.kind] || 'Stream');

const KIND_ICONS = { youtube: 'play', youtubechannel: 'play', youtubeshorts: 'play', twitch: 'chat', kick: 'chat', x: 'chat', tiktok: 'phone', tiktokprofile: 'person', tiktoklive: 'live', blueskyvideos: 'play', hls: 'live', iframe: 'play', audio: 'sound', reader: 'reader', file: 'film', playlist: 'film', note: 'pencil', podcastshow: 'sound' };
const NOT_TV_KINDS = new Set(['youtube', 'youtubechannel', 'youtubeshorts', 'twitch', 'tiktok', 'tiktokprofile', 'tiktoklive', 'blueskyvideos', 'x', 'kick', 'file', 'playlist', 'reader', 'audio', 'note', 'podcastshow']);

/** A picture that falls back to the quiet icon if it doesn't load, or is YouTube's grey stand-in. */
function artPicture(art, url, fallBack, checkStandIn = false) {
  const img = el('img', { src: url, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
  img.addEventListener('error', fallBack, { once: true });
  if (checkStandIn) img.addEventListener('load', () => { if (img.naturalWidth <= 120) fallBack(); }, { once: true });
  art.replaceChildren(img);
}

/* A live Twitch channel's picture, from Twitch's public image server (no key). Twitch makes a new
   one about every 5 minutes; an offline channel's address leads to a grey "offline" box instead,
   which is skipped. One ask per channel per 5 minutes, shared by every card showing it. */
const twitchAsks = new Map();
function twitchPreview(channel) {
  const name = String(channel || '').toLowerCase();
  if (!/^\w{2,30}$/.test(name)) return Promise.resolve('');
  const slot = Math.floor(Date.now() / 300000);
  const key = `${name}|${slot}`;
  if (!twitchAsks.has(key)) {
    const url = `https://static-cdn.jtvnw.net/previews-ttv/live_user_${name}-640x360.jpg?t=${slot}`;
    twitchAsks.set(key, fetch(url, { method: 'HEAD', signal: AbortSignal.timeout?.(8000) })
      .then((response) => (!response.ok || response.redirected || /404_preview/.test(response.url) ? '' : url))
      .catch(() => ''));
  }
  return twitchAsks.get(key);
}

/* Series posters from TVmaze's free TV database. A device remembers each answer for a week. */
const POSTER_STORE = 'multigrid.posters.v2';
const POSTER_DAYS = 7;
const posterAsks = new Map();
try { localStorage.removeItem('multigrid.posters.v1'); } catch { /* nothing to tidy */ }
const readPosters = () => { try { return JSON.parse(localStorage.getItem(POSTER_STORE) || '{}') || {}; } catch { return {}; } };
const isSeriesFolder = (folder) => /series|shows?\b/i.test(folder || '');

/** A wide picture shrunk by wsrv.nl, a free image service, to just the size the card shows. */
const shrunk = (url, w = 144, h = 88) => `https://wsrv.nl/?url=${encodeURIComponent(url.replace(/^https?:\/\//, ''))}&w=${w}&h=${h}&fit=cover&output=webp&q=78`;
const httpsOnly = (raw) => {
  const url = typeof raw === 'string' && raw.startsWith('http://') ? `https://${raw.slice(7)}` : raw || '';
  return /^https:\/\//.test(url) ? url : '';
};

// Favorites outside a Series folder that still get their show's picture: what the name looks like, and the show to look up.
const SHOW_PICTURES = [
  [/hell.?s kitchen/i, "Hell's Kitchen"],
  [/fear factor/i, 'Fear Factor'],
  [/entertainment tonight/i, 'Entertainment Tonight'],
  [/masterchef/i, 'MasterChef'],
  [/top gear/i, 'Top Gear'],
  [/schitt.?s creek/i, "Schitt's Creek"],
  [/today all day/i, 'Today'],
  [/\btyt\b|young turks/i, 'The Young Turks'],
];
const showPictureFor = (name) => SHOW_PICTURES.find(([pattern]) => pattern.test(name || ''))?.[1] ?? '';

// Channels that have a logo of their own but no picture in the guide: the site's own mark.
const CHANNEL_PICTURES = [
  [/^cbc comedy$/i, 'cbc.ca'],
  [/^cbc news toronto$/i, 'cbc.ca'],
  [/^cw$/i, 'cwtv.com'],
  [/^showtime next$/i, 'showtime.com'],
  [/^sky witness$/i, 'sky.com'],
  [/^syfy$/i, 'syfy.com'],
  [/^citynews$/i, 'citynews.ca'],
  [/^nbc news now$/i, 'nbcnews.com'],
  [/^usa today$/i, 'usatoday.com'],
  [/^bein (sports )?extra$/i, 'beinsports.com'],
  [/^cbs sports$/i, 'cbssports.com'],
  [/^(the zone|dazn canada|nfl game pass on dazn)$/i, 'dazn.com'],
  [/^espn plus$/i, 'espn.com'],
  [/^nba league pass$/i, 'nba.com'],
  [/^paramount plus$/i, 'paramountplus.com'],
  [/^sky sports (action|uhd 1)$/i, 'skysports.com'],
  [/^stan sport$/i, 'stan.com.au'],
  [/^sportsnet$/i, 'sportsnet.ca'],
  [/^tnt sports ultimate$/i, 'tntsports.co.uk'],
];
const plainChannelName = (name) => String(name || '').replace(/\s*live\s*stream\s*$/i, '').replace(/\s+/g, ' ').trim();
const channelPictureFor = (name) => CHANNEL_PICTURES.find(([pattern]) => pattern.test(plainChannelName(name)))?.[1] ?? '';

// Services whose own mark is clearer than a favicon. "picture" fills the card; "logo" sits on a
// dark or light tile, because a black wordmark would disappear on the dark one.
const BRAND_PICTURES = [
  // Bluesky's app icon, so its dock tile reads at a glance.
  [/^bluesky(?:\s+app)?$/i, { url: 'assets/bluesky-logo.svg', fit: 'picture', domain: 'bsky.app' }],
  // Atlantic (atlantic.bz): its own "A" mark on its navy, made to fill the card. Exactly "Atlantic", so Sky Atlantic isn't caught.
  [/^atlantic$/i, { url: 'assets/atlantic-card.svg', fit: 'picture', domain: 'atlantic.bz' }],
  // TimStreams (tim-streams.com): its own play icon and wordmark, made to fill the card. The "NBA on Prime | TimStreams" channel keeps its own picture.
  [/^tim\s*streams$/i, { url: 'assets/timstreams-card.svg', fit: 'picture', domain: 'tim-streams.com' }],
  [/^stan sport/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Stan_Sport_logo.svg/960px-Stan_Sport_logo.svg.png', fit: 'picture', domain: 'stan.com.au' }],
  [/^sky sports/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Sky_Sports_2020.svg/960px-Sky_Sports_2020.svg.png', fit: 'logo', tone: 'light', domain: 'skysports.com' }],
  [/^tnt sports/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/TNT_Sports_2021_logo.svg/960px-TNT_Sports_2021_logo.svg.png', fit: 'logo', tone: 'light', domain: 'tntsports.co.uk' }],
  [/red bull tv/i, { url: 'https://img.redbull.com/images/e_trim:10:transparent/c_limit,w_1500,h_1000/f_auto,q_auto/redbullcom/2017/09/14/c91a6d75-c4e7-4146-aa33-618e5d3b3e2c/red-bull-tv', fit: 'picture', domain: 'redbull.tv' }],
  [/paramount\s*(?:\+|plus)/i, { url: 'https://www.paramountplus.com/assets/pplus/PPlus_Logo_1200x630_BLUE.png', fit: 'picture', domain: 'paramountplus.com' }],
  [/nba on prime/i, { url: 'https://upload.wikimedia.org/wikipedia/en/1/1e/NBA_on_Prime_Logo.png', fit: 'picture', domain: 'nba.com' }],
  [/\bdazn\b/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/DAZN_logo.svg/960px-DAZN_logo.svg.png', fit: 'logo', tone: 'dark', domain: 'dazn.com' }],
  [/fox news/i, { url: 'https://static.foxnews.com/static/orion/styles/img/fox-news/og/og-fox-news.png', fit: 'picture', domain: 'foxnews.com' }],
  [/fifa\s*(?:\+|plus)/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/FIFA%2B.svg/960px-FIFA%2B.svg.png', fit: 'logo', tone: 'light', domain: 'fifa.com' }],
  [/eurosport 1/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Eurosport_1_Logo_2015.svg/960px-Eurosport_1_Logo_2015.svg.png', fit: 'logo', tone: 'light', domain: 'eurosport.com' }],
  [/espn\s*(?:\+|plus)/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/ESPN_Plus.svg/960px-ESPN_Plus.svg.png', fit: 'logo', tone: 'light', domain: 'espn.com' }],
  [/cnn international/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/CNN_Logo_%282014%29.svg/960px-CNN_Logo_%282014%29.svg.png', fit: 'logo', tone: 'light', domain: 'cnn.com' }],
  [/cbc news/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/CBC_News_Network_2022.svg/960px-CBC_News_Network_2022.svg.png', fit: 'logo', tone: 'light', domain: 'cbc.ca' }],
  [/^boomerang$/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Boomerang_2014_logo.svg/960px-Boomerang_2014_logo.svg.png', fit: 'logo', tone: 'light', domain: 'boomerang.com' }],
  [/bein sports/i, { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/BeIN_Sports_logo.svg/960px-BeIN_Sports_logo.svg.png', fit: 'logo', tone: 'dark', domain: 'beinsports.com' }],
  [/bar[cç]a tv/i, { url: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Football_club_barcelona_television.png', fit: 'logo', tone: 'dark', domain: 'fcbarcelona.com' }],
];
const brandPictureFor = (name) => BRAND_PICTURES.find(([pattern]) => pattern.test(plainChannelName(name)))?.[1] ?? null;

/** A series' pictures from TVmaze: its main wide picture and its poster, either may be ''. */
function posterFor(name) {
  const key = name.trim().toLocaleLowerCase();
  const known = readPosters()[key];
  if (known && Date.now() - known.at < POSTER_DAYS * 86400000) return Promise.resolve(known);
  if (posterAsks.has(key)) return posterAsks.get(key);
  const ask = fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(name.trim())}&embed=images`, { signal: AbortSignal.timeout?.(6000) })
    .then((response) => (response.status === 404 ? {} : response.ok ? response.json() : null))
    .then((show) => {
      if (!show) return null; // A busy moment: try again next time instead of remembering nothing.
      const wides = (show._embedded?.images ?? []).filter((image) => image.type === 'background');
      const wide = wides.find((image) => image.main) || wides[0];
      const found = { wide: httpsOnly(wide?.resolutions?.original?.url), poster: httpsOnly(show.image?.medium), at: Date.now() };
      try {
        const all = readPosters();
        all[key] = found;
        localStorage.setItem(POSTER_STORE, JSON.stringify(all));
      } catch { /* not remembered, asked again next time */ }
      return found;
    })
    .catch(() => null)
    .finally(() => posterAsks.delete(key));
  posterAsks.set(key, ask);
  return ask;
}

/** A TV channel's logo, a YouTube picture, or one quiet grey icon for what it is. */
function favoriteArt(item, source, highRes = false) {
  const art = el('span', { class: 'fart' });
  const quiet = () => {
    art.className = 'fart is-icon';
    // The name doubles as a wordmark where the card is big enough (Add stream's shelf); elsewhere the icon shows.
    art.replaceChildren(icon(KIND_ICONS[source.kind] || 'play', 20), el('span', { class: 'fart-name', textContent: item.name || '' }));
  };
  const showChannel = (domain) => {
    art.className = 'fart is-logo is-dark';
    // Two free icon services, so one quiet moment doesn't leave the card blank.
    artPicture(art, `https://www.google.com/s2/favicons?domain=${domain}&sz=256`,
      () => artPicture(art, `https://icons.duckduckgo.com/ip3/${domain}.ico`, quiet));
  };
  if (item.poster) {
    // A favourite added from the PPV directory keeps the event's own picture. TMDB search
    // gives a 94 px thumbnail; ask for a card-sized poster so the small-picture guard lets it in.
    art.className = 'fart is-picture';
    artPicture(art, tmdbPosterUrl(item.poster), quiet, true);
    return art;
  }
  if (item.logo) {
    // A channel from the directory keeps the logo it came with.
    art.className = 'fart is-logo is-dark';
    artPicture(art, item.logo, quiet);
    return art;
  }
  if (source.kind === 'tiktoklive') {
    const status = liveStatusFor(item.input);
    if (status?.avatar) {
      art.className = 'fart is-picture';
      artPicture(art, status.avatar, quiet);
      return art;
    }
    art.className = 'fart is-picture';
    artPicture(art, 'assets/tiktok-logo.svg', quiet);
    return art;
  }
  if (source.kind === 'tiktok' && !source.tiktok?.profile) {
    // A single TikTok video or the Following feed has no account picture; use TikTok's mark.
    art.className = 'fart is-picture';
    artPicture(art, 'assets/tiktok-logo.svg', quiet);
    return art;
  }
  if (source.kind === 'youtubeshorts') {
    art.className = 'fart is-logo is-dark';
    artPicture(art, 'assets/youtube-shorts-logo.svg', quiet);
    return art;
  }
  if (source.kind === 'blueskyvideos') {
    art.className = 'fart is-picture';
    artPicture(art, 'assets/bluesky-logo.svg', quiet);
    return art;
  }
  if (source.kind === 'tiktokprofile') {
    art.className = 'fart is-picture';
    artPicture(art, 'assets/tiktok-logo.svg', quiet);
    return art;
  }
  const logo = !NOT_TV_KINDS.has(source.kind) ? logoFor(item.name) : null;
  if (logo) {
    art.className = `fart is-logo is-${logo.tone}`;
    artPicture(art, logo.url, quiet);
    return art;
  }
  const brand = brandPictureFor(item.name);
  if (brand) {
    art.className = brand.fit === 'picture' ? 'fart is-picture' : `fart is-logo is-${brand.tone || 'dark'}`;
    // A broken or stand-in picture falls back to the site's own mark, then the kind icon.
    artPicture(art, brand.url, () => (brand.domain ? showChannel(brand.domain) : quiet()), true);
    return art;
  }
  // A TikTok or X account: the site's logo, then the account's own picture once it's found.
  const account = source.kind === 'tiktok' ? source.tiktok?.profile : source.kind === 'x' && !source.x?.id ? source.x?.profile : '';
  if (account) {
    const site = source.kind;
    art.className = 'fart is-picture';
    artPicture(art, `assets/${site}-logo.svg`, quiet);
    const ask = () => avatarFor(site, account).then((url) => {
      if (!url) return;
      const backdrop = el('img', { class: 'fart-backdrop', src: url, alt: '', decoding: 'async', referrerPolicy: 'no-referrer' });
      const face = el('img', { class: 'fart-face', src: url, alt: '', decoding: 'async', referrerPolicy: 'no-referrer' });
      // Shown only once it has loaded; a picture that no longer works is forgotten and asked for again next time.
      face.addEventListener('load', () => { art.className = 'fart is-avatar'; art.replaceChildren(backdrop, face); }, { once: true });
      face.addEventListener('error', () => forgetAvatar(site, account), { once: true });
    });
    // Only cards on screen are looked up.
    if ('IntersectionObserver' in window) {
      const seen = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        seen.disconnect();
        ask();
      }, { rootMargin: '200px' });
      requestAnimationFrame(() => seen.observe(art));
    } else ask();
    return art;
  }
  if (source.kind === 'youtube') {
    const { id, list, channel } = source.youtube ?? {};
    const show = (videoId) => {
      art.className = 'fart is-picture';
      const base = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}`;
      if (highRes) {
        // The shelf card is much larger than the old 72x44 list art.
        artPicture(art, `${base}/maxresdefault.jpg`, () => artPicture(art, `${base}/mqdefault.jpg`, quiet, true), true);
      } else {
        artPicture(art, `${base}/mqdefault.jpg`, quiet, true);
      }
    };
    quiet();
    if (id) show(id);
    else {
      // A channel: the picture from its newest video, found the same way the player finds it.
      const uploads = list?.startsWith('UU') ? list : channel?.startsWith('UC') ? `UU${channel.slice(2)}` : '';
      if (uploads) {
        const videos = uploads.startsWith('UULF') ? uploads : `UULF${uploads.slice(2)}`;
        newestUpload(videos).then((found) => found || newestUpload(uploads)).then((found) => { if (found) show(found); });
      }
    }
    return art;
  }
  quiet();
  if (source.kind === 'twitch' && source.twitch?.type === 'channel') {
    // Offline: the channel's own avatar. Live: Twitch's widescreen stream picture replaces
    // it. Whichever finishes last only wins if it has a better picture to show.
    let livePreview = '';
    const showPicture = (url) => {
      const img = el('img', { src: url, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
      img.addEventListener('error', () => { if (img.isConnected) quiet(); }, { once: true });
      art.className = 'fart is-picture';
      art.replaceChildren(img);
    };
    twitchPreview(source.twitch.id).then((url) => {
      if (!url) return;
      livePreview = url;
      showPicture(url);
    }).catch(() => {});
    twitchStatus(source.twitch.id).then((status) => {
      if (livePreview || !status?.logo) return;
      showPicture(status.logo);
    }).catch(() => {});
    return art;
  }
  const pictureShow = showPictureFor(item.name);
  const channelPicture = pictureShow ? '' : channelPictureFor(item.name);
  if (isSeriesFolder(item.group) || pictureShow) {
    const showPoster = (url) => {
      const backdrop = el('img', { class: 'fart-backdrop', src: url, alt: '', decoding: 'async', referrerPolicy: 'no-referrer' });
      const poster = el('img', { class: 'fart-poster', src: url, alt: '', decoding: 'async', referrerPolicy: 'no-referrer' });
      poster.addEventListener('error', quiet, { once: true });
      art.className = 'fart is-poster';
      art.replaceChildren(backdrop, poster);
    };
    posterFor(pictureShow || item.name).then((found) => {
      if (!found) {
        if (channelPicture) showChannel(channelPicture);
        return;
      }
      if (found.wide) {
        // The wide picture, shrunk. If the shrinking service can't help, the poster stands in.
        art.className = 'fart is-picture';
        artPicture(art, shrunk(found.wide, highRes ? 640 : 144, highRes ? 360 : 88), () => (found.poster ? showPoster(found.poster) : quiet()));
      } else if (found.poster) {
        showPoster(found.poster);
      }
    });
  } else if (channelPicture) {
    showChannel(channelPicture);
  }
  return art;
}

/* ---------- Add stream: Continue watching ---------- */

/** "23 min left", or "1 hr 5 min left". */
function timeLeft(seconds) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min left`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} hr ${rest} min left` : `${minutes / 60} hr left`;
}

function continueCard(item) {
  const source = parseSource(item.input);
  // A series keeps its favorite's folder, so it gets the series picture.
  const favorite = listFavorites().find((fav) => fav.input === item.input);
  const art = favoriteArt({ name: favorite?.name ?? item.name, input: item.input, group: favorite?.group ?? '', logo: favorite?.logo ?? '', poster: favorite?.poster ?? '' }, source);
  // A video link here is a recording with an end, not a live channel.
  if (source.kind === 'hls' && art.classList.contains('is-icon')) art.replaceChildren(icon('film', 20));
  // Under the name: the channel it came from, the series folder, or what kind of thing it is.
  const folder = favorite?.group ? favorite.group.charAt(0).toLocaleUpperCase() + favorite.group.slice(1).toLocaleLowerCase() : '';
  const kind = source.kind === 'hls' ? 'Video link' : source.kind === 'iframe' ? 'Embed' : (KIND_NAMES[source.kind] || 'Stream');
  const sub = item.from && item.from !== item.name ? item.from : folder || kind;
  const percent = Math.min(100, Math.max(2, (item.at / item.length) * 100));
  return el('li', { class: 'cwcard' },
    el('button', {
      type: 'button',
      class: 'cw-main',
      title: item.name,
      on: {
        click() {
          const target = sourceTarget;
          if ($('source-dialog').open) $('source-dialog').close();
          if (source.kind === 'audio') openPodcast(item.input, { title: item.name, from: item.from });
          else addStream(item.input, target, '', item.page);
        },
      },
    },
    el('span', { class: 'cw-art' }, art, el('span', { class: 'cw-bar' }, el('span', { style: `width:${percent.toFixed(1)}%` }))),
    el('span', { class: 'cw-text' },
      el('b', { class: 'cw-name', textContent: item.name }),
      el('small', { class: 'cw-sub', textContent: sub }),
      el('small', { class: 'cw-left', textContent: timeLeft(item.length - item.at) }))),
    el('button', {
      type: 'button',
      class: 'cw-remove',
      title: `Remove ${item.name} from Continue watching`,
      aria: { label: `Remove ${item.name} from Continue watching` },
      on: { click() { forgetPlace(item.key); } },
    }, el('span', { class: 'cw-x' }, icon('close', 14))));
}

/* Up Next: the laptop's home screen while nothing is playing. The MULTIGRID wordmark draws together
   (with its sound), glides up into a header, and rows fade in: Continue watching, your teams' games
   (tonight's, live, and last night's with highlights), new episodes today, and what's on now on your
   channels. Every row comes from data MULTIGRID already has; an empty row isn't shown. */
let homeAsked = 0;
let homeTimer = null;
let homeShownAt = 0;
const HERO_EVERY = 8000;
let heroItems = [];
let youtubeTab = 'all';
let heroAt = 0;
let heroTimer = null;
let heroHoldUntil = 0;
let heroKey = '';

/** A picture that only shows once it has loaded; YouTube's grey stand-in counts as missing.
    Fallbacks are tried in order, so a missing max-res trailer still gets a smaller picture. */
function homePicture(url, onFail, fallbacks = []) {
  const sources = [url, ...fallbacks].filter(Boolean);
  let at = 0;
  let done = false;
  const img = el('img', { src: sources[at], alt: '', decoding: 'async', referrerPolicy: 'no-referrer', loading: 'lazy' });
  const giveUp = () => {
    if (done) return;
    done = true;
    onFail?.(img);
  };
  const next = () => {
    if (done) return;
    if (at + 1 < sources.length) {
      at += 1;
      img.src = sources[at];
    } else {
      giveUp();
    }
  };
  img.addEventListener('error', next);
  const loaded = () => {
    if (img.naturalWidth <= 120) {
      next();
      return;
    }
    img.classList.add('is-in');
    img.removeEventListener('load', loaded);
  };
  img.addEventListener('load', loaded);
  return img;
}

/** A game's look: the two teams' colours, and both crests. */
function teamsArt(match, size) {
  const color = (side, fallback) => (/^#?[0-9a-f]{6}$/i.test(side.color || '') ? `#${String(side.color).replace('#', '')}` : fallback);
  return el('span', { class: 'teams-art', style: `--home:${color(match.home, '#2a2a30')};--away:${color(match.away, '#1c1c22')}` },
    crestOf(match.home, size), el('span', { class: 'teams-vs', textContent: match.sport === 'soccer/all' ? 'v' : '@' }), crestOf(match.away, size));
}

/** The billboard: the featured title's picture full width, with its name, details, story and Play. */
function showHero(item, { hold = false, refresh = false } = {}) {
  const hero = $('home')?.querySelector('.home-hero');
  if (!hero || !item) return;
  if (hold) heroHoldUntil = Date.now() + 15000;
  if (heroKey === item.key && !refresh) return;
  heroKey = item.key;
  const layer = el('div', { class: 'hero-layer' });
  if (item.layer) layer.append(item.layer());
  else if (item.match) layer.append(teamsArt(item.match, 150));
  else if (item.backdrop) layer.append(homePicture(item.backdrop, () => { layer.replaceChildren(item.art?.() ?? ''); layer.classList.add('is-soft'); }, item.backdropFallbacks));
  else { layer.append(item.art?.() ?? ''); layer.classList.add('is-soft'); }
  const layers = hero.querySelector('.hero-layers');
  layers.append(layer);
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('is-on')));
  // Older layers fade out under the new one, then go.
  [...layers.children].slice(0, -1).forEach((old) => setTimeout(() => old.remove(), 900));
  hero.classList.toggle('is-matchday', Boolean(item.matchday));
  hero.dataset.mdPhase = item.phase || '';
  const info = hero.querySelector('.hero-info');
  // A late picture or a score refresh updates the same banner quietly; only a new banner animates in.
  if (refresh) info.dataset.quiet = '1';
  else info.removeAttribute('data-quiet');
  const edition = homeEdition ? el('span', { class: 'hero-edition', textContent: homeEdition }) : null;
  if (item.render) {
    info.replaceChildren(...[edition, ...item.render()].filter(Boolean));
    return;
  }
  // null means the banner has no main button (Top 10 on Netflix without a trailer).
  const primaryLabel = item.playLabel === null ? '' : (item.playLabel || 'Play');
  const primaryIcon = primaryLabel.startsWith('Open') ? 'open' : primaryLabel.startsWith('Add') ? 'plus' : 'play';
  const buttons = [
    primaryLabel ? el('button', { type: 'button', class: 'hero-play', on: { click: () => item.play() } }, icon(primaryIcon, 16), el('span', { textContent: primaryLabel })) : null,
    item.link ? el('button', { type: 'button', class: 'hero-more', on: { click: () => openLink(item.link.url) } }, icon('open', 16), el('span', { textContent: item.link.label })) : null,
    item.add ? el('button', { type: 'button', class: 'hero-more', on: { click: () => item.add.run() } }, icon(item.add.label.startsWith('Open') ? 'open' : 'plus', 16), el('span', { textContent: item.add.label })) : null,
  ].filter(Boolean);
  info.replaceChildren(...[
    edition,
    el('span', { class: 'hero-label', textContent: item.label }),
    el('h2', { class: `hero-title${item.title.length > 40 ? ' is-long' : ''}`, textContent: item.title }),
    item.meta ? el('p', { class: 'hero-meta', textContent: item.meta }) : null,
    item.desc ? el('p', { class: 'hero-desc', textContent: item.desc }) : null,
    buttons.length ? el('div', { class: 'hero-buttons' }, ...buttons) : null,
  ].filter(Boolean));
}

function rotateHero() {
  clearTimeout(heroTimer);
  // While a card is being previewed, wake up when its hold ends instead of waiting for the
  // next eight-second slot, so the held Matchday card comes back promptly.
  const until = heroHoldUntil > Date.now() ? heroHoldUntil - Date.now() : HERO_EVERY;
  heroTimer = setTimeout(() => {
    if ($('home').hidden) return;
    if (Date.now() > heroHoldUntil && heroItems.length > 1) {
      heroAt = (heroAt + 1) % heroItems.length;
      showHero(heroItems[heroAt]);
    } else if (Date.now() > heroHoldUntil && heroItems.length === 1 && heroKey !== heroItems[0].key) {
      // Matchday holds the banner: after a card was previewed, it comes back.
      heroAt = 0;
      showHero(heroItems[0]);
    }
    rotateHero();
  }, Math.max(250, Math.min(HERO_EVERY, until)));
}

/** One card in a row. Hovering it makes it the billboard. */
function homeCard(item) {
  const art = el('span', { class: 'hcard-art' });
  // The badges stay when the picture changes (it can arrive late, or fail and fall back).
  const badges = [
    item.live ? el('span', { class: 'hcard-live', textContent: 'LIVE' }) : null,
    item.rank ? el('span', { class: 'hcard-rank', textContent: String(item.rank), aria: { hidden: 'true' } }) : null,
    Number.isFinite(item.progress) ? el('span', { class: 'hcard-bar' }, el('span', { style: `width:${Math.min(100, Math.max(2, item.progress)).toFixed(1)}%` })) : null,
  ].filter(Boolean);
  const show = (picture) => art.replaceChildren(picture, ...badges);
  const fill = () => {
    if (item.match) show(teamsArt(item.match, 54));
    else if (item.backdrop) show(homePicture(item.backdrop, () => show(item.art?.() ?? ''), item.backdropFallbacks));
    else show(item.art?.() ?? '');
  };
  fill();
  item.refresh = fill;
  // Continue watching cards: a small × on hover takes it off the list.
  const remove = item.forget ? el('button', {
    type: 'button', class: 'hcard-x', title: `Remove ${item.title} from ${item.forgetFrom || 'Continue watching'}`, aria: { label: `Remove ${item.title} from ${item.forgetFrom || 'Continue watching'}` },
    on: { click(event) { event.stopPropagation(); item.forget(); drawHome(); } },
  }, icon('close', 14)) : null;
  return el('li', { class: 'hcard' }, remove, el('button', {
    type: 'button', class: 'hcard-main', title: item.title,
    on: { click: () => item.play(), mouseenter: () => showHero(item, { hold: true }), focus: () => showHero(item, { hold: true }) },
  }, art, el('span', { class: 'hcard-text' }, el('b', { textContent: item.title }), item.cardMeta || item.meta ? el('small', { textContent: item.cardMeta || item.meta }) : null, item.scores ? scoreChip(item.scores) : null)));
}

const homeRow = (title, items, note = '') => (items.length ? el('section', { class: 'home-row' },
  el('h3', { class: 'home-title', textContent: title }),
  note ? el('p', { class: 'home-note', textContent: note }) : null,
  el('ul', { class: 'hrow' }, ...items.map(homeCard))) : null);

/** Fills in TVmaze's picture and story for an item once they arrive. */
function withArt(item, name) {
  artFor(name).then((art) => {
    if (!art) return;
    item.backdrop ||= art.backdrop;
    item.desc ||= art.summary;
    item.refresh?.();
    // Artwork arriving for the banner already on screen updates it in place, without a re-entry.
    if (heroKey === item.key) showHero(item, { refresh: true });
  });
  return item;
}

const youtubeViews = (views) => (Number(views) > 0 ? `${viewerCount(Number(views))} views` : '');

function youtubeCard(entry) {
  return {
    key: `yt:${entry.id}`,
    label: 'Trending on YouTube',
    title: entry.title,
    meta: [entry.channel, youtubeViews(entry.views)].filter(Boolean).join(' · '),
    cardMeta: entry.channel,
    backdrop: entry.thumbnail,
    playLabel: 'Play',
    play: () => playFromHome(`https://www.youtube.com/watch?v=${entry.id}`),
  };
}

/** One Home row with a category strip; changing a tab redraws only this row. */
function youtubeRow(categories) {
  const selected = categories.find((category) => category.id === youtubeTab)
    ?? categories.find((category) => category.id === 'all')
    ?? categories[0];
  youtubeTab = selected.id;
  const list = el('ul', { class: 'hrow' });
  const draw = (category) => {
    list.replaceChildren(...category.entries.slice(0, 12).map((entry) => homeCard(youtubeCard(entry))));
  };
  const tabs = el('div', { class: 'youtube-tabs', role: 'tablist', aria: { label: 'YouTube categories' } },
    ...categories.map((category) => el('button', {
      type: 'button', role: 'tab',
      class: `youtube-tab${category.id === selected.id ? ' is-on' : ''}`,
      aria: { selected: String(category.id === selected.id) },
      textContent: category.name,
      on: {
        click(event) {
          youtubeTab = category.id;
          for (const other of tabs.children) {
            const on = other === event.currentTarget;
            other.classList.toggle('is-on', on);
            other.setAttribute('aria-selected', String(on));
          }
          draw(category);
        },
      },
    })));
  draw(selected);
  return el('section', { class: 'home-row youtube-row' },
    el('h3', { class: 'home-title', textContent: 'Trending on YouTube' }), tabs, list);
}

function playFromHome(input, page = '') {
  homeOpen = false;
  addStream(input, { mode: 'add' }, '', page);
}

async function drawHome() {
  const home = $('home');
  const asked = ++homeAsked;
  const now = Date.now();
  const previewAt = previewClock();
  const preview = daypartPreview ? daypartFor(previewAt) : null;
  const weekend = [0, 6].includes(previewAt.getDay());
  const weather = preview?.id === 'morning' ? loadWeather(() => { if (daypartPreview) drawHome(); }) : null;
  homeEdition = preview
    ? `${preview.label} · ${previewAt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`
    : '';
  const favorites = listFavorites();
  const favoriteNamed = (input) => favorites.find((fav) => fav.input === input);
  const artOf = (item, source) => () => favoriteArt({ name: item.name, input: item.input, group: item.group ?? '', logo: item.logo ?? '', poster: item.poster ?? '' }, source);

  // Continue watching.
  const cont = listPlaces(12).map((place) => {
    const favorite = favoriteNamed(place.input);
    const source = parseSource(place.input);
    const name = favorite?.name ?? place.name;
    const item = {
      key: `c:${place.key}`, label: 'Continue watching', title: name,
      meta: [seriesProgress(place.input), timeLeft(place.length - place.at)].filter(Boolean).join(' · '),
      progress: (place.at / place.length) * 100,
      art: artOf({ ...favorite, name, input: place.input }, source),
      playLabel: 'Resume',
      forget: () => forgetPlace(place.key),
      play: () => (source.kind === 'audio' ? openPodcast(place.input, { title: place.name, from: place.from }) : playFromHome(place.input, place.page)),
    };
    if (source.kind === 'audio') {
      item.art = () => el('span', { class: 'title-card' }, el('span', { class: 'title-card-kind', textContent: place.from || 'Podcast' }), el('span', { class: 'title-card-name', textContent: name }));
      item.desc = place.from ? `An episode of ${place.from}` : '';
    }
    if (source.kind === 'youtube' && source.youtube?.id) {
      item.backdrop = `https://i.ytimg.com/vi/${encodeURIComponent(source.youtube.id)}/maxresdefault.jpg`;
      item.desc = place.from ? `From ${place.from}` : '';
      return item;
    }
    return source.kind === 'audio' ? item : withArt(item, name);
  });

  // Draw the frame at once; the rest fills in as it arrives.
  const paint = (rows, { quiet = false } = {}) => {
    if (asked !== homeAsked) return;
    const keep = home.querySelector('.home-hero');
    const hero = keep ?? el('div', { class: 'home-hero' }, el('div', { class: 'hero-layers' }), el('div', { class: 'hero-shade' }), el('div', { class: 'hero-info' }));
    // The rows live in their own scroll box. Replacing it on a refresh would otherwise jump
    // back to Continue watching, so carry the reader's scroll position across the redraw.
    const oldRows = home.querySelector('.home-rows');
    const scrollTop = oldRows?.scrollTop || 0;
    const rowsBox = el('div', { class: `home-rows${quiet ? ' is-quiet' : ''}` }, ...rows.filter(Boolean));
    home.replaceChildren(hero, rowsBox);
    if (scrollTop) rowsBox.scrollTop = scrollTop;
    // Nothing to show yet (a new device): the wordmark stays in the middle instead of leaving a blank screen.
    $('stage').classList.toggle('has-home', rows.some(Boolean));
  };
  // Only a fresh home gets the loading row; a periodic redraw must not flash a skeleton over real rows.
  const firstLoad = !home.querySelector('.home-rows');
  const layout = loadHomeLayout();
  const phoneEdition = onPhoneScreen() ? el('div', { class: 'home-edition-phone' },
    el('button', {
      type: 'button',
      class: `home-edition-switch${daypartPreview ? ' is-on' : ''}`,
      aria: { pressed: String(daypartPreview) },
      on: { click: () => setDaypartHome(!daypartPreview) },
    }, icon('today', 15), el('span', { textContent: daypartPreview ? 'Edition · On' : 'Edition · Off' }))) : null;
  // No provisional banner or row. A fresh home waits for the final order; a refresh keeps the
  // rows already on screen until the new ones are ready.
  if (firstLoad) paint([phoneEdition]);

  const [sections, , episodes, , , top, catalog, movieJob, showJob, picks, youtubeData, chartsData] = await Promise.all([
    loadTab(MATCH_TABS.find((tab) => tab.mine), now).catch(() => null),
    loadGuide().catch(() => false),
    episodesForFavorites().catch(() => []),
    loadHighlights().catch(() => null),
    loadMatchdayReactions().catch(() => null),
    loadJob('top10.json'),
    loadJob('catalog.json'),
    loadJob('movies.json'),
    loadJob('shows.json'),
    loadPicks().catch(() => null),
    loadYouTubeTrending().catch(() => null),
    loadJob('charts.json'),
  ]);
  if (asked !== homeAsked) return;
  // Matchday: today's game for your team, from the same schedules.
  if (sections) findMatchday(sections, now);
  if (mdPhase(now) !== 'off') {
    await loadMatchdayStories();
    md.broadcast = findMatchdayBroadcast() ?? md.broadcast;
    if (asked !== homeAsked) return;
  }

  // Your teams: live now, still to come today, and results from the last day and a half.
  const games = [];
  for (const { card } of sections ?? []) {
    for (const match of [card.last, card.live, ...(card.upcoming ?? [])]) {
      if (!match || games.some((game) => game.id === match.id)) continue;
      const today = dayKey(match.start) === dayKey(now);
      if (match.state === 'in' || (match.state === 'pre' && today) || (match.state === 'post' && now - match.start < 36 * 3600000)) games.push(match);
    }
  }
  games.sort((a, b) => ({ in: 0, pre: 1, post: 2 }[a.state] - { in: 0, pre: 1, post: 2 }[b.state]) || a.start - b.start);
  const teams = games.map((match) => {
    const channel = match.tv.length ? favoriteForChannels(match.tv) : null;
    const score = `${match.home.name} ${match.home.score}–${match.away.score} ${match.away.name}`;
    const when = match.state === 'in' ? `Live · ${shortClock(match.detail) || match.detail}` : match.state === 'pre' ? `Today ${clock(match.start)}` : `Final · ${dayLabel(match.start)}`;
    const highlights = match.state === 'post' && highlightsOf(match).length;
    return {
      key: `g:${match.id}`, match, live: match.state === 'in',
      label: match.state === 'post' ? 'Last result' : match.state === 'in' ? 'Live now' : 'Tonight',
      title: match.state === 'pre' ? gameName(match) : score,
      meta: [when, match.tv[0] ? `on ${channel?.name || match.tv[0]}` : ''].filter(Boolean).join(' · '),
      cardMeta: when,
      desc: match.venue || '',
      playLabel: highlights ? 'Watch highlights' : channel ? `Watch on ${channel.name}` : 'Box score',
      play: () => (highlights ? playHighlights(match) : channel ? playFromHome(channel.input) : openBoxScore(match)),
    };
  });

  // New today: your series with an episode out today.
  const fresh = episodes.filter(({ info }) => isNewToday(info, now)).map(({ item, info }) => {
    const nextToday = info.next && dayKey(info.next.at) === dayKey(now);
    const episode = nextToday ? info.next : info.last;
    return withArt({
      key: `n:${item.input}`, label: 'New today', title: item.name,
      meta: [episodeCode(episode), episode?.name, nextToday ? clock(info.next.at) : ''].filter(Boolean).join(' · '),
      art: artOf(item, parseSource(item.input)), play: () => playFromHome(item.input),
    }, item.name);
  });

  // On now: your channels with a show on right now, its own picture when TVmaze knows it.
  const onNow = favorites.map((item) => ({ item, listing: nowAndNext(item.name, parseSource(item.input)) }))
    .filter(({ listing }) => listing?.current).slice(0, 16)
    .map(({ item, listing }) => withArt({
      key: `o:${item.input}`, label: `On now · ${item.name}`, title: listing.current.title,
      meta: `${item.name} · until ${clock(listing.current.end)} · ${durationText(minutesLeft(listing.current))} left`,
      cardMeta: item.name,
      desc: listing.current.about || '',
      progress: progressOf(listing.current) * 100,
      live: Boolean(listing.current.live),
      art: artOf(item, parseSource(item.input)), playLabel: `Watch ${item.name}`, play: () => playFromHome(item.input),
    }, listing.current.title));

  // What Canada is watching: Netflix's Top 10, and the most popular titles on every service.
  const charts = topCharts(top);
  const chartRow = (id, label) => (charts.find((chart) => chart.id === id)?.entries ?? []).map((entry) => {
    const netflix = id === 'netflix';
    const add = homeAddAction({ title: entry.title, year: entry.year, kind: entry.kind, favorites });
    const trailer = entry.trailer;
    const item = {
      key: `t:${id}:${entry.rank}:${entry.title}`, label: `#${entry.rank} · ${label}`, title: entry.title, rank: entry.rank,
      kind: entry.kind || '', year: entry.year || 0,
      meta: [topLine(entry), scoreLine(entry)].filter(Boolean).join(' · '),
      cardMeta: topLine(entry, { withService: !netflix }) || entry.service,
      scores: entry,
      desc: entry.desc,
      backdrop: entry.image,
      art: () => el('span', { class: 'title-card' }, el('span', { class: 'title-card-kind', textContent: entry.service || label }), el('span', { class: 'title-card-name', textContent: entry.title })),
      // Both chart rows stay in MULTIGRID: the second button adds the title, not a streaming-site link.
      playLabel: trailer ? 'Play trailer' : add.label,
      add: trailer ? add : null,
      play: trailer ? () => playFromHome(`https://www.youtube.com/watch?v=${trailer}`) : add.run,
    };
    return withArt(item, entry.title);
  });
  const netflixTop = chartRow('netflix', 'Top 10 on Netflix');
  const trendingTop = chartRow('trending', 'Trending in Canada');

  // Trending trailers: this week's film and series trailers, played in a tile.
  const trailerWhen = (date) => {
    const at = Date.parse(`${date}T12:00:00`);
    if (!Number.isFinite(at)) return '';
    return `${at <= now ? 'Released' : 'Releases'} ${monthDay.format(new Date(at))}`;
  };
  const trailerCard = (title, trailer, meta, key) => {
    const base = `https://i.ytimg.com/vi/${encodeURIComponent(trailer)}`;
    return withArt({
      key, label: 'Trailer', title, meta, cardMeta: meta,
      backdrop: `${base}/maxresdefault.jpg`,
      backdropFallbacks: [`${base}/sddefault.jpg`, `${base}/hqdefault.jpg`, `${base}/mqdefault.jpg`],
      art: () => el('span', { class: 'title-card' }, el('span', { class: 'title-card-kind', textContent: 'Trailer' }), el('span', { class: 'title-card-name', textContent: title })),
      playLabel: 'Play trailer',
      play: () => playFromHome(`https://www.youtube.com/watch?v=${trailer}`),
    }, title);
  };
  const trailerTop = [
    ...(movieJob?.items ?? []).filter((movie) => /^[\w-]{11}$/.test(movie.trailer || '')).map((movie) => ({
      date: Date.parse(`${movie.date}T12:00:00`) || 0,
      item: trailerCard(movie.title, movie.trailer, [movie.kind === 'cinema' ? 'In cinemas' : movie.service || 'Streaming', trailerWhen(movie.date)].filter(Boolean).join(' · '), `tr:movie:${movie.trailer}`),
    })),
    ...(showJob?.items ?? []).filter((show) => /^[\w-]{11}$/.test(show.trailer || '')).map((show) => ({
      date: Date.parse(`${show.date}T12:00:00`) || 0,
      item: trailerCard(show.name, show.trailer, [show.service, show.season ? `Season ${show.season}` : 'New series', trailerWhen(show.date)].filter(Boolean).join(' · '), `tr:show:${show.trailer}`),
    })),
  ].sort((a, b) => a.date - b.date).slice(0, 16).map(({ item }) => item);

  // The Multigrid Ten: local taste, the public catalogue, and Atlantic as the way in.
  const catalogTitles = Array.isArray(catalog?.titles) ? catalog.titles : [];
  // The Ten's taste: favourites, part-watched and finished titles matched against the whole pool (classics
  // included, so more favourites count), plus Pick One's choices and Seen it marks (they sync).
  const tenTaste = catalogFresh(catalog?.updated) ? (() => {
    const base = tasteOf({ favorites, places: allPlaces(), watched: watchedTitles(), catalog: [...catalogTitles, ...(catalog?.classics ?? [])] });
    const picked = pickTaste();
    if (!picked.picks.length && !picked.seen.length) return base;
    const weights = genreWeights(picked, poolOf(catalog), base.weights);
    const basis = Object.entries(weights).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]).map(([genre]) => genre);
    return { ...base, weights, basis, hasTaste: basis.length > 0, seen: new Set([...base.seen, ...picked.seen]) };
  })() : null;
  const tenEntries = tenTaste ? rankForYou({ catalog: catalogTitles, taste: tenTaste, limit: 10, now }) : [];
  const trailerByTitle = new Map(charts.flatMap((chart) => chart.entries)
    .filter((entry) => entry.trailer)
    .map((entry) => [titleKey(entry.title), entry.trailer]));
  const tenTop = tenEntries.map((entry) => {
    const trailer = trailerByTitle.get(titleKey(entry.title)) || '';
    const add = homeAddAction({ title: entry.title, year: entry.year, kind: entry.kind, favorites });
    const sub = [entry.year || '', entry.kind === 'film' ? 'Film' : 'Series', (entry.genres || []).slice(0, 2).join(' · ')].filter(Boolean).join(' · ');
    return {
      key: `x:${entry.rank}:${entry.title}`,
      label: 'The Multigrid Ten',
      title: entry.title,
      kind: entry.kind,
      year: entry.year || 0,
      rank: entry.rank,
      meta: [sub, scoreLine(entry)].filter(Boolean).join(' · '),
      cardMeta: sub,
      scores: entry,
      desc: entry.desc,
      backdrop: entry.image,
      art: () => el('span', { class: 'title-card' }, el('span', { class: 'title-card-kind', textContent: entry.kind === 'film' ? 'Film' : 'Series' }), el('span', { class: 'title-card-name', textContent: entry.title })),
      playLabel: trailer ? 'Play trailer' : add.label,
      add: trailer ? add : null,
      play: trailer ? () => playFromHome(`https://www.youtube.com/watch?v=${trailer}`) : add.run,
    };
  });
  const tenNote = tenTop.length
    ? (tenTaste?.hasTaste ? `Because you finish ${basisText(tenTaste.basis)}` : 'Popular and well rated')
    : '';

  // IMDb and Rotten Tomatoes: one Home row per category, directly under Trending in Canada.
  const pickLists = new Map((Array.isArray(picks?.lists) ? picks.lists : [])
    .filter((list) => list && typeof list.id === 'string' && Array.isArray(list.entries) && list.entries.length)
    .map((list) => [list.id, list]));
  const pickRow = (id) => {
    const list = pickLists.get(id);
    if (!list) return [];
    return list.entries
      .filter((entry) => entry && typeof entry.title === 'string' && (entry.kind === 'film' || entry.kind === 'show'))
      .map((entry) => {
        const add = homeAddAction({ title: entry.title, year: entry.year, kind: entry.kind, favorites });
        const trailer = /^[\w-]{11}$/.test(entry.trailer || '') ? entry.trailer : '';
        const item = {
          key: `p:${list.id}:${entry.rank}:${entry.title}`,
          label: list.name,
          title: entry.title,
          kind: entry.kind,
          year: entry.year || 0,
          rank: entry.rank,
          scores: entry,
          backdrop: entry.image || '',
          desc: entry.desc || '',
          meta: [entry.year || '', entry.kind === 'film' ? 'Film' : 'Series', list.source].filter(Boolean).join(' · '),
          cardMeta: [entry.year || '', list.source].filter(Boolean).join(' · '),
          playLabel: trailer ? 'Play trailer' : add.label,
          add: trailer ? add : null,
          play: trailer ? () => playFromHome(`https://www.youtube.com/watch?v=${trailer}`) : add.run,
          art: () => el('span', { class: 'title-card' },
            el('span', { class: 'title-card-kind', textContent: list.source }),
            el('span', { class: 'title-card-name', textContent: entry.title })),
        };
        return item;
      });
  };
  const pickRows = Object.fromEntries(PICK_ROW_IDS.map((id) => [id, pickRow(id)]));

  const youtubeCategories = (Array.isArray(youtubeData?.categories) ? youtubeData.categories : [])
    .filter((category) => category && typeof category.id === 'string' && typeof category.name === 'string'
      && Array.isArray(category.entries) && category.entries.length);
  const youtubeSection = youtubeCategories.length ? youtubeRow(youtubeCategories) : null;
  const youtubeTop = (youtubeCategories.find((category) => category.id === 'all')?.entries
    ?? youtubeCategories[0]?.entries ?? []).slice(0, 3).map(youtubeCard);
  const homeCharts = chartsView(chartsData);
  const chartsSection = homeCharts
    ? el('section', { class: 'home-row home-charts' },
      el('h3', { class: 'home-title', textContent: 'Charts' }), homeCharts)
    : null;

  const matchday = matchdayHome(now);
  const matchdayRow = matchday.row ? homeRow(matchday.row.title, matchday.row.items) : null;
  matchdayRow?.classList.add('is-matchday');
  md.drawnData = Boolean(md.data);
  // The owner's order and choice of rows (Edit home); Matchday leads until its post-match hold ends.
  const rowItems = { continue: cont, newmusic: newReleaseCards(), newvideos: newVideoCards(), recent: recentGridItems(), teams, fresh, onnow: onNow, ten: tenTop, netflix: netflixTop, trending: trendingTop, trailers: trailerTop, ...pickRows };
  const visibleRows = layout.rows.filter((row) => row.on);
  let previewRows = preview?.rows;
  if (preview?.id === 'morning' && weekend) previewRows = ['teams', 'fresh', 'continue', 'onnow', 'ten', 'netflix', 'trending', 'recent'];
  if (preview?.id === 'prime' && fresh.length) previewRows = ['teams', 'onnow', 'fresh', 'ten', 'netflix', 'trending', 'continue', 'recent'];
  const orderedRows = preview ? daypartOrder({ ...preview, rows: previewRows }, visibleRows) : visibleRows;
  const rowElements = new Map(orderedRows.map((row) => [
    row.id,
    row.id === 'ten' ? withPickOne(homeRow(row.title, tenTop, tenNote))
      : row.id === 'youtube' ? youtubeSection
        // Daypart home leaves Charts out, as before it was a row.
        : row.id === 'charts' ? (preview ? null : chartsSection)
          : homeRow(row.title, rowItems[row.id] ?? []),
  ]));
  // Only rows with something to show count for the Matchday drop position. An empty/hidden
  // Trending row must not leave the Reaction row above the real bottom rows.
  const shownRowIds = orderedRows.filter((row) => rowElements.get(row.id)).map((row) => row.id);
  const finalRows = homeRowOrder(shownRowIds, {
    matchday: Boolean(matchdayRow),
    phase: matchday.phase,
    hold: matchday.hold,
  }).map((id) => (id === 'matchday' ? matchdayRow : rowElements.get(id))).filter(Boolean);
  paint([phoneEdition, matchday.strip, ...finalRows, preview ? null : editHomeButton()], { quiet: !firstLoad });
  // The billboard cycles through what matters most right now. On match day the game leads it, and
  // from the build-up until full time it holds it. The preview uses the edition's order even when
  // the owner has that part switched off, so the time-aware shape can be judged.
  const groups = {
    teamsLive: teams.filter((game) => game.match.state !== 'post'),
    continue: cont.slice(0, 3),
    fresh: fresh.slice(0, 2),
    teamsPost: teams.filter((game) => game.match.state === 'post'),
    onnow: onNow.slice(0, 3),
    ten: tenTop.slice(0, 3),
    netflix: netflixTop.slice(0, 3),
    trending: trendingTop.slice(0, 3),
    ...Object.fromEntries(PICK_ROW_IDS.map((id) => [id, (pickRows[id] ?? []).slice(0, 3)])),
    youtube: youtubeTop,
  };
  const rowForGroup = { teamsLive: 'teams', teamsPost: 'teams' };
  const visibleRowIds = new Set(orderedRows.map((row) => row.id));
  let heroOrder = preview ? [...preview.hero] : ['teamsLive', 'continue', 'fresh', 'teamsPost', 'onnow', 'ten', 'netflix', 'trending', ...PICK_ROW_IDS, 'youtube'];
  if (preview?.id === 'prime' && fresh.length) heroOrder = ['teamsLive', 'onnow', 'fresh', 'ten', 'netflix', 'trending', ...PICK_ROW_IDS, 'youtube', 'continue', 'teamsPost'];
  let rotation = heroOrder.flatMap((id) => {
    const rowId = rowForGroup[id] ?? id;
    if (!visibleRowIds.has(rowId) || (!preview && !bannerShows(layout, rowId))) return [];
    return groups[id] ?? [];
  });
  // The first card is the edition's lead: Morning brief, On now, Tonight or After hours.
  let lead = null;
  let leadSource = null;
  if (preview) {
    let label = '';
    if (preview.id === 'morning') {
      leadSource = groups.teamsLive[0] ?? groups.fresh[0] ?? groups.continue[0] ?? groups.onnow[0] ?? null;
      label = 'Morning brief';
    } else if (preview.id === 'afternoon') {
      leadSource = groups.teamsLive[0] ?? groups.onnow[0] ?? groups.continue[0] ?? groups.fresh[0] ?? null;
      label = groups.teamsLive[0]?.live || groups.onnow[0] ? 'On now' : 'This afternoon';
    } else if (preview.id === 'prime') {
      leadSource = groups.teamsLive[0] ?? groups.onnow[0] ?? (fresh.length ? groups.fresh[0] : null) ?? groups.ten[0] ?? null;
      label = groups.teamsLive[0]?.live ? 'Live now' : groups.onnow[0] ? 'On now' : 'Tonight';
    } else {
      leadSource = groups.continue[0] ?? groups.ten[0] ?? groups.netflix[0] ?? groups.trending[0] ?? null;
      label = 'After hours';
    }
    if (leadSource) {
      const weatherKey = preview.id === 'morning' && weather ? 'w' : 'n';
      lead = { ...leadSource, key: `d:${preview.id}:${weatherKey}:${leadSource.key}`, label };
      if (preview.id === 'morning' && weather) {
        const rain = weather.rain >= 30 ? ` · ${weather.rain}% rain` : '';
        lead.meta = [`${weather.temp}° · ${weatherWords(weather.code)}${rain}`, lead.meta].filter(Boolean).join(' · ');
      }
    }
  }
  if (matchday.hero) {
    rotation = rotation.filter((item) => item.match?.id !== matchday.hero.match.id);
    if (leadSource?.match?.id === matchday.hero.match.id) lead = null;
  }
  if (leadSource) rotation = rotation.filter((item) => item.key !== leadSource.key);
  if (lead) rotation = [lead, ...rotation];
  heroItems = matchday.hold ? [matchday.hero] : matchday.hero ? [matchday.hero, ...rotation] : rotation;
  const firstHero = heroItems[0];
  const leadChanged = preview ? heroKey !== firstHero?.key : (!heroKey || !heroItems.some((item) => item.key === heroKey));
  if (heroItems.length && leadChanged) { heroAt = 0; heroKey = ''; showHero(firstHero); }
  rotateHero();
}

/* Edit home: the owner moves rows up or down, hides them, and picks what the banner shows. Each
   change shows on the home screen behind the panel at once; Undo steps back, Reset starts over. */
let editHomeUndo = null;

function editHomeButton() {
  return el('div', { class: 'home-edit' }, el('button', { type: 'button', class: 'home-edit-button', on: { click: openEditHome } }, 'Edit home'));
}

function editHomeChange(change) {
  const before = loadHomeLayout();
  saveHomeLayout(change(before));
  editHomeUndo = before;
  drawEditHome();
  drawHome();
}

function openEditHome() {
  let box = document.getElementById('edit-home-box');
  if (!box) {
    box = el('dialog', { id: 'edit-home-box', class: 'dialog tidy-box edit-home-box', aria: { label: 'Edit home' } });
    box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
    document.body.append(box);
  }
  editHomeUndo = null;
  drawEditHome();
  openDialog(box);
}

function drawEditHome() {
  const box = document.getElementById('edit-home-box');
  if (!box) return;
  const layout = loadHomeLayout();
  const scroll = box.querySelector('.tidy-body')?.scrollTop ?? 0;
  const toggle = (label, on, flip, disabled = false) => el('button', {
    type: 'button', role: 'switch', class: `eh-switch${on ? ' is-on' : ''}`, disabled, aria: { checked: String(on), label }, on: { click: flip },
  }, el('span', { class: 'eh-knob' }));
  const rows = el('ul', { class: 'tidy-list eh-list' }, ...layout.rows.map((row, at) => el('li', { class: `tidy-row eh-row${row.on ? '' : ' is-off'}` },
    el('span', { class: 'tidy-name' }, el('b', { textContent: row.title })),
    el('button', { type: 'button', class: 'eh-move', disabled: at === 0, title: 'Move up', aria: { label: `Move ${row.title} up` }, on: { click: () => editHomeChange((now) => moveHomeRow(now, row.id, -1)) } }, '↑'),
    el('button', { type: 'button', class: 'eh-move', disabled: at === layout.rows.length - 1, title: 'Move down', aria: { label: `Move ${row.title} down` }, on: { click: () => editHomeChange((now) => moveHomeRow(now, row.id, 1)) } }, '↓'),
    toggle(`Show ${row.title}`, row.on, () => editHomeChange((now) => setRow(now, row.id, !row.on))))));
  const banner = el('ul', { class: 'tidy-list eh-list' }, ...BANNER_PARTS.map((part) => {
    const rowOn = layout.rows.some((row) => row.id === part.id && row.on);
    return el('li', { class: `tidy-row eh-row${rowOn ? '' : ' is-off'}` },
      el('span', { class: 'tidy-name' }, el('b', { textContent: part.label }), rowOn ? null : el('small', { textContent: 'Its row is hidden' })),
      toggle(`Banner: ${part.label}`, bannerShows(layout, part.id), () => editHomeChange((now) => setBanner(now, part.id, !now.banner[part.id])), !rowOn));
  }));
  const section = (title, note, ...body) => el('section', { class: 'tidy-section' }, el('h3', { class: 'tidy-title', textContent: title }), el('p', { class: 'tidy-note', textContent: note }), ...body);
  const body = el('div', { class: 'tidy-body' },
    section('Rows', 'Their order on the home screen. On match day, Matchday always comes first.', rows),
    section('Banner', 'What the big picture at the top cycles through.', banner),
    el('div', { class: 'eh-foot' }, el('button', { type: 'button', class: 'tidy-act is-quiet', on: { click: () => editHomeChange(() => homeLayout(null)) } }, 'Reset to standard')));
  const undo = editHomeUndo ? el('div', { class: 'tidy-undo' }, el('span', { textContent: 'Home changed.' }), el('button', { type: 'button', class: 'tidy-act', on: { click() {
    saveHomeLayout(editHomeUndo);
    editHomeUndo = null;
    drawEditHome();
    drawHome();
  } } }, 'Undo')) : null;
  box.replaceChildren(...[el('div', { class: 'ch-head' }, el('h2', { textContent: 'Edit home' }), iconButton('close', 'Close', () => box.close())), undo, body].filter(Boolean));
  body.scrollTop = scroll;
}

/** Shows or hides the home screen with the empty wall (laptop only). */
function syncHome(show) {
  const home = $('home');
  clearTimeout(homeTimer);
  // The Vertical Room steps aside with the wall while Home shows, and comes back as it was (notes/plans/vertical-room.md).
  const room = $('live-room');
  if (room) {
    const was = room.classList.contains('is-under-home');
    room.classList.toggle('is-under-home', Boolean(show));
    document.body.classList.toggle('has-live-room', Boolean(liveWs) && !show);
    if (was && !show && liveWs) requestAnimationFrame(() => { sizeLivePanel(); liveGrid.fit(); grid.fit(); });
  }
  if (!show) {
    home.hidden = true;
    $('stage').classList.remove('has-home');
    homeAsked++;
    heroKey = '';
    clearTimeout(heroTimer);
    return;
  }
  const fresh = home.hidden;
  home.hidden = false;
  if (!home.dataset.scrollWatch) {
    home.dataset.scrollWatch = '1';
    home.addEventListener('scroll', () => $('stage').classList.toggle('is-scrolled', home.scrollTop > 40), { passive: true });
  }
  if (fresh) {
    homeShownAt = Date.now();
    // Keep the last rows on a re-open; a cold home has nothing to keep and waits for the final order.
    if (home.querySelector('.home-rows')) $('stage').classList.add('has-home');
    else home.replaceChildren();
    // The rows come in as the wordmark settles (its animation runs 1.6 s).
    homeTimer = setTimeout(() => drawHome(), 1500);
  }
  // Kept current while it's open: the On now bars, a game going live.
  const tick = () => { homeTimer = setTimeout(() => { if (!home.hidden) { drawHome(); tick(); } }, 60000); };
  if (!fresh) tick(); else setTimeout(tick, 1600);
}

/** The row at the top of Add stream with everything part-watched, newest first. */
function renderContinue(force = true) {
  const holder = $('source-continue');
  const items = listPlaces(10);
  // A playing video saves its place every 10 seconds, so redraw only when what's shown changes.
  const shown = items.map((item) => `${item.key}:${timeLeft(item.length - item.at)}`).join('|');
  if (!force && holder.dataset.shown === shown) return;
  holder.dataset.shown = shown;
  holder.hidden = items.length === 0;
  if (!items.length) {
    holder.replaceChildren();
    return;
  }
  holder.replaceChildren(
    el('h3', { class: 'addp-label', textContent: 'Continue watching' }),
    el('ul', { class: 'cw-row' }, ...items.map(continueCard)));
}
onPlacesChange(() => { if ($('source-dialog').open) renderContinue(false); });

/** "S2 E8 · 34 min in" for a series you've started, from its saved episode and place, or ''. */
function seriesProgress(input) {
  const place = embedPlace(input);
  if (!place) return '';
  const episode = episodeOf(episodePage(input, place.page) || parseSource(input).url || '');
  const minutes = Math.floor(place.at / 60);
  return [episode ? `S${episode.season} E${episode.episode}` : '', minutes >= 1 ? `${minutes} min in` : ''].filter(Boolean).join(' · ');
}

/* Scores: IMDb ratings from scores/ (a weekly job builds it from IMDb's own files) for any film or
   show, and Rotten Tomatoes where the Top 10 job has it. Pieces are fetched once per visit. */
const scoreShards = new Map();
function scoreShard(key) {
  if (!scoreShards.has(key)) scoreShards.set(key, fetch(`scores/${key}.json`).then((answer) => (answer.ok ? answer.json() : [])).catch(() => []));
  return scoreShards.get(key);
}
/** A favorite's or file's name as a title: "Dune (2021)" → { title: "Dune", year: 2021 }. */
function titleOf(name) {
  const text = String(name || '').trim();
  const year = Number(text.match(/\((\d{4})\)\s*$/)?.[1] || text.match(/\b(19\d{2}|20\d{2})\s*$/)?.[1] || 0);
  return { title: text.replace(/\s*\(\d{4}\)\s*$/, '').replace(/\s+(19\d{2}|20\d{2})\s*$/, '').replace(/\s*[-·:]\s*season \d+.*$/i, '').trim(), year };
}
async function imdbScore(name, { year = 0, kind = '' } = {}) {
  const parsed = titleOf(name);
  if (!parsed.title) return null;
  return findScore(await scoreShard(shardKey(parsed.title)), parsed.title, { year: year || parsed.year, kind });
}
/** Rotten Tomatoes (and IMDb) for a title in this week's Top 10 data, if it's there. */
var lastTop10 = null; // eslint-disable-line no-var
function topScoresFor(title) {
  const want = String(title || '').toLowerCase().trim();
  for (const chart of topCharts(lastTop10)) {
    const entry = chart.entries.find((item) => item.title.toLowerCase() === want);
    if (entry) return { imdb: entry.imdb, rt: entry.rt, fresh: entry.fresh };
  }
  return {};
}
/** The score mark: the IMDb logo with the rating, and Rotten Tomatoes when known. */
function scoreChip({ imdb = null, rt = null, fresh = false } = {}) {
  if (!imdb && !Number.isFinite(rt)) return null;
  return el('span', { class: 'score', title: [imdb ? `IMDb ${Number(imdb).toFixed(1)}/10` : '', Number.isFinite(rt) ? `Rotten Tomatoes ${rt}%${fresh ? ' · Certified Fresh' : ''}` : ''].filter(Boolean).join(' · ') },
    imdb ? el('span', { class: 'score-imdb' }, el('b', { textContent: 'IMDb' }), el('span', { textContent: Number(imdb).toFixed(1) })) : null,
    Number.isFinite(rt) ? el('span', { class: `score-rt${rt >= 60 ? ' is-fresh' : ''}` }, el('i', { aria: { hidden: 'true' } }), el('span', { textContent: `${rt}%` })) : null);
}
/** Adds the score mark to an element once it's known (nothing if the title has no score). */
function attachScore(into, name, options = {}, known = {}) {
  imdbScore(name, options).then((found) => {
    const chip = scoreChip({ imdb: known.imdb ?? found?.rating ?? null, rt: known.rt ?? topScoresFor(name).rt ?? null, fresh: known.fresh });
    if (chip && into.isConnected !== false) into.append(chip);
  });
}
/** Favorites that are films or shows: anything in a series/films folder, or a series page. */
function isTitleFavorite(item, source) {
  return isSeriesFolder(item.group || '') || /\b(movies?|films?|cinema)\b/i.test(item.group || '') || Boolean(episodeOf(source?.url || ''));
}

function musicArtistRow(group, getTarget) {
  const { channel, albums } = group;
  return el('li', { class: 'saved-row music-artist-row' },
    el('button', {
      type: 'button', class: 'saved-open', title: `Open ${channel.name}`,
      on: { click: () => openMusicArtist(group, { getTarget }) },
    },
    el('b', { textContent: channel.name }),
    el('small', { textContent: `Artist · Channel + ${musicCountText(group)}` })));
}

function musicArtistCard(group, holder) {
  const { channel, albums } = group;
  return el('li', { class: 'fcard is-music-artist' },
    el('button', {
      type: 'button', class: 'fcard-main', title: `Open ${channel.name}`,
      on: { click: () => openMusicArtist(group, holder) },
    },
    favoriteArt(channel, parseSource(channel.input), true),
    el('span', { class: 'fcard-text' },
      el('b', { textContent: channel.name, title: channel.name }),
      el('small', {},
        el('span', { class: 'fcard-kind', textContent: 'Artist' }),
        el('span', { class: 'fcard-now', textContent: `Channel + ${musicCountText(group)}` })))));
}

/** The artist page inside Add stream: the channel and its album playlists. */
function openMusicArtist(group, holder) {
  const { channel, albums } = group;
  const box = el('dialog', { class: 'dialog music-artist-box', aria: { label: channel.name } });
  const close = () => box.close();
  const play = (item) => {
    const target = holder.getTarget();
    if ($('source-dialog').open) $('source-dialog').close();
    box.close();
    addStream(item.input, target);
  };
  const row = (item, note, album = false) => {
    const source = parseSource(item.input);
    return el('li', {},
      el('button', {
        type: 'button', class: 'music-artist-pick', title: `Play ${item.name}`,
        on: { click: () => play(item) },
      },
      album
        ? (item.poster
          ? el('span', { class: 'music-artist-art is-cover' }, el('img', { src: item.poster, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }))
          : el('span', { class: 'music-artist-art' }, icon('music', 20)))
        : favoriteArt(item, source, true),
      el('span', { class: 'music-artist-text' },
        el('b', { textContent: item.name }),
        el('small', { textContent: note })),
      icon('play', 16)));
  };
  box.append(...[
    el('div', { class: 'music-artist-head' },
      el('h2', { textContent: channel.name }),
      iconButton('close', 'Close', close)),
    el('div', { class: 'music-artist-hero' },
      favoriteArt(channel, parseSource(channel.input), true),
      el('div', {},
        el('span', { textContent: 'Artist' }),
        el('small', { textContent: musicCountText(group) }))),
    el('section', { class: 'music-artist-section' },
      el('h3', { textContent: 'Channel' }),
      el('ul', {}, row(channel, 'Channel · newest uploads'))),
    albums.length ? el('section', { class: 'music-artist-section' },
      el('h3', { textContent: 'Albums' }),
      el('ul', {}, ...albums.map((album) => row(album, 'Album playlist', true)))) : null,
    group.singles?.length ? el('section', { class: 'music-artist-section' },
      el('h3', { textContent: 'Singles' }),
      el('ul', {}, ...group.singles.map((single) => row({ ...single, name: musicAlbumTitle(channel.name, single.name) }, 'Single', true)))) : null,
    onScreenSection(group),
    onStageSection(group),
  ].filter(Boolean));
  box.addEventListener('close', () => box.remove());
  document.body.append(box);
  openDialog(box);
}

function favoriteCard(item, holder, { plain = false } = {}) {
  const source = parseSource(item.input);
  const card = el('li', { class: 'fcard' });
  const listing = nowAndNext(item.name, source);
  const nowText = listing ? (listing.current ? listing.current.title : `${clock(listing.next.start)} ${listing.next.title}`) : '';
  const closeMenu = () => card.querySelector('.fcard-menu')?.remove();
  const menu = () => {
    closeMenu();
    const box = el('div', { class: 'fcard-menu' });
    const action = (name, label, cls, onClick) => {
      const button = iconButton(name, label, onClick);
      if (cls) button.classList.add(cls);
      return button;
    };
    const pinned = isDockPinned(loadDock(), item.input);
    const normal = () => box.replaceChildren(...[
      el('span', { class: 'fcard-ask', textContent: item.name }),
      action('pencil', `Edit ${item.name}`, '', () => { closeMenu(); editFavorite(item.input, item.name, card); }),
      onPhoneScreen() ? null : action('saved', pinned ? `Unpin ${item.name} from the Dock` : `Pin ${item.name} to the Dock`, pinned ? 'is-on' : '', () => { closeMenu(); setDockPin(item); }),
      action('trash', `Remove ${item.name}`, 'is-danger', confirm),
      action('close', 'Cancel', 'is-quiet', closeMenu),
    ].filter(Boolean));
    const confirm = () => box.replaceChildren(
      el('span', { class: 'fcard-ask', textContent: 'Remove?' }),
      el('button', { type: 'button', class: 'is-danger is-word', textContent: 'Remove', on: { click() { removeFavorite(item.input); refreshFavorites(); } } }),
      action('close', 'Keep', 'is-quiet', normal));
    normal();
    card.append(box);
    box.querySelector('button')?.focus();
  };
  card.append(
    el('button', {
      type: 'button',
      class: 'fcard-main',
      title: `Add ${item.name}`,
      on: {
        click() {
          const target = holder.getTarget();
          if ($('source-dialog').open) $('source-dialog').close();
          addStream(item.input, target);
        },
      },
    },
    favoriteArt(item, source, true),
    el('span', { class: 'fcard-text' },
      el('b', { textContent: item.name, title: item.name }),
      (() => {
        // A plain website gets no label: it says nothing about the favorite.
        const kind = kindName(item, source);
        const label = kind === 'Website' ? '' : kind;
        if (!label && !nowText) return null;
        return el('small', {},
          label ? el('span', { class: 'fcard-kind', textContent: label }) : null,
          nowText ? el('span', { class: 'fcard-now', textContent: nowText, title: nowText }) : null);
      })())),
    ...(plain ? [] : [el('button', { type: 'button', class: 'fcard-more', title: `More for ${item.name}`, aria: { label: `More for ${item.name}` }, on: { click: menu } }, icon('more', 16))]));
  if (isTitleFavorite(item, source)) {
    const line = el('small', { class: 'fcard-score' });
    card.querySelector('.fcard-text')?.append(line);
    attachScore(line, item.name, { kind: /\b(movies?|films?)\b/i.test(item.group || '') ? 'film' : '' });
  }
  if (source.kind === 'twitch' && source.twitch?.type === 'channel') {
    const line = el('small', { class: 'fcard-twitch' });
    card.querySelector('.fcard-text')?.append(line);
    twitchStatus(source.twitch.id).then((status) => {
      if (!status || (!card.isConnected && !card.parentNode)) return;
      if (status.live) {
        line.replaceChildren(
          liveTag(),
          el('span', {
            class: 'fcard-twitch-text',
            textContent: [status.game, status.viewers ? `${viewerCount(status.viewers)} watching` : ''].filter(Boolean).join(' · ') || 'Live now',
          }));
        line.title = status.title || '';
      } else {
        line.replaceChildren(el('span', { class: 'live-badge is-small is-offline', textContent: 'Offline' }));
      }
    });
  }
  if (source.kind === 'tiktoklive') {
    const status = liveStatusFor(item.input);
    if (status) {
      const line = el('small', { class: 'fcard-twitch fcard-live' });
      if (status.live) {
        line.append(liveTag(), el('span', {
          class: 'fcard-twitch-text',
          textContent: status.viewers ? `${viewerCount(status.viewers)} watching` : 'Live now',
        }));
        line.title = status.title || '';
      } else {
        line.append(el('span', { class: 'live-badge is-small is-offline', textContent: 'Offline' }));
      }
      card.querySelector('.fcard-text')?.append(line);
    }
  }
  if (isSeriesFolder(item.group)) {
    // Where you're up to: "S2 E8 · 34 min in".
    const progress = seriesProgress(item.input);
    if (progress) card.querySelector('.fcard-text')?.append(el('small', { class: 'fcard-progress', textContent: progress }));
    // When the next episode airs, and a badge on the day one comes out.
    episodeFor(item.name).then((info) => {
      if (!info || !card.isConnected && !card.parentNode) return;
      const today = isNewToday(info);
      const text = info.next ? `New episode ${shortDay(info.next.at)} ${clock(info.next.at)}` : '';
      if (!text && !today) return;
      card.querySelector('.fcard-text')?.append(el('small', { class: 'fcard-episode' },
        today ? el('span', { class: 'fcard-new', textContent: 'NEW TODAY' }) : null,
        text ? el('span', { textContent: text }) : null));
    });
  }
  return card;
}

function addSearchBox(holder) {
  if (holder.addSearch) return holder.addSearch;
  const input = el('input', {
    type: 'search', placeholder: 'Search favorites', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, enterKeyHint: 'search', aria: { label: 'Search favorites' },
  });
  const clear = iconButton('close', 'Clear search', () => { input.value = ''; fillAddFavorites(holder); input.focus(); });
  input.addEventListener('input', () => fillAddFavorites(holder));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') event.preventDefault();
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      event.stopPropagation();
      input.value = '';
      fillAddFavorites(holder);
    }
  });
  holder.addSearch = { wrap: el('div', { class: 'favorites-search' }, icon('search', 14), input, clear), input, clear };
  return holder.addSearch;
}

/** The folder pills; the selected folder's own bar holds Rename and Delete. */
function addFolderPills(holder, folders) {
  const row = el('div', { class: 'matches-tabs addp-pills' });
  const pills = () => {
    // Folders and Podcasts in A to Z order; Saved layouts last, after a small bar, as it's not a folder.
    const label = (folder) => (folder === PODCASTS ? 'PODCASTS' : folder === LAYOUTS ? 'SAVED LAYOUTS' : folder === RECENT ? 'RECENT' : folder === LIBRARY ? 'LIBRARY' : folder || 'All');
    const sorted = [...folders, ...(podEpisodes.length || followedShows().length ? [PODCASTS] : []), ...(libraryAvailable() ? [LIBRARY] : [])]
      .sort((a, b) => label(a).localeCompare(label(b), undefined, { sensitivity: 'base' }));
    const tab = (folder) => el('button', {
      type: 'button',
      class: `matches-tab${addFolder.toLocaleLowerCase() === folder.toLocaleLowerCase() ? ' is-on' : ''}`,
      textContent: label(folder),
      on: {
        click() {
          addFolder = folder;
          podShow = '';
          if (folder === LIBRARY) {
            libraryOpenChecked = false;
            libraryShow = '';
          }
          fillAddFavorites(holder);
        },
      },
    });
    // Recent comes straight after All: it's the quickest way back to a stream.
    row.replaceChildren(...['', ...(listRecent().length ? [RECENT] : []), ...sorted].map(tab),
      ...(layoutsTab() ? [el('span', { class: 'addp-divider', aria: { hidden: 'true' } }), tab(LAYOUTS)] : []));
    // The chosen tab is always in view, even when it's past the edge on a phone.
    requestAnimationFrame(() => {
      const on = row.querySelector('.is-on');
      if (!on) return;
      const box = row.getBoundingClientRect();
      const tab = on.getBoundingClientRect();
      if (tab.left < box.left || tab.right > box.right) row.scrollLeft += tab.left - box.left - 16;
    });
  };
  pills();
  return row;
}

/** The selected folder's own bar: its count, Rename and Delete, always above its cards. */
function addFolderTools() {
  const folder = addFolder;
  const count = listFavorites().filter((item) => item.group && item.group.toLocaleLowerCase() === folder.toLocaleLowerCase()).length;
  const row = el('div', { class: 'addp-folder-tools' });
  const showNormal = () => {
    row.replaceChildren(
      el('span', { class: 'addp-folder-name' }, el('b', { textContent: folder }), el('small', { textContent: `${count} ${count === 1 ? 'favorite' : 'favorites'}` })),
      el('span', { class: 'addp-folder-actions' },
        isSeriesFolder(folder) ? el('button', { type: 'button', class: 'text-button', textContent: 'Find a show', on: { click: () => openSeriesSearch() } }) : null,
        el('button', { type: 'button', class: 'text-button', textContent: 'Rename', on: { click: showRename } }),
        el('button', { type: 'button', class: 'text-button', textContent: 'Delete', on: { click: showDelete } })));
  };
  const showRename = () => {
    const input = el('input', { type: 'text', value: folder, maxLength: 40, class: 'addp-rename', aria: { label: 'Folder name' } });
    let finished = false;
    const finish = (save) => {
      if (finished) return;
      finished = true;
      const name = input.value.trim();
      if (save && name && name !== folder) {
        if (!renameFolder(folder, name)) toast(STORAGE_FULL);
        addFolder = listFolders().find((item) => item.toLocaleLowerCase() === name.toLocaleLowerCase()) ?? name;
        refreshFavorites();
      } else {
        showNormal();
      }
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); finish(true); }
      else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
    row.replaceChildren(input);
    input.select();
  };
  const showDelete = () => row.replaceChildren(...folderDeleteParts(folder, count, showNormal, true));
  showNormal();
  return row;
}

function fillAddFavorites(holder) {
  const { input, clear } = addSearchBox(holder);
  const query = input.value.trim().toLocaleLowerCase();
  clear.hidden = !query;
  const all = listFavorites().sort(byName).filter((item) => !isPodcastShowInput(item.input));
  const folders = listFolders().filter((folder) => all.some((item) => item.group.toLocaleLowerCase() === folder.toLocaleLowerCase()));
  if (addFolder === LIBRARY) {
    if (!libraryAvailable()) addFolder = '';
  } else if (addFolder === PODCASTS ? !podEpisodes.length && !followedShows().length : addFolder === LAYOUTS ? !layoutsTab() : addFolder === RECENT ? !listRecent().length : addFolder && !folders.some((folder) => folder.toLocaleLowerCase() === addFolder.toLocaleLowerCase())) {
    addFolder = '';
  }
  const libraryOpen = addFolder === LIBRARY;
  if (libraryOpen && query) libraryShow = '';
  input.placeholder = libraryOpen ? 'Search library' : 'Search favorites';
  input.setAttribute('aria-label', libraryOpen ? 'Search library' : 'Search favorites');
  const matches = (text) => text.toLocaleLowerCase().includes(query);
  const podcasts = addFolder === PODCASTS && !query;
  const layouts = addFolder === LAYOUTS && !query;
  const recent = addFolder === RECENT && !query;
  // Account feeds and TikTok LIVE stay out of All; their Live/Twitter/TikTok folders still show them.
  const inAll = (item) => {
    const source = parseSource(item.input);
    return !isAccountSource(source) && source.kind !== 'tiktoklive';
  };
  const shown = query
    ? all.filter((item) => (addFolder || inAll(item)) && (matches(item.name) || (item.group && matches(item.group))))
    : podcasts || layouts || recent || libraryOpen ? [] : all.filter((item) => (addFolder ? item.group.toLocaleLowerCase() === addFolder.toLocaleLowerCase() : inAll(item)));
  // A search also finds podcast shows by name, but not while the library tab is open.
  const shows = query && !libraryOpen ? podShows().filter(matches) : [];
  const artistGroups = !query && String(addFolder).toLocaleLowerCase() === 'music' ? musicArtistGroups(shown) : [];
  const groupedArtists = new Set(artistGroups.flatMap((group) => [group.channel.input, ...group.albums.map((album) => album.input), ...group.singles.map((single) => single.input)]));
  const musicCards = shown.filter((item) => !groupedArtists.has(item.input));
  const old = holder.querySelector('.addp-grid-wrap');
  const scroll = old?.scrollTop ?? 0;
  const tools = !query && !libraryOpen && !podcasts && !layouts && !recent && addFolder ? addFolderTools() : null;
  const grid = el('div', { class: 'addp-grid-wrap' }, tools,
    libraryOpen ? libraryView(holder, query)
      : podcasts ? podcastsView(holder)
        // Recent grids are a laptop thing; the phone's Layouts tab shows saved layouts only.
        : layouts ? el('div', { class: 'saved-menu addp-saved' }, ...savedParts(), (onPhoneScreen() ? null : recentGridRows(10)) ?? '')
          : recent ? el('ul', { class: 'addp-grid' }, ...listRecent().map((seen) => {
            // A favorite shows as its favorite card; anything else by the name it had, without the favorite's menu.
            const favorite = all.find((item) => item.input === seen.input);
            return favoriteCard(favorite ?? { input: seen.input, name: seen.name, group: '' }, holder, { plain: !favorite });
          }))
            : artistGroups.length || musicCards.length || shows.length ? el('ul', { class: 'addp-grid' }, ...artistGroups.map((group) => musicArtistCard(group, holder)), ...musicCards.map((item) => favoriteCard(item, holder)), ...shows.map((show) => showCard(show, holder)))
              : el('p', { class: 'favorites-empty', textContent: query ? 'No favorites match' : addFolder ? 'No favorites here' : 'No favorites yet. Tap Sync to bring them from another device.' }));
  const pills = (folders.length || podEpisodes.length || followedShows().length || layoutsTab() || listRecent().length || libraryAvailable()) && !query ? addFolderPills(holder, folders) : null;
  const oldPills = holder.querySelector('.addp-pills');
  if (oldPills) oldPills.replaceWith(pills ?? el('div', { class: 'addp-pills', hidden: true }));
  if (old) old.replaceWith(grid);
  grid.scrollTop = query ? 0 : scroll;
  return { pills, grid };
}

function renderAddFavorites(holder, getTarget) {
  // Keep Favorites visible on a fresh phone: its Sync button is the only way to pair.
  holder.hidden = false;
  holder.getTarget = getTarget;
  loadPodcasts(holder);
  const { wrap } = addSearchBox(holder);
  const send = syncButton();
  holder.replaceChildren(
    el('div', { class: 'favorites-head' }, el('h3', { class: 'addp-label', textContent: 'Favorites' }), el('span', { class: 'favorites-head-actions' }, tidyButton(), send)),
    wrap,
    el('div', { class: 'addp-pills', hidden: true }),
    el('div', { class: 'addp-grid-wrap' }));
  fillAddFavorites(holder);
}

/** The card under the paste box saying what the link is, before it's added. */
function showPreview(text, error, source = null) {
  const box = $('source-message');
  box.hidden = !text;
  box.classList.toggle('is-error', Boolean(error));
  if (!text) { box.replaceChildren(); return; }
  if (error || !source?.ok) { box.replaceChildren(el('span', { class: 'addp-preview-text', textContent: text })); return; }
  const name = KIND_NAMES[source.kind] || 'Stream';
  const id = source.kind === 'youtube' ? source.youtube?.id : '';
  box.replaceChildren(...[
    id ? el('img', { class: 'addp-preview-img', src: `https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg`, alt: '', referrerPolicy: 'no-referrer', on: { error(event) { event.currentTarget.remove(); } } }) : null,
    el('span', { class: 'addp-preview-text' }, el('b', { textContent: name }), el('span', { textContent: text.replace(new RegExp(`^${name}\\s·\\s`), '') })),
  ].filter(Boolean));
}

/* ---------- TV guide ---------- */

/** "On now" under a favorite's name, for favorites that are TV channels. */
function onNowLine(item) {
  const listing = nowAndNext(item.name, parseSource(item.input));
  if (!listing) return null;
  const text = listing.current ? listing.current.title : `${clock(listing.next.start)} ${listing.next.title}`;
  return el('small', { class: 'favorite-now', textContent: text, title: text });
}

/** Redraws favorites where they're showing, without touching the grid. */
function refreshFavoriteLists() {
  if (!$('welcome').hidden) renderFavorites($('welcome-favorites'), () => ({ mode: 'add' }));
  if ($('source-dialog').open) renderAddFavorites($('source-favorites'), () => sourceTarget);
}

/** Favorites with listings, in the same folders and order as everywhere else. */
function guideSections() {
  const favorites = listFavorites().sort(byName).filter((item) => !isPodcastShowInput(item.input));
  const sections = [];
  const withListings = (items) => items
    .map((item) => ({ item, listing: nowAndNext(item.name, parseSource(item.input)) }))
    .filter(({ listing }) => listing);
  const loose = withListings(favorites.filter((item) => !item.group));
  if (loose.length) sections.push({ folder: '', rows: loose });
  for (const folder of listFolders()) {
    const rows = withListings(favorites.filter((item) => item.group.toLocaleLowerCase() === folder.toLocaleLowerCase()));
    if (rows.length) sections.push({ folder, rows });
  }
  return { sections, total: favorites.length };
}

/** Twitch channels kept as favorites; the TV guide's strip is deliberately Hasan-only. */
const GUIDE_TWITCH = new Set(['hasanabi']);
const twitchFavorites = () => listFavorites().filter((item) => {
  const source = parseSource(item.input);
  return source.kind === 'twitch' && source.twitch?.type === 'channel'
    && GUIDE_TWITCH.has(String(source.twitch.id || '').toLowerCase());
});

function syncGuideButton() {
  $('guide-button').hidden = !guideSections().sections.length && twitchFavorites().length === 0;
}

const GUIDE_VIEW_KEY = 'multigrid.guideview.v1';
const remember = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const keep = (key, value) => { try { localStorage.setItem(key, value); } catch { /* the choice just isn't remembered */ } };
const guideViewSaved = remember(GUIDE_VIEW_KEY, 'now');
let guideView = ['now', 'timeline', 'coverage'].includes(guideViewSaved)
  && !(onPhoneScreen() && guideViewSaved === 'coverage') ? guideViewSaved : 'now';
let coverageData = null;
let coverageLoading = false;
// The Guide always opens on All. Folders picked while it's open are forgotten when it closes.
let guideFolder = '';
// Earlier versions remembered the last folder, Games tab and Standings league. Tidy those away.
try { ['multigrid.guidefolder.v1', 'multigrid.matches.v1', 'multigrid.standings.v1'].forEach((key) => localStorage.removeItem(key)); } catch { /* nothing to tidy */ }
let guideTimer = null;
const MAN_UTD_FOLDER = 'Man Utd';
const sameGuideFolder = (a, b) => String(a).toLocaleLowerCase() === String(b).toLocaleLowerCase();

// Shows about my teams get the team's colour.
const GUIDE_TEAMS = [
  { pattern: /\bman(chester)? (united|utd)\b|\bmufc\b|\bmutv\b/i, color: '#da291c' },
  { pattern: /\b49ers\b/i, color: '#aa0000' },
  { pattern: /\braptors\b/i, color: '#ce1141' },
];
const teamColorOf = (show) => GUIDE_TEAMS.find((team) => team.pattern.test(`${show.title} ${show.about}`))?.color ?? '';
/** A show is Man Utd content if the channel or the show says so. */
const isManUtdShow = (item, show) => GUIDE_TEAMS[0].pattern.test(`${item.name} ${show.title} ${show.about}`);

const minutesLeft = (show) => Math.max(1, Math.round((show.end - Date.now()) / 60000));
const durationText = (minutes) => (minutes >= 60 ? `${Math.floor(minutes / 60)} hr${minutes % 60 ? ` ${minutes % 60} min` : ''}` : `${minutes} min`);
const progressOf = (show) => Math.min(1, Math.max(0, (Date.now() - show.start) / (show.end - show.start)));

function liveTag() {
  return el('span', { class: 'live-badge is-small' }, el('span', { class: 'live-dot' }), 'LIVE');
}

/** The channels the guide shows right now: favorites with listings, in the chosen folder. */
function guideChannels() {
  const { sections } = guideSections();
  const all = sections.flatMap((section) => section.rows);
  const real = sections.map((section) => section.folder).filter(Boolean);
  const hasManUtd = all.some(({ item }) => showsBetween(item.name, parseSource(item.input), Date.now(), Infinity).some((show) => isManUtdShow(item, show)));
  // Keep the owner's folder order; the Man Utd folder sits directly after Sports.
  const folders = hasManUtd && !real.some((folder) => sameGuideFolder(folder, MAN_UTD_FOLDER))
    ? folderAfter(real, MAN_UTD_FOLDER, 'Sports')
    : [...real];
  if (guideFolder && !folders.some((folder) => sameGuideFolder(folder, guideFolder))) guideFolder = '';
  const special = sameGuideFolder(guideFolder, MAN_UTD_FOLDER);
  const rows = special
    ? all
    : sections
      .filter((section) => !guideFolder || sameGuideFolder(section.folder, guideFolder))
      .flatMap((section) => section.rows);
  return { rows, folders };
}

/** The TV channel panel: now/next plus the other live TV channels. */
function tvChannelOverlay(tile, name, source) {
  const listing = nowAndNext(name, source);
  if (!listing) return null;
  const now = Date.now();
  const rows = guideSections().sections.flatMap((section) => section.rows);
  const others = otherLiveChannels(rows, name, now, tile.input)
    .map((item) => ({ ...item, logo: logoFor(item.name), meta: item.title }));
  const current = listing.current;
  const next = listing.next;
  return {
    kind: 'tv',
    tab: 'GUIDE',
    kicker: 'On now',
    othersHeading: 'More live channels',
    empty: 'No other TV channels are live right now.',
    name,
    logo: logoFor(name),
    live: Boolean(current),
    current: current ? {
      title: current.title,
      progress: Math.round(progressOf(current) * 100),
      when: `until ${clock(current.end)} · ${durationText(minutesLeft(current))} left`,
    } : null,
    next: next ? { title: next.title, at: clock(next.start) } : null,
    others,
  };
}

/** A series panel: where this one is up to, then the other Series favourites. */
function seriesChannelOverlay(tile, source, name) {
  const input = favoriteInputOf(tile);
  const favorite = listFavorites().find((item) => item.input === input);
  if (!isSeriesFolder(favorite?.group || '') && !episodeOf(source.url || '')) return null;
  const seen = new Set();
  const currentLookup = favorite?.poster ? '' : (showPictureFor(favorite?.name || name) || favorite?.name || name);
  const others = listFavorites()
    .filter((item) => isSeriesFolder(item.group))
    .filter((item) => item.input !== input && item.input !== tile.input)
    .filter((item) => {
      if (seen.has(item.input)) return false;
      seen.add(item.input);
      return true;
    })
    .map((item) => ({
      name: item.name,
      input: item.input,
      poster: item.poster ? tmdbPosterUrl(item.poster) : '',
      posterLookup: item.poster ? '' : (showPictureFor(item.name) || item.name),
      meta: seriesProgress(item.input) || 'Series',
      mark: 'film',
    }))
    // Alphabetical (owner, Nov 29), not the order they were added.
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));
  return {
    kind: 'series',
    tab: 'SERIES',
    kicker: 'Now playing',
    othersHeading: 'More series',
    empty: 'No other series in your Series folder.',
    name,
    poster: favorite?.poster ? tmdbPosterUrl(favorite.poster) : '',
    posterLookup: currentLookup,
    mark: 'film',
    type: 'SERIES',
    live: false,
    meta: seriesProgress(input) || episodeLine(input) || 'Series',
    others,
  };
}

/* MOVIES tab (hand-off notes: notes/plans/movies-overlay.md): parity with SERIES for a film playing full screen:
   Now playing, then More movies (the Movies folder, A–Z) with progress; tapping one switches the tile in place. */
const isMoviesFolder = (folder) => /\b(movies?|films?|cinema)\b/i.test(folder || '');
function filmProgress(input) {
  const place = embedPlace(input);
  if (!place || !(place.at > 0)) return 'Not started';
  if (place.length > 0 && place.at / place.length >= 0.9) return 'Watched';
  const minutes = Math.floor(place.at / 60);
  return minutes >= 1 ? `${minutes} min in` : 'Not started';
}
function moviesChannelOverlay(tile, source, name) {
  const input = favoriteInputOf(tile);
  const favorite = listFavorites().find((item) => item.input === input);
  const filmTitle = filmForInput(tile.input) || filmForInput(input);
  const film = Boolean(filmTitle);
  if (!film && !isMoviesFolder(favorite?.group || '')) return null;
  if (episodeOf(source.url || '')) return null;
  const seen = new Set();
  const others = listFavorites()
    .filter((item) => isMoviesFolder(item.group))
    .filter((item) => item.input !== input && item.input !== tile.input)
    .filter((item) => { if (seen.has(item.input)) return false; seen.add(item.input); return true; })
    .map((item) => ({
      name: item.name,
      input: item.input,
      poster: item.poster ? tmdbPosterUrl(item.poster) : '',
      posterLookup: '',
      meta: filmProgress(item.input),
      mark: 'film',
    }))
    // Alphabetical, like More series ("The …" stays under T).
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));
  const data = {
    kind: 'movies',
    tab: 'MOVIES',
    kicker: 'Now playing',
    othersHeading: 'More movies',
    empty: 'No other movies in your Movies folder.',
    name: favorite?.name || name,
    poster: favorite?.poster ? tmdbPosterUrl(favorite.poster) : '',
    posterLookup: '',
    mark: 'film',
    type: 'FILM',
    live: false,
    meta: filmProgress(input),
    groups: [],
    others,
  };
  // This saga is only the current film's franchise. The rest of the folder stays A–Z.
  if (filmTitle?.tmdb) {
    franchiseForFilm({ tmdb: filmTitle.tmdb }).then((franchise) => {
      if (!franchise?.entries?.length) return;
      const view = grid.viewFor(tile.id);
      if (!view || view.tile?.input !== tile.input) return;
      const saved = listFavorites().filter((item) => isMoviesFolder(item.group));
      const byTmdb = new Map();
      for (const item of saved) {
        const info = titleFavoriteInfo(item.input);
        if (info?.kind === 'film' && info.tmdb) byTmdb.set(String(info.tmdb), item);
      }
      const story = hasStoryOrder(franchise.id, franchise.entries);
      const sagaInputs = new Set();
      for (const entry of franchise.entries) {
        const item = byTmdb.get(String(entry.tmdb));
        if (item && item.input !== tile.input) sagaInputs.add(item.input);
      }
      const remaining = data.others.filter((item) => !sagaInputs.has(item.input));
      const groupFor = (mode) => {
        const ordered = orderFranchise(franchise.entries, franchise.id, mode)
          || orderFranchise(franchise.entries, franchise.id, 'release') || [];
        return {
          heading: `This saga · ${franchise.name}`,
          note: story ? '' : 'Release order',
          actions: story ? [
            { label: 'Release', on: mode === 'release', run: () => showOrder('release') },
            { label: 'Story', on: mode === 'story', run: () => showOrder('story') },
          ] : null,
          items: ordered.map((entry) => {
            const item = byTmdb.get(String(entry.tmdb));
            if (!item || item.input === tile.input) return null;
            return {
              name: item.name,
              input: item.input,
              poster: item.poster ? tmdbPosterUrl(item.poster) : entry.poster || '',
              posterLookup: '',
              meta: isFuture(entry) ? `Coming ${shortDate(entry.release)}` : filmProgress(item.input),
              mark: 'film',
            };
          }).filter(Boolean),
        };
      };
      const showOrder = (mode) => {
        const live = grid.viewFor(tile.id);
        if (!live || live.tile?.input !== tile.input) return;
        franchiseOrders.set(franchise.id, mode);
        const group = groupFor(mode);
        live.updateChannelData({
          ...data,
          groups: group.items.length ? [group] : [],
          others: remaining,
          empty: remaining.length ? data.empty : 'No other movies outside this saga.',
        });
      };
      const group = groupFor(franchiseOrders.get(franchise.id) || 'release');
      if (!group.items.length) return;
      view.updateChannelData({
        ...data,
        groups: [group],
        others: remaining,
        empty: remaining.length ? data.empty : 'No other movies outside this saga.',
      });
    }).catch(() => {});
  }
  return data;
}

/** A YouTube channel is an uploads feed, a bare UC… id, a channel page, or the native room. */
function isYouTubeChannelFavorite(input) {
  if (/^UC[\w-]{22}$/i.test(String(input || ''))) return true;
  if (isYouTubeChannelPage(input)) return true;
  const source = parseSource(channelFavoriteInput(input));
  return source.kind === 'youtube' && !source.youtube?.id && Boolean(source.youtube?.list?.startsWith('UU'));
}

function youtubeChannelKey(source) {
  if (source?.kind === 'youtubechannel') return String(source.youtubechannel?.id || '').slice(2);
  if (source?.kind === 'youtube' && !source.youtube?.id && source.youtube?.list?.startsWith('UU')) return source.youtube.list.slice(2);
  return '';
}

/** The UC… id behind a bare id, feed, room, handle or uploads playlist. */
function youtubeChannelId(input) {
  const raw = String(input || '').trim();
  const room = raw.match(/^youtubechannel:(UC[\w-]{22})$/i)?.[1];
  if (room) return room;
  const bare = raw.match(/^(UC[\w-]{22})$/i)?.[1];
  if (bare) return bare;
  const channel = raw.match(/\/channel\/(UC[\w-]{22})/i)?.[1];
  if (channel) return channel;
  const list = parseSource(channelFavoriteInput(raw)).youtube?.list;
  return list?.startsWith('UU') ? `UC${list.slice(2)}` : '';
}

/** A free channel avatar (unavatar), falling back to the play mark if it doesn't load. */
function youtubeLogoFor(input) {
  const raw = String(input || '');
  const id = youtubeChannelId(raw);
  const handle = raw.match(/youtube\.com\/@([^/?#]+)/i)?.[1]
    || raw.match(/youtube\.com\/(?:c|user)\/([^/?#]+)/i)?.[1];
  const key = id || (handle ? `@${handle}` : '');
  return key ? { url: `https://unavatar.io/youtube/${encodeURIComponent(key)}`, tone: 'dark' } : null;
}

/** A YouTube channel panel, on a channel feed/room or on an individual video. */
function youtubeChannelOverlay(tile, source, name, player) {
  if (source.kind !== 'youtubechannel' && source.kind !== 'youtube') return null;
  const channelSource = source.kind === 'youtubechannel'
    || (source.kind === 'youtube' && !source.youtube?.id && Boolean(source.youtube?.list?.startsWith('UU')));
  const currentInput = favoriteInputOf(tile);
  const currentKey = youtubeChannelKey(source);
  const currentName = player?.author || name;
  const currentMeta = player?.title || (channelSource ? 'YouTube channel' : 'YouTube video');
  const currentLogo = channelSource || isYouTubeChannelFavorite(tile.input) ? youtubeLogoFor(tile.input) : null;
  const seen = new Set();
  const others = listFavorites()
    .filter((item) => isYouTubeChannelFavorite(item.input))
    .map((item) => {
      const input = channelFavoriteInput(item.input);
      return { item, input, source: parseSource(input), logo: youtubeLogoFor(item.input) };
    })
    .filter(({ item, input, source: channel }) => {
      if (item.input === currentInput || input === currentInput || item.input === tile.input || input === tile.input) return false;
      const key = youtubeChannelKey(channel);
      if (currentKey && key && key === currentKey) return false;
      if (item.name.trim().toLocaleLowerCase() === currentName.trim().toLocaleLowerCase()) return false;
      if (seen.has(input)) return false;
      seen.add(input);
      return true;
    })
    .map(({ item, input, logo }) => ({
      name: item.name,
      input,
      meta: 'YouTube channel',
      mark: 'play',
      logo,
    }))
    .sort(byName);
  return {
    kind: 'youtube',
    tab: 'CHANNELS',
    kicker: 'Now playing',
    othersHeading: 'More channels',
    empty: 'No other YouTube channels in Favorites.',
    name: currentName,
    logo: currentLogo,
    mark: 'play',
    type: 'YOUTUBE',
    live: false,
    meta: currentMeta,
    others,
  };
}

/** The full-screen / solo side panel: TV guide, other series, or other YouTube channels. */
function channelOverlayFor(id, player = null) {
  if (!isChannelOverlayOn()) return null;
  const tile = tileById(id);
  if (!tile || !isStream(tile)) return null;
  const source = parseSource(tile.input);
  const name = labelOf(tile);
  return tvChannelOverlay(tile, name, source)
    ?? seriesChannelOverlay(tile, source, name)
    ?? moviesChannelOverlay(tile, source, name)
    ?? youtubeChannelOverlay(tile, source, name, player);
}
function manUtdResults() {
  const now = Date.now();
  const found = [];
  for (const { item } of guideSections().sections.flatMap((section) => section.rows)) {
    for (const show of showsBetween(item.name, parseSource(item.input), now, Infinity)) {
      if (isManUtdShow(item, show)) found.push({ item, show });
    }
  }
  return found.sort((a, b) => (a.show.start <= now && now < a.show.end ? 0 : 1) - (b.show.start <= now && now < b.show.end ? 0 : 1)
    || a.show.start - b.show.start).slice(0, 100);
}

/** The next Man Utd show on each channel, with the one after it for the card's next line. */
function manUtdPicks() {
  const byChannel = new Map();
  for (const found of manUtdResults()) {
    const list = byChannel.get(found.item.input);
    if (list) list.push(found);
    else byChannel.set(found.item.input, [found]);
  }
  return [...byChannel.values()].map(([first, second]) => ({ item: first.item, show: first.show, next: second?.show ?? null }));
}

/** A Man Utd show drawn as the normal Now card, so the folder looks like every other folder. */
const manUtdCard = ({ item, show, next }) => {
  const live = show.start <= Date.now() && Date.now() < show.end;
  return nowCard({ item, listing: live ? { current: show, next } : { current: null, next: show } });
};

function watchChannel(item) {
  const inDesk = deskOn && $('guide-dialog').classList.contains('is-desk-panel');
  if (!inDesk) $('guide-dialog').close();
  addStream(item.input);
}

function guideWatchButton(item, label = 'Watch') {
  return el('button', {
    type: 'button',
    class: 'match-watch',
    title: `Watch ${item.name}`,
    on: { click(event) { event.stopPropagation(); watchChannel(item); } },
  }, icon('play'), label);
}

/** The card that opens over the guide when a show is tapped. */
function showDetails(item, show) {
  const box = $('guide-dialog');
  box.querySelector('.gdetail')?.remove();
  const now = Date.now();
  const onNow = show.start <= now && now < show.end;
  const day = dayLabel(show.start);
  const color = teamColorOf(show);
  const close = () => sheet.remove();
  const sheet = el('div', { class: 'gdetail', on: { click(event) { if (event.target === sheet) close(); } } },
    el('div', { class: 'gdetail-card', role: 'dialog', tabIndex: -1, aria: { label: show.title }, style: color ? `--team:${color}` : '' },
      el('div', { class: 'gdetail-top' },
        el('span', { class: 'gdetail-channel', textContent: item.name }),
        iconButton('close', 'Close', close)),
      el('h3', { class: 'gdetail-title' }, color ? el('span', { class: 'team-mark' }) : null, show.title),
      el('div', { class: 'gdetail-when' },
        show.live ? liveTag() : null,
        el('span', { textContent: `${day === 'Today' ? '' : `${day} · `}${clock(show.start)} – ${clock(show.end)} · ${durationText(Math.round((show.end - show.start) / 60000))}` })),
      onNow ? el('div', { class: 'gnow-progress' },
        el('span', { class: 'gbar' }, el('span', { style: `width:${Math.round(progressOf(show) * 100)}%` })),
        el('span', { textContent: `${durationText(minutesLeft(show))} left` })) : null,
      show.about ? el('p', { class: 'gdetail-about', textContent: show.about }) : el('p', { class: 'gdetail-about is-quiet', textContent: 'No description for this one.' }),
      el('div', { class: 'gdetail-actions' }, guideWatchButton(item, `Watch ${item.name}`))));
  box.append(sheet);
  sheet.querySelector('.gdetail-card')?.focus({ preventScroll: true });
}

/** A compact strip of Twitch favorites above the TV listings, with live/offline status. */
function twitchGuide() {
  const items = twitchFavorites();
  if (!items.length) return null;
  const row = el('div', { class: 'gtwitch-row' });
  const section = el('section', { class: 'gtwitch', aria: { label: 'Twitch channels' } },
    el('div', { class: 'gtwitch-head' }, el('b', { textContent: 'Twitch' }), el('small', { textContent: 'Live status' })),
    row);
  for (const item of items) {
    const source = parseSource(item.input);
    const logo = el('span', { class: 'gtwitch-logo' }, icon('chat', 16));
    const state = el('span', { class: 'gtwitch-state', textContent: '…' });
    const meta = el('small', { class: 'gtwitch-meta', textContent: 'Checking status' });
    const card = el('button', {
      type: 'button',
      class: 'gtwitch-card',
      title: `Open ${item.name}`,
      on: { click() { watchChannel(item); } },
    },
    logo,
    el('span', { class: 'gtwitch-text' },
      el('span', { class: 'gtwitch-name' }, el('b', { textContent: item.name }), state),
      meta));
    row.append(card);
    twitchStatus(source.twitch.id).then((status) => {
      if (!status || !card.isConnected) {
        if (!status) { state.replaceChildren(); meta.textContent = 'Status unavailable'; }
        return;
      }
      if (status.logo) logo.replaceChildren(el('img', { src: status.logo, alt: '', referrerPolicy: 'no-referrer' }));
      state.replaceChildren(status.live ? liveTag() : el('span', { class: 'live-badge is-small is-offline', textContent: 'Offline' }));
      meta.textContent = status.live
        ? [status.game, status.viewers ? `${viewerCount(status.viewers)} watching` : '', status.title].filter(Boolean).join(' · ') || 'Live now'
        : 'Not streaming';
      card.title = status.live ? `Watch ${item.name}: ${status.title}` : `Open ${item.name}`;
    });
  }
  return section;
}

/** The channel at the top of a Now card: its logo when the listings have one, else its name. */
function guideChannelMark(name) {
  const logo = logoFor(name);
  const text = () => el('span', { textContent: name });
  if (!logo) return text();
  const mark = el('span', { class: `gnow-logo is-${logo.tone}`, title: name });
  const img = el('img', { src: logo.url, alt: name, decoding: 'async', referrerPolicy: 'no-referrer' });
  img.addEventListener('error', () => mark.replaceWith(text()), { once: true });
  mark.append(img);
  return mark;
}

/* Now: one card per channel. */
function nowCard({ item, listing }) {
  const { current, next } = listing;
  const show = current || next;
  const color = teamColorOf(show);
  const meta = current
    ? el('div', { class: 'gnow-progress' },
      el('span', { class: 'gbar' }, el('span', { style: `width:${Math.round(progressOf(current) * 100)}%` })),
      el('span', { textContent: `until ${clock(current.end)} · ${durationText(minutesLeft(current))} left` }))
    : el('div', { class: 'gnow-progress' }, el('span', { textContent: `Starts ${clock(show.start)}` }));
  const later = current && next ? el('span', { class: 'gnow-next' }, el('b', { textContent: clock(next.start) }), next.title) : null;
  return el('li', { class: `gnow${color ? ' is-mine' : ''}`, style: color ? `--team:${color}` : '' },
    // The card opens the show's details; the small play button watches at once.
    el('button', { type: 'button', class: 'gnow-main', on: { click: () => showDetails(item, show) } },
      el('span', { class: 'gnow-channel' }, guideChannelMark(item.name), current?.live ? liveTag() : null),
      el('span', { class: 'gnow-title' }, color ? el('span', { class: 'team-mark' }) : null, show.title),
      meta,
      later),
    el('button', { type: 'button', class: 'gnow-play', title: `Watch ${item.name}`, aria: { label: `Watch ${item.name}` }, on: { click(event) { event.stopPropagation(); watchChannel(item); } } }, icon('play', 16)));
}

/* Timeline: channels down the side, half hours across, a line at right now. */
const PER_MINUTE = 4;
function timelineView(rows, only = null) {
  const now = Date.now();
  const half = 30 * 60000;
  // It starts at the current half hour, so what's on now begins at the left edge with its title showing.
  const from = Math.floor(now / half) * half;
  const to = from + 8 * 3600000;
  const x = (time) => ((Math.min(Math.max(time, from), to) - from) / 60000) * PER_MINUTE;
  const width = x(to);
  const marks = [];
  for (let time = from; time < to; time += half) {
    marks.push(el('span', { class: 'gtl-mark', style: `left:${x(time)}px`, textContent: clock(time) }));
  }
  const lines = rows.map(({ item }) => {
    const shows = showsBetween(item.name, parseSource(item.input), from, to).filter((show) => !only || only(item, show));
    if (!shows.length) return null;
    return el('div', { class: 'gtl-row' },
      el('button', { type: 'button', class: 'gtl-channel', title: `Watch ${item.name}`, on: { click: () => watchChannel(item) } }, el('span', { textContent: item.name })),
      el('div', { class: 'gtl-track', style: `width:${width}px` }, ...shows.map((show) => {
        const color = teamColorOf(show);
        const onNow = show.start <= now && now < show.end;
        const left = x(show.start);
        const size = Math.max(2, x(show.end) - left - 3);
        return el('button', {
          type: 'button',
          class: `gtl-show${onNow ? ' is-now' : ''}${show.end <= now ? ' is-past' : ''}${color ? ' is-mine' : ''}`,
          style: `left:${left}px;width:${size}px${color ? `;--team:${color}` : ''}${onNow ? `;--done:${Math.round(((now - Math.max(show.start, from)) / (show.end - Math.max(show.start, from))) * 100)}%` : ''}`,
          title: `${show.title} · ${clock(show.start)}–${clock(show.end)}`,
          on: { click: () => showDetails(item, show) },
        },
        el('span', { class: 'gtl-title' }, show.live ? el('span', { class: 'live-dot' }) : null, show.title),
        el('span', { class: 'gtl-time', textContent: `${clock(show.start)} – ${clock(show.end)}` }));
      })));
  }).filter(Boolean);
  return el('div', { class: 'gtl', style: `--track:${width}px` },
    el('div', { class: 'gtl-head' }, el('span', { class: 'gtl-corner', textContent: dayLabel(now) }), el('div', { class: 'gtl-marks', style: `width:${width}px` }, ...marks, el('span', { class: 'gtl-now-head', style: `left:${x(now)}px` }))),
    el('div', { class: 'gtl-body' }, el('div', { class: 'gtl-lines' }, ...lines)));
}

/* Search: every show on your TV favorites from now to the end of the guide, by title or description. */
let guideQuery = '';
const guideSearchInput = el('input', {
  type: 'search',
  placeholder: 'Search shows, teams, films',
  autocomplete: 'off',
  spellcheck: 'false',
  aria: { label: 'Search the TV guide' },
  on: {
    input() {
      guideQuery = guideSearchInput.value.trim();
      guideSearchClear.hidden = !guideQuery;
      $('guide-dialog').querySelector('.gbody')?.remove();
      renderGuide();
    },
  },
});
const guideSearchClear = el('button', {
  type: 'button',
  hidden: true,
  aria: { label: 'Clear search' },
  on: { click() { guideSearchInput.value = ''; guideSearchInput.dispatchEvent(new Event('input')); guideSearchInput.focus(); } },
}, icon('close', 14));
const guideSearchBox = el('div', { class: 'favorites-search gsearch' }, icon('search', 14), guideSearchInput, guideSearchClear);

function guideResults(query) {
  const want = query.toLocaleLowerCase();
  const now = Date.now();
  const found = [];
  for (const { item } of guideSections().sections.flatMap((section) => section.rows)) {
    for (const show of showsBetween(item.name, parseSource(item.input), now, Infinity)) {
      const inTitle = show.title.toLocaleLowerCase().includes(want);
      if (inTitle || show.about.toLocaleLowerCase().includes(want)) found.push({ item, show, inTitle });
    }
  }
  // On now first, then by start time; title matches before ones only in the description.
  const onNow = (show) => show.start <= now && now < show.end;
  return found.sort((a, b) => (onNow(b.show) - onNow(a.show)) || (a.show.start - b.show.start) || (b.inTitle - a.inTitle)).slice(0, 80);
}

function guideResultRow({ item, show }) {
  const now = Date.now();
  const live = show.start <= now && now < show.end;
  const day = dayLabel(show.start);
  const when = live ? `On now · until ${clock(show.end)}` : `${day === 'Today' ? '' : `${day} `}${clock(show.start)}`;
  return el('li', { class: 'gfound' },
    el('button', { type: 'button', class: 'gfound-main', on: { click: () => showDetails(item, show) } },
      el('span', { class: `gfound-when${live ? ' is-live' : ''}`, textContent: when }),
      el('span', { class: 'gfound-title', textContent: show.title }),
      el('span', { class: 'gfound-channel' }, el('span', { textContent: item.name }), show.live ? liveTag() : null)),
    guideWatchButton(item));
}

const coverageEmpty = (text) => el('p', { class: 'match-quiet is-empty gcover-empty', textContent: text });

function coverageShows(rows, manUtd, manUtdList) {
  const now = Date.now();
  if (manUtd) {
    return manUtdList.map(({ item, show }) => ({
      ...show, channel: item.name, name: item.name, input: item.input,
    }));
  }
  return rows.flatMap(({ item }) => showsBetween(item.name, parseSource(item.input), now, now + COVERAGE_WINDOW)
    .map((show) => ({ ...show, channel: item.name, name: item.name, input: item.input })));
}

function coverageChip(name) {
  const logo = logoFor(name);
  const chip = el('span', { class: 'gcover-feed', title: name });
  if (logo) {
    const image = el('img', { src: logo.url, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
    image.addEventListener('error', () => image.remove(), { once: true });
    chip.append(image);
  }
  chip.append(el('span', { textContent: name }));
  return chip;
}

function coverageCard(group) {
  const names = [...new Set(group.room.feeds.map((feed) => feed.name))];
  const shown = names.slice(0, 3);
  const meta = roomEventMeta(group.room);
  return el('li', { class: 'gcover' },
    el('div', { class: 'gcover-main' },
      el('div', { class: 'gcover-head' },
        group.live ? liveTag() : null,
        el('b', { class: 'gcover-title', textContent: group.label }),
        el('span', { class: 'gcover-count', textContent: `${group.total} ${group.total === 1 ? 'feed' : 'feeds'}` })),
      meta ? el('p', { class: 'gcover-meta', textContent: meta }) : null,
      el('div', { class: 'gcover-feeds' }, ...shown.map(coverageChip),
        group.total > shown.length ? el('span', { class: 'gcover-more', textContent: `+${group.total - shown.length}` }) : null)),
    el('button', { type: 'button', class: 'gcover-open', on: { click: () => openRoom(group.room) } }, icon('tiles', 14), 'Open room'));
}

function coverageBody(rows, manUtd, manUtdList) {
  const body = el('div', { class: 'gbody is-coverage' });
  const shows = coverageShows(rows, manUtd, manUtdList);
  if (!shows.length) {
    body.append(coverageEmpty('No events with more than one feed right now. Single-channel shows are in Now and Timeline.'));
    return body;
  }
  // Show what the Guide already knows at once. The game graph and provider feeds arrive in the
  // background and refresh the same cards; Coverage never sits on "Checking…" for seconds.
  if (!coverageData && !coverageLoading) {
    coverageLoading = true;
    loadGameData().then((data) => {
      coverageData = data;
      coverageLoading = false;
      if (guideView === 'coverage' && $('guide-dialog').open) {
        $('guide-dialog').querySelector('.gbody')?.remove();
        renderGuide();
      }
    }).catch(() => {
      coverageLoading = false;
    });
  }
  const groups = coverageGroups({ shows, data: coverageData ?? { games: [], guide: [], catalog: [], zlive: [] }, favorites: listFavorites(), tiles: ws.tiles, now: Date.now() });
  if (!groups.length) {
    body.append(coverageEmpty('No events with more than one feed right now. Single-channel shows are in Now and Timeline.'));
    return body;
  }
  body.append(el('ul', { class: 'gcover-list' }, ...groups.map(coverageCard)));
  return body;
}

function renderGuide() {
  const box = $('guide-dialog');
  const { total } = guideSections();
  const { rows, folders } = guideChannels();
  const updated = guideUpdated();
  const twitchRows = twitchFavorites();
  const twitchBox = twitchRows.length ? twitchGuide() : null;
  const oldScroll = box.querySelector('.gbody');
  const keepTop = oldScroll?.scrollTop ?? 0;
  const keepLeft = oldScroll?.scrollLeft ?? null;
  const detail = box.querySelector('.gdetail');

  const manUtd = sameGuideFolder(guideFolder, MAN_UTD_FOLDER);
  const manUtdList = manUtd ? manUtdPicks() : [];
  if (guideView === 'coverage' && onPhoneScreen()) guideView = 'now';
  const viewList = [['now', 'Now'], ['timeline', 'Timeline'], ...(onPhoneScreen() ? [] : [['coverage', 'Coverage']])];
  const views = el('div', { class: 'gviews', role: 'tablist' }, ...viewList.map(([id, label]) => el('button', {
    type: 'button',
    role: 'tab',
    class: `gview${guideView === id ? ' is-on' : ''}`,
    aria: { selected: String(guideView === id) },
    textContent: label,
    on: { click() { guideView = id; keep(GUIDE_VIEW_KEY, id); box.querySelector('.gbody')?.remove(); renderGuide(); } },
  })));
  const pills = folders.length ? el('div', { class: 'matches-tabs addp-pills gfolders' }, ...['', ...folders].map((folder) => el('button', {
    type: 'button',
    class: `matches-tab${sameGuideFolder(guideFolder, folder) ? ' is-on' : ''}`,
    textContent: folder || 'All',
    on: { click() { guideFolder = folder; box.querySelector('.gbody')?.remove(); renderGuide(); } },
  }))) : null;

  let body;
  if (!rows.length) {
    body = el('div', { class: 'gbody' }, el('p', { class: 'match-quiet is-empty', textContent: updated ? 'No TV schedules for your channels yet.' : "The guide couldn't load. Try again in a minute." }));
  } else if (guideQuery) {
    const found = guideResults(guideQuery);
    body = el('div', { class: 'gbody' }, found.length
      ? el('ul', { class: 'gfound-list' }, ...found.map(guideResultRow))
      : el('p', { class: 'match-quiet is-empty', textContent: `No shows on your channels match “${guideQuery}” in the guide, which runs about a day ahead.` }));
  } else if (guideView === 'timeline') {
    body = el('div', { class: 'gbody is-timeline' }, timelineView(manUtd ? manUtdList.map(({ item }) => ({ item })) : rows, manUtd ? isManUtdShow : null));
  } else if (guideView === 'coverage') {
    body = coverageBody(rows, manUtd, manUtdList);
  } else {
    const shown = guideSections().sections.reduce((sum, section) => sum + section.rows.length, 0);
    const withoutSchedule = Math.max(0, total - shown - twitchRows.length);
    body = el('div', { class: 'gbody' },
      manUtd && !manUtdList.length
        ? el('p', { class: 'match-quiet is-empty', textContent: 'No Man Utd shows in the guide.' })
        : el('ul', { class: 'gnow-list' }, ...(manUtd ? manUtdList.map(manUtdCard) : rows.map(nowCard))),
      withoutSchedule && !guideFolder
        ? el('p', { class: 'gnote', textContent: `${plural(withoutSchedule, 'other favorite')} ${withoutSchedule === 1 ? 'has' : 'have'} no TV schedule, like shows, YouTube channels and streaming services.` })
        : null);
  }

  // The search box is the same element every time, so typing keeps its place while the guide redraws.
  const typing = document.activeElement === guideSearchInput;
  const caret = typing ? guideSearchInput.selectionStart : null;
  box.replaceChildren(...[
    el('div', { class: 'ghead' },
      el('div', { class: 'ghead-title' }, el('h2', { textContent: 'TV guide' }), updated ? el('small', { textContent: `Updated ${clock(updated)}` }) : null),
      guideQuery ? null : views,
      iconButton('close', 'Close', () => box.close())),
    rows.length ? guideSearchBox : null,
    guideQuery ? null : pills,
    twitchBox,
    body].filter(Boolean));
  if (typing) {
    guideSearchInput.focus();
    try { guideSearchInput.setSelectionRange(caret, caret); } catch { /* not a text box */ }
  }
  if (detail) box.append(detail);
  body.scrollTop = keepTop;
  if (guideView === 'timeline' && rows.length) {
    body.scrollLeft = keepLeft ?? 0;
  }
  requestAnimationFrame(() => pills?.querySelector('.is-on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
}

async function openGuide() {
  guideFolder = '';
  guideQuery = '';
  coverageData = null;
  coverageLoading = false;
  guideSearchInput.value = '';
  guideSearchClear.hidden = true;
  $('guide-dialog').querySelector('.gbody')?.remove();
  renderGuide();
  openDialog($('guide-dialog'));
  clearInterval(guideTimer);
  // While it's open, the progress bars and the now line move, and finished shows roll over.
  guideTimer = setInterval(() => {
    if (!$('guide-dialog').open) return clearInterval(guideTimer);
    loadGuide().then(renderGuide);
  }, 60 * 1000);
  if (await loadGuide()) {
    $('guide-dialog').querySelector('.gbody')?.remove();
    renderGuide();
  }
}

$('guide-button').addEventListener('click', () => {
  if (deskOn) showDeskPanel('guide');
  else openGuide();
});
$('guide-dialog').addEventListener('click', (event) => {
  if (event.target === $('guide-dialog')) $('guide-dialog').close();
});
$('guide-dialog').addEventListener('close', () => $('guide-dialog').querySelector('.gdetail')?.remove());
$('guide-dialog').addEventListener('keydown', (event) => {
  const detail = $('guide-dialog').querySelector('.gdetail');
  if (event.key === 'Escape' && detail) {
    event.preventDefault();
    detail.remove();
  }
});

$('lineup-close').addEventListener('click', () => $('lineup-dialog').close());
$('player-close').addEventListener('click', () => $('player-dialog').close());
$('player-back').addEventListener('click', () => $('player-dialog').close());
$('player-dialog').addEventListener('click', (event) => {
  if (event.target === $('player-dialog')) $('player-dialog').close();
});
$('player-dialog').addEventListener('close', () => {
  playerAsked += 1;
  $('player-body').replaceChildren();
});
$('programme-close').addEventListener('click', () => $('programme-dialog').close());
$('programme-dialog').addEventListener('click', (event) => { if (event.target === $('programme-dialog')) $('programme-dialog').close(); });
$('list-close').addEventListener('click', () => $('list-dialog').close());
$('list-dialog').addEventListener('click', (event) => { if (event.target === $('list-dialog')) $('list-dialog').close(); });
$('lineup-dialog').addEventListener('click', (event) => {
  if (event.target === $('lineup-dialog')) $('lineup-dialog').close();
});
$('lineup-dialog').addEventListener('close', () => {
  clearInterval(lineupTimer);
  lineupTimer = null;
  lineupMatch = null;
  lineupAsked += 1;
  $('lineup-body').replaceChildren();
});

/* ---------- Standings ---------- */

// Standings always opens on Premier League (and a conference switch on its first side).
let standingsLeague = LEAGUES[0];
let standingsConference = 0;
let standingsAllGroups = false;
let standingsTimer = null;
let standingsAsked = 0;

const GOOD_ZONES = new Set(['ucl', 'uel', 'uecl', 'playoff']);
const ordinal = (n) => {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th';
  return `${n}${tail}`;
};
const placeOf = (league, item, index) => (league.kind === 'soccer' ? (item.rank ?? index + 1) : (item.seed ?? index + 1));
const recordOf = (item) => (item.ties ? `${item.wins}–${item.losses}–${item.ties}` : `${item.wins}–${item.losses}`);
const gamesBack = (a, b) => ((Number(b.wins) - Number(a.wins)) + (Number(a.losses) - Number(b.losses))) / 2;

/** One line on where my team stands: in a zone, or how far off the next one. */
function standingNote(league, rows, mine) {
  const index = rows.indexOf(mine);
  const place = placeOf(league, mine, index);
  if (league.kind === 'soccer') {
    if (mine.zone && mine.zone.kind === 'out') return { kind: 'out', text: /relegat/i.test(mine.zone.label) ? 'In the relegation zone' : mine.zone.label };
    if (mine.zone && GOOD_ZONES.has(mine.zone.kind)) {
      const text = mine.zone.kind === 'playoff' ? `In a ${mine.zone.label.toLowerCase().replace(/s$/, '')} spot` : `In the ${mine.zone.label} places`;
      return { kind: mine.zone.kind, text };
    }
    const above = rows.slice(0, index).reverse().find((item) => item.zone && GOOD_ZONES.has(item.zone.kind));
    if (above) {
      const gap = Number(above.points) - Number(mine.points);
      return { kind: above.zone.kind, text: gap > 0 ? `${plural(gap, 'pt')} off the ${above.zone.label} places` : `Level on points with the ${above.zone.label} places` };
    }
    return null;
  }
  const cut = league.lines ?? [];
  const playoffs = cut[0]?.after ?? 0;
  const playIn = cut[1]?.after ?? 0;
  if (place <= playoffs) return { kind: 'ucl', text: league.kind === 'nba' ? 'In a playoff spot' : 'In playoff position' };
  if (playIn && place <= playIn) return { kind: 'playoff', text: 'In a play-in spot' };
  const target = rows.find((item, i) => placeOf(league, item, i) === (playIn || playoffs));
  if (!target) return null;
  const back = gamesBack(mine, target);
  return { kind: 'out', text: `${plural(back, 'game')} back of the ${playIn ? 'play-in' : 'playoffs'}` };
}

function standingCard(league, rows) {
  const mine = league.highlight && rows.find((item) => item.full.includes(league.highlight));
  if (!mine) return null;
  const index = rows.indexOf(mine);
  const place = placeOf(league, mine, index);
  const soccer = league.kind === 'soccer';
  const sub = soccer ? `${plural(Number(mine.points), 'pt')} · ${mine.played} played · GD ${mine.gd}`
    : [recordOf(mine), mine.streak ? `Streak ${mine.streak}` : ''].filter(Boolean).join(' · ');
  const note = standingNote(league, rows, mine);
  return el('section', { class: 'stand-card', style: league.color ? `--team:${league.color}` : '' },
    el('div', { class: 'stand-card-main' },
      crestOf({ name: mine.name, abbr: mine.abbr, logo: mine.logo }, 40),
      el('div', { class: 'stand-card-text' },
        el('h3', { textContent: league.highlightLabel ?? mine.name }),
        el('span', { class: 'stand-card-sub', textContent: sub })),
      el('div', { class: 'stand-card-place' },
        el('span', { class: 'stand-card-num', textContent: ordinal(place) }),
        el('span', { class: 'stand-card-of', textContent: soccer ? `of ${rows.length}` : 'seed' }))),
    note ? el('div', { class: `stand-card-note zone-${note.kind}` }, el('span', { class: 'zone-dot' }), note.text) : null);
}

function standingsTable(league, group) {
  const soccer = league.kind === 'soccer';
  const cols = soccer
    ? [['#', 'pos'], ['Team', 'team'], ['P', ''], ['W', 'wide'], ['D', 'wide'], ['L', 'wide'], ['GD', ''], ['Pts', 'pts']]
    : league.kind === 'nfl'
      ? [['Seed', 'pos'], ['Team', 'team'], ['W–L', 'rec'], ['Pct', ''], ['Strk', 'strk']]
      : [['Seed', 'pos'], ['Team', 'team'], ['W–L', 'rec'], ['GB', ''], ['L10', 'wide'], ['Strk', 'strk']];
  const body = [];
  group.rows.forEach((item, index) => {
    const place = placeOf(league, item, index);
    const mine = league.highlight && item.full.includes(league.highlight);
    const move = soccer && item.move ? el('span', { class: `move ${item.move > 0 ? 'is-up' : 'is-down'}`, title: `${item.move > 0 ? 'Up' : 'Down'} ${Math.abs(item.move)} since last round`, textContent: item.move > 0 ? '▲' : '▼' }) : null;
    const team = el('td', { class: 'team', title: item.full },
      el('span', { class: 'team-cell' }, crestOf({ name: item.name, abbr: item.abbr, logo: item.logo }, 20),
        el('span', { class: 'team-name', textContent: item.name }),
        item.division ? el('span', { class: 'division-dot', title: 'Same division as the 49ers' }) : null));
    const streak = (value) => el('td', { class: `strk ${/^W/.test(value) ? 'is-win' : /^L/.test(value) ? 'is-loss' : ''}`, textContent: value || '–' });
    const values = soccer ? [item.played, item.wins, item.draws, item.losses, item.gd, item.points]
      : league.kind === 'nfl' ? [recordOf(item), item.pct] : [recordOf(item), item.behind, item.last10];
    const cells = values.map((value, i) => el('td', { class: cols[i + 2][1], textContent: value === '' || value == null ? '–' : String(value) }));
    if (!soccer) cells.push(streak(item.streak));
    body.push(el('tr', { class: [item.zone ? `zone-${item.zone.kind}` : '', mine ? 'is-mine' : ''].filter(Boolean).join(' ') },
      el('td', { class: 'pos' }, el('span', { textContent: String(place) }), move), team, ...cells));
    const line = league.lines?.find((cut) => cut.after === place);
    if (line && index < group.rows.length - 1) body.push(el('tr', { class: 'cut' }, el('td', { colSpan: cols.length }, el('span', { textContent: line.label }))));
  });
  return el('table', { class: `stand-table is-${league.kind}`, style: league.color ? `--team:${league.color}` : '' },
    el('thead', {}, el('tr', {}, ...cols.map(([text, cls]) => el('th', { class: cls, textContent: text })))),
    el('tbody', {}, ...body));
}

function standingsKey(league, groups) {
  const zones = new Map();
  for (const group of groups) for (const item of group.rows) if (item.zone && !zones.has(item.zone.label)) zones.set(item.zone.label, item.zone.kind);
  const chips = [...zones].map(([label, kind]) => el('span', { class: `key zone-${kind}` }, el('span', { class: 'zone-dot' }), label));
  if (groups.divisionName) chips.push(el('span', { class: 'key' }, el('span', { class: 'division-dot' }), groups.divisionName));
  return chips.length ? el('div', { class: 'stand-key' }, ...chips) : null;
}

async function fillStandings() {
  const menu = $('standings-menu');
  const league = withConference(standingsLeague, standingsConference);
  const asked = ++standingsAsked;
  const body = menu.querySelector('.matches-body');
  if (!body.firstChild) body.replaceChildren(el('div', { class: 'matches-loading' }, ...Array.from({ length: 6 }, () => el('span', { class: 'skeleton is-thin' }))));
  try {
    const groups = await loadLeague(league);
    if (asked !== standingsAsked || menu.hidden) return;
    let shownGroups = groups;
    if (league.groups && !standingsAllGroups) shownGroups = groups.filter((group) => /^Group A\d/.test(group.name));
    if (!shownGroups.length) shownGroups = groups;
    const parts = [];
    const card = !league.groups && standingCard(league, groups[0].rows);
    if (card) parts.push(card);
    for (const group of shownGroups) {
      parts.push(el('section', { class: 'stand-group' },
        league.groups ? el('h4', { class: 'match-day', textContent: group.name }) : null,
        el('div', { class: 'stand-wrap' }, standingsTable(league, group))));
    }
    const key = standingsKey(league, shownGroups);
    if (key) parts.push(key);
    if (league.groups && (groups.length > shownGroups.length || standingsAllGroups)) {
      parts.push(el('button', {
        type: 'button',
        class: 'stand-more',
        textContent: standingsAllGroups ? 'Show League A only' : `Show all ${groups.length} groups`,
        on: { click() { standingsAllGroups = !standingsAllGroups; fillStandings(); } },
      }));
    }
    const scroll = body.scrollTop;
    body.replaceChildren(...parts);
    body.scrollTop = scroll;
    menu.querySelector('.matches-updated').textContent = `Updated ${clock(Date.now())} · ESPN`;
  } catch {
    if (asked !== standingsAsked || menu.hidden) return;
    body.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: "Standings couldn't load. ESPN didn't answer, so try again in a minute." }));
  }
}

/** Eastern / Western, or NFC / AFC, under a league's tab. Hidden for leagues without. */
function conferenceSwitch(holder) {
  const league = standingsLeague;
  holder.hidden = !league.conferences;
  if (!league.conferences) { holder.replaceChildren(); return; }
  holder.replaceChildren(el('div', { class: 'gviews', role: 'tablist', aria: { label: `${league.name} conference` } }, ...league.conferences.map((conference, index) => el('button', {
    type: 'button',
    role: 'tab',
    class: `gview${index === standingsConference ? ' is-on' : ''}`,
    aria: { selected: String(index === standingsConference) },
    textContent: conference.name,
    on: {
      click() {
        if (index === standingsConference) return;
        standingsConference = index;
        conferenceSwitch(holder);
        const body = $('standings-menu').querySelector('.matches-body');
        body.replaceChildren();
        body.scrollTop = 0;
        fillStandings();
      },
    },
  }))));
}

function buildStandings() {
  const menu = $('standings-menu');
  standingsLeague = LEAGUES[0];
  standingsConference = 0;
  standingsAllGroups = false;
  const conferences = el('div', { class: 'stand-conf', hidden: true });
  const tabs = el('div', { class: 'matches-tabs', role: 'tablist' }, ...LEAGUES.map((league) => el('button', {
    type: 'button',
    role: 'tab',
    class: `matches-tab${league === standingsLeague ? ' is-on' : ''}`,
    aria: { selected: String(league === standingsLeague) },
    textContent: league.name,
    on: {
      click(event) {
        standingsLeague = league;
        standingsConference = 0;
        standingsAllGroups = false;
        conferenceSwitch(conferences);
        for (const tab of tabs.children) {
          const on = tab === event.currentTarget;
          tab.classList.toggle('is-on', on);
          tab.setAttribute('aria-selected', String(on));
        }
        event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        const body = menu.querySelector('.matches-body');
        body.replaceChildren();
        body.scrollTop = 0;
        fillStandings();
      },
    },
  })));
  menu.replaceChildren(sportsSwitch('standings'), tabs, conferences, el('div', { class: 'matches-body' }), el('p', { class: 'matches-updated', textContent: '' }));
  conferenceSwitch(conferences);
  requestAnimationFrame(() => tabs.querySelector('.is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
  fillStandings();
  clearInterval(standingsTimer);
  standingsTimer = setInterval(() => {
    if ($('standings-menu').hidden) return clearInterval(standingsTimer);
    fillStandings();
  }, 5 * 60 * 1000);
}

/* ---------- Sports desks: shared bits ---------- */

const initialsOf = (name) => {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : parts[0].slice(0, 2)).toUpperCase();
};

const clubMark = (name) => {
  const skip = new Set(['fc', 'cf', 'afc', 'sc', 'ac', 'cd', 'ud', 'sd', 'rc', 'club', 'the', 'de', 'la', 'calcio', 'ssc', 'as', 'us', 'uc']);
  const words = String(name ?? '').split(/[^a-z0-9]+/i).filter(Boolean).filter((word) => !skip.has(word.toLowerCase()));
  return (words.length ? words.slice(0, 3).map((word) => word[0]).join('') : String(name ?? '?').slice(0, 2)).toUpperCase();
};

const clubMarkNode = (name, extra = '') => el('span', { class: `club-mark ${extra}` }, clubMark(name));

const personPhoto = (player, fallback, extra = '') => (player?.photo
  ? el('img', { class: `person-photo ${extra}`, src: player.photo, alt: '', loading: 'lazy' })
  : el('span', { class: `person-photo is-blank ${extra}`, textContent: initialsOf(fallback) }));

function openList(title, ...children) {
  $('list-title').textContent = title;
  const body = $('list-body');
  body.replaceChildren(...children);
  body.scrollTop = 0;
  const box = $('list-dialog');
  if (!box.open) openDialog(box);
}

/* ---------- Transfer desk ---------- */

let transfersTimer = null;
let transfersAsked = 0;
let transfersCache = null;
let transfersAt = 0;

async function loadTransfers(force = false) {
  if (!force && transfersCache && Date.now() - transfersAt < 5 * 60_000) return transfersCache;
  const response = await fetch('transfers.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('transfers');
  transfersCache = await response.json();
  transfersAt = Date.now();
  return transfersCache;
}

const transferFee = (fee) => {
  const match = String(fee ?? '').match(/[£€]([\d.]+)\s*([MKB])/i);
  if (!match) return -1;
  const suffix = match[2].toUpperCase();
  return Number(match[1]) * (suffix === 'B' ? 1000 : suffix === 'K' ? 0.001 : 1);
};

const byFee = (a, b) => transferFee(b.fee) - transferFee(a.fee) || b.date - a.date;
const moneyValue = (text) => Number(String(text ?? '').match(/£([\d.]+)m/)?.[1] ?? 0);
const poundsText = (amount) => `£${Number.isInteger(amount) ? amount : amount.toFixed(1)}m`;

function xdHead(label, note, action, run) {
  return el('div', { class: 'xd-head' },
    el('h4', { class: 'xd-label', textContent: label }),
    el('div', { class: 'xd-head-side' },
      note ? el('span', { class: 'xd-note', textContent: note }) : null,
      action ? el('button', { type: 'button', class: 'xd-action', textContent: action, on: { click: run } }) : null));
}

function transferRow(deal) {
  const player = el('span', { class: 'xd-player' },
    el('span', { class: `xd-dir is-${deal.direction}`, textContent: deal.direction === 'in' ? 'IN' : 'OUT' }),
    clubMarkNode(deal.club, 'is-row'),
    el('span', { class: 'xd-name', textContent: deal.player }));
  const cells = [player, el('span', { class: 'xd-club', textContent: deal.club || '—' }), el('span', { class: 'xd-fee', textContent: deal.fee || '—' })];
  return deal.link
    ? el('a', { class: 'xd-row', href: deal.link, target: '_blank', rel: 'noopener' }, ...cells)
    : el('div', { class: 'xd-row' }, ...cells);
}

function transferTable(desk) {
  const ins = (desk.united ?? []).filter((deal) => deal.direction === 'in').sort(byFee);
  const outs = (desk.united ?? []).filter((deal) => deal.direction === 'out').sort(byFee);
  const shown = [...ins.slice(0, 3), ...outs.slice(0, 3)];
  if (!shown.length) return el('p', { class: 'xd-quiet', textContent: 'No confirmed deals in this window.' });
  return el('div', { class: 'xd-table' },
    el('div', { class: 'xd-thead' },
      el('span', { textContent: 'Player' }), el('span', { textContent: 'Club' }), el('span', { textContent: 'Fee' })),
    ...shown.map(transferRow));
}

function transferLead(desk, team) {
  const lead = [...(desk.united ?? [])].sort(byFee)[0];
  if (!lead) return null;
  const key = (text) => String(text ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const target = key(lead.player);
  const fpl = (team?.players ?? []).find((player) => [player.name, player.full]
    .some((name) => {
      const value = key(name);
      return value && (value === target || value.includes(target) || target.includes(value));
    }));
  const image = personPhoto(fpl, lead.player, 'is-lead');
  const copy = el('span', { class: 'xd-lead-copy' },
    el('span', { class: 'xd-lead-tag', textContent: lead.direction === 'in' ? 'Biggest arrival' : 'Biggest exit' }),
    el('b', { class: 'xd-lead-name', textContent: lead.player }),
    el('span', { class: 'xd-lead-move', textContent: `${lead.kind} · ${lead.club || 'Free agent'}` }),
    el('span', { class: 'xd-lead-fee', textContent: lead.fee || 'Undisclosed' }));
  return lead.link
    ? el('a', { class: 'xd-lead', href: lead.link, target: '_blank', rel: 'noopener' }, image, copy)
    : el('div', { class: 'xd-lead' }, image, copy);
}

function transferMoney(desk) {
  const spent = moneyValue(desk.spent);
  const received = moneyValue(desk.received);
  if (!spent && !received) return null;
  const total = spent + received;
  const spentPart = total ? (spent / total) * 100 : 0;
  const net = spent - received;
  return el('div', { class: 'xd-money' },
    el('div', { class: 'xd-money-top' },
      el('span', { textContent: `Spent ${desk.spent}` }),
      el('span', { textContent: `Received ${desk.received}` })),
    el('div', { class: 'xd-money-bar' },
      el('span', { class: 'is-spent', style: `width:${spentPart.toFixed(1)}%` }),
      el('span', { class: 'is-received', style: `width:${(100 - spentPart).toFixed(1)}%` })),
    el('span', { class: 'xd-money-net', textContent: `${net >= 0 ? 'Net spend' : 'Net income'} ${poundsText(Math.abs(net))}` }));
}

function transferStory(item) {
  const tier = sourceTier(item.source);
  return el('button', { type: 'button', class: 'xd-story', on: { click: () => openItem(item) } },
    el('span', { class: 'xd-story-top' },
      el('span', { class: 'xd-story-source', textContent: item.source }),
      el('span', { class: `xd-tier is-${tier}`, textContent: tier === 1 ? 'Tier 1' : 'Tier 2' })),
    el('span', { class: 'xd-story-title', textContent: item.title }),
    el('span', { class: 'xd-story-time', textContent: ago(item.time) }));
}

function transferLeague(desk) {
  const latest = (desk.league ?? []).slice(0, 5);
  if (!latest.length) return el('p', { class: 'xd-quiet', textContent: 'No league deals yet.' });
  return el('div', { class: 'xd-league' }, ...latest.map((deal) => el(deal.link ? 'a' : 'div', {
    class: 'xd-league-card',
    href: deal.link || undefined,
    target: deal.link ? '_blank' : undefined,
    rel: deal.link ? 'noopener' : undefined,
  },
  clubMarkNode(deal.club),
  el('b', { textContent: deal.club }),
  el('span', { textContent: `${deal.player} · ${deal.kind}` }))));
}

function renderTransferDesk(body, desk, readerItems, team) {
  const state = windowState(Date.now(), desk.next);
  const windowDay = (time) => new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(time));
  const status = state.open ? `Closes ${windowDay(state.closes)}` : `Opens ${windowDay(state.opens)} · ${state.days} day${state.days === 1 ? '' : 's'}`;
  const stories = transferNews(readerItems, { limit: 3 });
  const ins = (desk.united ?? []).filter((deal) => deal.direction === 'in').length;
  const outs = (desk.united ?? []).filter((deal) => deal.direction === 'out').length;

  body.replaceChildren(
    el('div', { class: 'xd-titlebar' },
      el('div', {}, el('h3', { class: 'xd-title', textContent: 'Transfer desk' }), el('p', { class: 'xd-sub', textContent: `${desk.window.name} window · ${state.open ? 'open' : 'closed'}` })),
      el('span', { class: `xd-state${state.open ? ' is-open' : ''}`, textContent: status })),
    transferLead(desk, team),
    transferMoney(desk),
    xdHead('Done', `${ins} in · ${outs} out`, `See all ${ins + outs}`, () => openList('All transfer deals',
      el('div', { class: 'xd-thead' }, el('span', { textContent: 'Player' }), el('span', { textContent: 'Club' }), el('span', { textContent: 'Fee' })),
      ...[...(desk.united ?? [])].sort(byFee).map(transferRow))),
    transferTable(desk),
    xdHead('Strong links', 'Reader', 'Open Reader', () => { closePopovers(); $('reader-button').click(); }),
    stories.length
      ? el('div', { class: 'xd-stories' }, ...stories.map(transferStory))
      : el('p', { class: 'xd-quiet', textContent: 'No fresh United transfer stories.' }),
    xdHead('Around the league', `${(desk.league ?? []).length} clubs`, 'See all', () => openList('Around the league',
      ...(desk.league ?? []).map((deal) => el('div', { class: 'xd-league-row' },
        clubMarkNode(deal.club), el('b', { textContent: deal.club }), el('span', { textContent: `${deal.player} · ${deal.kind}` }))))),
    transferLeague(desk),
    el('p', { class: 'xd-foot', textContent: 'Reported fees, in pounds. Source: Premier League, Transfermarkt, FPL and the Reader.' }));
}

async function fillTransfers() {
  const menu = $('transfers-menu');
  const body = menu.querySelector('.transfer-body');
  if (!body) return;
  const asked = ++transfersAsked;
  if (!body.firstChild) body.replaceChildren(el('div', { class: 'matches-loading' }, ...Array.from({ length: 5 }, () => el('span', { class: 'skeleton is-thin' }))));
  try {
    const [desk, reader, team] = await Promise.all([loadTransfers(), loadIndex(), loadTeam().catch(() => null)]);
    if (asked !== transfersAsked || menu.hidden) return;
    renderTransferDesk(body, desk, reader?.items ?? [], team);
    const updated = menu.querySelector('.matches-updated');
    if (updated) updated.textContent = `Updated ${clock(desk.updated)} · Premier League, Transfermarkt, FPL and the Reader`;
  } catch {
    if (asked !== transfersAsked || menu.hidden) return;
    body.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: 'The transfer desk could not load. Try again in a minute.' }));
  }
}

function buildTransfers() {
  const menu = $('transfers-menu');
  menu.replaceChildren(sportsSwitch('transfers'), el('div', { class: 'matches-body transfer-body' }), el('p', { class: 'matches-updated', textContent: '' }));
  fillTransfers();
  clearInterval(transfersTimer);
  transfersTimer = setInterval(() => {
    if (menu.hidden) return clearInterval(transfersTimer);
    fillTransfers();
  }, 10 * 60 * 1000);
}

/* ---------- Team desk ---------- */

let teamTimer = null;
let teamAsked = 0;
let teamCache = null;
let teamAt = 0;
let teamGroup = 'DEF';
let teamYear = '';

const TEAM_GROUPS = [['GK', 'GK'], ['DEF', 'DEF'], ['MID', 'MID'], ['FWD', 'FWD']];

async function loadTeam(force = false) {
  if (!force && teamCache && Date.now() - teamAt < 5 * 60_000) return teamCache;
  const response = await fetch('team.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('team');
  teamCache = await response.json();
  teamAt = Date.now();
  return teamCache;
}

function teamStatus(player, compact = false) {
  const state = availability(player);
  const label = compact
    ? (state.label === 'Injured' ? 'INJ'
      : state.label === 'Suspended' ? 'SUSP'
        : state.label.startsWith('Doubt') ? 'DOUBT'
          : state.label === 'Unavailable' ? 'N/A' : state.label)
    : state.label;
  return el('span', { class: `team-status is-${state.tone}`, title: state.label, textContent: label });
}

function teamAvatar(player, extra = '') {
  return personPhoto(player, player.name, extra);
}

function teamSnapshot(players) {
  const total = players.length || 1;
  const counts = TEAM_GROUPS.map(([key]) => ({ key, count: players.filter((player) => player.group === key).length }));
  return el('div', { class: 'tdesk-snapshot' },
    el('div', { class: 'tdesk-bar' }, ...counts.map(({ key, count }) => el('span', { class: `is-${key.toLowerCase()}`, style: `width:${((count / total) * 100).toFixed(1)}%` }))),
    el('div', { class: 'tdesk-legend' }, ...counts.map(({ key, count }) => el('span', {}, el('b', { textContent: String(count) }), ` ${key}`))));
}

function teamGroupTable(players, body, desk) {
  const rows = players.filter((player) => player.group === teamGroup);
  return el('div', { class: 'tdesk-table' },
    el('div', { class: 'tdesk-thead' },
      el('span', { textContent: 'Player' }), el('span', { textContent: 'Value' }), el('span', { textContent: 'Contract' }), el('span', { textContent: 'Min' }), el('span', { textContent: 'Pts' }), el('span', { textContent: 'Status' })),
    ...rows.map((player) => el('button', {
      type: 'button',
      class: 'tdesk-row',
      title: `Open player card for ${player.full || player.name}`,
      on: { click() { openPlayerCard(player, { desk, from: 'team' }); } },
    },
    el('span', { class: 'tdesk-player' },
      teamAvatar(player, 'is-row'),
      el('span', { class: 'tdesk-player-info' },
        el('b', { textContent: player.name }),
        el('span', { textContent: `${player.position || player.group} · ${player.age || '—'}` }))),
    el('span', { class: 'tdesk-value', textContent: valueInPounds(player.value, desk.fx) || player.value || '—', title: player.value || '' }),
    el('span', { class: 'tdesk-cell', textContent: contractText(player.contract) || '—' }),
    el('span', { class: 'tdesk-cell', textContent: String(player.minutes) }),
    el('span', { class: 'tdesk-cell', textContent: String(player.points) }),
    teamStatus(player, true))));
}

function openTeamNews(news, desk) {
  openList('Team news', ...news.map((player) => el('button', {
    type: 'button',
    class: 'tdesk-news-row',
    title: `Open player card for ${player.full || player.name}`,
    on: { click() { openPlayerCard(player, { desk, from: 'team' }); } },
  },
  teamAvatar(player, 'is-news'),
  el('div', { class: 'tdesk-news-copy' }, el('b', { textContent: player.name }), teamStatus(player), el('span', { class: 'tdesk-news-line', textContent: player.news || 'No return date' })))));
}

function openLoansList(loans) {
  openList('Loans out', ...loans.map((loan) => el('div', { class: 'tdesk-loan-row' },
    clubMarkNode(loan.club), el('b', { textContent: loan.player }), el('span', { textContent: loan.club }), el('span', { class: 'tdesk-loan-date', textContent: loan.date ? dayLabel(loan.date) : '' }))));
}

function renderTeamDesk(body, desk) {
  const players = desk.players ?? [];
  const news = teamNews(players);
  const contracts = contractSummary(players);
  const ages = players.map((player) => Number(player.age)).filter((age) => Number.isFinite(age) && age > 0);
  const avg = ages.length ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length) : 0;
  if (!contracts.some((group) => group.year === teamYear)) teamYear = contracts[0]?.year ?? '';
  const shownContract = contracts.find((group) => group.year === teamYear) ?? contracts[0] ?? null;
  const next = md?.next;
  const nextLine = next ? `${next.home.name} v ${next.away.name} · ${dayLabel(next.start)} ${clock(next.start)}` : '';

  body.replaceChildren(
    el('div', { class: 'tdesk-hero' },
      el('img', { class: 'tdesk-crest', src: 'https://a.espncdn.com/i/teamlogos/soccer/500/360.png', alt: '' }),
      el('div', { class: 'tdesk-hero-text' },
        el('h3', { class: 'tdesk-name', textContent: 'Man Utd' }),
        el('p', { class: 'tdesk-sub', textContent: `${players.length} players · avg age ${avg} · ${news.length} unavailable` }),
        nextLine ? el('p', { class: 'tdesk-next', textContent: `Next: ${nextLine}` }) : null)),
    teamSnapshot(players),

    el('div', { class: 'tdesk-sec-head' },
      el('h4', { class: 'tdesk-label', textContent: 'Availability' }),
      news.length > 3 ? el('button', { type: 'button', class: 'tdesk-action', textContent: `All ${news.length}`, on: { click: () => openTeamNews(news, desk) } }) : null),
    news.length
      ? el('div', { class: 'tdesk-news' }, ...news.slice(0, 3).map((player) => el('button', {
        type: 'button',
        class: 'tdesk-news-card',
        title: `Open player card for ${player.full || player.name}`,
        on: { click() { openPlayerCard(player, { desk, from: 'team' }); } },
      },
      teamAvatar(player, 'is-news'),
      el('div', { class: 'tdesk-news-copy' }, el('b', { textContent: player.name }), teamStatus(player), el('span', { class: 'tdesk-news-line', textContent: player.news || 'No return date' })))))
      : el('p', { class: 'xd-quiet', textContent: 'Everyone fit.' }),

    el('div', { class: 'tdesk-sec-head' },
      el('h4', { class: 'tdesk-label', textContent: 'Squad' }),
      el('span', { class: 'tdesk-note', textContent: `${players.length} players` })),
    el('div', { class: 'tdesk-tabs' }, ...TEAM_GROUPS.map(([key, label]) => el('button', {
      type: 'button',
      class: `tdesk-tab${teamGroup === key ? ' is-on' : ''}`,
      textContent: `${label} ${players.filter((player) => player.group === key).length}`,
      on: { click() { teamGroup = key; renderTeamDesk(body, desk); } },
    }))),
    teamGroupTable(players, body, desk),

    el('div', { class: 'tdesk-sec-head' },
      el('h4', { class: 'tdesk-label', textContent: 'Contracts' }),
      el('span', { class: 'tdesk-note', textContent: 'expiry year' })),
    contracts.length
      ? el('div', { class: 'tdesk-years' }, ...contracts.map((group) => el('button', {
        type: 'button',
        class: `tdesk-year${teamYear === group.year ? ' is-on' : ''}`,
        textContent: `${group.year} ${group.names.length}`,
        on: { click() { teamYear = group.year; renderTeamDesk(body, desk); } },
      })))
      : el('p', { class: 'xd-quiet', textContent: 'No contract dates yet.' }),
    shownContract ? el('div', { class: 'tdesk-names' }, ...shownContract.names.map((name) => el('span', { class: 'tdesk-name-chip', textContent: name }))) : null,

    el('div', { class: 'tdesk-sec-head' },
      el('h4', { class: 'tdesk-label', textContent: 'Loans out' }),
      (desk.loans ?? []).length > 5 ? el('button', { type: 'button', class: 'tdesk-action', textContent: `All ${desk.loans.length}`, on: { click: () => openLoansList(desk.loans) } }) : null),
    (desk.loans ?? []).length
      ? el('div', { class: 'tdesk-loans' }, ...(desk.loans ?? []).slice(0, 5).map((loan) => el(loan.link ? 'a' : 'div', {
        class: 'tdesk-loan',
        href: loan.link || undefined,
        target: loan.link ? '_blank' : undefined,
        rel: loan.link ? 'noopener' : undefined,
      }, clubMarkNode(loan.club), el('b', { textContent: loan.player }), el('span', { textContent: loan.club }))))
      : el('p', { class: 'xd-quiet', textContent: 'No loans out.' }),

    el('p', { class: 'xd-foot', textContent: 'Contracts and values from Transfermarkt; availability and form from FPL. GBP values are approximate at today’s rate.' }));
}

async function fillTeam() {
  const menu = $('team-menu');
  const body = menu.querySelector('.team-body');
  if (!body) return;
  const asked = ++teamAsked;
  if (!body.firstChild) body.replaceChildren(el('div', { class: 'matches-loading' }, ...Array.from({ length: 6 }, () => el('span', { class: 'skeleton is-thin' }))));
  try {
    const desk = await loadTeam();
    if (asked !== teamAsked || menu.hidden) return;
    renderTeamDesk(body, desk);
    const updated = menu.querySelector('.matches-updated');
    if (updated) updated.textContent = `Updated ${clock(desk.updated)} · FPL, Transfermarkt and the Premier League`;
  } catch {
    if (asked !== teamAsked || menu.hidden) return;
    body.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: 'The team desk could not load. Try again in a minute.' }));
  }
}

function buildTeam() {
  const menu = $('team-menu');
  teamGroup = 'DEF';
  teamYear = '';
  menu.replaceChildren(sportsSwitch('team'), el('div', { class: 'matches-body team-body' }), el('p', { class: 'matches-updated', textContent: '' }));
  fillTeam();
  clearInterval(teamTimer);
  teamTimer = setInterval(() => {
    if (menu.hidden) return clearInterval(teamTimer);
    fillTeam();
  }, 10 * 60 * 1000);
}

/** Games, Standings, Transfers and Team are one Sports button; this is the switch inside its panel. */
function sportsSwitch(current) {
  const tab = (label, panel) => el('button', {
    type: 'button',
    class: `sports-tab${current === panel ? ' is-on' : ''}`,
    aria: { selected: String(current === panel) },
    textContent: label,
    on: { click: () => openSports(panel) },
  });
  return el('div', { class: 'sports-switch', role: 'tablist', aria: { label: 'Sports' } }, tab('Games', 'games'), tab('Standings', 'standings'), tab('Transfers', 'transfers'), tab('Team', 'team'));
}

function openSports(panel) {
  if (document.body.classList.contains('is-phone')) {
    $(panel === 'standings' ? 'standings-button' : panel === 'transfers' ? 'transfers-button' : panel === 'team' ? 'team-button' : 'matches-button').click();
    return;
  }
  if (deskOn) { showDeskPanel('sports', panel); return; }
  const menu = panel === 'standings' ? $('standings-menu') : panel === 'transfers' ? $('transfers-menu') : panel === 'team' ? $('team-menu') : $('matches-menu');
  togglePopover($('sports-button'), menu, panel === 'standings' ? buildStandings : panel === 'transfers' ? buildTransfers : panel === 'team' ? buildTeam : buildMatches);
}

$('sports-button').addEventListener('click', () => openSports('games'));
$('standings-button').addEventListener('click', () => {
  if (deskOn) showDeskPanel('sports', 'standings');
  else togglePopover($('standings-button'), $('standings-menu'), buildStandings);
});
$('transfers-button').addEventListener('click', () => {
  if (deskOn) showDeskPanel('sports', 'transfers');
  else togglePopover($('sports-button'), $('transfers-menu'), buildTransfers);
});
$('team-button').addEventListener('click', () => {
  if (deskOn) showDeskPanel('sports', 'team');
  else togglePopover($('sports-button'), $('team-menu'), buildTeam);
});

/* ---------- Reader ---------- */

// A story's "Play in a tile" (Watch the story, in src/players.js) puts its video on the wall.
document.addEventListener('multigrid:addstream', (event) => { if (event.detail?.input) { closePopovers(); addStream(event.detail.input); } });

const READER_TAB_KEY = 'multigrid.readertab.v1';
const READER_GROUPS = ['All', 'News', 'Sport', 'Man United', 'Entertainment', 'Tech', 'Travel', 'Podcasts & Video'];
let readerTab = (() => { try { return localStorage.getItem(READER_TAB_KEY) || 'All'; } catch { return 'All'; } })();
let readerTimer = null;
let readerAsked = 0;
let readerStoryAsked = 0;
let readerStoryOpen = false;
let readerListScroll = 0;

function openItem(item) {
  markRead(item.id);
  closePopovers();
  if (item.kind === 'youtube' && item.video) addStream(`https://www.youtube.com/watch?v=${item.video}`);
  else if (item.kind === 'podcast' && item.audio) openPodcast(audioInput(`${item.source}: ${item.title}`, item.audio), { title: item.title, image: item.image, from: item.source });
  else if (deskOn) {
    // In Desk, a story belongs in the Reader column, not on the wall.
    if (!$('reader-menu').classList.contains('is-desk-panel')) showDeskPanel('reader');
    openDeskReaderStory(item);
  } else addStream(readerInput(item.id, item.title));
}

/** Draws one story in the Desk's Reader panel, with a way back to the list. */
async function openDeskReaderStory(item) {
  const menu = $('reader-menu');
  const body = menu.querySelector('.matches-body');
  if (!body) return;
  const asked = ++readerStoryAsked;
  readerAsked += 1;
  readerStoryOpen = true;
  readerListScroll = body.scrollTop;
  menu.classList.add('is-reader-story');
  const bar = (link) => el('div', { class: 'reader-desk-bar' },
    el('button', { type: 'button', class: 'reader-desk-back', on: { click: closeDeskReaderStory } }, icon('back'), el('span', { textContent: 'Reader' })),
    link ? el('a', { class: 'reader-desk-open', href: link, target: '_blank', rel: 'noopener noreferrer' }, icon('open'), el('span', { textContent: 'Open page' })) : null);
  body.replaceChildren(el('div', { class: 'reader-desk-article' }, bar(''), el('p', { class: 'reader-note', textContent: 'Loading…' })));
  body.scrollTop = 0;
  const { page, link } = await readerStoryPage(item.id, item.title);
  if (asked !== readerStoryAsked || !readerStoryOpen || !menu.classList.contains('is-desk-panel') || !body.isConnected) return;
  body.replaceChildren(el('div', { class: 'reader-desk-article' },
    bar(link),
    el('article', { class: 'reader-story reader-desk-story' }, page)));
  body.scrollTop = 0;
}

function closeDeskReaderStory() {
  readerStoryAsked += 1;
  readerStoryOpen = false;
  const menu = $('reader-menu');
  menu.classList.remove('is-reader-story');
  const body = menu.querySelector('.matches-body');
  if (!body) return;
  body.scrollTop = readerListScroll;
  fillReader();
}

const inTab = (item, tab) => tab === 'All' || item.group === tab;

function readerPicture(item, cls) {
  if (!item.image) return null;
  return el('img', {
    class: cls,
    src: item.image,
    alt: '',
    loading: 'lazy',
    decoding: 'async',
    referrerPolicy: 'no-referrer',
    on: { error(event) { event.currentTarget.closest('.rrow-thumb, .rhero-media')?.classList.add('is-missing'); event.currentTarget.remove(); } },
  });
}

function kindBadge(item) {
  // Watch the story: an article with its official video gets the same ▶ Video mark.
  if (item.kind === 'youtube' || item.watch?.video) return el('span', { class: 'rkind is-video' }, icon('play'), 'Video');
  if (item.kind === 'podcast') return el('span', { class: 'rkind is-podcast' }, icon('sound'), 'Listen');
  return null;
}

function readerSource(item) {
  return el('span', { class: 'rsource' },
    el('span', { class: 'rsource-name', style: `color:${sourceColor(item.source)}`, textContent: item.source }),
    el('span', { class: 'rsource-time', textContent: ago(item.time) }));
}

/** The big card at the top of a tab. */
function readerHero(item, read) {
  return el('button', { type: 'button', class: `rhero${read ? ' is-read' : ''}`, on: { click: () => openItem(item) } },
    el('span', { class: 'rhero-media' }, readerPicture(item, 'rhero-img'), kindBadge(item)),
    el('span', { class: 'rhero-text' },
      readerSource(item),
      el('span', { class: 'rhero-title', textContent: item.title }),
      item.summary ? el('span', { class: 'rhero-summary', textContent: item.summary }) : null));
}

function readerRow(item, read) {
  return el('li', { class: `rrow${read ? ' is-read' : ''}` }, el('button', { type: 'button', class: 'rrow-main', on: { click: () => openItem(item) } },
    el('span', { class: 'rrow-text' },
      readerSource(item),
      el('span', { class: 'rrow-title', textContent: item.title }),
      item.summary ? el('span', { class: 'rrow-summary', textContent: item.summary }) : null),
    item.image ? el('span', { class: 'rrow-thumb' }, readerPicture(item, 'rrow-img'), kindBadge(item))
      : kindBadge(item) ? el('span', { class: 'rrow-thumb is-blank' }, kindBadge(item)) : null));
}

/** "Last hour", "Earlier today", "Yesterday", then dates. */
function readerWhen(time, now = Date.now()) {
  if (now - time < 3600000) return 'Last hour';
  const day = new Date(time);
  day.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((today - day) / 86400000);
  if (diff <= 0) return 'Earlier today';
  if (diff === 1) return 'Yesterday';
  return dayFormat.format(new Date(time));
}

function readerTabs(data) {
  const read = readIds();
  const tabs = $('reader-menu').querySelector('.matches-tabs');
  for (const button of tabs.children) {
    const unread = data ? data.items.filter((item) => inTab(item, button.dataset.tab) && !read.has(item.id)).length : 0;
    button.querySelector('.rcount').textContent = unread ? String(unread) : '';
  }
}

async function fillReader() {
  if (readerStoryOpen) return;
  const menu = $('reader-menu');
  const asked = ++readerAsked;
  const body = menu.querySelector('.matches-body');
  if (!body.firstChild) body.replaceChildren(el('div', { class: 'matches-loading' }, ...Array.from({ length: 5 }, () => el('span', { class: 'skeleton' }))));
  const data = await loadIndex(true);
  if (asked !== readerAsked || menu.hidden || readerStoryOpen) return;
  if (!data) {
    body.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: "The Reader couldn't load. Try again in a minute." }));
    return;
  }
  readerTabs(data);
  const read = readIds();
  const items = data.items.filter((item) => inTab(item, readerTab)).sort((a, b) => b.time - a.time).slice(0, 300);
  const unread = items.filter((item) => !read.has(item.id));
  const top = items.find((item) => item.image && !read.has(item.id)) || items.find((item) => item.image) || null;
  const rest = items.filter((item) => item !== top);
  const parts = [];
  if (!hasKey()) parts.push(el('p', { class: 'rlocked' }, icon('reader'), "This device isn't unlocked, so stories open as a summary. Open your Reader unlock link here once to read them in full."));
  parts.push(el('div', { class: 'rtools' },
    el('span', { textContent: unread.length ? `${unread.length} unread` : 'All caught up' }),
    unread.length ? el('button', {
      type: 'button',
      class: 'rmark',
      textContent: 'Mark all as read',
      on: { click() { markAllRead(items.map((item) => item.id)); fillReader(); } },
    }) : null));
  if (!items.length) parts.push(el('p', { class: 'match-quiet is-empty', textContent: 'Nothing here yet.' }));
  if (top) parts.push(readerHero(top, read.has(top.id)));
  let heading = '';
  let list = null;
  for (const item of rest) {
    const when = readerWhen(item.time);
    if (when !== heading) {
      heading = when;
      list = el('ul', { class: 'rlist' });
      parts.push(el('h4', { class: 'match-day', textContent: when }), list);
    }
    list.append(readerRow(item, read.has(item.id)));
  }
  const scroll = body.scrollTop;
  body.replaceChildren(...parts);
  body.scrollTop = scroll;
  const stale = Date.now() - data.updated > 2 * 3600000;
  const footer = menu.querySelector('.matches-updated');
  footer.classList.toggle('is-stale', stale);
  footer.textContent = `Updated ${ago(data.updated)} · ${data.items.length} stories`;
}

function buildReader() {
  const menu = $('reader-menu');
  readerStoryAsked += 1;
  readerStoryOpen = false;
  readerListScroll = 0;
  menu.classList.remove('is-reader-story');
  if (!READER_GROUPS.includes(readerTab)) readerTab = 'All';
  const tabs = el('div', { class: 'matches-tabs', role: 'tablist' }, ...READER_GROUPS.map((name) => el('button', {
    type: 'button',
    role: 'tab',
    class: `matches-tab${name === readerTab ? ' is-on' : ''}`,
    aria: { selected: String(name === readerTab) },
    on: {
      click(event) {
        readerTab = name;
        try { localStorage.setItem(READER_TAB_KEY, name); } catch {}
        for (const other of tabs.children) {
          const on = other === event.currentTarget;
          other.classList.toggle('is-on', on);
          other.setAttribute('aria-selected', String(on));
        }
        event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        readerStoryAsked += 1;
        readerStoryOpen = false;
        menu.classList.remove('is-reader-story');
        const body = menu.querySelector('.matches-body');
        body.replaceChildren();
        body.scrollTop = 0;
        fillReader();
      },
    },
  }, el('span', { textContent: name }), el('span', { class: 'rcount' }))));
  for (const [index, button] of [...tabs.children].entries()) button.dataset.tab = READER_GROUPS[index];
  menu.replaceChildren(tabs, el('div', { class: 'matches-body' }), el('p', { class: 'matches-updated', textContent: '' }));
  requestAnimationFrame(() => tabs.querySelector('.is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
  fillReader();
  clearInterval(readerTimer);
  readerTimer = setInterval(() => {
    if ($('reader-menu').hidden) return clearInterval(readerTimer);
    fillReader();
  }, 5 * 60 * 1000);
}

$('reader-button').addEventListener('click', () => {
  if (deskOn) showDeskPanel('reader');
  else togglePopover($('reader-button'), $('reader-menu'), buildReader);
});

/** The Reader's unlock link, opened or pasted into Add stream. */
function unlockReader(key) {
  if (saveKey(key)) {
    toast('Reader unlocked on this device. Stories now open in full.');
    // Stories already on screen were drawn locked, so they're drawn again.
    for (const tile of ws.tiles) if (tile.input?.startsWith('reader:')) grid.viewFor(tile.id)?.player?.start();
  }
  else toast("That unlock link didn't come through whole. Copy it again.");
}
function receiveReaderKey() {
  if (!location.hash.startsWith(KEY_PREFIX)) return false;
  const key = keyFromText(location.hash);
  history.replaceState(null, '', location.pathname + location.search);
  unlockReader(key);
  return true;
}
window.addEventListener('hashchange', receiveReaderKey);

/* ---------- Matches ---------- */

const SHOWN_TABS = MATCH_TABS.filter((tab) => !tab.hidden);
// Games always opens on My teams.
let matchesTab = SHOWN_TABS[0];
let matchesTimer = null;
let matchesAsked = 0;
let matchesFetched = 0;
let matchesLive = false;
let matchYesterdayOpen = false;
const matchOpen = new Set();
const matchDetails = new Map();

// ESPN's channel names that differ from what a favorite would be called.
const CHANNEL_ALIASES = { USANET: 'USANETWORK', FOXSPORTS1: 'FS1', FS1: 'FOXSPORTS1' };
const NOT_CHANNELS = new Set(['youtube', 'youtubechannel', 'youtubeshorts', 'twitch', 'tiktok', 'tiktokprofile', 'tiktoklive', 'blueskyvideos', 'x', 'kick', 'file', 'podcastshow']);

/** A favorite showing one of the game's channels, if there is one. */
function favoriteForChannels(names) {
  const favorites = listFavorites().filter((item) => !NOT_CHANNELS.has(parseSource(item.input).kind));
  for (const name of names) {
    const key = guideKey(name);
    const wanted = [key, CHANNEL_ALIASES[key]].filter(Boolean);
    const hit = favorites.find((item) => wanted.includes(guideKey(item.name)));
    if (hit) return hit;
  }
  return null;
}

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
const monthDay = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
function daysAway(time) {
  const day = new Date(time);
  day.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((day - today) / 86400000);
}
/** A local calendar day as YYYY-MM-DD. ISO strings would turn into tomorrow after 8pm in Toronto. */
function dayKey(time = Date.now()) {
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
/** Today and the current Monday-Sunday week, as YYYY-MM-DD keys. */
function weekKeys(now = Date.now()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { today: dayKey(now), start: dayKey(start.getTime()), end: dayKey(end.getTime()) };
}

/** The week ahead: tomorrow through the next seven days. Today belongs to the Today view. */
function weekAheadKeys(now = Date.now()) {
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() + 1);
  const end = new Date(from);
  end.setDate(end.getDate() + 7);
  return { today: dayKey(now), from: dayKey(from.getTime()), end: dayKey(end.getTime()) };
}

function weekAheadLabel(now = Date.now()) {
  const { from, end } = weekAheadKeys(now);
  if (from >= end) return 'Nothing left this week';
  const start = new Date(`${from}T12:00:00`);
  const last = new Date(new Date(`${end}T12:00:00`).getTime() - 86400000);
  const short = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
  return start.toDateString() === last.toDateString() ? short.format(start) : `${short.format(start)}–${short.format(last)}`;
}
function dayLabel(time) {
  const diff = daysAway(time);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return dayFormat.format(new Date(time));
}
/** "Today", "Sat" within the week, "Nov 29" further out: it has to fit a narrow column. */
function shortDay(time) {
  const diff = daysAway(time);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return diff > 1 && diff < 7 ? weekday.format(new Date(time)) : monthDay.format(new Date(time));
}

function crestOf(side, size) {
  if (!side.logo) return el('span', { class: 'crest crest-blank', style: `--size:${size}px`, textContent: (side.abbr || side.name).slice(0, 3) });
  const img = el('img', { class: 'crest', style: `--size:${size}px`, src: crest(side.logo, size * 2), alt: '', width: size, height: size, loading: 'lazy', decoding: 'async' });
  img.addEventListener('error', () => img.replaceWith(el('span', { class: 'crest crest-blank', style: `--size:${size}px`, textContent: (side.abbr || side.name).slice(0, 3) })), { once: true });
  return img;
}

function liveBadge(match) {
  return el('span', { class: 'live-badge' }, el('span', { class: 'live-dot' }), shortClock(match.detail) || 'Live');
}

function finalText(match) {
  if (match.sport === 'soccer/all') return /pen|aet/i.test(match.detail) ? match.detail : 'FT';
  return match.detail && match.detail !== 'Final' ? match.detail : 'Final';
}

function watchButton(match, compact = false) {
  const favorite = match.tv.length ? favoriteForChannels(match.tv) : null;
  if (!favorite) return null;
  return el('button', {
    type: 'button',
    class: `match-watch${compact ? ' is-compact' : ''}`,
    title: `Watch on ${favorite.name}`,
    on: {
      click(event) {
        event.stopPropagation();
        closePopovers();
        addStream(favorite.input);
        toast(`Added ${favorite.name}.`);
      },
    },
  }, icon('play'), compact ? 'Watch' : `Watch on ${favorite.name}`);
}

const moment = {
  goal: () => el('span', { class: 'mo-icon mo-goal', aria: { label: 'Goal' } }),
  yellow: () => el('span', { class: 'mo-icon mo-card is-yellow', aria: { label: 'Yellow card' } }),
  red: () => el('span', { class: 'mo-icon mo-card is-red', aria: { label: 'Red card' } }),
};

function detailsBody(match, details) {
  const parts = [];
  if (details.moments?.length) {
    parts.push(el('ol', { class: 'moments' }, ...details.moments.map((item) => {
      const who = el('span', { class: 'mo-who' }, moment[item.kind](), el('span', { class: 'mo-name', textContent: item.player || '—' }),
        item.note ? el('span', { class: 'mo-note', textContent: item.note }) : null);
      return el('li', { class: `mo${item.home ? ' is-home' : ' is-away'}${item.kind === 'goal' ? ' is-goal' : ''}` },
        item.home ? who : el('span'), el('span', { class: 'mo-minute', textContent: item.minute }), item.home ? el('span') : who);
    })));
  } else if (details.periods?.home?.length) {
    const count = Math.max(details.periods.home.length, details.periods.away.length);
    const regular = match.sport === 'basketball/nba' || match.sport === 'football/nfl' ? 4 : count;
    const heads = Array.from({ length: count }, (_, i) => (i < regular ? String(i + 1) : i === regular ? 'OT' : `${i - regular + 1}OT`));
    const row = (side, lines) => el('tr', { class: side.winner ? 'is-winner' : '' },
      el('th', { scope: 'row' }, crestOf(side, 16), el('span', { textContent: side.abbr || side.name })),
      ...heads.map((_, i) => el('td', { textContent: lines[i] ?? '' })),
      el('td', { class: 'total', textContent: side.score }));
    parts.push(el('table', { class: 'periods' },
      el('thead', {}, el('tr', {}, el('th', {}), ...heads.map((head) => el('th', { textContent: head })), el('th', { class: 'total', textContent: 'T' }))),
      el('tbody', {}, row(match.home, details.periods.home), row(match.away, details.periods.away))));
  } else if (match.state !== 'pre') {
    parts.push(el('p', { class: 'match-quiet', textContent: match.sport === 'soccer/all' ? 'No goals or cards yet.' : 'No score by quarter yet.' }));
  }
  const facts = [details.venue || match.venue, match.tv.length ? match.tv.slice(0, 3).join(' · ') : ''].filter(Boolean);
  const watch = watchButton(match);
  const lineups = lineupsButton(match);
  const actions = lineups || watch ? el('span', { class: 'match-actions' }, lineups, watch) : null;
  if (facts.length || actions) {
    parts.push(el('div', { class: 'match-facts' },
      el('span', { class: 'match-facts-text' }, ...facts.map((text, i) => el('span', { class: i ? 'fact-tv' : 'fact-venue', textContent: text }))),
      actions));
  }
  return parts;
}

/* ---------- Lineup board ---------- */

let lineupMatch = null;
let lineupTimer = null;
let lineupAsked = 0;

const ROW_SPREAD = {
  1: [50], 2: [30, 70], 3: [20, 50, 80], 4: [14, 38, 62, 86], 5: [10, 30, 50, 70, 90], 6: [8, 25, 42, 58, 75, 92],
};
const rowY = (count, index) => ROW_SPREAD[count]?.[index] ?? 50;

function lineupsButton(match) {
  if (match.sport !== 'soccer/all') return null;
  return el('button', {
    type: 'button',
    class: 'match-lineups',
    title: `Lineups for ${match.home.name} v ${match.away.name}`,
    on: {
      click(event) {
        event.stopPropagation();
        openLineups(match);
      },
    },
  }, icon('pitch', 14), 'Lineups');
}

function lineupPitch(side) {
  const pitch = el('div', { class: 'lineup-pitch', style: `--team:${side.match.color || 'var(--accent)'}` });
  // SofaScore's ratings and average positions only belong to the Matchday match, not to every
  // line-up board the app opens for other games.
  const mine = lineupMatch?.id === mdMatch()?.id;
  const sideKey = side.home ? 'home' : 'away';
  const ratingMap = mine ? mdGapRatings()?.[sideKey] : null;
  const positionMap = mine ? mdGapPositions()?.[sideKey] : null;
  pitch.append(
    el('span', { class: 'lp-half' }),
    el('span', { class: 'lp-circle' }),
    el('span', { class: 'lp-box' }),
    el('span', { class: 'lp-six' }),
    el('span', { class: 'lp-goal' }));
  const rows = formationRows(side.formation, side.starters);
  rows.forEach((row, rowIndex) => {
    // Rows run from the goalkeeper (bottom) to the attack (top); players spread left to right.
    const y = rows.length === 1 ? 50 : 86 - (rowIndex / (rows.length - 1)) * 74;
    row.forEach((player, index) => {
      const average = playerValue(positionMap, player);
      const left = pitchLeft(row.length, index, average);
      const rating = playerValue(ratingMap, player);
      pitch.append(el('button', {
        type: 'button',
        class: 'lp-player',
        style: `left:${left}%;top:${y}%`,
        title: [player.name, player.position, rating ? `SofaScore ${rating.toFixed(1)}` : ''].filter(Boolean).join(' · '),
        aria: { label: `Open player card for ${player.name}` },
        on: { click() { openPlayerCard(player, { side, match: lineupMatch }); } },
      },
      el('span', { class: 'lp-shirt' }, player.jersey || '•', rating != null ? el('span', { class: 'lp-rating', textContent: rating.toFixed(1) }) : null),
      el('small', { class: 'lp-name', textContent: player.short || player.name })));
    });
  });
  return pitch;
}

function renderLineups(match, lineups) {
  const body = $('lineup-body');
  const sides = lineups.map((side) => ({ ...side, match: side.home ? match.home : match.away }));
  const tabs = el('div', { class: 'lineup-teams' });
  const panel = el('div', { class: 'lineup-panel' });
  let active = 0;
  const draw = () => {
    [...tabs.children].forEach((button, index) => {
      const on = index === active;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-selected', String(on));
    });
    const side = sides[active];
    const bench = side.subs.slice().sort((a, b) => (Number(a.jersey) || 999) - (Number(b.jersey) || 999) || a.name.localeCompare(b.name));
    const subs = bench.length
      ? [el('h4', { class: 'lineup-label', textContent: `Subs (${bench.length})` }),
        el('div', { class: 'lineup-subs' }, ...bench.map((player) => el('button', {
          type: 'button',
          class: 'lineup-sub',
          title: `Open player card for ${player.name}`,
          on: { click() { openPlayerCard(player, { side, match: lineupMatch }); } },
        },
        el('span', { class: 'lp-sub-num', textContent: player.jersey || '' }),
        el('span', { class: 'lp-sub-name', textContent: player.name, title: player.name }),
        player.position ? el('span', { class: 'lp-sub-pos', textContent: player.position }) : null)))]
      : [];
    panel.replaceChildren(
      el('div', { class: 'lineup-meta' }, el('span', { textContent: 'Starting XI' }), el('b', { textContent: side.formation || 'Formation' })),
      lineupPitch(side),
      ...subs);
  };
  sides.forEach((side, index) => {
    tabs.append(el('button', {
      type: 'button',
      class: 'lineup-team',
      title: side.match.full || side.match.name,
      aria: { selected: String(index === 0) },
      on: { click() { active = index; draw(); } },
    }, crestOf(side.match, 22), el('b', { textContent: side.match.name || side.team })));
  });
  draw();
  body.replaceChildren(tabs, panel, el('p', { class: 'lineup-source', textContent: `Lineups from ESPN · Updated ${clock(Date.now())}` }));
}

function lineupNote(match, title, text, canCheck = true) {
  return el('div', { class: 'lineup-note' },
    el('span', { class: 'lineup-note-icon' }, icon('pitch', 22)),
    el('b', { textContent: title }),
    el('span', { textContent: text }),
    canCheck ? el('button', { type: 'button', class: 'lineup-check', on: { click() { fetchLineups(); } } }, 'Check again') : null);
}

function scheduleLineups(match) {
  clearInterval(lineupTimer);
  lineupTimer = null;
  if (match.state === 'post') return;
  // The dialog can stay open for days; only ask ESPN when kickoff is close.
  lineupTimer = setInterval(() => {
    if (!$('lineup-dialog').open) {
      clearInterval(lineupTimer);
      lineupTimer = null;
      return;
    }
    const now = Date.now();
    const near = match.state === 'in'
      || (match.state === 'pre' && now >= match.start - 90 * 60000 && now < match.start + 30 * 60000);
    if (near && !document.hidden) fetchLineups(true);
  }, 60 * 1000);
}

async function fetchLineups(auto = false) {
  const match = lineupMatch;
  if (!match) return;
  const asked = ++lineupAsked;
  if (!auto) $('lineup-body').replaceChildren(lineupNote(match, 'Checking lineups…', 'Asking ESPN for the teams.', false));
  try {
    const data = await loadDetails(match);
    if (asked !== lineupAsked || lineupMatch !== match || !$('lineup-dialog').open) return;
    const lineups = Array.isArray(data?.lineups) ? data.lineups : [];
    if (lineups.length) {
      clearInterval(lineupTimer);
      lineupTimer = null;
      renderLineups(match, lineups);
      return;
    }
    const text = match.state === 'pre'
      ? 'ESPN usually posts them about an hour before kickoff. The board starts checking each minute once kickoff is close.'
      : "ESPN doesn't have a lineup for this game yet.";
    $('lineup-body').replaceChildren(lineupNote(match, match.state === 'pre' ? "Lineups aren't out yet" : "Lineups aren't available", text));
    scheduleLineups(match);
  } catch {
    if (asked !== lineupAsked || lineupMatch !== match || !$('lineup-dialog').open) return;
    $('lineup-body').replaceChildren(lineupNote(match, "Couldn't get the lineups", 'ESPN did not answer. Try again in a minute.'));
    scheduleLineups(match);
  }
}

function openLineups(match) {
  lineupMatch = match;
  lineupAsked += 1;
  clearInterval(lineupTimer);
  lineupTimer = null;
  const when = match.state === 'pre' ? `${dayLabel(match.start)} · ${clock(match.start)}`
    : match.state === 'post' ? finalText(match)
      : match.detail || 'Live';
  $('lineup-match').textContent = `${match.home.name} v ${match.away.name} · ${when}`;
  $('lineup-body').replaceChildren(lineupNote(match, 'Checking lineups…', 'Asking ESPN for the teams.', false));
  openDialog($('lineup-dialog'));
  fetchLineups();
}

/* ---------- Player card ---------- */

// A player is a face on the line-up or a row in the Team desk; the card is the detail behind
// that face. United players get the squad's season and form; an opponent gets this match only.

let playerAsked = 0;

const UNITED_TEAM_ID = '360';
const UNITED_CREST = 'https://a.espncdn.com/i/teamlogos/soccer/500/360.png';

const isUnitedTeam = (team) => String(team?.id ?? '') === UNITED_TEAM_ID
  || /man(?:chester)?\s+(?:united|utd)\b/i.test(String(team?.name || team?.full || ''));

function playerRole(player, match) {
  if (!match) return '';
  if (player.starter) {
    if (match.state === 'pre') return 'Starting XI';
    return player.subbedOut ? 'Started · off' : 'Started';
  }
  if (player.subbedIn) return 'Sub · on';
  return match.state === 'pre' ? 'Sub' : 'Sub · not on yet';
}

function playerStatTile(label, value) {
  return el('div', { class: 'pc-stat' }, el('b', { textContent: String(value) }), el('span', { textContent: label }));
}

/** The short match line: minutes, goals, assists, shots, passes, duels, only where sent. */
function playerMatchTiles(stats) {
  if (!stats) return [];
  const tiles = [];
  if (stats.minutes != null) tiles.push(['Minutes', `${stats.minutes}'`]);
  if (stats.goals != null) tiles.push(['Goals', stats.goals]);
  if (stats.assists != null) tiles.push(['Assists', stats.assists]);
  if (stats.shots != null) tiles.push(['Shots', stats.shotsOnTarget != null ? `${stats.shots} (${stats.shotsOnTarget})` : stats.shots]);
  if (stats.passes != null) tiles.push(['Passes', stats.passesTotal != null ? `${stats.passes}/${stats.passesTotal}` : stats.passes]);
  if (stats.duelsWon != null) tiles.push(['Duels', stats.duelsTotal != null ? `${stats.duelsWon}/${stats.duelsTotal}` : stats.duelsWon]);
  return tiles;
}

function playerMatchLine(match) {
  if (!match) return '';
  if (match.state === 'pre') {
    return `${match.home.name} v ${match.away.name} · ${dayLabel(match.start)} ${clock(match.start)}`;
  }
  const score = `${match.home.score ?? ''}–${match.away.score ?? ''}`.trim();
  const when = match.state === 'in' ? (match.detail || 'Live') : finalText(match);
  return `${match.home.name} ${score} ${match.away.name} · ${when}`.replace(/\s+/g, ' ').trim();
}

function playerFormRow(game) {
  const dnp = !(Number(game?.minutes) > 0);
  const date = game?.date ? String(game.date) : '';
  return el('div', {
    class: `pc-form-row${dnp ? ' is-dnp' : ''}`,
    title: [date, game?.round ? `Round ${game.round}` : ''].filter(Boolean).join(' · '),
  },
  el('span', { class: 'pc-form-opp' }, el('b', { textContent: game?.opponent || '?' }), el('i', { textContent: game?.home ? 'H' : 'A' })),
  el('span', { class: 'pc-form-min', textContent: dnp ? 'DNP' : `${game.minutes}'` }),
  el('span', { class: 'pc-form-ga', textContent: dnp ? '—' : `${game.goals || 0}G ${game.assists || 0}A` }),
  el('span', { class: 'pc-form-pts', textContent: dnp ? '—' : `${game.points || 0} pts` }));
}

function playerSection(label, note, ...children) {
  return el('section', { class: 'pc-sec' },
    el('div', { class: 'pc-sec-head' },
      el('h4', { class: 'pc-label', textContent: label }),
      note ? el('span', { class: 'pc-note', textContent: note }) : null),
    ...children.filter(Boolean));
}

function playerCard(player, context, squad) {
  const fromTeam = context.from === 'team';
  const match = context.match;
  const side = context.side;
  const team = fromTeam ? { name: 'Man Utd', id: UNITED_TEAM_ID, logo: UNITED_CREST } : side?.match;
  const united = fromTeam || isUnitedTeam(team);
  const desk = context.desk || teamCache;
  const name = squad?.full || player.full || player.name || 'Player';
  const shirt = squad?.shirt || Number(player.jersey) || 0;
  const position = squad?.position || player.group || player.position || '';
  const age = squad?.age || player.age || 0;
  const photo = squad?.photo || player.photo;
  const role = playerRole(player, match);
  const liveMatch = match && String(match.id) === String(mdMatch()?.id);
  const stats = liveMatch ? playerValue(mdGapPlayers()?.[side?.home ? 'home' : 'away'], player) : null;
  const rating = Number(stats?.rating);
  const ratingClass = Number.isFinite(rating) && rating > 0
    ? (rating >= 7.5 ? ' is-good' : rating < 6.5 ? ' is-low' : '')
    : '';
  const subline = [position, age ? `${age}` : '', shirt ? `#${shirt}` : ''].filter(Boolean).join(' · ');
  const availability = squad ? teamStatus(squad) : null;
  const blank = () => el('span', { class: 'pc-photo is-blank', textContent: initialsOf(name) });
  const photoNode = photo ? el('img', { class: 'pc-photo', src: photo, alt: '', loading: 'lazy' }) : blank();
  if (photo) photoNode.addEventListener('error', () => photoNode.replaceWith(blank()), { once: true });

  const hero = el('div', { class: 'pc-hero' },
    photoNode,
    el('div', { class: 'pc-id' },
      el('h3', { class: 'pc-name', textContent: name }),
      subline ? el('p', { class: 'pc-sub', textContent: subline }) : null,
      team ? el('div', { class: 'pc-club' }, crestOf(team, 18), el('span', { textContent: team.name || 'Man Utd' })) : null,
      role || availability
        ? el('div', { class: 'pc-tags' },
          role ? el('span', { class: 'pc-tag', textContent: role }) : null,
          availability)
        : null),
    Number.isFinite(rating) && rating > 0
      ? el('div', { class: `pc-rating${ratingClass}`, title: 'This match' }, el('b', { textContent: rating.toFixed(1) }), el('span', { textContent: 'rating' }))
      : null);

  const sections = [];
  if (match) {
    const tiles = (player.starter || player.subbedIn) && stats?.minutes !== 0 ? playerMatchTiles(stats) : [];
    const quiet = match.state === 'pre'
      ? (player.starter ? 'Line-ups are in. Stats appear after kick-off.' : 'On the bench. Stats appear if they come on.')
      : role === 'Sub · not on yet' ? 'Not on yet.'
        : role ? `${role}.` : 'No match stats yet.';
    sections.push(playerSection('This match', '', el('p', { class: 'pc-match', textContent: playerMatchLine(match) }),
      tiles.length
        ? el('div', { class: 'pc-stats' }, ...tiles.map(([label, value]) => playerStatTile(label, value)))
        : el('p', { class: 'pc-quiet', textContent: quiet })));
  }

  if (squad) {
    const contract = contractText(squad.contract);
    const worth = valueInPounds(squad.value, desk?.fx) || squad.value || '';
    const facts = [
      contract ? `Contract ${contract}` : '',
      worth ? `Value ${worth}` : '',
    ].filter(Boolean).map((text) => el('span', { class: 'pc-fact', textContent: text }));
    sections.push(playerSection('This season', 'Premier League',
      el('div', { class: 'pc-stats is-four' },
        playerStatTile('Minutes', squad.minutes ?? 0),
        playerStatTile('Goals', squad.goals ?? 0),
        playerStatTile('Assists', squad.assists ?? 0),
        playerStatTile('Points', squad.points ?? 0)),
      facts.length ? el('div', { class: 'pc-facts' }, ...facts) : null));

    if (Array.isArray(squad.recent) && squad.recent.length) {
      sections.push(playerSection('Last five', 'Premier League',
        el('div', { class: 'pc-form' }, ...squad.recent.map(playerFormRow))));
    }
  }

  const next = md?.next;
  if (united && next && (!match || String(next.id) !== String(match.id))) {
    const when = Number.isFinite(next.start) ? `${dayLabel(next.start)} · ${clock(next.start)}` : '';
    sections.push(playerSection('Next', when,
      el('div', { class: 'pc-next-line' },
        crestOf(next.home, 20), el('b', { textContent: next.home.name }),
        el('span', { class: 'pc-next-v', textContent: 'v' }),
        crestOf(next.away, 20), el('b', { textContent: next.away.name }))));
  }

  if (!united) {
    sections.push(el('p', { class: 'pc-foot', textContent: 'Opposition player: this match’s card. Season and contract are shown for the United squad.' }));
  }

  return [hero, ...sections];
}

function openPlayerCard(player, context = {}) {
  if (!player) return;
  const asked = ++playerAsked;
  const box = $('player-dialog');
  const fromTeam = context.from === 'team';
  const united = fromTeam || isUnitedTeam(context.side?.match);
  const known = fromTeam ? player
    : teamCache ? findSquadPlayer(player.name, teamCache.players) : null;
  $('player-back-label').textContent = fromTeam ? 'Back to Team' : 'Back to line-up';
  box.setAttribute('aria-label', `Player card for ${player.full || player.name || 'player'}`);
  const draw = (squad) => {
    if (asked !== playerAsked) return;
    $('player-body').replaceChildren(...playerCard(player, context, squad));
    $('player-body').scrollTop = 0;
  };
  draw(known);
  if (!box.open) openDialog(box);
  if (united && !fromTeam && !known && !teamCache) {
    loadTeam().then((desk) => {
      if (asked !== playerAsked) return;
      const squad = findSquadPlayer(player.name, desk.players);
      if (squad) draw(squad);
    }).catch(() => {});
  }
}

function fillDetails(match, holder, refresh = false) {
  if (match.state === 'pre') {
    holder.replaceChildren(...detailsBody(match, { venue: match.venue }));
    return;
  }
  const known = matchDetails.get(match.id);
  if (known && !(refresh && match.state === 'in')) {
    if (known.data) holder.replaceChildren(...detailsBody(match, known.data));
    if (known.data || known.failed) return;
  }
  if (!known?.data) holder.replaceChildren(el('p', { class: 'match-quiet', textContent: 'Loading…' }));
  const entry = { data: known?.data || null, failed: false };
  matchDetails.set(match.id, entry);
  loadDetails(match).then((data) => {
    entry.data = data;
    if (holder.isConnected) holder.replaceChildren(...detailsBody(match, data));
  }).catch(() => {
    entry.failed = true;
    if (holder.isConnected && !entry.data) holder.replaceChildren(...detailsBody(match, { venue: match.venue, moments: match.moments }));
  });
}

/** One game: status on the left, both teams with crests and scores, a tap opens the details. */
/* Highlights: official highlights videos for finished games, found by the Reader's job
   (tools/build-highlights.mjs) and kept in highlights.json, up to three per game, best first. */
let highlightsData = null;
let highlightsAt = 0;
let reactionsData = null;
let reactionsAt = 0;
async function loadHighlights() {
  if (highlightsData && Date.now() - highlightsAt < 5 * 60000) return highlightsData;
  const data = await loadJob('highlights.json');
  if (data?.games) { highlightsData = data; highlightsAt = Date.now(); }
  return highlightsData;
}

/** The five-minute fan reaction feed, separate from the slower Reader/highlights job. */
async function loadMatchdayReactions() {
  if (reactionsData && Date.now() - reactionsAt < 2 * 60000) return reactionsData;
  const data = await loadJob('matchday-reactions.json');
  if (data?.videos) { reactionsData = data; reactionsAt = Date.now(); }
  return reactionsData;
}
const highlightsOf = (match) => highlightsData?.games?.[match.id]?.videos ?? [];
const highlightsInput = (video) => `https://www.youtube.com/watch?v=${video.id}`;

function playHighlights(match) {
  const [first] = highlightsOf(match);
  if (!first) return;
  closePopovers();
  addStream(highlightsInput(first), { mode: 'add' }, `Highlights · ${gameName(match)}`);
}

/** The tile was playing one of a game's highlights and YouTube refused it: try that game's next one. */
function nextHighlights(id) {
  const tile = tileById(id);
  if (!tile?.input || !highlightsData) return false;
  for (const game of Object.values(highlightsData.games)) {
    const at = game.videos.findIndex((video) => highlightsInput(video) === tile.input);
    if (at === -1) continue;
    const next = game.videos[at + 1];
    if (next) {
      addStream(highlightsInput(next), { mode: 'replace', id }, tile.title);
      return true;
    }
    toast("These highlights can't be played here. YouTube may only allow them in another country.");
    return false;
  }
  return false;
}

/** The same small spot on every row; a finished game with highlights shows its play button there. */
function highlightsButton(match) {
  const slot = el('span', { class: 'mrow-hl' });
  const fill = () => {
    if (match.state !== 'post' || !highlightsOf(match).length) return;
    slot.replaceChildren(el('span', {
      class: 'mrow-hl-button', role: 'button', tabIndex: 0, title: 'Watch the highlights', aria: { label: `Highlights: ${gameName(match)}` },
      on: {
        click(event) { event.stopPropagation(); playHighlights(match); },
        keydown(event) { if (event.key === 'Enter') { event.stopPropagation(); playHighlights(match); } },
      },
    }, icon('film', 15)));
  };
  if (highlightsData) fill();
  else if (match.state === 'post') loadHighlights().then(fill);
  return slot;
}

/* Matchday: your team's game day made an occasion, like Sky's Super Sunday (src/matchday.js).
   Earlier on the day the game leads the home banner's rotation; from two hours before kick-off
   (or when the TV coverage starts) the build-up takes the banner over; during the game Game mode
   has a match centre tab (on a phone: a sheet from the ticker or Sports); afterwards the
   full-time card tells the story for the rest of the day; other days a slim line counts down. */
// var, not const: Game mode and the ticker can ask before this part of the file has run.
var md = { team: matchdayTeam(), // eslint-disable-line no-var
  match: null, next: null, last: null, data: null, odds: null, chances: [], broadcast: null, found: 0, fetched: 0, oddsAt: 0, phase: 'off', hold: false,
  gaps: null, gapsAt: 0, fotmob: null, fotmobGaps: null, fotmobAt: 0, heat: '', heatShown: false };
var mdTimer = null; // eslint-disable-line no-var
const MD_SUMMARY = 'https://site.api.espn.com/apis/site/v2/sports/soccer/all/summary?event=';

function mdMatch() { return md ? md.data?.match ?? md.match : null; }
function mdSide(match = mdMatch()) { return match?.home.id === md.team.id ? 'home' : 'away'; }
function mdOther(match = mdMatch()) { return mdSide(match) === 'home' ? 'away' : 'home'; }
function mdPhase(now = Date.now()) { return md ? phaseOf(mdMatch(), now, md.broadcast?.start) : 'off'; }

/** Man Utd's colour is the accent; the opponent stays neutral so the two sets never merge. */
function syncMatchdayColour() {
  const match = mdMatch();
  const raw = match?.[mdSide(match)]?.color;
  document.documentElement.style.setProperty('--md-team', /^#[0-9a-f]{6}$/i.test(raw || '') ? raw : '#da291c');
}

/* SofaScore first; when it is blocked, the already-loaded FotMob JSON fills the same gaps. */
const mdGapStats = () => (md?.gaps?.stats?.all?.length ? md.gaps.stats : md?.fotmobGaps?.stats);
const mdGapRatings = () => ((md?.gaps?.ratings?.home?.size || md?.gaps?.ratings?.away?.size) ? md.gaps.ratings : md?.fotmobGaps?.ratings);
const mdGapPlayers = () => ((md?.gaps?.players?.home?.size || md?.gaps?.players?.away?.size) ? md.gaps.players : md?.fotmobGaps?.players);
const mdGapPositions = () => ((md?.gaps?.positions?.home?.size || md?.gaps?.positions?.away?.size) ? md.gaps.positions : md?.fotmobGaps?.positions);
const mdGapMomentum = () => (md?.gaps?.momentum?.length ? md.gaps.momentum : md?.fotmobGaps?.momentum);
const mdGapEvent = () => ((md?.gaps?.event?.referee?.name || md?.gaps?.event?.attendance) ? md.gaps.event : md?.fotmobGaps?.event);

/** Today's game and the next one, from your teams' schedules (the same answer the home screen uses). */
function findMatchday(sections, now = Date.now()) {
  const card = (sections ?? []).find(({ card: item }) => item.title === md.team.title)?.card;
  if (!card) return;
  const { today, next } = pickMatches([card.last, card.live, ...(card.upcoming ?? [])].filter(Boolean), now);
  if (today?.id !== md.match?.id) {
    md.data = null;
    md.odds = null;
    md.fetched = 0;
    md.oddsAt = 0;
    md.broadcast = null;
    md.gaps = null;
    md.gapsAt = 0;
    md.fotmob = null;
    md.fotmobGaps = null;
    md.fotmobAt = 0;
    md.heat = '';
    md.heatShown = false;
    md.chances = today ? loadChances(today.id) : [];
  }
  // A fresher state from the match file wins over the schedule's.
  md.match = today && md.data?.match?.id === today.id ? md.data.match : today;
  md.next = next;
  md.last = card.last;
  md.found = now;
}

/** Which of your channels shows the game, from your TV guide. Kept once found (listings end). */
function findMatchdayBroadcast() {
  const match = mdMatch();
  if (!match) return null;
  const favorites = listFavorites().filter((item) => !NOT_CHANNELS.has(parseSource(item.input).kind));
  return findBroadcast(match, favorites, (item) => showsBetween(item.name, parseSource(item.input), match.start - 6 * 3600000, match.start + 900000));
}

async function matchdayOdds() {
  const match = mdMatch();
  const slug = md.data?.league?.slug || '';
  const tag = MY_LEAGUES.find((league) => slug && league.path.endsWith(`/${slug}`))?.odds ?? MY_LEAGUES.find((league) => league.name === match.league)?.odds;
  if (!tag) return null;
  const response = await fetch(oddsUrl(tag, match.start - 6 * 3600000, match.start + 6 * 3600000), { cache: 'no-store', signal: AbortSignal.timeout?.(10000) });
  if (!response.ok) return null;
  return oddsFor(match, parseOdds(await response.json()));
}

async function matchdayTick(force = false) {
  clearTimeout(mdTimer);
  const now = Date.now();
  if (document.hidden && !force) {
    mdTimer = setTimeout(matchdayTick, 60000);
    return;
  }
  try {
    if (force || now - md.found > 10 * 60000) {
      const sections = await loadTab(MATCH_TABS.find((tab) => tab.mine), now).catch(() => null);
      if (sections) findMatchday(sections, now);
    }
    const match = mdMatch();
    if (match && phaseOf(match, now) !== 'off') {
      await Promise.all([loadGuide().catch(() => false), loadHighlights().catch(() => null), loadMatchdayReactions().catch(() => null), loadMatchdayStories()]);
      md.broadcast = findMatchdayBroadcast() ?? md.broadcast;
      const phase = mdPhase(now);
      // The match file: every 30 s live, every minute around the line-ups, otherwise every 10 min;
      // after the game for a few hours (the table and reaction videos catch up), then not at all.
      const every = phase === 'live' ? 28000 : phase === 'fulltime' ? 5 * 60000 : now > match.start - 95 * 60000 ? 55000 : 10 * 60000;
      const done = phase === 'fulltime' && md.data && now - match.start > 6 * 3600000;
      if (!done && (force || now - md.fetched >= every)) {
        const data = await fetch(`${MD_SUMMARY}${encodeURIComponent(match.id)}`, { cache: 'no-store', signal: AbortSignal.timeout?.(12000) })
          .then((response) => (response.ok ? response.json() : null)).then((answer) => (answer ? parseSummary(answer) : null)).catch(() => null);
        if (data?.match?.id === match.id) {
          md.data = data;
          md.match = data.match;
          md.fetched = now;
          const place = data.positions[mdSide(data.match)];
          if (data.match.state === 'pre' && place?.rank) rememberPosition(match.id, place.rank);
        }
      }
      // The gaps ESPN does not carry. SofaScore supplies xG, big chances, ratings and momentum;
      // FotMob supplies the shot map, attacking zones, heatmap and weather. Both are optional:
      // if either is slow or blocked, its blocks stay out and the ESPN match centre is unchanged.
      const extra = md.data?.match ?? null;
      if (extra && (phase === 'live' || phase === 'fulltime')) {
        if (force || now - md.gapsAt >= (phase === 'live' ? 30000 : 120000)) {
          md.gapsAt = now;
          loadSofascoreGaps(extra).then((gaps) => {
            if (mdMatch()?.id !== extra.id) return;
            md.gaps = gaps;
            drawMatchdayViews();
          }).catch(() => {});
        }
        if (force || now - md.fotmobAt >= (phase === 'live' ? 180000 : 600000)) {
          md.fotmobAt = now;
          loadFotmobMatch(extra).then((fotmob) => {
            if (mdMatch()?.id !== extra.id) return;
            md.fotmob = fotmob;
            md.fotmobGaps = fotmob ? parseFotmobGaps(fotmob) : null;
            if (fotmob) drawMatchdayViews();
          }).catch(() => {});
        }
      }
      // Win chances: every minute live, every five before; a finished game's market is closed.
      if (mdPhase(now) !== 'fulltime' && now - md.oddsAt >= (mdPhase(now) === 'live' ? 55000 : 5 * 60000)) {
        md.oddsAt = now;
        const odds = await matchdayOdds().catch(() => null);
        if (odds) {
          md.odds = odds;
          md.chances = addChance(md.chances, now, odds);
          saveChances(match.id, md.chances, now);
        }
      }
    }
  } finally {
    if (mdPhase() === 'fulltime') {
      const match = mdMatch();
      if (match) markFulltime(match.id, Date.now(), match.start);
    }
    drawMatchdayViews();
    const phase = mdPhase();
    mdTimer = setTimeout(matchdayTick, phase === 'live' ? 30000 : phase === 'off' ? 15 * 60000 : 60000);
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - md.found > 60000) matchdayTick(); });

/** Whatever shows Matchday is redrawn: the home banner and rows, the Game mode tab, the phone sheet. */
function drawMatchdayViews() {
  syncMatchdayColour();
  const phase = mdPhase();
  const match = mdMatch();
  const hold = phase === 'fulltime'
    ? Boolean(match && isFulltimeHold(match.id, match.start))
    : phase === 'buildup' || phase === 'live';
  const changed = phase !== md.phase || hold !== md.hold;
  md.phase = phase;
  md.hold = hold;
  const home = $('home');
  if (home && !home.hidden) {
    if (changed) {
      drawHome();
    } else {
      if (md.drawnData !== Boolean(md.data)) refreshMatchdayRow();
      refreshMatchdayHero();
    }
  }
  if (!$('gamebar').hidden && (gameTab === 'matchday' || changed)) {
    drawGamebar();
  }
  const sheet = document.getElementById('matchday-box');
  if (sheet?.open) fillMatchdaySheet();
}

/* Pieces shared by the banner, the match centre and the sheet. */
function mdChances(match, odds) {
  if (!odds) return null;
  const parts = [[match.home.name, odds.home, 'home'], ['Draw', odds.draw, 'draw'], [match.away.name, odds.away, 'away']].filter(([, chance]) => Number.isFinite(chance));
  const total = parts.reduce((sum, [, chance]) => sum + chance, 0) || 1;
  return el('div', { class: 'md-chances' },
    el('div', { class: 'md-chance-bar' }, ...parts.map(([, chance, key]) => el('span', { class: `md-chance-seg is-${key}${key === mdSide(match) ? ' is-mine' : ''}`, style: `flex:${(chance / total).toFixed(3)}` }))),
    el('div', { class: 'md-chance-labels' }, ...parts.map(([name, chance, key]) => el('span', { class: `md-chance-label is-${key}` }, el('b', { textContent: chanceText(chance) }), ` ${name}`))));
}

function mdForm(match, data) {
  const row = (key) => {
    const results = data?.form?.[key] ?? [];
    if (!results.length) return null;
    const place = data?.positions?.[key];
    return el('div', { class: 'md-form-row' },
      el('span', { class: 'md-form-team', textContent: match[key].abbr || match[key].name }),
      el('span', { class: 'md-form-chips' }, ...results.map((result) => el('span', { class: `md-form-chip is-${result.toLowerCase()}`, textContent: result }))),
      place?.rank ? el('span', { class: 'md-form-place', textContent: `${ordinal(place.rank)} · ${place.points} pts` }) : null);
  };
  const rows = [row('home'), row('away')].filter(Boolean);
  return rows.length ? el('div', { class: 'md-form' }, ...rows) : null;
}

function mdTvLine(match) {
  const found = md.broadcast;
  if (!found) return null;
  const live = match.state === 'in' ? 'Live now on' : found.start < match.start ? `Live from ${clock(found.start)} on` : 'Live on';
  return el('p', { class: 'md-tv' }, icon('guide', 15), el('span', { textContent: `${live} ${titleCase(found.favorite.name)}` }));
}

function mdWatch() { const found = md.broadcast?.favorite; if (found) { closePopovers(); playFromHome(found.input); } }

function mdButton(label, iconName, run, primary = false) {
  return el('button', { type: 'button', class: primary ? 'hero-play' : 'hero-more', on: { click: run } }, icon(iconName, 16), el('span', { textContent: label }));
}

/** The win-chance story as a line: the Matchday team's chance white, the other side's dim. */
function mdChanceGraph(match, { width = 300, height = 70 } = {}) {
  const points = match.state === 'pre' ? md.chances : md.chances.filter((point) => point[0] >= match.start - 5 * 60000);
  const mine = chancePath(points, mdSide(match), { width, height, start: match.state === 'pre' ? NaN : match.start });
  if (!mine) return null;
  const theirs = chancePath(points, mdOther(match), { width, height, start: match.state === 'pre' ? NaN : match.start });
  const svg = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" class="md-graph-svg"><line x1="0" x2="${width}" y1="${height / 2}" y2="${height / 2}" class="md-graph-mid"/><path d="${theirs}" class="md-graph-theirs"/><path d="${mine}" class="md-graph-mine"/></svg>`, 'image/svg+xml').documentElement;
  const last = points.at(-1);
  const chance = last ? last[mdSide(match) === 'home' ? 1 : 3] : NaN;
  return el('div', { class: 'md-graph' },
    el('div', { class: 'md-graph-head' }, el('span', { textContent: `${match[mdSide(match)].name}'s chance to win` }), el('b', { textContent: chanceText(chance) })),
    document.importNode(svg, true),
    el('div', { class: 'md-graph-foot' }, el('span', { textContent: match.state === 'pre' ? 'Before kick-off' : 'Kick-off' }), el('span', { textContent: match.state === 'post' ? 'Full time' : 'Now' })));
}

function mdTimeline(match, data, limit = Infinity) {
  const list = (data?.timeline ?? []).filter((item) => item.kind !== 'break' || item.minute === 'HT');
  if (!list.length) return null;
  const mark = { goal: 'ball', sub: 'replace' };
  const text = (item) => {
    if (item.kind === 'goal') return `${item.player}${item.note ? ` (${item.note})` : ''}${item.assist ? ` · assist ${item.assist}` : ''}`;
    if (item.kind === 'sub') return `${item.player} on, ${item.off} off`;
    if (item.kind === 'break') return item.label;
    return `${item.player}${item.note ? ` · ${item.note}` : ''}`;
  };
  return el('ol', { class: 'md-timeline' }, ...list.slice().reverse().slice(0, limit).map((item) => el('li', { class: `md-moment is-${item.kind} is-${item.side || 'none'}${item.side === mdSide(match) ? ' is-mine' : ''}` },
    el('span', { class: 'md-minute', textContent: item.minute }),
    item.kind === 'break' ? null : el('span', { class: `md-mark is-${item.kind}` }, item.kind === 'yellow' || item.kind === 'red' ? el('span', { class: 'md-card' }) : icon(mark[item.kind] || 'live', 14)),
    el('span', { class: 'md-moment-text' }, el('b', { textContent: text(item) }), item.side ? el('small', { textContent: match[item.side].name }) : null))));
}

const statNumber = (value, decimals = 0) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return '';
  return decimals ? number.toFixed(decimals) : String(Math.round(number));
};

function mdStatRow(match, { label, home, away, unit = '', decimals = 0 }) {
  const total = home + away;
  const share = total ? home / total : 0.5;
  return el('div', { class: 'md-stat' },
    el('div', { class: 'md-stat-line' }, el('b', { textContent: `${statNumber(home, decimals)}${unit}` }), el('span', { textContent: label }), el('b', { textContent: `${statNumber(away, decimals)}${unit}` })),
    el('div', { class: 'md-stat-bar' }, el('span', { class: `is-home${mdSide(match) === 'home' ? ' is-mine' : ''}`, style: `flex:${share.toFixed(3)}` }), el('span', { class: `is-away${mdSide(match) === 'away' ? ' is-mine' : ''}`, style: `flex:${(1 - share).toFixed(3)}` })));
}

/** xG and big chances for a half, when SofaScore has both halves. */
function mdSplitRow(label, stats) {
  const xg = stats.find((stat) => stat.key === 'Expected goals');
  const big = stats.find((stat) => stat.key === 'Big chances');
  // At the start of a half the period is nearly empty; do not show a noisy 0.00–0.02 line.
  const useful = (stat) => stat && (Math.abs(stat.home) + Math.abs(stat.away) >= (stat.decimals ? 0.1 : 1));
  if (![xg, big].some(useful)) return null;
  const pair = (stat) => `${statNumber(stat.home, stat.decimals)}–${statNumber(stat.away, stat.decimals)}`;
  return el('div', { class: 'md-split' },
    el('span', { class: 'md-split-label', textContent: label }),
    el('span', { class: 'md-split-values', textContent: [xg ? `xG ${pair(xg)}` : '', big ? `Big chances ${pair(big)}` : ''].filter(Boolean).join(' · ') }));
}

function mdStats(match, data, limit = Infinity) {
  const stats = (data?.stats ?? []).slice(0, limit);
  const gapStats = mdGapStats();
  const gaps = gapStats?.all ?? [];
  if (!stats.length && !gaps.length) return null;
  const statsBlock = stats.length ? el('div', { class: 'md-stats' }, ...stats.map((stat) => mdStatRow(match, stat))) : null;
  const extras = [];
  if (limit === Infinity && gaps.length) {
    extras.push(el('div', { class: 'md-stats-gap' },
      el('p', { class: 'md-source-tag', textContent: gapStats.source || 'SofaScore' }),
      el('div', { class: 'md-stats' }, ...gaps.map((stat) => mdStatRow(match, stat)))));
  }
  const first = gapStats?.first ?? [];
  const second = gapStats?.second ?? [];
  if (limit === Infinity && first.length && second.length) {
    const splits = [mdSplitRow('1st half', first), mdSplitRow('2nd half', second)].filter(Boolean);
    if (splits.length) extras.push(el('div', { class: 'md-splits' }, ...splits));
  }
  if (!extras.length) return statsBlock;
  return el('div', { class: 'md-stats-all' }, statsBlock, ...extras);
}

/** The momentum line: home above the middle, away below. */
function mdMomentum(match, points) {
  const list = (points ?? [])
    .filter((point) => Number.isFinite(point?.[0]) && Number.isFinite(point?.[1]))
    .map(([minute, value]) => [Number(minute), Number(value)])
    .sort((a, b) => a[0] - b[0]);
  if (list.length < 2) return null;
  const width = 300;
  const height = 58;
  const middle = height / 2;
  const lastMinute = Math.max(45, list.at(-1)[0]);
  const x = (minute) => 2 + (minute / lastMinute) * (width - 4);
  const y = (value) => middle - (Math.max(-100, Math.min(100, value)) / 100) * (middle - 5);
  const paths = { home: '', away: '' };
  const segment = (a, b) => {
    if (a[1] === 0 && b[1] === 0) return;
    const key = a[1] + b[1] >= 0 ? 'home' : 'away';
    paths[key] += `${paths[key] ? 'L' : 'M'}${x(a[0]).toFixed(1)},${y(a[1]).toFixed(1)}L${x(b[0]).toFixed(1)},${y(b[1]).toFixed(1)}`;
  };
  for (let index = 1; index < list.length; index++) {
    const a = list[index - 1];
    const b = list[index];
    if ((a[1] >= 0) !== (b[1] >= 0)) {
      const cross = a[1] / (a[1] - b[1]);
      const zero = [a[0] + (b[0] - a[0]) * cross, 0];
      segment(a, zero);
      segment(zero, b);
    } else {
      segment(a, b);
    }
  }
  const mine = mdSide(match) === 'home' ? 'home' : 'away';
  const svg = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" class="md-momentum-svg"><line x1="2" x2="${width - 2}" y1="${middle}" y2="${middle}" class="md-momentum-zero"/><path d="${paths.home}" class="md-momentum-line is-home${mine === 'home' ? ' is-mine' : ''}"/><path d="${paths.away}" class="md-momentum-line is-away${mine === 'away' ? ' is-mine' : ''}"/></svg>`, 'image/svg+xml').documentElement;
  return el('div', { class: 'md-momentum' },
    el('div', { class: 'md-momentum-head' }, el('b', { textContent: match.home.name }), el('b', { textContent: match.away.name })),
    svg,
    el('div', { class: 'md-momentum-foot' }, el('span', { textContent: 'Kick-off' }), el('span', { textContent: `${lastMinute}'` })));
}

const shotAttr = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PITCH_MARKUP = `
  <rect x="0.5" y="0.5" width="104" height="67" class="md-pitch-line"/>
  <line x1="52.5" y1="0.5" x2="52.5" y2="67.5" class="md-pitch-line"/>
  <circle cx="52.5" cy="34" r="9.15" class="md-pitch-line"/>
  <rect x="0.5" y="13.84" width="16.5" height="40.32" class="md-pitch-line"/>
  <rect x="0.5" y="24.84" width="5.5" height="18.32" class="md-pitch-line"/>
  <rect x="88" y="13.84" width="16.5" height="40.32" class="md-pitch-line"/>
  <rect x="99" y="24.84" width="5.5" height="18.32" class="md-pitch-line"/>
  <circle cx="11.5" cy="34" r=".45" class="md-pitch-spot"/>
  <circle cx="93.5" cy="34" r=".45" class="md-pitch-spot"/>`;

/** The FotMob heatmap SVG, with only its pitch-sized frame and heat blobs. */
function mdHeatNode(svg) {
  if (!svg) return null;
  try {
    const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    if (!root || root.nodeName.toLowerCase() !== 'svg') return null;
    root.setAttribute('class', 'md-heat-svg');
    return document.importNode(root, true);
  } catch {
    return null;
  }
}

/** Every shot on one horizontal pitch: home white, away grey, goals larger, on target ringed. */
function mdShotMap(match) {
  const shots = fotmobShots(md.fotmob);
  if (!shots.length) return null;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const mark = (shot) => {
    const cx = (clamp(shotPitchX(shot), 0, 100) * 1.05).toFixed(2);
    const cy = (clamp(shot.y, 0, 100) * 0.68).toFixed(2);
    const radius = shot.goal ? 2.5 : shot.onTarget ? 1.9 : 1.4;
    const state = shot.goal ? ' is-goal' : shot.onTarget ? ' is-target' : ' is-off';
    const label = `${shot.minute}' ${shot.player}${shot.goal ? ' · goal' : shot.onTarget ? ' · on target' : ' · off target'}${shot.xg ? ` · ${shot.xg.toFixed(2)} xG` : ''}`;
    return `<circle cx="${cx}" cy="${cy}" r="${radius}" class="md-shot${shot.side === 'home' ? ' is-home' : ' is-away'}${shot.side === mdSide(match) ? ' is-mine' : ''}${state}"><title>${shotAttr(label)}</title></circle>`;
  };
  const svg = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 105 68" class="md-shotmap-svg">${PITCH_MARKUP}${shots.map(mark).join('')}</svg>`, 'image/svg+xml').documentElement;
  const home = shots.filter((shot) => shot.side === 'home').length;
  const away = shots.length - home;
  const goals = shots.filter((shot) => shot.goal).length;
  const heat = el('div', { class: 'md-heat' });
  const paint = () => {
    const node = mdHeatNode(md.heat);
    if (!node) return false;
    const field = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 105 68" class="md-heat-pitch">${PITCH_MARKUP}</svg>`, 'image/svg+xml').documentElement;
    heat.replaceChildren(el('div', { class: 'md-heat-frame' }, document.importNode(field, true), node));
    return true;
  };
  let button;
  const toggle = () => {
    if (md.heatShown) {
      md.heatShown = false;
      heat.replaceChildren();
      button.textContent = 'Show heatmap';
      return;
    }
    if (md.heat && paint()) {
      md.heatShown = true;
      button.textContent = 'Hide heatmap';
      return;
    }
    button.disabled = true;
    button.textContent = 'Loading heatmap…';
    loadFotmobHeatmap(md.fotmob).then((svgText) => {
      if (!svgText) {
        button.textContent = 'Heatmap unavailable';
        return;
      }
      md.heat = svgText;
      if (paint()) {
        md.heatShown = true;
        button.textContent = 'Hide heatmap';
      }
    }).catch(() => { button.textContent = 'Heatmap unavailable'; })
      .finally(() => { button.disabled = false; });
  };
  button = el('button', { type: 'button', class: 'md-link md-heat-button', on: { click: toggle } }, md.heatShown && md.heat ? 'Hide heatmap' : 'Show heatmap');
  if (md.heatShown && md.heat) paint();
  return el('div', { class: 'md-visual' },
    svg,
    el('div', { class: 'md-shot-legend' },
      el('span', { class: 'md-legend-item' }, el('span', { class: `md-key-dot is-home${mdSide(match) === 'home' ? ' is-mine' : ''}` }), `${match.home.abbr || match.home.name} ${home}`),
      el('span', { class: 'md-legend-item' }, el('span', { class: `md-key-dot is-away${mdSide(match) === 'away' ? ' is-mine' : ''}` }), `${match.away.abbr || match.away.name} ${away}`),
      el('span', { class: 'md-legend-hint', textContent: `${goals} goal${goals === 1 ? '' : 's'}` })),
    el('div', { class: 'md-heat-row' }, button),
    heat);
}

/** FotMob's left / centre / right share of each team's attacks. */
function mdZones(match) {
  const zones = parseFotmobAttackingZones(md.fotmob);
  if (!zones) return null;
  const row = (key) => {
    const value = zones[key]?.total;
    if (!value) return null;
    const total = value.left + value.center + value.right || 1;
    return el('div', { class: 'md-zone-row' },
      el('span', { class: 'md-zone-team', textContent: match[key].abbr || match[key].name }),
      el('div', { class: 'md-zone-bar' }, ...['left', 'center', 'right'].map((zone) => el('span', {
        class: `md-zone-seg is-${key}${key === mdSide(match) ? ' is-mine' : ''}`,
        style: `flex:${Math.max(0.01, value[zone] / total)}`,
        textContent: `${Math.round(value[zone])}%`,
      }))));
  };
  const rows = [row('home'), row('away')].filter(Boolean);
  if (!rows.length) return null;
  return el('div', { class: 'md-zones' },
    el('div', { class: 'md-zone-axis' }, el('span', { textContent: 'Left' }), el('span', { textContent: 'Centre' }), el('span', { textContent: 'Right' })),
    ...rows,
    el('p', { class: 'md-visual-note', textContent: 'Share of attacks' }));
}

/** "Rain, 9°C" from FotMob's match page, or ''. */
function mdWeather() {
  const weather = parseFotmobWeather(md.fotmob);
  if (!weather) return '';
  return [weather.description, weather.temperature != null ? `${weather.temperature}°C` : ''].filter(Boolean).join(', ');
}

function mdScorers(match, data) {
  const goals = (data?.timeline ?? []).filter((item) => item.kind === 'goal');
  if (!goals.length) return null;
  const side = (key) => goals.filter((item) => item.side === key).map((item) => `${item.player} ${item.minute}${item.note ? ` (${item.note})` : ''}`).join(', ');
  return el('div', { class: 'md-scorers' }, ...['home', 'away'].map((key) => (side(key) ? el('p', {}, el('b', { textContent: `${match[key].name} ` }), side(key)) : null)).filter(Boolean));
}

/** The formation's spot, nudged toward the player's real average position without collapsing the shape. */
const pitchLeft = (count, index, average) => {
  const base = rowY(count, index);
  // SofaScore's Y runs right-to-left for the team; the board runs left-to-right.
  return average ? base * 0.7 + Math.max(8, Math.min(92, 100 - average.y)) * 0.3 : base;
};

/** A SofaScore value for an ESPN player, by full name, then by last name. */
function playerValue(map, player) {
  if (!map?.size) return null;
  const full = sofaName(player?.name);
  if (full && map.has(full)) return map.get(full);
  const last = full.split(' ').pop();
  if (!last) return null;
  for (const [name, value] of map) {
    if (name === last || name.endsWith(` ${last}`)) return value;
  }
  return null;
}

/** A starting XI on an upright pitch: the goalkeeper at the bottom, the strikers at the top. */
function mdPitch(side, gone = new Set(), ratings = null, positions = null) {
  const sideKey = side.home ? 'home' : 'away';
  const ratingMap = ratings?.[sideKey];
  const positionMap = positions?.[sideKey];
  const pitch = el('div', { class: 'md-pitch' },
    el('span', { class: 'mdp-half' }), el('span', { class: 'mdp-circle' }),
    el('span', { class: 'mdp-box' }), el('span', { class: 'mdp-six' }));
  const rows = formationRows(side.formation, side.starters);
  rows.forEach((row, rowIndex) => {
    // Rows run from the goalkeeper (bottom) to the attack (top); players spread left to right.
    const y = rows.length === 1 ? 50 : 86 - (rowIndex / (rows.length - 1)) * 74;
    row.forEach((player, index) => {
      // Sent off or substituted: still shown where they started, faded.
      const off = player.subbedOut || gone.has(player.short) || gone.has(player.name);
      const average = playerValue(positionMap, player);
      const left = pitchLeft(row.length, index, average);
      const rating = playerValue(ratingMap, player);
      pitch.append(el('span', {
        class: `mdp-player${off ? ' is-off' : ''}`,
        style: `left:${left}%;top:${y}%`,
        title: [player.name, player.position, rating ? `SofaScore ${rating.toFixed(1)}` : ''].filter(Boolean).join(' · '),
      },
      el('span', { class: 'mdp-shirt' }, player.jersey || '•', rating != null ? el('span', { class: 'mdp-rating', textContent: rating.toFixed(1) }) : null),
      el('small', { class: 'mdp-name', textContent: (player.short || player.name).replace(/^[A-Z]\.\s+/, '') })));
    });
  });
  return pitch;
}

/** The Matchday team's starting XI on a pitch (white shirts: team colours stay in crests). */
function mdLineup(match, data) {
  const side = (data?.lineups ?? []).find((item) => item.home === (mdSide(match) === 'home'));
  if (!side) return null;
  const gone = new Set((data?.timeline ?? []).filter((item) => item.kind === 'red' || item.kind === 'sub').map((item) => (item.kind === 'sub' ? item.off : item.player)));
  const pitch = mdPitch(side, gone, mdGapRatings(), mdGapPositions());
  return el('div', { class: 'md-xi' },
    el('div', { class: 'md-xi-head' }, el('b', { textContent: `${match[mdSide(match)].name} XI` }), el('span', { textContent: side.formation })),
    pitch,
    el('button', { type: 'button', class: 'md-link', on: { click: () => openLineups(match) } }, 'Both line-ups and subs'));
}

/* The build-up and reaction: the club's own uploads, ESPN's videos and your Reader's Man United stories. */
function mdMediaItems(phase) {
  const match = mdMatch();
  const after = phase === 'fulltime' ? match.start : 0;
  const items = [];
  if (phase === 'fulltime') {
    for (const video of highlightsOf(match)) {
      items.push({ key: `mdh:${video.id}`, label: 'Highlights', title: video.title, cardMeta: 'Official highlights', backdrop: `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`, playLabel: 'Watch', play: () => playFromHome(highlightsInput(video)) });
    }
  }
  // YouTube: the club's own uploads and the broadcasters' (Sky Sports, NBC, TNT, the league...).
  const youtube = [];
  const fanTitle = /\bman(chester)?\.?\s*(utd|united)\b|\bunited\b|\bold trafford\b|\bpochettino\b|\bred devils\b|\bcarrick\b|\bINEOS\b|\bglazers?\b/i;
  const fanSources = new Set(['Stretford Paddock', 'Stephen Howson', 'Lyes', 'Culture Cams', 'Adikastakes', 'MinaFootball', 'No Question About That']);
  const fan = phase === 'fulltime' ? (reactionsData?.videos ?? []).filter((video) => fanTitle.test(video.title)) : [];
  const club = clubVideos(highlightsData?.club?.[md.team.id]).filter((video) => !fanSources.has(video.source) || fanTitle.test(video.title));
  const seenVideos = new Set();
  for (const video of [...fan, ...club].filter((item) => item.published > after).sort((a, b) => b.published - a.published)) {
    if (seenVideos.has(video.id)) continue;
    seenVideos.add(video.id);
    const source = video.source || md.team.short;
    youtube.push({ key: `mdc:${video.id}`, label: source, title: video.title, cardMeta: `${source} · ${ago(video.published)}`, backdrop: `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`, playLabel: 'Watch', play: () => playFromHome(`https://www.youtube.com/watch?v=${video.id}`) });
  }
  const espn = [];
  const reading = [];
  for (const video of (md.data?.videos ?? []).filter((item) => !after || item.published > after).slice(0, 6)) {
    espn.push({ key: `mde:${video.url}`, label: 'ESPN', title: video.title, cardMeta: `ESPN${video.seconds ? ` · ${Math.floor(video.seconds / 60)}:${String(video.seconds % 60).padStart(2, '0')}` : ''}`, backdrop: video.thumb, playLabel: 'Watch', play: () => playFromHome(video.url) });
  }
  for (const story of mdStories.filter((item) => item.time > after).slice(0, 6)) {
    reading.push({ key: `mdr:${story.id}`, label: story.source, title: story.title, cardMeta: `${story.source} · ${ago(story.time)}`, desc: story.summary || '', backdrop: story.image || '', playLabel: 'Read', play: () => openItem(story) });
  }
  // YouTube, ESPN and stories take turns, so the row isn't one kind first.
  for (let index = 0; index < Math.max(youtube.length, espn.length, reading.length); index++) items.push(...[youtube[index], espn[index], reading[index]].filter(Boolean));
  return items.map((item) => ({ ...item, art: () => el('span', { class: 'title-card' }, el('span', { class: 'title-card-kind', textContent: item.label }), el('span', { class: 'title-card-name', textContent: item.title })) }));
}
var mdStories = []; // eslint-disable-line no-var
async function loadMatchdayStories() {
  const index = await loadIndex().catch(() => null);
  mdStories = (index?.items ?? []).filter((item) => item.group === 'Man United').sort((a, b) => b.time - a.time).slice(0, 12);
}

/* Matchday programme: the next match's opposition, form, danger man, last meeting and last XI. */

let programmeAsked = 0;

function programmeMatch() {
  const now = Date.now();
  if (md?.match && md.match.state === 'pre' && md.match.start > now - 4 * 3600000) return md.match;
  return md?.next ?? null;
}

function programmeSection(label, ...children) {
  return el('section', { class: 'prog-sec' },
    el('h4', { class: 'prog-label', textContent: label }),
    ...children.filter(Boolean));
}

const progDate = (time) => new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(time));

function renderProgramme(body, match, data) {
  const { opponent, standing, form, last, danger, meeting, side, out, tv, venue } = data;
  body.replaceChildren(
    el('div', { class: 'prog-hero' },
      el('h3', { class: 'prog-title', textContent: `${match.home.name} v ${match.away.name}` }),
      el('p', { class: 'prog-sub', textContent: [dayLabel(match.start), clock(match.start), venue].filter(Boolean).join(' · ') })),
    el('div', { class: 'prog-grid' },
      programmeSection(`Opposition · ${opponent.name}`,
        standing ? el('p', { class: 'prog-line', textContent: standing }) : null,
        form.length ? el('div', { class: 'prog-form' }, ...form.map((result) => el('span', { class: `is-${result.toLowerCase()}`, textContent: result }))) : null,
        last ? el('p', { class: 'prog-line', textContent: `Last: ${last.score} v ${last.opponent} (${last.home ? 'H' : 'A'})` }) : null,
        danger ? el('p', { class: 'prog-line' }, el('b', { textContent: danger.name }), ` · ${danger.value} ${danger.stat}`) : null,
        !standing && !form.length && !last && !danger ? el('p', { class: 'prog-line is-quiet', textContent: 'No opposition data yet.' }) : null),
      programmeSection('United',
        side ? el('p', { class: 'prog-line' }, el('b', { textContent: `Last XI${side.formation ? ` · ${side.formation}` : ''}` }), ` ${side.starters.map((player) => player.name).join(', ')}`) : null,
        out.length ? el('p', { class: 'prog-line' }, el('b', { textContent: 'Out / doubtful:' }), ` ${out.map((player) => `${player.name} (${player.state.label})`).join(', ')}`) : null,
        !side && !out.length ? el('p', { class: 'prog-line is-quiet', textContent: 'No team news yet.' }) : null)),
    meeting ? programmeSection('Last meeting',
      el('p', { class: 'prog-line', textContent: `${meeting.home} ${meeting.homeScore}–${meeting.awayScore} ${meeting.away} · ${progDate(meeting.date)}` })) : null,
    programmeSection('Watch',
      el('p', { class: 'prog-line', textContent: tv || 'Check the TV guide for the broadcaster.' })));
}

async function fillProgramme(match) {
  const body = $('programme-body');
  const asked = ++programmeAsked;
  body.replaceChildren(el('div', { class: 'matches-loading' }, ...Array.from({ length: 6 }, () => el('span', { class: 'skeleton is-thin' }))));
  try {
    const opponent = match.home.id === md.team.id ? match.away : match.home;
    const base = 'https://site.api.espn.com/apis/site/v2/sports/soccer/all';
    const [summary, teamInfo, schedule] = await Promise.all([
      fetch(`${MD_SUMMARY}${encodeURIComponent(match.id)}`, { cache: 'no-store' }).then((response) => (response.ok ? response.json() : null)).catch(() => null),
      fetch(`${base}/teams/${encodeURIComponent(opponent.id)}`, { cache: 'no-store' }).then((response) => (response.ok ? response.json() : null)).catch(() => null),
      fetch(`${base}/teams/${encodeURIComponent(opponent.id)}/schedule`, { cache: 'no-store' }).then((response) => (response.ok ? response.json() : null)).catch(() => null),
    ]);
    if (asked !== programmeAsked) return;
    const events = schedule?.events ?? [];
    const form = formOf(events, opponent.id);
    const last = lastResult(events, opponent.id);
    const lastEvent = events.filter((event) => (event.competitions?.[0]?.status?.type?.state ?? event.status?.type?.state) === 'post')
      .sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).at(-1);
    const oppSummary = lastEvent
      ? await fetch(`${MD_SUMMARY}${encodeURIComponent(lastEvent.id)}`, { cache: 'no-store' }).then((response) => (response.ok ? response.json() : null)).catch(() => null)
      : null;
    if (asked !== programmeAsked) return;
    const danger = dangerMan(summary, opponent.id) ?? dangerMan(oppSummary, opponent.id);
    const meeting = lastMeeting(summary?.seasonseries, md.team.id);
    const tableEntries = (summary?.standings?.groups ?? []).flatMap((group) => group.standings?.entries ?? []);
    const tableAt = tableEntries.findIndex((entry) => String(entry.id) === String(opponent.id));
    const ordinal = (number) => `${number}${number % 10 === 1 && number % 100 !== 11 ? 'st'
      : number % 10 === 2 && number % 100 !== 12 ? 'nd'
        : number % 10 === 3 && number % 100 !== 13 ? 'rd' : 'th'}`;
    const standing = teamInfo?.team?.standingSummary
      || (tableAt >= 0 ? `${ordinal(tableAt + 1)} in ${String(summary?.standings?.header ?? 'the table').replace(/\s+Standings$/i, '')}` : '');
    const lastUnited = md.last ?? (md.match?.state === 'post' ? md.match : null);
    let lineups = md.data?.lineups ?? [];
    if (lastUnited && (!lineups.length || md.data?.match?.id !== lastUnited.id)) {
      const lastSummary = await fetch(`${MD_SUMMARY}${encodeURIComponent(lastUnited.id)}`, { cache: 'no-store' })
        .then((response) => (response.ok ? response.json() : null)).catch(() => null);
      if (asked !== programmeAsked) return;
      lineups = parseLineups(lastSummary);
    }
    const side = lineups.find((item) => item.home === (lastUnited?.home.id === md.team.id)) ?? lineups[0] ?? null;
    const team = await loadTeam().catch(() => null);
    if (asked !== programmeAsked) return;
    renderProgramme(body, match, {
      opponent,
      standing,
      form,
      last,
      danger,
      meeting,
      side,
      out: team ? teamNews(team.players).slice(0, 7) : [],
      tv: [...new Set(match.tv ?? [])].join(', '),
      venue: match.venue || summary?.gameInfo?.venue?.fullName || '',
    });
  } catch {
    if (asked === programmeAsked) body.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: 'The programme could not load. Try again in a minute.' }));
  }
}

function openProgramme(match = programmeMatch()) {
  if (!match) {
    toast('No next match yet.');
    return;
  }
  $('programme-match').textContent = `${dayLabel(match.start)} ${clock(match.start)}${match.league ? ` · ${match.league}` : ''}`;
  const box = $('programme-dialog');
  if (!box.open) openDialog(box);
  fillProgramme(match);
}

/** The banner: early (in the rotation), the build-up and the game itself (holding it), full time (in the rotation). */
function matchdayHeroItem(phase) {
  const match = mdMatch();
  const data = md.data;
  const phoneHero = onPhoneScreen() && window.matchMedia('(max-width: 640px)').matches;
  const key = `md:${match.id}:${phase}`;
  const title = match.state === 'pre' ? `${match.home.name} v ${match.away.name}` : `${match.home.name} ${match.home.score}–${match.away.score} ${match.away.name}`;
  const label = phase === 'live' ? `Live · ${shortClock(match.detail) || match.detail}` : phase === 'fulltime' ? (isCalledOff(match) ? match.detail : 'Full time') : 'Matchday';
  const render = () => {
    const now = Date.now();
    const lead = el('span', { class: `hero-label md-label${phase === 'live' ? ' is-live' : ''}` },
      phase === 'live' ? el('span', { class: 'live-dot' }) : null,
      `${label} · ${data?.league?.name?.replace(/^English /, '') || match.league || 'Premier League'}`);
    const head = el('h2', { class: 'hero-title md-title' }, crestOf(match.home, 34), el('span', { textContent: title }), crestOf(match.away, 34));
    const parts = [lead, head];
    // Two columns of facts beside each other keep the banner its usual height.
    const facts = (...cells) => (cells.some(Boolean) ? el('div', { class: 'md-facts' }, ...cells.filter(Boolean)) : null);
    const channel = md.broadcast ? `${md.broadcast.start < match.start && match.state === 'pre' ? `${titleCase(md.broadcast.favorite.name)} from ${clock(md.broadcast.start)}` : titleCase(md.broadcast.favorite.name)}` : '';
    const lineupsAction = phoneHero && (phase === 'buildup' || phase === 'live') && (data?.lineups ?? []).length
      ? mdButton('Line-ups', 'pitch', () => openLineups(match))
      : null;
    if (phase === 'early' || phase === 'buildup') {
      const where = [match.venue || data?.match?.venue, `Kick-off ${clock(match.start)} · in ${countdownText(match.start - now)}`].filter(Boolean).join(' · ');
      parts.push(el('p', { class: `hero-meta${where ? '' : ' is-channel-only'}` },
        where,
        channel ? el('span', { class: 'hero-meta-channel', textContent: channel }) : null));
      parts.push(facts(mdForm(match, data), mdChances(match, md.odds)));
      const programme = mdButton('Programme', 'guide', () => openProgramme(match));
      parts.push(el('div', { class: 'hero-buttons' },
        md.broadcast ? mdButton(now >= md.broadcast.start ? 'Watch the build-up' : `Watch from ${clock(md.broadcast.start)}`, 'play', mdWatch, true) : null,
        mdButton('Matchday grid', 'tiles', matchdayGrid, !md.broadcast),
        programme,
        lineupsAction));
    } else if (phase === 'live') {
      const last = (data?.timeline ?? []).filter((item) => item.kind !== 'break').at(-1);
      const event = last ? `${last.minute} ${last.kind === 'goal' ? 'Goal' : last.kind === 'sub' ? 'Sub' : last.kind === 'red' ? 'Red card' : 'Yellow card'}: ${last.player}${last.kind === 'sub' ? ` for ${last.off}` : ''} (${match[last.side]?.name || ''})` : '';
      parts.push(el('p', { class: `hero-meta${event ? '' : ' is-channel-only'}` },
        event,
        channel ? el('span', { class: 'hero-meta-channel', textContent: channel }) : null));
      parts.push(facts(mdStats(match, data, 3), mdChances(match, md.odds)));
      const centre = mdButton('Match centre', 'live', openMatchday);
      parts.push(el('div', { class: 'hero-buttons' },
        md.broadcast ? mdButton('Watch', 'play', mdWatch, true) : null,
        mdButton('Matchday grid', 'tiles', matchdayGrid, !md.broadcast),
        centre,
        lineupsAction));
    } else {
      const place = data?.positions?.[mdSide(match)];
      const moved = !isCalledOff(match) && place?.rank ? tableMove(positionBefore(match.id), place.rank) : '';
      const stats = (data?.stats ?? []).slice(0, 4).map((stat) => `${stat.label} ${stat.home}${stat.unit}–${stat.away}${stat.unit}`);
      if (stats.length) parts.push(el('p', { class: 'hero-meta md-stats-line' }, ...stats.flatMap((text, index) => [
        index ? ' · ' : null,
        el('span', { class: 'md-stat-bit', textContent: text }),
      ]).filter(Boolean)));
      parts.push(facts(
        el('div', { class: 'md-fact-col' }, mdScorers(match, data), moved ? el('p', { class: 'hero-meta md-moved', textContent: `${match[mdSide(match)].name}: ${moved}` }) : null),
        mdChanceGraph(match, { width: 260, height: 44 })));
      const highlights = highlightsOf(match).length;
      const reaction = mdMediaItems('fulltime').length;
      parts.push(el('div', { class: 'hero-buttons' },
        highlights ? mdButton('Highlights', 'play', () => playHighlights(match), true) : null,
        reaction ? mdButton('Reaction', 'play', () => document.querySelector('.home-row.is-matchday')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), !highlights) : null,
        md.next ? mdButton('Programme', 'guide', () => openProgramme(md.next)) : null,
        mdButton('Match centre', 'live', openMatchday, !highlights && !reaction)));
      if (md.next) parts.push(el('p', { class: 'hero-meta md-next-line', textContent: `Next: ${md.next.home.name} v ${md.next.away.name} · ${dayLabel(md.next.start)} ${clock(md.next.start)}` }));
    }
    return parts.filter(Boolean);
  };
  const xi = (phase === 'buildup' || phase === 'live') ? () => mdLineup(match, data) : null;
  return { key, phase, matchday: true, label, title, match, render, layer: () => mdArt(match, xi?.()), play: () => (md.broadcast ? mdWatch() : openMatchday()) };
}

/** "SKY SPORTS PREMIER LEAGUE" → "Sky Sports Premier League" (favorites are often in capitals). */
const ACRONYMS = new Set(['AMC', 'TSN', 'CBC', 'CTV', 'BBC', 'ITV', 'ESPN', 'NBA', 'NFL', 'NHL', 'MLB', 'UFC', 'WWE', 'HBO', 'DAZN', 'TNT', 'CNN', 'ABC', 'CBS', 'NBC', 'FX', 'FOX', 'TLC', 'MTV', 'BET', 'USA', 'AE', 'A&E', 'BT', 'PL', 'UK', 'US', 'TV', 'HD', 'UHD', 'PPV', 'TBS', 'TCM', 'CNBC', 'MSNBC', 'NFL+', 'F1', 'MLS']);
function titleCase(name) {
  if (/[a-z]/.test(name)) return name;
  // Acronyms and words with numbers keep their capitals: AMC, DAZN, CP24, UHD1.
  return name.split(/(\s+)/).map((word) => (ACRONYMS.has(word) || /\d/.test(word) ? word : word.charAt(0) + word.slice(1).toLowerCase())).join('');
}

/** The banner's picture: both crests on black, or the team's XI once the line-ups are in. */
function mdArt(match, xi) {
  return el('div', { class: `md-art${xi ? ' has-xi' : ''}` },
    xi || el('div', { class: 'md-art-crests' }, crestOf(match.home, 150), el('span', { class: 'md-art-v', textContent: 'v' }), crestOf(match.away, 150)));
}

/** Replaces only the Matchday row when its data catches up; Continue watching stays untouched. */
function refreshMatchdayRow() {
  const home = $('home');
  if (!home || home.hidden) return;
  const row = home.querySelector('.home-rows > .home-row.is-matchday');
  const fresh = matchdayHome();
  if (!fresh.row) {
    row?.remove();
    md.drawnData = Boolean(md.data);
    return;
  }
  if (!row) {
    drawHome();
    return;
  }
  const next = homeRow(fresh.row.title, fresh.row.items);
  next.classList.add('is-matchday', 'is-quiet');
  row.replaceWith(next);
  md.drawnData = Boolean(md.data);
}

/** Keeps the banner's countdown, score and chances current without redrawing the picture. */
function refreshMatchdayHero() {
  if (!heroKey.startsWith('md:')) return;
  const phase = mdPhase();
  const item = matchdayHeroItem(phase);
  const hero = $('home')?.querySelector('.home-hero');
  if (!hero) return;
  if (item.key !== heroKey) { heroKey = ''; showHero(item); return; }
  const info = hero.querySelector('.hero-info');
  if (info) {
    // The same banner is already on screen: update the score/countdown without replaying its entrance.
    info.dataset.quiet = '1';
    info.replaceChildren(...item.render());
  }
  const layer = hero.querySelector('.hero-layer.is-on');
  const hasXi = Boolean(layer?.querySelector('.md-xi'));
  const wantXi = (phase === 'buildup' || phase === 'live') && (md.data?.lineups ?? []).length > 0;
  const hasRatings = Boolean(layer?.querySelector('.mdp-rating'));
  const ratings = mdGapRatings();
  const wantRatings = Boolean(ratings?.home?.size || ratings?.away?.size);
  if (layer && (hasXi !== wantXi || hasRatings !== wantRatings)) { heroKey = ''; showHero(item); }
}

/** What Matchday adds to the home screen: { hero, row, strip } for the phase it is. */
function matchdayHome(now = Date.now()) {
  const phase = mdPhase(now);
  const out = { phase, hero: null, row: null, strip: null, hold: phase === 'buildup' || phase === 'live' };
  if (phase === 'fulltime') {
    const match = mdMatch();
    out.hold = Boolean(match && isFulltimeHold(match.id, match.start, now));
  }
  if (phase !== 'off') {
    out.hero = matchdayHeroItem(phase);
    const items = mdMediaItems(phase);
    if (items.length && phase !== 'live') out.row = { title: phase === 'fulltime' ? 'Reaction' : 'Build-up', items };
  } else if (md.next && md.next.start - now < 14 * 86400000) {
    const next = md.next;
    out.strip = el('button', { type: 'button', class: 'md-next', title: 'Open Sports', on: { click: () => $('matches-button').click() } },
      el('span', { class: 'md-next-tag', textContent: 'Next' }),
      el('span', { class: 'md-next-match' },
        crestOf(next.home, 20), el('b', { textContent: `${next.home.name} v ${next.away.name}` }), crestOf(next.away, 20)),
      el('span', { class: 'md-next-when', textContent: `${dayLabel(next.start)} ${clock(next.start)} · in ${countdownText(next.start - now)}` }));
  }
  return out;
}

/* The match centre: in Game mode's column on a laptop, and in a sheet on a phone. */
function matchCentre() {
  const match = mdMatch();
  if (!match) return el('p', { class: 'match-quiet is-empty', textContent: `No ${md.team.short} game today.` });
  const data = md.data;
  const phase = mdPhase();
  const status = phase === 'live' ? el('span', { class: 'md-status is-live' }, el('span', { class: 'live-dot' }), shortClock(match.detail) || 'Live')
    : phase === 'fulltime' ? el('span', { class: 'md-status', textContent: isCalledOff(match) ? match.detail : 'Full time' })
      : el('span', { class: 'md-status', textContent: `Kick-off ${clock(match.start)} · in ${countdownText(match.start - Date.now())}` });
  const score = (key) => el('div', { class: 'md-side' }, crestOf(match[key], 36), el('b', { textContent: match[key].name }));
  const head = el('div', { class: 'md-head' }, score('home'),
    el('div', { class: 'md-score' }, el('b', { textContent: match.state === 'pre' ? 'v' : `${match.home.score}–${match.away.score}` }), status),
    score('away'));
  const section = (title, body) => (body ? el('section', { class: 'md-section' }, el('h4', { class: 'md-section-title', textContent: title }), body) : null);
  const gapEvent = mdGapEvent();
  const attendance = Number(gapEvent?.attendance);
  const facts = [
    data?.match?.venue || match.venue,
    gapEvent?.referee?.name ? `Referee ${gapEvent.referee.name}` : '',
    Number.isFinite(attendance) && attendance > 0 ? `Attendance ${attendance.toLocaleString('en-GB')}` : '',
    mdWeather(),
  ].filter(Boolean);
  const parts = [head, facts.length ? el('p', { class: 'md-venue', textContent: facts.join(' · ') }) : null];
  if (md.broadcast && phase !== 'fulltime') {
    parts.push(el('div', { class: 'md-watch' }, mdTvLine(match), el('button', { type: 'button', class: 'md-watch-button', on: { click: mdWatch } }, icon('play', 14), 'Watch')));
  }
  if (phase === 'early' || phase === 'buildup') {
    parts.push(section('Win chances', mdChances(match, md.odds)), section('Form', mdForm(match, data)));
    parts.push(section('Line-ups', mdLineup(match, data) || el('p', { class: 'md-quiet', textContent: 'ESPN usually posts the line-ups about an hour before kick-off.' })));
    const build = mdMediaItems(phase).slice(0, 12);
    if (build.length) parts.push(section('Build-up', el('ul', { class: 'md-media' }, ...build.map(mdMediaRow))));
  } else if (phase === 'fulltime') {
    // After the whistle the story is the reaction, then the analysis. The live feed is gone.
    const reaction = mdMediaItems(phase);
    if (reaction.length) parts.push(section('Reaction', el('ul', { class: 'md-media' }, ...reaction.map(mdMediaRow))));
    const analysis = [];
    const goals = mdScorers(match, data);
    if (goals) analysis.push(section('Goals', goals));
    const chance = mdChanceGraph(match) || mdChances(match, md.odds);
    if (chance) analysis.push(section('Win chance', chance));
    const timeline = mdTimeline(match, data);
    if (timeline) analysis.push(section('Timeline', timeline));
    const momentum = mdMomentum(match, mdGapMomentum());
    if (momentum) analysis.push(section('Momentum', momentum));
    const stats = mdStats(match, data);
    if (stats) analysis.push(section('Stats', stats));
    const shots = mdShotMap(match);
    if (shots) analysis.push(section('Shot map', shots));
    const zones = mdZones(match);
    if (zones) analysis.push(section('Attacking zones', zones));
    const place = data?.positions?.[mdSide(match)];
    if (place?.rank && !isCalledOff(match)) {
      analysis.push(section('Table', el('p', { class: 'md-quiet', textContent: `${match[mdSide(match)].name}: ${tableMove(positionBefore(match.id), place.rank)} · ${place.points} pts` })));
    }
    if (analysis.length) parts.push(section('Analysis', el('div', { class: 'md-post-analysis' }, ...analysis)));
    if ((data?.lineups ?? []).length) parts.push(el('button', { type: 'button', class: 'md-link', on: { click: () => openLineups(match) } }, icon('pitch', 14), 'Line-ups and subs'));
    if (md.next) {
      parts.push(section('Next match', el('p', { class: 'md-quiet', textContent: `${md.next.home.name} v ${md.next.away.name} · ${dayLabel(md.next.start)} ${clock(md.next.start)}` })));
    }
    const lines = data?.commentary ?? [];
    if (lines.length) {
      const list = el('ol', { class: 'md-commentary' });
      const show = (count) => list.replaceChildren(...lines.slice(0, count).map((line) => el('li', {}, el('span', { class: 'md-minute', textContent: line.minute }), el('span', { textContent: line.text }))));
      show(12);
      const more = lines.length > 12 ? el('button', { type: 'button', class: 'md-link', on: { click() { show(lines.length); more.remove(); } } }, `All ${lines.length} updates`) : null;
      parts.push(section('Commentary', el('div', {}, list, more)));
    }
  } else {
    parts.push(section('Win chance', mdChanceGraph(match) || mdChances(match, md.odds)));
    parts.push(section('Timeline', mdTimeline(match, data)));
    const momentum = mdMomentum(match, mdGapMomentum());
    if (momentum) parts.push(section('Momentum', momentum));
    parts.push(section('Stats', mdStats(match, data)));
    const shots = mdShotMap(match);
    if (shots) parts.push(section('Shot map', shots));
    const zones = mdZones(match);
    if (zones) parts.push(section('Attacking zones', zones));
    if ((data?.lineups ?? []).length) parts.push(el('button', { type: 'button', class: 'md-link', on: { click: () => openLineups(match) } }, icon('pitch', 14), 'Line-ups and subs'));
    const lines = data?.commentary ?? [];
    if (lines.length) {
      const list = el('ol', { class: 'md-commentary' });
      const show = (count) => list.replaceChildren(...lines.slice(0, count).map((line) => el('li', {}, el('span', { class: 'md-minute', textContent: line.minute }), el('span', { textContent: line.text }))));
      show(12);
      const more = lines.length > 12 ? el('button', { type: 'button', class: 'md-link', on: { click() { show(lines.length); more.remove(); } } }, `All ${lines.length} updates`) : null;
      parts.push(section('Commentary', el('div', {}, list, more)));
    }
  }
  const hasSofa = Boolean(md.gaps && (md.gaps.stats?.all?.length || md.gaps.momentum?.length || md.gaps.ratings?.home?.size));
  parts.push(el('p', { class: 'md-source', textContent: `ESPN${hasSofa ? ' · SofaScore' : ''}${md.fotmob ? ' · FotMob' : ''} · Polymarket${md.fetched ? ` · Updated ${clock(md.fetched)}` : ''}` }));
  return el('div', { class: 'md-centre' }, ...parts.filter(Boolean));
}

function mdMediaRow(item) {
  const blank = () => el('span', { class: 'md-media-pic is-blank' }, icon(item.playLabel === 'Read' ? 'reader' : 'film', 16));
  let pic = blank();
  if (item.backdrop) {
    pic = el('img', { class: 'md-media-pic', src: item.backdrop.replace('/maxresdefault.jpg', '/mqdefault.jpg'), alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
    // A picture that doesn't load leaves a plain tile, not a broken image.
    pic.addEventListener('error', () => pic.replaceWith(blank()), { once: true });
  }
  return el('li', {}, el('button', { type: 'button', class: 'md-media-row', on: { click() { closePopovers(); document.getElementById('matchday-box')?.close(); item.play(); } } },
    pic,
    el('span', { class: 'md-media-text' }, el('b', { textContent: item.title }), el('small', { textContent: item.cardMeta || '' }))));
}

/** The match centre on a phone (a sheet), or Game mode's Matchday tab on a laptop. */
function openMatchday() {
  closePopovers();
  if (onPhoneScreen()) {
    let box = document.getElementById('matchday-box');
    if (!box) {
      box = el('dialog', { id: 'matchday-box', class: 'dialog matchday-box', aria: { label: 'Matchday' } });
      box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
      document.body.append(box);
    }
    fillMatchdaySheet();
    openDialog(box);
    matchdayTick(true);
    return;
  }
  if (!isGameOn()) setGameOn(true);
  chooseGameTab('matchday');
  matchdayTick(true);
}

function fillMatchdaySheet() {
  const box = document.getElementById('matchday-box');
  if (!box) return;
  const scroll = box.querySelector('.matchday-body')?.scrollTop ?? 0;
  const body = el('div', { class: 'matchday-body' }, matchCentre());
  const programme = programmeMatch();
  box.replaceChildren(el('div', { class: 'ch-head' },
    el('h2', { textContent: mdPhase() === 'fulltime' ? 'Post-match' : 'Matchday' }),
    programme ? el('button', { type: 'button', class: 'md-link', on: { click: () => openProgramme(programme) } }, 'Programme') : null,
    iconButton('close', 'Close', () => box.close())), body);
  body.scrollTop = scroll;
}

/** One tap: the channel showing the game, big, with the match centre beside it. Undo puts it back. */
function matchdayGrid() {
  const previous = ws;
  const wasOn = isGameOn();
  const wasTab = gameTab;
  const found = md.broadcast?.favorite;
  ws = emptyWorkspace();
  commit();
  if (found) addStream(found.input, { mode: 'add' });
  if (!onPhoneScreen()) {
    if (!wasOn) setGameOn(true);
    chooseGameTab('matchday');
  }
  toast(found ? `Matchday grid: ${titleCase(found.name)} with the match centre.` : 'Matchday grid: none of your channels lists this game, so the match centre is on its own.', {
    label: 'Undo',
    run() {
      ws = previous;
      commit();
      if (!wasOn) setGameOn(false);
      chooseGameTab(wasTab);
    },
  });
}

/** The Sports panel's Matchday line, on match day only. */
function matchdayEntry() {
  const phase = mdPhase();
  const match = mdMatch();
  if (phase === 'off' || !match) return null;
  const when = phase === 'live' ? `Live · ${shortClock(match.detail) || match.detail}` : phase === 'fulltime' ? 'Full time' : `Today ${clock(match.start)}`;
  const line = match.state === 'pre' ? `${match.home.name} v ${match.away.name}` : `${match.home.name} ${match.home.score}–${match.away.score} ${match.away.name}`;
  return el('button', { type: 'button', class: `md-entry${phase === 'live' ? ' is-live' : ''}`, on: { click: openMatchday } },
    el('span', { class: 'md-entry-tag', textContent: phase === 'fulltime' ? 'Post-match' : 'Matchday' }),
    el('span', { class: 'md-entry-text' }, el('b', { textContent: line }), el('small', { textContent: when })),
    icon('next', 16));
}
setTimeout(() => matchdayTick(true), 1500);

function matchRow(match, { withDay = false, result = '' } = {}) {
  const shows = match.state !== 'pre';
  const status = match.state === 'in' ? liveBadge(match)
    : match.state === 'post' ? el('span', { class: 'mrow-final' }, withDay ? el('span', { class: 'mrow-day', textContent: shortDay(match.start) }) : null, finalText(match))
      : el('span', { class: 'mrow-time' }, withDay ? el('span', { class: 'mrow-day', textContent: shortDay(match.start) }) : null, clock(match.start));
  const team = (side, other) => el('span', { class: `mrow-team${isMine(side) ? ' is-mine' : ''}${match.state === 'post' && (side.winner || Number(side.score) > Number(other.score)) ? ' is-winner' : ''}${match.state === 'post' && (other.winner || Number(other.score) > Number(side.score)) ? ' is-loser' : ''}` },
    crestOf(side, 20),
    el('span', { class: 'mrow-name', textContent: side.name, title: side.full }),
    shows ? el('span', { class: 'mrow-score', textContent: side.score }) : null);
  const open = matchOpen.has(match.id);
  const details = el('div', { class: 'mrow-details' });
  const item = el('li', { class: `mrow${open ? ' is-open' : ''}${match.state === 'in' ? ' is-live' : ''}` });
  const watch = watchButton(match, true);
  const tv = !watch && match.tv.length ? el('span', { class: 'mrow-tv', textContent: match.tv[0] }) : null;
  const main = el('button', {
    type: 'button',
    class: 'mrow-main',
    aria: { expanded: String(open) },
    on: {
      click() {
        const now = !matchOpen.has(match.id);
        if (now) matchOpen.add(match.id); else matchOpen.delete(match.id);
        item.classList.toggle('is-open', now);
        main.setAttribute('aria-expanded', String(now));
        if (now) fillDetails(match, details);
      },
    },
  },
  el('span', { class: 'mrow-status' }, status, result ? el('span', { class: `result is-${result}`, textContent: result }) : null),
  el('span', { class: 'mrow-teams' }, team(match.home, match.away), team(match.away, match.home)),
  el('span', { class: 'mrow-end' }, tv, highlightsButton(match), el('span', { class: 'mrow-chevron' }, icon('chevron'))));
  item.append(main, details, boxScoreLink(match));
  if (watch) main.querySelector('.mrow-end').prepend(watch);
  if (open) fillDetails(match, details, true);
  return item;
}

function matchList(matches) {
  const parts = [];
  let current = '';
  let list = null;
  for (const match of matches) {
    const label = dayLabel(match.start);
    if (label !== current) {
      current = label;
      const ago = daysAway(match.start);
      const yesterday = ago === -1;
      list = el('ul', { class: 'mrow-list', hidden: yesterday && !matchYesterdayOpen });
      const date = ago >= -1 && ago <= 1 ? el('span', { class: 'match-day-date', textContent: dayFormat.format(new Date(match.start)) }) : null;
      if (yesterday) {
        const yesterdayList = list;
        const toggle = el('button', {
          type: 'button',
          class: `match-day-toggle${matchYesterdayOpen ? ' is-open' : ''}`,
          aria: { expanded: String(matchYesterdayOpen) },
          on: {
            click() {
              matchYesterdayOpen = !matchYesterdayOpen;
              yesterdayList.hidden = !matchYesterdayOpen;
              toggle.classList.toggle('is-open', matchYesterdayOpen);
              toggle.setAttribute('aria-expanded', String(matchYesterdayOpen));
            },
          },
        }, el('span', { textContent: label }), date, el('span', { class: 'match-day-chevron' }, icon('chevron', 16)));
        parts.push(el('h4', { class: 'match-day is-toggle' }, toggle), list);
      } else {
        parts.push(el('h4', { class: 'match-day' }, el('span', { textContent: label }), date), list);
      }
    }
    list.append(matchRow(match));
  }
  return parts;
}

/** The big card at the top of each of my teams: the game on now, or the next one. */
function heroCard(match, label) {
  const shows = match.state !== 'pre';
  const team = (side, other) => el('div', { class: `hero-team${shows && (side.winner || Number(side.score) > Number(other.score)) ? ' is-winner' : ''}` },
    crestOf(side, 44), el('span', { class: 'hero-name', textContent: side.name, title: side.full }));
  const middle = shows
    ? el('div', { class: 'hero-mid' }, el('span', { class: 'hero-score' }, el('span', { textContent: match.home.score }), el('span', { class: 'hero-dash', textContent: '–' }), el('span', { textContent: match.away.score })),
      match.state === 'in' ? liveBadge(match) : el('span', { class: 'hero-sub', textContent: finalText(match) }))
    : el('div', { class: 'hero-mid' }, el('span', { class: 'hero-time', textContent: clock(match.start) }), el('span', { class: 'hero-sub', textContent: dayLabel(match.start) === dayFormat.format(new Date(match.start)) ? dayLabel(match.start) : `${dayLabel(match.start)} · ${dayFormat.format(new Date(match.start))}` }));
  const facts = [match.venue, match.tv.slice(0, 2).join(' · ')].filter(Boolean).join('  ·  ');
  const watch = watchButton(match);
  const lineups = lineupsButton(match);
  const actions = lineups || watch ? el('span', { class: 'match-actions' }, lineups, watch) : null;
  return el('div', { class: `hero${match.state === 'in' ? ' is-live' : ''}` },
    el('div', { class: 'hero-top' }, el('span', { class: `hero-label${match.state === 'in' ? ' is-live' : ''}`, textContent: label }), match.league ? el('span', { class: 'hero-league', textContent: match.league }) : null),
    el('div', { class: 'hero-main' }, team(match.home, match.away), middle, team(match.away, match.home)),
    facts || actions ? el('div', { class: 'hero-foot' }, facts ? el('span', { class: 'hero-facts', textContent: facts }) : null, actions) : null);
}

function teamCardView({ card }) {
  const { team, form, last, live, next } = card;
  const later = live ? next : next.slice(1);
  const hero = live ? heroCard(live, 'Live') : next[0] ? heroCard(next[0], 'Next') : null;
  return el('section', { class: 'team-card', style: team.color ? `--team:${team.color}` : '' },
    el('header', { class: 'team-head' },
      team.logo ? crestOf({ ...team, abbr: '' }, 30) : null,
      el('div', { class: 'team-title' }, el('h3', { textContent: team.name }), team.record ? el('span', { class: 'team-record', textContent: team.record }) : null),
      form.length ? el('div', { class: 'form', title: 'Last five results, oldest first', aria: { label: `Form: ${form.join(' ')}` } },
        ...form.map((result) => el('span', { class: `form-dot is-${result}`, textContent: result }))) : null),
    hero || el('p', { class: 'match-quiet', textContent: 'No games coming up.' }),
    last || later.length ? el('ul', { class: 'mrow-list team-rows' },
      last ? el('li', { class: 'team-rows-head', textContent: 'Last result' }) : null,
      last ? matchRow(last, { withDay: true, result: outcome(last) }) : null,
      later.length ? el('li', { class: 'team-rows-head', textContent: 'Coming up' }) : null,
      ...later.map((match) => matchRow(match, { withDay: true }))) : null);
}

async function fillMatches(force = true) {
  const menu = $('matches-menu');
  const tab = matchesTab;
  // While no game is live, once every five minutes is plenty.
  if (!force && !matchesLive && Date.now() - matchesFetched < 5 * 60 * 1000) return;
  const asked = ++matchesAsked;
  const body = menu.querySelector('.matches-body');
  if (!body.firstChild) body.replaceChildren(el('div', { class: 'matches-loading' }, ...Array.from({ length: 5 }, () => el('span', { class: 'skeleton' }))));
  try {
    const sections = await loadTab(tab);
    if (asked !== matchesAsked || menu.hidden) return;
    matchesFetched = Date.now();
    matchesLive = sections.some((section) => (section.card ? [section.card.live] : section.matches).some((match) => match?.state === 'in'));
    const parts = sections.map((section) => (section.card ? teamCardView(section)
      : el('section', { class: 'matches-group' }, ...(section.matches.length ? matchList(section.matches)
        : [el('p', { class: 'match-quiet is-empty', textContent: 'No games in the next two weeks.' })]))));
    const scroll = body.scrollTop;
    body.replaceChildren(...parts);
    body.scrollTop = scroll;
    menu.querySelector('.matches-updated').textContent = `Updated ${clock(Date.now())} · ESPN · Times in your time zone`;
  } catch {
    if (asked !== matchesAsked || menu.hidden) return;
    body.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: "Games couldn't load. ESPN didn't answer, so try again in a minute." }));
  }
}

function buildMatches() {
  const menu = $('matches-menu');
  matchesTab = SHOWN_TABS[0];
  matchYesterdayOpen = false;
  const tabs = el('div', { class: 'matches-tabs', role: 'tablist' }, ...SHOWN_TABS.map((tab) => el('button', {
    type: 'button',
    role: 'tab',
    class: `matches-tab${tab === matchesTab ? ' is-on' : ''}`,
    aria: { selected: String(tab === matchesTab) },
    textContent: tab.name,
    on: {
      click(event) {
        matchesTab = tab;
        matchYesterdayOpen = false;
        for (const other of tabs.children) {
          const on = other === event.currentTarget;
          other.classList.toggle('is-on', on);
          other.setAttribute('aria-selected', String(on));
        }
        event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        const body = menu.querySelector('.matches-body');
        body.replaceChildren();
        body.scrollTop = 0;
        fillMatches();
      },
    },
  })));
  // No match today: nothing (a bare null would print as the word "null").
  menu.replaceChildren(sportsSwitch('games'), matchdayEntry() ?? '', tabs, el('div', { class: 'matches-body' }), el('p', { class: 'matches-updated', textContent: '' }));
  requestAnimationFrame(() => tabs.querySelector('.is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
  fillMatches();
  clearInterval(matchesTimer);
  matchesTimer = setInterval(() => {
    if ($('matches-menu').hidden) return clearInterval(matchesTimer);
    fillMatches(false);
  }, 60 * 1000);
}

$('matches-button').addEventListener('click', () => togglePopover($('matches-button'), $('matches-menu'), buildMatches));

/* ---------- Today ---------- */

let todayAsked = 0;

/** One-offs on my TV channels from now to the end of tonight: specials that are live or new
    (awards shows, concerts), and premieres and finales. Routine shows and reruns are left out. */
/** TV specials, premieres and finales between two times. */
function eventsBetween(from, to, limit = 8) {
  const rows = [];
  const seen = new Set();
  for (const { item } of guideSections().sections.flatMap((section) => section.rows)) {
    for (const show of showsBetween(item.name, parseSource(item.input), from, to)) {
      if (show.movie || !(show.special || show.premiere || show.finale)) continue;
      const key = `${guideKey(item.name)}|${show.start}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ item, show });
    }
  }
  return rows.sort((a, b) => a.show.start - b.show.start).slice(0, limit);
}

function eventsToday(now = Date.now()) {
  const end = new Date(now);
  end.setHours(28, 0, 0, 0); // 4:00 am, so a late show still counts as tonight
  return eventsBetween(now, end.getTime());
}

function eventsThisWeek(now = Date.now()) {
  const { from, end } = weekAheadKeys(now);
  if (from >= end) return [];
  return eventsBetween(new Date(`${from}T00:00:00`).getTime(), new Date(`${end}T00:00:00`).getTime(), 12);
}

/* Movies this week: cinema openings and streaming premieres, refreshed by the guide job from Wikipedia. */
async function loadMovies() {
  try {
    const response = await fetch('movies.json', { cache: 'no-cache' });
    if (!response.ok) return [];
    const data = await response.json();
    const items = Array.isArray(data?.items) ? data.items : [];
    return items.filter((item) => typeof item.title === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date));
  } catch {
    return [];
  }
}

/** One day or the rest of this week. Today is only in the Today view. */
function moviesForView(movies, view, now = Date.now()) {
  const { today, from, end } = weekAheadKeys(now);
  return movies
    .filter((movie) => (view === 'today' ? movie.date === today : movie.date >= from && movie.date < end))
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

/** "Today", "Fri", or "Fri, Nov 14" for a movie's date. */
function movieDay(date) {
  const [y, m, d] = date.split('-').map(Number);
  return dayLabel(new Date(y, m - 1, d, 12).getTime());
}

let picksCache = null;

/** The IMDb and RT rows (lists.json), kept for ten minutes so a home redraw doesn't refetch it. */
async function loadPicks() {
  if (picksCache && Date.now() - picksCache.at < 10 * 60000) return picksCache.data;
  try {
    const response = await fetch('lists.json', { cache: 'no-cache', signal: AbortSignal.timeout?.(8000) });
    const data = response.ok ? await response.json() : null;
    if (data) picksCache = { at: Date.now(), data };
    return data;
  } catch {
    return null;
  }
}

let youtubeTrendingCache = null;

/** youtube-trending.json, kept for ten minutes so Home redraws do not refetch it. */
async function loadYouTubeTrending() {
  if (youtubeTrendingCache && Date.now() - youtubeTrendingCache.at < 10 * 60000) return youtubeTrendingCache.data;
  try {
    const response = await fetch('youtube-trending.json', { cache: 'no-cache', signal: AbortSignal.timeout?.(8000) });
    const data = response.ok ? await response.json() : null;
    if (data) youtubeTrendingCache = { at: Date.now(), data };
    return data;
  } catch {
    return null;
  }
}

/** One of the files the guide job writes (charts.json, shows.json), or null. */
async function loadJob(file) {
  try {
    const response = await fetch(file, { cache: 'no-cache' });
    const data = response.ok ? await response.json() : null;
    // The Top 10 file also carries Rotten Tomatoes scores that Scores uses anywhere a title shows.
    if (file === 'top10.json' && data) lastTop10 = data;
    return data;
  } catch {
    return null;
  }
}

/* Premieres: new series and new seasons, from TVmaze via the guide job. */
function premieresOf(data) {
  const items = (Array.isArray(data?.items) ? data.items : []).filter((item) => typeof item.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date));
  return items;
}

/** One day or the rest of this week. Today is only in the Today view. */
function premieresForView(items, view, now = Date.now()) {
  const { today, from, end } = weekAheadKeys(now);
  return items
    .filter((show) => (view === 'today' ? show.date === today : show.date >= from && show.date < end))
    .sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
}

const premiereKind = (show) => (show.season === 0 ? 'New series' : show.season > 0 ? `Season ${show.season}` : 'New season');

function premiereRow(show) {
  return todayRow({
    art: /^https:\/\/static\.tvmaze\.com\//.test(show.image || '')
      ? el('span', { class: 'fart is-picture movie-poster' }, el('img', { src: show.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }))
      : el('span', { class: 'fart is-icon movie-poster' }, icon('guide', 20)),
    top: el('span', { textContent: [movieDay(show.date), show.service].filter(Boolean).join(' · ') }),
    title: show.name,
    sub: [premiereKind(show), show.trailer ? 'Play the trailer' : ''].filter(Boolean).join(' · '),
    score: { name: show.name, kind: 'show' },
    onClick() {
      closePopovers();
      // The trailer plays in a tile; without one, the show's TVmaze page opens.
      if (/^[\w-]{11}$/.test(show.trailer || '')) addStream(`https://www.youtube.com/watch?v=${show.trailer}`);
      else if (/^https:\/\/www\.tvmaze\.com\//.test(show.url || '')) window.open(show.url, '_blank', 'noopener');
    },
  });
}

function movieRow(movie) {
  return todayRow({
    art: movie.poster && /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(movie.poster)
      ? el('span', { class: 'fart is-picture movie-poster' }, el('img', { src: movie.poster, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }))
      : el('span', { class: 'fart is-icon movie-poster' }, icon('film', 20)),
    top: el('span', { textContent: `${movieDay(movie.date)} · ${movie.kind === 'cinema' ? 'In cinemas' : `On ${movie.service}`}` }),
    title: movie.title,
    sub: movie.trailer ? 'Play the trailer' : '',
    score: { name: movie.title, kind: 'film', year: Number(String(movie.date || '').slice(0, 4)) || 0 },
    onClick() {
      closePopovers();
      // The trailer plays in a tile; without one, the film's Wikipedia page opens.
      if (/^[\w-]{11}$/.test(movie.trailer || '')) addStream(`https://www.youtube.com/watch?v=${movie.trailer}`);
      else window.open(`https://en.wikipedia.org/wiki/${encodeURIComponent(String(movie.page || movie.title).replace(/ /g, '_'))}`, '_blank', 'noopener');
    },
  });
}

/* Charts: the top 5 of Billboard's charts, one tab each. It opens on the Hot 100 every time. */
let chartTab = 0;

const openLink = (url) => window.open(url, '_blank', 'noopener');

/** How an entry moved since last week, under its position: ▲3, ▼2, a dash, NEW or RE-ENTRY. */
function chartMove(entry) {
  const mark = (kind, text, label) => el('span', { class: `chart-move is-${kind}`, textContent: text, title: label, aria: { label } });
  if (entry.mark === 'new') return mark('new', 'NEW', 'New this week');
  if (entry.mark === 're-entry') return mark('back', 'RE-ENTRY', 'Back on the chart');
  if (!Number.isInteger(entry.last) || entry.last < 1) return null;
  const change = entry.last - entry.rank;
  if (change > 0) return mark('up', `▲${change}`, `Up ${change} from ${entry.last}`);
  if (change < 0) return mark('down', `▼${-change}`, `Down ${-change} from ${entry.last}`);
  return mark('same', '–', `Same as last week`);
}

function chartCard(entry, chart) {
  const query = `${entry.artist} ${entry.title}`.trim();
  const video = chart.kind === 'song' && /^[\w-]{11}$/.test(entry.video || '') ? entry.video : '';
  const watch = () => { closePopovers(); addStream(`https://www.youtube.com/watch?v=${video}`); };
  const act = (name, label, title, onClick) => el('button', {
    type: 'button', class: 'chart-card-act', title, aria: { label: title },
    on: { click: onClick },
  }, icon(name, 12), el('span', { textContent: label }));
  const art = el('span', { class: 'chart-card-art' }, icon('music', 30));
  if (/^https:\/\/charts-static\.billboard\.com\//.test(entry.image || '')) {
    const image = el('img', { src: entry.image, alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer' });
    image.addEventListener('error', () => image.remove(), { once: true });
    art.append(image);
  }
  const cover = el('button', {
    type: 'button', class: 'chart-card-cover',
    title: video ? `Play ${entry.title}` : `Open ${entry.title} on YouTube Music`,
    on: { click: video ? watch : () => openLink(`https://music.youtube.com/search?q=${encodeURIComponent(query)}`) },
  }, art,
  el('span', { class: 'chart-card-rank' },
    el('b', { textContent: String(entry.rank) }), chartMove(entry)));
  return el('article', { class: 'chart-card' },
    cover,
    el('div', { class: 'chart-card-text' },
      el('b', { textContent: entry.title }),
      entry.artist ? el('small', { textContent: entry.artist }) : null),
    el('div', { class: 'chart-card-actions' },
      video
        ? act('play', 'Watch', 'Watch the video', watch)
        : act('open', 'YouTube', 'Search YouTube Music', () => openLink(`https://music.youtube.com/search?q=${encodeURIComponent(query)}`)),
      act('open', 'Spotify', 'Search Spotify', () => openLink(`https://open.spotify.com/search/${encodeURIComponent(query)}`)),
      act('open', 'Amazon Music', 'Search Amazon Music', () => openLink(`https://music.amazon.com/search/${encodeURIComponent(query)}`)),
      act('open', 'Apple Music', 'Search Apple Music', () => openLink(`https://music.apple.com/ca/search?term=${encodeURIComponent(query)}`))));
}

/** Under a Billboard list: its week. */
function chartNote(chart) {
  const [y, m, d] = String(chart.week || '').split('-').map(Number);
  const day = y ? new Date(y, m - 1, d, 12).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  return day ? `Billboard · week of ${day}` : 'Billboard';
}

/** Billboard's charts, one tab each. The Top 10 lives on the home screen now. */
function chartsView(data) {
  const charts = (Array.isArray(data?.charts) ? data.charts : []).filter((chart) => typeof chart.name === 'string' && Array.isArray(chart.entries) && chart.entries.length);
  if (!charts.length) return null;
  let at = chartTab < charts.length ? chartTab : 0;
  const list = el('div', { class: 'chart-cards' });
  const note = el('p', { class: 'chart-week' });
  const draw = () => {
    const chart = charts[at];
    list.replaceChildren(...chart.entries.slice(0, 10).map((entry) => chartCard(entry, chart)));
    note.textContent = chartNote(chart);
  };
  const tabs = el('div', { class: 'chart-tabs addp-pills', role: 'tablist' }, ...charts.map((chart, index) => el('button', {
    type: 'button',
    role: 'tab',
    class: `matches-tab${index === at ? ' is-on' : ''}`,
    aria: { selected: String(index === at) },
    textContent: chart.name,
    on: {
      click(event) {
        at = index;
        chartTab = index;
        for (const other of tabs.children) {
          const on = other === event.currentTarget;
          other.classList.toggle('is-on', on);
          other.setAttribute('aria-selected', String(on));
        }
        event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        draw();
      },
    },
  })));
  draw();
  return el('div', { class: 'chart-box' }, tabs, list, note);
}

/* Flight deals from Toronto: seven routes, the cheapest nonstop one-way fare found on the
   next eight Saturdays. The data is built once a day by tools/build-flights.mjs. */
const freshWindow = 48 * 3600000;

function flightRouteLink(origin, route) {
  const code = String(route.to || '').toLowerCase();
  const day = String(route.date || '').replace(/-/g, '');
  const skyscanner = `https://www.skyscanner.ca/transport/flights/${origin.toLowerCase()}/${code}/${day ? `${day.slice(2)}/` : ''}?adults=1&cabinclass=economy`;
  const hopper = `https://www.hopper.com/flights/${origin}/${route.to}${day ? `?departure=${route.date}&adults=1&cabin=economy&tripType=one-way` : ''}`;
  return { hopper, skyscanner };
}

function flightsView(data) {
  const routes = (Array.isArray(data?.routes) ? data.routes : [])
    .filter((route) => route && typeof route.city === 'string' && /^[A-Z]{3}$/.test(String(route.to || '')));
  if (!routes.length) return null;
  const origin = data.origin || 'YYZ';
  const updated = Number(data.updated) || 0;
  const overallFresh = !updated || Date.now() - updated * 1000 < freshWindow;
  const ranked = routes.slice().sort((a, b) => ((a.price || Infinity) - (b.price || Infinity)) || a.city.localeCompare(b.city));
  const showPrice = (route) => {
    if (!route.price || !route.date) return false;
    if (overallFresh) return true;
    const checked = Date.parse(route.checked || '');
    return Number.isFinite(checked) && Date.now() - checked < freshWindow;
  };
  const rows = ranked.map((route) => {
    const { hopper, skyscanner } = flightRouteLink(origin, route);
    const price = showPrice(route) ? Math.round(route.price) : null;
    const date = route.date ? movieDay(route.date) : '';
    const detail = [date, route.airline, route.stops ? `${route.stops} stop${route.stops === 1 ? '' : 's'}` : 'nonstop']
      .filter(Boolean).join(' · ');
    return el('li', { class: 'flight-row' },
      el('span', { class: 'flight-icon' }, icon('plane', 15)),
      el('span', { class: 'flight-main' },
        el('span', { class: 'flight-route' }, el('b', { textContent: route.city }), el('small', { textContent: route.to })),
        el('span', { class: 'flight-detail', textContent: detail || 'Search this route' }),
        el('span', { class: 'flight-links' },
          el('a', { class: 'flight-link', href: hopper, target: '_blank', rel: 'noopener noreferrer', textContent: 'Hopper' }),
          el('a', { class: 'flight-link', href: skyscanner, target: '_blank', rel: 'noopener noreferrer', textContent: 'Skyscanner' }))),
      el('span', { class: 'flight-side' },
        price ? el('b', { class: 'flight-price', textContent: `CA$${price.toLocaleString('en-CA')}` }) : el('small', { class: 'flight-price is-missing', textContent: 'Price unavailable' })));
  });
  const checked = updated ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(updated * 1000)) : '';
  const note = el('p', { class: 'flight-note' },
    checked ? `Fares checked ${checked}. ` : '',
    'One-way, nonstop, economy, one adult. Prices from Google Flights, in CAD. Check before booking.',
    !overallFresh ? ' Some fares are older than 48 hours; search for the latest.' : '');
  return el('div', { class: 'flight-box' }, el('ul', { class: 'flight-list' }, ...rows), note);
}

/** "Live", "Premiere", "Finale" or "Special", for an event's line. */
const eventKind = (show) => (show.live ? 'Live' : show.premiere ? 'Premiere' : show.finale ? 'Finale' : 'Special');

/** Every favourite series with a known next or last episode. */
async function episodesForFavorites() {
  const series = listFavorites().filter((item) => isSeriesFolder(item.group));
  const found = await Promise.all(series.map((item) => episodeFor(item.name).then((info) => ({ item, info })).catch(() => ({ item, info: null }))));
  return found.filter(({ info }) => info?.next || info?.last);
}

/** An upcoming episode in the rest of this week, leaving today for the Today view. */
function episodeInWeek(info, now = Date.now()) {
  const { from, end } = weekAheadKeys(now);
  const at = info?.next?.at;
  return Boolean(at && dayKey(at) >= from && dayKey(at) < end);
}

function episodeTodayRow({ item, info }, now) {
  const nextToday = info.next && dayKey(info.next.at) === dayKey(now);
  const episode = nextToday ? info.next : info.last;
  if (!episode) return null;
  return todayRow({
    art: favoriteArt(item, parseSource(item.input)),
    top: el('span', { textContent: nextToday ? `New today · ${clock(info.next.at)}` : 'Aired today' }),
    title: item.name,
    sub: [episodeCode(episode), episode.name].filter(Boolean).join(' · '),
    onClick() { closePopovers(); addStream(item.input); },
  });
}

function episodeWeekRow({ item, info }, now) {
  const { start, end } = weekKeys(now);
  const inWeek = (at) => at && dayKey(at) >= start && dayKey(at) < end;
  const next = inWeek(info.next?.at) ? info.next : null;
  const last = next ? null : inWeek(info.last?.at) ? info.last : null;
  const episode = next || last;
  if (!episode) return null;
  return todayRow({
    art: favoriteArt(item, parseSource(item.input)),
    top: el('span', { textContent: `${shortDay(episode.at)} ${clock(episode.at)}${next ? '' : ' · Aired'}` }),
    title: item.name,
    sub: [episodeCode(episode), episode.name].filter(Boolean).join(' · '),
    onClick() { closePopovers(); addStream(item.input); },
  });
}

function todaySection(title, items) {
  return items ? el('section', { class: 'today-section' }, el('h4', { class: 'match-day', textContent: title }), items) : null;
}

/** A date-based section whose title and rows change with Today / This week. */
function dateSection() {
  const heading = el('h4', { class: 'match-day' });
  const list = el('ul', { class: 'rlist' });
  const empty = el('p', { class: 'match-quiet is-empty', hidden: true });
  return { section: el('section', { class: 'today-section' }, heading, list, empty), heading, list, empty };
}

let todayView = 'today';
let redrawTodayDates = null;
let redrawTodayView = null;
let todayChrome = null;

/** The Today / This week switch under the date line. */
function todayViewBar() {
  const buttons = [['today', 'Today'], ['week', 'This week']].map(([view, label]) => el('button', {
    type: 'button',
    role: 'tab',
    class: `today-view-tab${view === todayView ? ' is-on' : ''}`,
    aria: { selected: String(view === todayView) },
    textContent: label,
    on: {
      click(event) {
        if (view === todayView) return;
        todayView = view;
        for (const button of event.currentTarget.parentElement.children) {
          const on = button === event.currentTarget;
          button.classList.toggle('is-on', on);
          button.setAttribute('aria-selected', String(on));
        }
        redrawTodayView?.();
      },
    },
  }));
  return el('div', { class: 'today-view', role: 'tablist', aria: { label: 'Today or this week' } }, ...buttons);
}

/* Prediction markets: important, near-term questions from Polymarket's featured events. */
const POLY_STORE = 'multigrid.polymarket.v5';
const POLY_TTL = 10 * 60 * 1000;

async function loadPolymarkets() {
  let saved = null;
  const today = new Date().toDateString();
  try { saved = JSON.parse(localStorage.getItem(POLY_STORE) || 'null'); } catch { /* ask again */ }
  if (saved && saved.day === today && Array.isArray(saved.list) && Date.now() - saved.at < POLY_TTL) return saved.list;
  try {
    const response = await fetch('https://gamma-api.polymarket.com/events?closed=false&active=true&archived=false&featured=true&order=volume24hr&ascending=false&limit=30', {
      cache: 'no-cache',
      signal: AbortSignal.timeout?.(9000),
    });
    if (!response.ok) throw new Error(`Polymarket answered ${response.status}`);
    const data = await response.json();
    const list = pickPredictions(Array.isArray(data) ? data : [], Date.now(), { rotate: true });
    if (list.length) {
      try { localStorage.setItem(POLY_STORE, JSON.stringify({ at: Date.now(), day: today, list })); } catch { /* not remembered */ }
      return list;
    }
  } catch {
    // Keep the last good questions if the feed is busy.
  }
  return Array.isArray(saved?.list) ? saved.list : [];
}

function polymarketRows(list) {
  const head = el('div', { class: 'pm-head' },
    el('span', { class: 'pm-q', textContent: 'What people expect · Polymarket' }),
    el('span', { class: 'pm-chance', textContent: 'Chance' }),
    el('span', { class: 'pm-move', textContent: '24h' }));
  const rows = list.map((market) => el('a', {
    class: 'pm-row',
    href: `https://polymarket.com/event/${encodeURIComponent(market.slug)}`,
    target: '_blank',
    rel: 'noopener noreferrer',
    title: market.question,
  },
  el('span', { class: 'pm-q' },
    el('span', { class: 'pm-topic', textContent: market.topic }),
    el('span', { class: 'pm-title', textContent: market.question })),
  el('span', { class: 'pm-chance', textContent: `${Math.round(market.chance * 100)}%` }),
  el('span', { class: `pm-move${market.change > 0 ? ' is-up' : market.change < 0 ? ' is-down' : ''}`, textContent: market.change ? `${market.change > 0 ? '+' : '−'}${Math.abs(market.change * 100).toFixed(1)}` : '—' })));
  return el('div', { class: 'pm-wrap' }, head, el('div', { class: 'pm-list' }, ...rows));
}

/* Trending on X in Canada or the US, with a little context from Wikipedia. */
const TREND_STORE = 'multigrid.trends.v3';
const TREND_TTL = 10 * 60 * 1000;
const TREND_CATEGORIES = ['News', 'Sport', 'Culture', 'Tech'];
const trendAsks = new Map();

const readTrendCache = () => {
  try {
    const cache = JSON.parse(localStorage.getItem(TREND_STORE) || 'null');
    return cache && typeof cache === 'object' && !Array.isArray(cache) ? cache : null;
  } catch {
    return null;
  }
};
const writeTrendCache = (country, list) => {
  try {
    const cache = readTrendCache() || {};
    cache[country] = { at: Date.now(), list };
    localStorage.setItem(TREND_STORE, JSON.stringify(cache));
  } catch { /* not remembered */ }
};

async function wikiSummary(name) {
  const raw = String(name || '').replace(/^[#$]/, '').trim();
  if (!raw || String(name).startsWith('$')) return null;
  try {
    const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(raw.replace(/ /g, '_'))}`, {
      cache: 'no-cache',
      signal: AbortSignal.timeout?.(6000),
      headers: { accept: 'application/json' },
    });
    if (!response.ok) return null;
    const data = await response.json();
    const description = String(data?.description || '').trim();
    if (data?.type === 'disambiguation' || isVague(description)) return null;
    return {
      title: String(data?.title || raw),
      description,
      extract: String(data?.extract || '').split('\n')[0].trim(),
    };
  } catch {
    return null;
  }
}

async function loadTrends(country = 'ca') {
  const region = TREND_REGIONS[country] || TREND_REGIONS.ca;
  const saved = readTrendCache()?.[country];
  if (saved && Array.isArray(saved.list) && Date.now() - saved.at < TREND_TTL) return saved.list;
  if (trendAsks.has(country)) return trendAsks.get(country);
  const ask = (async () => {
    try {
      const response = await fetch(`https://r.jina.ai/${region.url}`, {
        cache: 'no-cache',
        signal: AbortSignal.timeout?.(15000),
      });
      if (!response.ok) throw new Error(`Trends answered ${response.status}`);
      const trends = parseTrends(await response.text(), 50);
      const seen = new Set();
      const list = [];
      const counts = new Map();
      // Ask Wikipedia in small batches, and stop once each category has five.
      for (let at = 0; at < trends.length; at += 6) {
        const batch = trends.slice(at, at + 6);
        const enriched = await Promise.all(batch.map(async (trend) => {
          const summary = await wikiSummary(trend.name);
          if (!summary) return null;
          const category = categoryOf(summary.description, summary.extract);
          if (!category) return null;
          const title = summary.title && summary.title.toLocaleLowerCase() !== trend.name.toLocaleLowerCase() ? summary.title : '';
          return {
            ...trend,
            category,
            detail: [title, summary.description].filter(Boolean).join(' · '),
            key: trendKey(summary.title, summary.description),
          };
        }));
        for (const item of enriched) {
          if (!item || seen.has(item.key)) continue;
          const count = counts.get(item.category) || 0;
          if (count >= 5) continue;
          seen.add(item.key);
          counts.set(item.category, count + 1);
          list.push({ name: item.name, volume: item.volume, category: item.category, detail: item.detail });
        }
        if (TREND_CATEGORIES.every((category) => (counts.get(category) || 0) >= 5)) break;
      }
      if (list.length) {
        writeTrendCache(country, list);
        return list;
      }
    } catch {
      // Use the last good list below.
    }
    return Array.isArray(saved?.list) ? saved.list : [];
  })().finally(() => { trendAsks.delete(country); });
  trendAsks.set(country, ask);
  return ask;
}

function trendRow(item) {
  return el('li', { class: 'trend-item' },
    el('a', {
      class: 'trend-row',
      href: `https://x.com/search?q=${encodeURIComponent(item.name)}`,
      target: '_blank',
      rel: 'noopener noreferrer',
      title: [item.name, item.detail].filter(Boolean).join(' · '),
    },
    el('span', { class: 'trend-main' },
      el('span', { class: 'trend-topic', textContent: item.category }),
      el('b', { class: 'trend-name', textContent: item.name }),
      item.detail ? el('small', { class: 'trend-desc', textContent: item.detail }) : null),
    item.volume ? el('span', { class: 'trend-vol', textContent: item.volume }) : null));
}

function trendingSection(initial = {}) {
  let country = initial.us && !initial.ca ? 'us' : 'ca';
  let tab = 'All';
  const lists = { ca: initial.ca || [], us: initial.us || [] };
  const regionButtons = Object.entries(TREND_REGIONS).map(([id, region]) => el('button', {
    type: 'button',
    role: 'tab',
    class: `trend-region${id === country ? ' is-on' : ''}`,
    aria: { selected: String(id === country) },
    textContent: region.label,
    on: { click() { loadCountry(id); } },
  }));
  const regions = el('span', { class: 'trend-regions', role: 'tablist', aria: { label: 'Country' } }, ...regionButtons);
  const tabs = el('div', { class: 'matches-tabs trend-tabs', role: 'tablist' });
  const rows = el('ul', { class: 'trend-list' });
  const empty = el('p', { class: 'match-quiet is-empty', hidden: true });

  const syncRegions = () => {
    for (const button of regionButtons) {
      const on = button.textContent === TREND_REGIONS[country].label;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-selected', String(on));
    }
  };

  const draw = () => {
    const list = lists[country] || [];
    const categories = TREND_CATEGORIES.filter((category) => list.some((item) => item.category === category));
    if (tab !== 'All' && !categories.includes(tab)) tab = 'All';
    tabs.hidden = !list.length;
    tabs.replaceChildren(...['All', ...categories].map((category) => el('button', {
      type: 'button',
      role: 'tab',
      class: `matches-tab${category === tab ? ' is-on' : ''}`,
      aria: { selected: String(category === tab) },
      textContent: category,
      on: {
        click() {
          tab = category;
          draw();
        },
      },
    })));
    const shown = tab === 'All' ? trendLeaders(list) : categoryTrends(list, tab);
    rows.replaceChildren(...shown.map(trendRow));
    empty.hidden = Boolean(list.length);
    empty.textContent = `No trends for ${TREND_REGIONS[country].label} right now.`;
    syncRegions();
  };

  async function loadCountry(next) {
    if (next === country) return;
    country = next;
    tab = 'All';
    syncRegions();
    if (!lists[country]?.length) {
      rows.replaceChildren(el('li', { class: 'trend-loading', textContent: `Loading ${TREND_REGIONS[country].label} trends…` }));
      empty.hidden = true;
      tabs.hidden = true;
      try {
        lists[country] = await loadTrends(country);
      } catch {
        lists[country] = [];
      }
    }
    draw();
  }

  draw();
  const other = country === 'ca' ? 'us' : 'ca';
  loadTrends(other).then((list) => {
    lists[other] = list;
    if (country === other) draw();
  }).catch(() => {});
  return el('section', { class: 'today-section' }, el('h4', { class: 'match-day trend-head' }, el('span', { textContent: 'Trending on X' }), regions), tabs, rows, empty);
}

function fillTodayTrends(holder, asked) {
  const show = (initial) => {
    if (asked !== todayAsked || !holder.isConnected || $('today-menu').hidden) return;
    holder.replaceChildren(...trendingSection(initial).childNodes);
    holder.hidden = todayView !== 'today';
  };
  loadTrends('ca').then((list) => {
    if (list.length) show({ ca: list });
    else loadTrends('us').then((us) => { if (us.length) show({ us }); }).catch(() => {});
  }).catch(() => {});
}

/* Bluesky's public trends, next to the X trends. Tapping a row opens the topic on Bluesky. */
function fillTodayBluesky(holder, asked) {
  loadBlueskyTopics().then((topics) => {
    if (asked !== todayAsked || !holder.isConnected || !topics.length) return;
    holder.replaceChildren(
      el('h4', { class: 'match-day trend-head' }, el('span', { textContent: 'Trending on Bluesky' })),
      el('ul', { class: 'trend-list' }, ...topics.map((topic) => el('li', { class: 'trend-item' },
        el('a', {
          class: 'trend-row',
          href: topic.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: topic.description || topic.name,
        },
        el('span', { class: 'trend-main' },
          el('b', { class: 'trend-name', textContent: topic.name }),
          topic.description ? el('small', { class: 'trend-desc', textContent: topic.description }) : null))))));
    holder.hidden = todayView !== 'today';
  }).catch(() => {});
}

/* New from the YouTube channels kept as favourites: the newest upload, shown once. */
const YT_SEEN = 'multigrid.ytseen.v1';
const readYtSeen = () => {
  try { return JSON.parse(localStorage.getItem(YT_SEEN) || '{}') || {}; } catch { return {}; }
};
const writeYtSeen = (value) => {
  try { localStorage.setItem(YT_SEEN, JSON.stringify(value)); } catch { /* not remembered */ }
};
function markYoutubeOpened(list, id) {
  if (!list || !id) return;
  const seen = readYtSeen();
  const entry = seen[list];
  if (!entry || entry.id !== id || entry.opened) return;
  seen[list] = { ...entry, opened: true };
  writeYtSeen(seen);
}

function youtubeTitle(id) {
  return fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout?.(4000) })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => data?.title || '')
    .catch(() => '');
}

const YT_TODAY = 6; // all channels are checked; six are shown and the rest rotate in next time

async function newYouTubeUploads() {
  const seen = readYtSeen();
  const lists = new Set();
  const channels = listFavorites()
    .map((favorite) => ({ favorite, source: parseSource(favorite.input) }))
    .filter(({ source }) => source.kind === 'youtube' && source.youtube.list?.startsWith('UU'))
    .filter(({ source }) => {
      if (lists.has(source.youtube.list)) return false;
      lists.add(source.youtube.list);
      return true;
    });
  if (!channels.length) return [];
  const found = (await Promise.all(channels.map(async ({ favorite, source }) => {
    const list = source.youtube.list;
    const id = await newestUpload(list);
    if (!id) return null;
    const before = seen[list];
    const changed = Boolean(before && before.id !== id);
    const opened = !changed && Boolean(before?.opened);
    const fresh = changed || (!changed && Boolean(before?.fresh) && !opened);
    const title = !changed && before?.title ? before.title : '';
    seen[list] = {
      id, title, at: Date.now(), fresh,
      ...(opened ? { opened: true } : {}),
      ...(before?.shownAt ? { shownAt: before.shownAt } : {}),
    };
    return { favorite, id, title, fresh, list, opened };
  }))).filter(Boolean).filter((item) => !item.opened);
  // A genuinely new upload goes first. The rest wait their turn, oldest shown first.
  found.sort((a, b) => (Number(b.fresh) - Number(a.fresh))
    || ((seen[a.list]?.shownAt || 0) - (seen[b.list]?.shownAt || 0)));
  const shown = found.slice(0, YT_TODAY);
  const now = Date.now();
  await Promise.all(shown.map(async (item) => {
    if (!item.title) item.title = await youtubeTitle(item.id);
    const entry = seen[item.list];
    if (entry) {
      entry.title = item.title;
      entry.fresh = false;
      entry.shownAt = now;
    }
  }));
  writeYtSeen(seen);
  return shown;
}

function youtubeTodayRow(item) {
  const art = el('span', { class: 'fart is-picture' });
  artPicture(art, `https://i.ytimg.com/vi/${item.id}/mqdefault.jpg`, () => {
    art.className = 'fart is-icon';
    art.replaceChildren(icon('play', 20));
  }, true);
  return todayRow({
    art,
    top: el('span', { textContent: `${item.fresh ? 'New' : 'Newest'} from ${item.favorite.name}` }),
    title: item.title || 'New video',
    onClick() {
      markYoutubeOpened(item.list, item.id);
      closePopovers();
      addStream(`https://www.youtube.com/watch?v=${item.id}`, { mode: 'add' }, item.title);
    },
  });
}

/** The newest podcast episodes from the Reader, so there is always something there. */
/** Podcast episodes released today, newest first. None today, no section. */
function todayPodcasts(news) {
  const today = dayKey(Date.now());
  return (news?.items ?? [])
    .filter((item) => item.kind === 'podcast' && item.audio && Number.isFinite(Number(item.time)) && dayKey(Number(item.time)) === today)
    .sort((a, b) => b.time - a.time)
    .slice(0, 4);
}

function podcastTodayRow(item) {
  const art = el('span', { class: 'fart is-icon is-podcast' }, icon('sound', 20));
  if (/^https:\/\//.test(item.image || '')) {
    art.className = 'fart is-picture is-podcast';
    artPicture(art, item.image, () => {
      art.className = 'fart is-icon is-podcast';
      art.replaceChildren(icon('sound', 20));
    });
  }
  return todayRow({
    art,
    top: el('span', { textContent: `${item.source} · ${ago(item.time)}` }),
    title: item.title,
    onClick() {
      closePopovers();
      openPodcast(audioInput(`${item.source}: ${item.title}`, item.audio), { title: item.title, image: item.image, from: item.source });
    },
  });
}

function continueTodayRow(item) {
  const source = parseSource(item.input);
  const favorite = listFavorites().find((fav) => fav.input === item.input);
  const art = favoriteArt({ name: favorite?.name ?? item.name, input: item.input, group: favorite?.group ?? '', logo: favorite?.logo ?? '', poster: favorite?.poster ?? '' }, source);
  return todayRow({
    art,
    top: el('span', { textContent: `${timeLeft(item.length - item.at)}${item.from && item.from !== item.name ? ` · ${item.from}` : ''}` }),
    title: item.name,
    onClick() {
      closePopovers();
      if (source.kind === 'audio') openPodcast(item.input, { title: item.name, from: item.from });
      else addStream(item.input, { mode: 'add' }, '', item.page);
    },
  });
}

function todayRow({ art, top, title, sub, live = false, onClick, score = null }) {
  const text = el('span', { class: 'trow-text' },
    el('span', { class: 'trow-top' }, live ? el('span', { class: 'live-badge is-small' }, el('span', { class: 'live-dot' }), 'LIVE') : null, top),
    el('span', { class: 'trow-title', textContent: title }),
    sub ? el('span', { class: 'trow-sub', textContent: sub }) : null);
  if (score) attachScore(text, score.name, { kind: score.kind, year: score.year });
  return el('li', { class: 'trow' }, el('button', { type: 'button', class: 'trow-main', on: { click: onClick } }, art, text));
}

let ppvTodayTimer = null;

/** PPV events that are live now or start in the next six hours; quiet if PPV is down. */
function fillTodayPPV(holder, asked) {
  clearInterval(ppvTodayTimer);
  const draw = (events) => {
    if (asked !== todayAsked || !holder.isConnected || $('today-menu').hidden) {
      clearInterval(ppvTodayTimer);
      return;
    }
    const soon = todayPPV(events);
    holder.hidden = !soon.length || todayView === 'week';
    holder.replaceChildren(...(soon.length ? [
      el('h4', { class: 'match-day', textContent: 'PPV starting soon' }),
      el('div', { class: 'ppv-today' }, ...soon.map((event) => ppvCard(event, { mode: 'add' }, true, closePopovers))),
    ] : []));
  };
  loadPPV().then((events) => { if (events) draw(events); }).catch(() => {});
  ppvTodayTimer = setInterval(() => {
    if (asked !== todayAsked || !holder.isConnected || $('today-menu').hidden) {
      clearInterval(ppvTodayTimer);
      return;
    }
    loadPPV(true).then((events) => { if (events) draw(events); }).catch(() => {});
  }, 60_000);
}

async function fillToday() {
  const menu = $('today-menu');
  const asked = ++todayAsked;
  const body = menu.querySelector('.matches-body');
  if (!body.firstChild) body.replaceChildren(el('div', { class: 'matches-loading' }, ...Array.from({ length: 5 }, () => el('span', { class: 'skeleton' }))));
  const now = Date.now();
  const [teams, , episodes, news, movies, shows, poly, tube, flights] = await Promise.all([
    loadTab(MATCH_TABS.find((tab) => tab.mine), now).catch(() => null),
    loadGuide().catch(() => false),
    episodesForFavorites().catch(() => []),
    loadIndex(true).catch(() => null),
    loadMovies(),
    loadJob('shows.json'),
    loadPolymarkets().catch(() => []),
    newYouTubeUploads().catch(() => []),
    loadJob('flights.json'),
  ]);
  if (asked !== todayAsked || menu.hidden) return;

  // Your teams: only games today, whether still to come, on now or finished. None today, no section.
  const today = dayKey(now);
  const seen = new Set();
  const games = (teams ?? []).flatMap(({ card }) => [card.last, card.live, ...(card.upcoming ?? [])])
    .filter((match) => match && dayKey(match.start) === today && !seen.has(match.id) && seen.add(match.id))
    .sort((a, b) => a.start - b.start);
  const teamList = games.length ? el('ul', { class: 'mrow-list' }, ...games.map((match) => matchRow(match))) : null;

  const events = eventsToday(now);
  const eventList = events.length ? el('ul', { class: 'rlist' }, ...events.map(({ item, show }) => todayRow({
    art: favoriteArt(item, parseSource(item.input)),
    top: el('span', { textContent: `${item.name} · ${show.start <= now ? `on now, until ${clock(show.end)}` : clock(show.start)}` }),
    title: show.title,
    sub: show.start <= now && show.live ? '' : eventKind(show),
    live: show.start <= now && show.live,
    onClick() { closePopovers(); addStream(item.input); },
  }))) : null;

  // Your teams' games in the week ahead, in time order.
  const week = weekAheadKeys(now);
  const weekGames = (teams ?? []).flatMap(({ card }) => card.upcoming ?? [])
    .filter((match) => dayKey(match.start) >= week.from && dayKey(match.start) < week.end)
    .sort((a, b) => a.start - b.start);
  const weekTeamsSection = todaySection('Your teams this week', weekGames.length ? el('ul', { class: 'mrow-list week-games' }, ...weekGames.map((match) => matchRow(match, { withDay: true }))) : null);

  const weekEvents = eventsThisWeek(now);
  const weekEventList = weekEvents.length ? el('ul', { class: 'rlist' }, ...weekEvents.map(({ item, show }) => todayRow({
    art: favoriteArt(item, parseSource(item.input)),
    top: el('span', { textContent: `${shortDay(show.start)} ${clock(show.start)} · ${item.name}` }),
    title: show.title,
    sub: eventKind(show),
    onClick() { closePopovers(); addStream(item.input); },
  }))) : null;
  const weekEventsSection = todaySection('Events this week', weekEventList);

  const moviesSection = dateSection();
  const episodesSection = dateSection();
  const calendarLink = el('button', { type: 'button', class: 'text-button today-calendar', textContent: 'Calendar', on: { click: () => openTvCalendar() } });
  const premieresSection = dateSection();
  const premiereAll = premieresOf(shows);

  redrawTodayDates = () => {
    const week = todayView === 'week';

    const movieItems = moviesForView(movies, todayView, now);
    moviesSection.heading.textContent = week ? 'Movies this week' : 'Movies today';
    moviesSection.list.hidden = !movieItems.length;
    moviesSection.list.replaceChildren(...movieItems.map(movieRow));
    moviesSection.empty.hidden = true;
    // Nothing today (or this week): no section at all.
    moviesSection.section.hidden = !movieItems.length;
    moviesSection.empty.textContent = week ? 'No more movies this week.' : 'No movies out today.';

    const episodeItems = week
      ? episodes.filter(({ info }) => episodeInWeek(info, now))
        .sort((a, b) => (a.info.next?.at || a.info.last?.at || 0) - (b.info.next?.at || b.info.last?.at || 0))
        .map((entry) => episodeWeekRow(entry, now)).filter(Boolean)
      : episodes.filter(({ info }) => isNewToday(info, now))
        .sort((a, b) => (a.info.next?.at || a.info.last?.at || 0) - (b.info.next?.at || b.info.last?.at || 0))
        .map((entry) => episodeTodayRow(entry, now)).filter(Boolean);
    episodesSection.heading.textContent = week ? 'New episodes this week' : 'New episodes today';
    episodesSection.heading.append(' ', calendarLink);
    episodesSection.list.hidden = !episodeItems.length;
    episodesSection.list.replaceChildren(...episodeItems);
    episodesSection.empty.hidden = true;
    // Nothing today (or this week): no section at all.
    episodesSection.section.hidden = !episodeItems.length;
    episodesSection.empty.textContent = week ? 'No more episodes this week.' : 'No new episodes today.';

    const premiereItems = premieresForView(premiereAll, todayView, now);
    premieresSection.heading.textContent = week ? 'Premieres this week' : 'Premieres today';
    premieresSection.list.hidden = !premiereItems.length;
    premieresSection.list.replaceChildren(...premiereItems.map(premiereRow));
    premieresSection.empty.hidden = true;
    // Nothing today (or this week): no section at all.
    premieresSection.section.hidden = !premiereItems.length;
    premieresSection.empty.textContent = week ? 'No more premieres this week.' : 'No premieres today.';
  };
  redrawTodayDates();

  const read = readIds();
  const stories = news ? [
    ...news.items.filter((item) => item.group === 'News' && !read.has(item.id)).sort((a, b) => b.time - a.time).slice(0, 5),
    ...news.items.filter((item) => item.group === 'Man United' && !read.has(item.id)).sort((a, b) => b.time - a.time).slice(0, 2),
  ] : [];
  const newsList = stories.length ? el('ul', { class: 'rlist' }, ...stories.map((item) => readerRow(item, read.has(item.id)))) : null;

  const continueList = listPlaces(5);
  const podcastList = todayPodcasts(news);
  const tubeList = tube.filter((item) => !item.opened);
  const trendHolder = el('section', { class: 'today-section', hidden: true });
  const bskyHolder = el('section', { class: 'today-section', hidden: true });
  const ppvHolder = el('section', { class: 'today-section', hidden: true });
  const headlinesSection = todaySection('Top headlines', newsList);
  const polySection = todaySection('Prediction markets', poly.length ? polymarketRows(poly) : null);
  const continueSection = todaySection('Pick up where you left off', continueList.length ? el('ul', { class: 'rlist' }, ...continueList.map(continueTodayRow)) : null);
  const podcastSection = todaySection('New podcasts', podcastList.length ? el('ul', { class: 'rlist' }, ...podcastList.map(podcastTodayRow)) : null);
  const youtubeSection = todaySection('New on YouTube', tubeList.length ? el('ul', { class: 'rlist' }, ...tubeList.map(youtubeTodayRow)) : null);
  const teamSection = todaySection('Your teams', teamList);
  const eventSection = todaySection('Events today', eventList);
  const flightSection = todaySection('Flight deals from Toronto', flightsView(flights));
  const todayOnlySections = [headlinesSection, continueSection, podcastSection, youtubeSection, teamSection, ppvHolder, eventSection, polySection, flightSection].filter(Boolean);
  const weekOnlySections = [weekTeamsSection, weekEventsSection].filter(Boolean);
  const parts = [
    headlinesSection,
    trendHolder,
    bskyHolder,
    continueSection,
    podcastSection,
    youtubeSection,
    teamSection,
    ppvHolder,
    eventSection,
    polySection,
    flightSection,
    weekTeamsSection,
    weekEventsSection,
    moviesSection.section,
    episodesSection.section,
    premieresSection.section,
  ].filter(Boolean);

  redrawTodayView = () => {
    const week = todayView === 'week';
    if (todayChrome) {
      todayChrome.title.textContent = week ? 'This week' : 'Today';
      todayChrome.date.textContent = week ? weekAheadLabel(now) : dayFormat.format(new Date(now));
      todayChrome.drawWeather(todayChrome.weather);
      // Switching views closes both, like Today's hours.
      todayChrome.hoursBox.hidden = true;
      todayChrome.weekBox.hidden = true;
      todayChrome.line.classList.remove('is-open');
      todayChrome.line.setAttribute('aria-expanded', 'false');
    }
    for (const section of todayOnlySections) section.hidden = week;
    for (const section of weekOnlySections) section.hidden = !week;
    trendHolder.hidden = week || !trendHolder.childElementCount;
    bskyHolder.hidden = week || !bskyHolder.childElementCount;
    redrawTodayDates();
  };
  redrawTodayView();
  const scroll = body.scrollTop;
  body.replaceChildren(...(parts.length ? parts : [el('p', { class: 'match-quiet is-empty', textContent: 'Nothing to show yet. Try again in a minute.' })]));
  body.scrollTop = scroll;
  menu.querySelector('.matches-updated').textContent = `Updated ${clock(Date.now())}`;
  fillTodayTrends(trendHolder, asked);
  fillTodayBluesky(bskyHolder, asked);
  fillTodayPPV(ppvHolder, asked);
}

/* Weather on Today's date line; tapping it shows the next 12 hours. */
function weatherLine(holder, hoursBox, weather) {
  if (!weather) { holder.hidden = true; return; }
  holder.hidden = false;
  const words = weatherWords(weather.code);
  const bits = [`${weather.temp}°`, `High ${weather.high}°`, `Low ${weather.low}°`];
  if (weather.rain >= 30) bits.push(`${weather.rain}% rain`);
  holder.replaceChildren(...[
    weather.fallback ? el('span', { class: 'wx-place', textContent: 'Toronto' }) : null,
    weatherIcon(weather.code, weather.day, 15),
    el('span', { textContent: bits.join(' · ') })].filter(Boolean));
  holder.title = `${words}${weather.fallback ? ' in Toronto' : ''}. Tap for the next 12 hours.`;
  holder.setAttribute('aria-label', `${words}, ${bits.join(', ')}${weather.fallback ? ', Toronto' : ''}. Show the next 12 hours.`);
  hoursBox.replaceChildren(...weather.hours.map((hour, index) => el('li', { class: 'wx-hour' },
    el('span', { class: 'wx-time', textContent: index === 0 ? 'Now' : hourText(hour.hour) }),
    weatherIcon(hour.code, hour.day, 18),
    el('b', { textContent: `${hour.temp}°` }),
    hour.rain >= 30 ? el('small', { textContent: `${hour.rain}%` }) : null)));
}

/* This week's weather: the seven days the This week view covers, always open there. */
/** This week's days, by this device's calendar, the same as the rest of This week. */
const weekDays = (weather) => {
  const { from, end } = weekAheadKeys();
  return daysBetween(weather?.days, from, end);
};

/* This week's line next to the dates: the week's high and low; tapping it shows each day. */
function weekLine(holder, weather) {
  const days = weekDays(weather);
  if (!days.length) { holder.hidden = true; return; }
  holder.hidden = false;
  const high = Math.max(...days.map((day) => day.high));
  const low = Math.min(...days.map((day) => day.low));
  // The picture is the week's most common weather.
  const counts = new Map();
  for (const day of days) counts.set(weatherWords(day.code), [...(counts.get(weatherWords(day.code)) || []), day.code]);
  const common = [...counts.values()].sort((a, b) => b.length - a.length)[0][0];
  const text = `High ${high}° · Low ${low}°`;
  holder.replaceChildren(...[
    weather.fallback ? el('span', { class: 'wx-place', textContent: 'Toronto' }) : null,
    weatherIcon(common, true, 15),
    el('span', { textContent: text })].filter(Boolean));
  holder.title = `This week${weather.fallback ? ' in Toronto' : ''}. Tap for each day.`;
  holder.setAttribute('aria-label', `This week, ${text.replace(' · ', ', ')}${weather.fallback ? ', Toronto' : ''}. Show each day.`);
}

function weekWeather(box, weather) {
  const days = weekDays(weather);
  if (!days.length) { box.hidden = true; return; }
  box.setAttribute('aria-label', `This week's weather${weather.fallback ? ' in Toronto' : ''}`);
  box.replaceChildren(...[
    weather.fallback ? el('li', { class: 'wx-hour wx-week-place', textContent: 'Toronto' }) : null,
    ...days.map((day) => el('li', {
      class: 'wx-hour',
      title: `${weatherWords(day.code)}. High ${day.high}°, low ${day.low}°${day.rain >= 30 ? `, ${day.rain}% chance of rain` : ''}.`,
    },
    el('span', { class: 'wx-time', textContent: day.name }),
    weatherIcon(day.code, true, 18),
    el('b', { textContent: `${day.high}°` }),
    el('span', { class: 'wx-low', textContent: `${day.low}°` }),
    day.rain >= 30 ? el('small', { textContent: `${day.rain}%` }) : null)),
  ].filter(Boolean));
}

function buildToday() {
  const menu = $('today-menu');
  chartTab = 0;
  todayView = 'today';
  redrawTodayDates = null;
  redrawTodayView = null;
  const hoursBox = el('ul', { class: 'wx-hours', hidden: true, aria: { label: 'The next 12 hours' } });
  const line = el('button', {
    type: 'button',
    class: 'wx-line',
    hidden: true,
    aria: { expanded: 'false' },
    on: {
      click() {
        // Today opens the next 12 hours; This week opens each day.
        const box = todayView === 'week' ? weekBox : hoursBox;
        box.hidden = !box.hidden;
        line.setAttribute('aria-expanded', String(!box.hidden));
        line.classList.toggle('is-open', !box.hidden);
      },
    },
  });
  const weekBox = el('ul', { class: 'wx-hours wx-week', hidden: true, aria: { label: "This week's weather" } });
  const title = el('h3', { textContent: 'Today' });
  const date = el('span', { class: 'today-date', textContent: dayFormat.format(new Date()) });
  const drawWeather = (weather) => {
    todayChrome.weather = weather;
    weatherLine(line, hoursBox, weather);
    weekWeather(weekBox, weather);
    if (todayView === 'week') weekLine(line, weather);
  };
  todayChrome = { title, date, line, hoursBox, weekBox, weather: null, drawWeather };
  const calendarButton = iconButton('calendar', 'TV calendar', () => openTvCalendar());
  calendarButton.classList.add('today-calendar-button');
  // The markets ticker runs along the bottom, above "Updated", like a TV ticker.
  const markets = el('div', { class: 'mk-bar', hidden: true });
  menu.replaceChildren(
    el('div', { class: 'today-head' }, title, date, line, calendarButton),
    todayViewBar(),
    hoursBox,
    weekBox,
    el('div', { class: 'matches-body' }),
    markets,
    el('p', { class: 'matches-updated', textContent: '' }));
  // The kept answer shows straight away; a fresher one replaces it when it arrives.
  drawWeather(loadWeather((fresh) => { if (line.isConnected) drawWeather(fresh); }));
  const refreshMarkets = () => loadMarkets().then((data) => { if (markets.isConnected && !menu.hidden) showMarkets(markets, data, clock); });
  refreshMarkets();
  clearInterval(marketsTimer);
  marketsTimer = setInterval(() => {
    if (menu.hidden || !markets.isConnected) { clearInterval(marketsTimer); return; }
    refreshMarkets();
  }, 60 * 1000);
  fillToday();
}
let marketsTimer = null;

$('today-button').addEventListener('click', () => {
  if (deskOn) showDeskPanel('today');
  else togglePopover($('today-button'), $('today-menu'), buildToday);
});

/* ---------- Favorites on another device ---------- */

// Paired devices keep favorites and saved layouts the same. See sync.js.
const syncStore = {
  read: () => ({ ...syncedLists(), places: allPlaces(), taste: pickTaste(), tiktokDock: tiktokDockForSync(), dock: dockShared(loadDock()), artistTaste: artistTaste(), tiktokSeen: tiktokSeenMap(), shortsSeen: shortsSeenMap() }),
  write: (lists) => {
    replaceSynced(lists); replacePlaces(lists.places);
    if (lists.taste) replacePickTaste(lists.taste);
    if (lists.artistTaste) replaceArtistTaste(lists.artistTaste);
    if (lists.tiktokSeen) writeTikTokSeen(mergeTikTokSeen(tiktokSeenMap(), lists.tiktokSeen));
    if (lists.shortsSeen) writeShortsSeen(mergeShortsSeen(shortsSeenMap(), lists.shortsSeen));
    if (Array.isArray(lists.tiktokDock)) writeTikTokDock(lists.tiktokDock);
    if (lists.dock) { saveDock(withSharedDock(loadDock(), lists.dock), { quiet: true }); drawDock(); }
  },
  onChange: (watch) => {
    onSyncedChange(() => watch('list'));
    // Pick One's choices and Seen it marks travel too.
    window.addEventListener('multigrid:pickone', () => watch('list'));
    window.addEventListener('multigrid:tiktokdock', () => watch('list'));
    window.addEventListener('multigrid:dock', () => watch('list'));
    window.addEventListener('multigrid:pickartists', () => watch('list'));
    window.addEventListener('multigrid:tiktokseen', () => watch('list'));
    window.addEventListener('multigrid:shortsseen', () => watch('list'));
    onPlacesChange((now) => watch(now ? 'pause' : 'place'));
  },
};
const syncCameIn = () => {
  ensureLiveFolder();
  refreshFavorites();
  if ($('sync-box').open) openSyncBox();
};

/* Tidy up favorites (src/tidy.js): folderless favorites, two folders for one thing, the same
   link twice, the same name on different links. Every fix is the owner's tap, with Undo. */
function tidyButton() {
  const { count } = tidyIssues(listFavorites());
  if (!count) return null;
  return el('button', { type: 'button', class: 'text-button favorites-tidy', on: { click: openTidyBox } }, 'Tidy up', el('span', { class: 'tidy-count', textContent: String(count) }));
}

/** Does a change, then offers Undo (the whole list as it was) at the top of the box, where it can be reached. */
let tidyUndo = null;
function tidyChange(note, change) {
  const before = listFavorites();
  if (!change()) { toast(STORAGE_FULL); return; }
  tidyUndo = { note, before };
  refreshFavorites();
  drawTidyBox();
}

function openTidyBox() {
  let box = document.getElementById('tidy-box');
  if (!box) {
    box = el('dialog', { id: 'tidy-box', class: 'dialog tidy-box', aria: { label: 'Tidy up favorites' } });
    box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
    document.body.append(box);
  }
  tidyUndo = null;
  drawTidyBox();
  openDialog(box);
}

function drawTidyBox() {
  const box = document.getElementById('tidy-box');
  if (!box) return;
  const favorites = listFavorites();
  const { unfiled, merges, sameLink, sameName, count } = tidyIssues(favorites);
  const folders = listFolders();
  const scroll = box.querySelector('.tidy-body')?.scrollTop ?? 0;
  const section = (title, note, ...body) => el('section', { class: 'tidy-section' }, el('h3', { class: 'tidy-title', textContent: title }), note ? el('p', { class: 'tidy-note', textContent: note }) : null, ...body);
  const kindOf = (item) => { const source = parseSource(item.input); return source.ok ? (KIND_NAMES[source.kind] || source.label || 'Link') : 'Link'; };
  const sections = [];

  for (const merge of merges) {
    sections.push(section('Two folders for the same thing', `${merge.from} (${merge.fromCount}) and ${merge.to} (${merge.toCount}).`,
      el('button', { type: 'button', class: 'tidy-main', on: { click: () => tidyChange(`${merge.from} merged into ${merge.to}.`, () => renameFolder(merge.from, merge.to)) } }, `Merge into ${merge.to}`)));
  }

  if (sameLink.length) {
    sections.push(section('Saved twice', 'The same link saved more than once. Keep one; the copy in a folder stays.',
      el('ul', { class: 'tidy-list' }, ...sameLink.map((items) => el('li', { class: 'tidy-row' },
        el('span', { class: 'tidy-name' }, el('b', { textContent: [...new Set(items.map((item) => item.name))].join(' · ') }), el('small', { textContent: `${items.length} copies · ${linkLabel(items[0].input)}` })),
        el('button', { type: 'button', class: 'tidy-act', on: { click() {
          // The one in a folder stays (else the first); the other copies go.
          const keep = items.find((item) => item.group) ?? items[0];
          const drop = new Set(items.filter((item) => item !== keep).map((item) => item.input));
          tidyChange(`Kept one ${keep.name}.`, () => replaceFavorites(listFavorites().filter((item) => !drop.has(item.input))));
        } } }, 'Keep one'))))));
  }

  if (unfiled.length) {
    const choices = new Map();
    const options = (picked) => ['', ...new Set([...folders, picked].filter(Boolean))].map((folder) => el('option', { value: folder, textContent: folder || 'No folder', selected: folder === picked }));
    const rows = unfiled.map(({ item, suggest }) => {
      choices.set(item.input, suggest);
      const select = el('select', { class: 'tidy-select', aria: { label: `Folder for ${item.name}` }, on: { change(event) { choices.set(item.input, event.target.value); } } }, ...options(suggest));
      return el('li', { class: 'tidy-row' }, el('span', { class: 'tidy-name' }, el('b', { textContent: item.name }), el('small', { textContent: kindOf(item) })), select);
    });
    const suggested = unfiled.filter(({ suggest }) => suggest).length;
    sections.push(section(`No folder (${unfiled.length})`, suggested === unfiled.length ? 'Each has a suggested folder from what it is. Change any, then move them.' : suggested ? `${suggested} have a suggested folder from what they are; choose one for the rest.` : 'Choose a folder for each, then move them.',
      el('button', { type: 'button', class: 'tidy-main', on: { click() {
        const moves = [...choices].filter(([, folder]) => folder);
        if (!moves.length) { toast('Choose a folder for at least one first.'); return; }
        tidyChange(`${moves.length} moved into folders.`, () => {
          const to = new Map(moves);
          return replaceFavorites(listFavorites().map((item) => (to.has(item.input) && !item.group ? { ...item, group: listFolders().find((folder) => folder.toLocaleLowerCase() === to.get(item.input).toLocaleLowerCase()) ?? to.get(item.input) } : item)));
        });
      } } }, 'Move into these folders'),
      el('ul', { class: 'tidy-list' }, ...rows)));
  }

  if (sameName.length) {
    sections.push(section(`Same name, different links (${sameName.length})`, 'Not duplicates: each is a different link. Rename one so you can tell them apart, or remove the one you don’t need.',
      ...sameName.map((items) => el('ul', { class: 'tidy-list tidy-group' }, ...items.map((item) => {
        return el('li', { class: 'tidy-row' },
          el('span', { class: 'tidy-name' }, el('b', { textContent: item.name }), el('small', { textContent: [item.group || 'No folder', linkLabel(item.input)].join(' · ') })),
          el('button', { type: 'button', class: 'tidy-act', on: { click() {
            const others = listFavorites().filter((other) => other.input !== item.input).map((other) => other.name);
            const name = nextName(item.name, others);
            tidyChange(`Renamed to ${name}.`, () => saveFavorite(item.input, name, item.group));
          } } }, 'Rename'),
          el('button', { type: 'button', class: 'tidy-act is-quiet', on: { click: () => tidyChange(`Removed ${item.name}.`, () => removeFavorite(item.input)) } }, 'Remove'));
      })))));
  }

  const body = el('div', { class: 'tidy-body' }, ...(count ? sections : [el('p', { class: 'tidy-done', textContent: 'All tidy. Nothing left to sort.' })]));
  const undo = tidyUndo ? el('div', { class: 'tidy-undo' }, el('span', { textContent: tidyUndo.note }), el('button', { type: 'button', class: 'tidy-act', on: { click() {
    const { before } = tidyUndo;
    tidyUndo = null;
    replaceFavorites(before);
    refreshFavorites();
    drawTidyBox();
  } } }, 'Undo')) : null;
  box.replaceChildren(...[el('div', { class: 'ch-head' }, el('h2', { textContent: 'Tidy up favorites' }), iconButton('close', 'Close', () => box.close())), undo, body].filter(Boolean));
  body.scrollTop = scroll;
}

function syncButton() {
  return el('button', { type: 'button', class: 'text-button favorites-send', textContent: isSyncing() ? 'Synced' : 'Sync', on: { click: openSyncBox } });
}

/** Pairing and the state of sync, in one small box. */
function openSyncBox(view = '') {
  const box = $('sync-box');
  const close = () => box.close();
  const head = (title) => el('div', { class: 'help-head' }, el('h2', { textContent: title }), iconButton('close', 'Close', close));
  const note = (text) => el('p', { class: 'x-list-note', textContent: text });
  const actions = (...buttons) => el('div', { class: 'dialog-actions' }, ...buttons);
  const button = (text, onClick, main = false) => el('button', { type: 'button', class: main ? 'add-button' : 'plain-button', textContent: text, on: { click: onClick } });
  const show = (...parts) => {
    box.replaceChildren(...parts.filter(Boolean));
    if (!box.open) openDialog(box);
  };
  const socialText = () => (syncsSocial()
    ? 'YouTube and TikTok follows sync with your other devices.'
    : 'YouTube and TikTok follows stay on this device.');
  const socialRow = () => {
    const tick = el('input', { type: 'checkbox', checked: syncsSocial() });
    tick.addEventListener('change', async () => {
      setSyncsSocial(tick.checked);
      if (isSyncing()) {
        try {
          await restartSync(syncStore, syncCameIn);
        } catch {
          toast("Couldn't change that right now. Try again.");
          return;
        }
      }
      toast(tick.checked ? 'YouTube and TikTok follows will sync with your other devices.' : 'YouTube and TikTok follows will stay on this device.');
    });
    return el('label', { class: 'sync-social' }, tick,
      el('span', {}, el('b', { textContent: 'Sync YouTube and TikTok follows' }),
        el('small', { textContent: 'Uncheck for someone else’s device: their follows stay here.' })));
  };
  const clearPlacesRow = () => {
    const count = Object.entries(allPlaces()).filter(([key, point]) => !key.startsWith('file:') && point?.input).length;
    if (!count) return null;
    const row = el('div', { class: 'sync-clear' });
    const showNormal = () => row.replaceChildren(el('button', {
      type: 'button', class: 'text-button', textContent: `Clear Continue watching on this device (${count})`,
      on: { click: showConfirm },
    }));
    const showConfirm = () => row.replaceChildren(
      el('span', { class: 'sync-clear-text', textContent: `Clear ${count} item${count === 1 ? '' : 's'}? Your other devices keep theirs.` }),
      el('button', { type: 'button', class: 'text-button', textContent: 'Clear', on: { click: () => {
        replacePlaces({});
        toast('Continue watching cleared on this device.');
        openSyncBox();
      } } }),
      el('button', { type: 'button', class: 'favorite-confirm-action', textContent: 'Keep', on: { click: showNormal } }));
    showNormal();
    return row;
  };
  const showCode = async () => {
    show(head('Sync favorites'), note('Making a code…'));
    let code;
    try {
      code = await offerCode(syncStore, syncCameIn, () => {
        show(head('Paired'), note(`This device and the other one now keep the same favorites and saved layouts. The X folder always stays on this device. ${socialText()}`), actions(button('Done', close, true)));
        refreshFavorites();
      });
    } catch {
      show(head('Sync favorites'), note("Couldn't make a code. Check the connection and try again."), actions(button('Close', close)));
      return;
    }
    show(head('Sync favorites'),
      note('On your other device, open Add stream, tap Sync next to Favorites, then Enter a code, and type this:'),
      el('p', { class: 'sync-code', textContent: code }),
      note(`It works for ${PAIR_MINUTES} minutes. This box says Paired once it's used.`),
      actions(button('Close', close)));
  };
  const enterCode = () => {
    const input = el('input', { type: 'text', class: 'sync-input', placeholder: 'XXXX-XXXX', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, maxLength: 12, aria: { label: 'Code' } });
    const status = note('');
    const go = button('Pair', async () => {
      go.disabled = true;
      status.textContent = 'Pairing…';
      const ok = await joinWithCode(input.value, syncStore, syncCameIn).catch(() => false);
      if (ok) {
        show(head('Paired'), note(`Favorites and saved layouts from both devices are now on each. Changes on either show up on the other. The X folder always stays on this device. ${socialText()}`), actions(button('Done', close, true)));
        refreshFavorites();
      } else {
        go.disabled = false;
        status.textContent = "That code didn't work. Check it, or show a new one on the other device.";
      }
    }, true);
    input.addEventListener('keydown', (event) => { if (event.key === 'Enter') go.click(); });
    show(head('Enter a code'), note('Type the code showing on your other device.'), input, status, actions(button('Back', () => openSyncBox()), go));
    input.focus();
  };
  if (view === 'code') { showCode(); return; }
  if (isSyncing()) {
    const when = lastSynced();
    show(head('Synced devices'),
      note(`Favorites and saved layouts stay the same on every paired device. The X folder always stays on this device.${when ? ` Last synced ${clock(when)}.` : ''}`),
      socialRow(),
      actions(
        button('Stop syncing here', () => { stopSync(); toast('This device stopped syncing. Its favorites stay as they are.'); refreshFavorites(); close(); }),
        button('Add a device', showCode, true)));
    return;
  }
  show(head('Sync favorites'),
    note('Keep favorites and saved layouts the same on your laptop and phone. Pair once with a code. The X folder always stays on this device.'),
    socialRow(),
    clearPlacesRow(),
    actions(button('Enter a code', enterCode), button('Show a code', showCode, true)));
}

const onPhone = () => window.matchMedia('(pointer: coarse)').matches;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** A favorites link opened here asks before adding anything, then leaves the address bar clean. */
async function receiveFavorites() {
  if (!location.hash.startsWith(TRANSFER_PREFIX)) return;
  const code = location.hash.slice(TRANSFER_PREFIX.length);
  history.replaceState(null, '', location.pathname + location.search);
  offerFavorites(code);
}

/* A page sent from the browser extension, or from a Safari bookmarklet. */
const SEND_PREFIX = '#send=';

function sendPayload(value) {
  if (!value || typeof value !== 'object') return null;
  if (Array.isArray(value.items)) {
    const items = value.items.map((item) => sendPayload(item)).filter(Boolean);
    return items.length ? { items } : null;
  }
  const url = String(value.url || '').trim();
  if (!/^https?:\/\//i.test(url)) return null;
  return {
    url,
    name: String(value.name || '').trim().slice(0, 200),
    kind: String(value.kind || '').trim(),
    save: Boolean(value.save),
    open: Boolean(value.open),
    group: String(value.group || '').trim().slice(0, 40),
    poster: String(value.poster || '').trim().slice(0, 2000),
  };
}

/** Re-adding a channel replaces its older @-name link instead of leaving a dead duplicate. */
function forgetStaleChannel(name, input) {
  const wanted = name.trim().toLocaleLowerCase();
  if (!wanted) return;
  for (const old of listFavorites()) {
    if (old.input === input || old.group.toLocaleLowerCase() !== 'youtube') continue;
    if (old.name.trim().toLocaleLowerCase() !== wanted) continue;
    if (isYouTubeChannelPage(old.input)) removeFavorite(old.input);
  }
}

function addIncoming(payload) {
  const name = payload.name || favoriteName(payload.url) || '';
  if (payload.kind === 'youtube-channel' || isYouTubeChannelPage(payload.url)) {
    const input = channelFavoriteInput(payload.url);
    const folder = payload.group || 'YOUTUBE';
    forgetStaleChannel(name, input);
    const saved = saveFavorite(input, name || 'YouTube channel', folder);
    if (!saved) toast(STORAGE_FULL);
    else if (payload.open) {
      const added = addStream(input, { mode: 'add' }, name || 'YouTube channel');
      toast(added ? `${name || 'Channel'} saved in ${folder} and opened.` : `${name || 'Channel'} saved in ${folder}.`);
    } else toast(`${name || 'Channel'} saved in ${folder}.`);
    refreshFavorites();
    return;
  }
  const source = parseSource(payload.url);
  const folder = payload.group || '';
  const audio = payload.kind === 'audio' || source.kind === 'audio' || /\.(mp3|m4a|aac|ogg|opus|wav)(?:\?|#|$)/i.test(payload.url);
  let saved = false;
  if (payload.save && source.ok) {
    saved = saveFavorite(source.input, name || source.label, folder, undefined, payload.poster || undefined);
    refreshFavorites();
    if (!saved) toast(STORAGE_FULL);
  }
  if (payload.open || !payload.save) {
    if (audio) {
      openPodcast(audioInput(name || 'Podcast', payload.url), { title: name || 'Podcast', from: '' });
      toast(`Opening ${name || 'podcast'}…`);
      return;
    }
    const added = addStream(payload.url, { mode: 'add' }, name);
    if (added) toast(payload.save ? `${name || 'Stream'} saved${folder ? ` in ${folder}` : ''} and opened.` : `Added ${name || 'stream'}.`);
    else if (saved) toast(`${name || 'Stream'} saved${folder ? ` in ${folder}` : ''}.`);
    return;
  }
  if (saved) toast(`${name || 'Stream'} saved${folder ? ` in ${folder}` : ''}.`);
}

function receiveSend() {
  if (!location.hash.startsWith(SEND_PREFIX)) return;
  let value = null;
  try { value = JSON.parse(decodeURIComponent(location.hash.slice(SEND_PREFIX.length))); } catch { /* a bad link */ }
  const clean = new URL(location.href);
  clean.searchParams.delete('send');
  clean.hash = '';
  history.replaceState(null, '', clean.pathname + clean.search + clean.hash);
  const payload = sendPayload(value);
  if (payload?.items) payload.items.forEach(addIncoming);
  else if (payload) addIncoming(payload);
}

/** A favorites link pasted where a stream goes. Home Screen apps have no address bar, so this is how they take one. */
function pastedFavorites(text) {
  const at = text.indexOf(TRANSFER_PREFIX);
  return at === -1 ? null : text.slice(at + TRANSFER_PREFIX.length).trim().split(/\s/)[0];
}

const PASTED_NOTE = 'A favorites link. Press Add to bring them in.';

async function offerFavorites(code) {
  const items = await unpackFavorites(code);
  if (!items) {
    toast("This favorites link didn't come through whole. Send it again.");
    return;
  }
  const fresh = newFavorites(items);
  if (!fresh.length) {
    toast(`All ${plural(items.length, 'favorite')} from that link are already here.`);
    return;
  }
  const folders = new Set(fresh.filter((item) => item.group).map((item) => item.group.toLocaleLowerCase())).size;
  const already = items.length - fresh.length;
  const box = $('receive-dialog');
  box.replaceChildren(
    el('h2', { textContent: `Add ${plural(fresh.length, 'favorite')}${folders ? ` in ${plural(folders, 'folder')}` : ''}?` }),
    el('p', { class: 'receive-note', textContent: already === 1
      ? 'One more from the link is already here, and stays as it is.'
      : already
        ? `${already} more from the link are already here, and stay as they are.`
        : 'Favorites already on this device stay as they are.' }),
    el('div', { class: 'dialog-actions' },
      el('button', { type: 'button', class: 'plain-button', textContent: 'Cancel', on: { click: () => box.close() } }),
      el('button', {
        type: 'button',
        class: 'add-button',
        textContent: 'Add',
        on: {
          click() {
            box.close();
            const added = importFavorites(fresh);
            if (added < 0) toast(STORAGE_FULL);
            else toast(`Added ${plural(added, 'favorite')}. They're in Add stream.`);
            refreshFavorites();
          },
        },
      })));
  openDialog(box);
}

/** The one-tap Music pack: artist channels and their albums, with covers. */
async function receiveMusicPack() {
  if (location.hash !== '#music') return;
  history.replaceState(null, '', location.pathname + location.search);
  let pack = null;
  try {
    pack = await fetch('music-pack.json', { cache: 'no-cache' }).then((answer) => (answer.ok ? answer.json() : null));
  } catch { /* the message below */ }
  if (!Array.isArray(pack?.items) || !pack.items.length) {
    toast("The music pack didn't load. Try again.");
    return;
  }
  const fresh = newFavorites(pack.items);
  if (!fresh.length) {
    toast('The music pack is already here.');
    return;
  }
  const artists = [...new Set(fresh.map((item) => item.name.split(' · ')[0]).filter(Boolean))];
  const albums = fresh.filter((item) => item.name.includes(' · ')).length;
  const box = $('receive-dialog');
  box.replaceChildren(
    el('h2', { textContent: 'Add the Music pack?' }),
    el('p', { class: 'receive-note', textContent: `${artists.length} artists and ${albums} albums, with their covers. Favorites already on this device stay as they are.` }),
    el('p', { class: 'receive-music-names', textContent: artists.join(' · ') }),
    el('div', { class: 'dialog-actions' },
      el('button', { type: 'button', class: 'plain-button', textContent: 'Cancel', on: { click: () => box.close() } }),
      el('button', {
        type: 'button', class: 'add-button', textContent: 'Add to MUSIC',
        on: {
          click() {
            box.close();
            const added = importFavorites(fresh);
            if (added < 0) toast(STORAGE_FULL);
            else {
              refreshFavorites();
              toast(`Added ${plural(added, 'favorite')} to MUSIC.`);
            }
          },
        },
      })));
  openDialog(box);
}

/** Adds chosen files: one file per tile, or several files as one playlist. */
function addFiles(chosen, target = { mode: 'add' }) {
  if (!chosen.length) return;
  if (target.mode === 'replace') {
    addStream(registerChosen(chosen[0]), target);
    if (chosen.length > 1) toast('Only the first file was used, because a tile holds one.');
    return;
  }
  if (streamCount(ws) >= MAX_STREAMS) {
    toast(`${MAX_STREAMS} streams is the most a workspace can hold. Remove one first.`);
    return;
  }
  if (chosen.length === 1) {
    addStream(registerChosen(chosen[0]), target);
    return;
  }
  // Several files become one playlist, in episode order when the names have numbers.
  const ordered = orderPlaylist(chosen.map((entry) => ({ entry, name: entry.file.name })));
  const kept = ordered.slice(0, PLAYLIST_LIMIT).map(({ entry }) => entry);
  const items = registerFiles(kept);
  if (!items.length) return;
  addStream(playlistInput(items), target, items[0].name);
  if (ordered.length > kept.length) toast(`Only the first ${PLAYLIST_LIMIT} files were used.`);
  else toast(`Playlist of ${items.length} episodes added.`);
}

async function pickFilesFor(target) {
  const chosen = await chooseFiles({ multiple: target.mode !== 'replace' });
  if (!chosen.length) return;
  if ($('source-dialog').open) $('source-dialog').close();
  addFiles(chosen, target);
}

function describe(source) {
  if (!source.ok) return { text: source.error, error: true };
  if (isBlockedMixedContent(source, env)) {
    return { text: 'This link starts with http, and browsers block that on a secure page. Try an https version.', error: true };
  }
  if (source.kind === 'iframe') {
    return { text: `Will try ${source.label} as it is. Some sites refuse to play inside other sites.`, error: false };
  }
  return { text: source.label, error: false };
}

function showSourceMessage(node, text, error) {
  showPreview(text, error);
}

function openSourceDialog(target) {
  libraryOpenChecked = false;
  sourceTarget = target;
  const replacing = target.mode === 'replace';
  $('source-title').textContent = replacing ? 'Replace stream' : 'Add stream';
  $('source-submit').textContent = replacing ? 'Replace' : 'Add';
  const current = replacing ? tileById(target.id)?.input ?? '' : '';
  $('source-input').value = current.startsWith('local:') ? '' : current;
  $('source-x').value = '';
  showSourceMessage($('source-message'), '', false);
  if ($('source-favorites').addSearch) $('source-favorites').addSearch.input.value = '';
  renderContinue();
  // Favorites always opens on All.
  addFolder = '';
  podShow = '';
  renderAddFavorites($('source-favorites'), () => sourceTarget);
  loadGuide().then((changed) => changed && $('source-dialog').open && renderAddFavorites($('source-favorites'), () => sourceTarget));
  // Open with neither the paste box nor a button highlighted. On a phone this also keeps the
  // keyboard down; on a desktop it avoids the focus box around the paste field.
  openDialog($('source-dialog'));
  $('source-dialog').tabIndex = -1;
  $('source-dialog').focus({ preventScroll: true });
  if (replacing) updateSourceMessage();
}

function updateSourceMessage() {
  const value = $('source-input').value;
  if (!value.trim()) {
    showSourceMessage($('source-message'), '', false);
    return;
  }
  if (keyFromText(value)) {
    showSourceMessage($('source-message'), 'A Reader unlock link. Press Add to unlock this device.', false);
    return;
  }
  if (pairingFromText(value)) {
    showSourceMessage($('source-message'), 'A remote link. Press Add to make this phone a remote for that screen.', false);
    return;
  }
  if (pastedFavorites(value)) {
    showSourceMessage($('source-message'), PASTED_NOTE, false);
    return;
  }
  const parsed = parseSource(value);
  const { text, error } = describe(parsed);
  showPreview(text, error, parsed);
}

function submitSource() {
  if (pairingFromText($('source-input').value)) {
    const text = $('source-input').value;
    $('source-dialog').close();
    receiveRemotePairing(text);
    return;
  }
  const readerKey = keyFromText($('source-input').value);
  if (readerKey) {
    $('source-dialog').close();
    unlockReader(readerKey);
    return;
  }
  const code = pastedFavorites($('source-input').value);
  if (code) {
    $('source-dialog').close();
    offerFavorites(code);
    return;
  }
  const source = parseSource($('source-input').value);
  const description = describe(source);
  if (!source.ok || (description.error && source.ok)) {
    showSourceMessage($('source-message'), description.text, true);
    $('source-input').focus();
    return;
  }
  const target = sourceTarget;
  $('source-dialog').close();
  addStream(source.input, target);
}

/** The small X field: a name is enough, and a pasted profile link still works. */
function submitXName() {
  const raw = $('source-x').value.trim();
  if (!raw) {
    $('source-x').focus();
    return;
  }
  const name = raw
    .replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '')
    .trim();
  if (!/^[A-Za-z0-9_]{1,15}$/.test(name)) {
    toast('Type just the X account name, like acyn.');
    $('source-x').focus();
    return;
  }
  const target = sourceTarget;
  $('source-dialog').close();
  addStream(`https://x.com/${name}`, target);
}
$('source-x-add').addEventListener('click', submitXName);
$('source-import').addEventListener('click', openImportChooser);
$('source-x').addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  event.preventDefault();
  event.stopPropagation();
  submitXName();
});

$('source-input').addEventListener('input', updateSourceMessage);
$('source-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    submitSource();
  }
});
$('source-form').addEventListener('submit', (event) => {
  event.preventDefault();
  submitSource();
});
$('source-close').addEventListener('click', () => $('source-dialog').close());
for (const dialog of [$('source-dialog'), $('help-dialog'), $('ppv-box'), $('podcast-box'), $('library-detail'), $('palette'), $('import-box')]) {
  // Clicking the dimmed area around a dialog closes it.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
$('add-button').addEventListener('click', () => openSourceDialog({ mode: 'add' }));

$('file-zone').addEventListener('click', () => pickFilesFor(sourceTarget));
$('channel-find').addEventListener('click', openChannelFinder);
$('ppv-find').addEventListener('click', () => openPPV(sourceTarget));
$('source-dialog').addEventListener('close', () => {
  if ($('ppv-box').open) $('ppv-box').close();
  if ($('podcast-box').open) $('podcast-box').close();
  if ($('library-detail').open) $('library-detail').close();
});
$('home-button').addEventListener('click', () => {
  homeOpen = !homeOpen;
  render();
});
$('palette-button').addEventListener('click', () => {
  if (deskOn) showDeskPanel('search');
  else openPalette();
});
document.addEventListener('keydown', (event) => {
  if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLocaleLowerCase() !== 'k') return;
  event.preventDefault();
  if (deskOn) showDeskPanel('search');
  else openPalette();
});
// A phone held upright: what the Layout button held is in Add stream (saved layouts are a Favorites tab).
for (const [id, target] of [['source-help', 'help-button'], ['source-fullscreen', 'fullscreen-button']]) {
  $(id).addEventListener('click', () => {
    $('source-dialog').close();
    setTimeout(() => $(target).click(), 0);
  });
}
$('note-add').addEventListener('click', () => {
  const target = sourceTarget;
  $('source-dialog').close();
  const id = addStream('note:', target);
  if (!id) return;
  // The new note is ready to type in straight away.
  requestAnimationFrame(() => grid.viewFor(id)?.player?.focus?.());
});
$('welcome-files').addEventListener('click', () => pickFilesFor({ mode: 'add' }));

// A file dropped anywhere else must not make the browser navigate away from the workspace.
for (const type of ['dragover', 'drop']) {
  window.addEventListener(type, (event) => {
    if (event.dataTransfer?.types?.includes('Files')) event.preventDefault();
  });
}
for (const zone of [$('file-zone'), $('welcome')]) {
  zone.addEventListener('dragover', (event) => {
    if (!event.dataTransfer?.types?.includes('Files')) return;
    event.preventDefault();
    zone.classList.add('is-drop');
  });
  zone.addEventListener('dragleave', (event) => {
    if (!zone.contains(event.relatedTarget)) zone.classList.remove('is-drop');
  });
  zone.addEventListener('drop', async (event) => {
    event.preventDefault();
    zone.classList.remove('is-drop');
    const target = $('source-dialog').open ? sourceTarget : { mode: 'add' };
    const chosen = await filesFromDrop(event.dataTransfer);
    if ($('source-dialog').open) $('source-dialog').close();
    addFiles(chosen, target);
  });
}

/* ---------- Welcome ---------- */

function buildStarters() {
  $('starters').replaceChildren(...STARTERS.map((starter) => el('button', {
    type: 'button',
    class: 'starter',
    on: {
      click() {
        forgetPrevious(ws);
        applyPreset(ws, starter.preset, starter.slots);
        commit();
      },
    },
  }, layoutDiagram(presetById(starter.preset).build(starter.slots), 48, 30), el('span', { textContent: starter.name }))));
}

$('welcome-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const readerKey = keyFromText($('welcome-input').value);
  if (readerKey) {
    $('welcome-input').value = '';
    unlockReader(readerKey);
    return;
  }
  const code = pastedFavorites($('welcome-input').value);
  if (code) {
    $('welcome-input').value = '';
    showSourceMessage($('welcome-message'), '', false);
    offerFavorites(code);
    return;
  }
  const source = parseSource($('welcome-input').value);
  const { text, error } = describe(source);
  if (error) {
    showSourceMessage($('welcome-message'), text, true);
    return;
  }
  $('welcome-input').value = '';
  showSourceMessage($('welcome-message'), '', false);
  addStream(source.input);
});
$('welcome-input').addEventListener('input', () => {
  const value = $('welcome-input').value;
  if (!value.trim()) {
    showSourceMessage($('welcome-message'), '', false);
    return;
  }
  if (keyFromText(value)) {
    showSourceMessage($('welcome-message'), 'A Reader unlock link. Press Add to unlock this device.', false);
    return;
  }
  if (pastedFavorites(value)) {
    showSourceMessage($('welcome-message'), PASTED_NOTE, false);
    return;
  }
  const { text, error } = describe(parseSource(value));
  showSourceMessage($('welcome-message'), text, error);
});
$('welcome-help').addEventListener('click', () => openDialog($('help-dialog')));

/* ---------- Layout menu ---------- */

/** On a phone, the layout button also holds Saved layouts, How it works and Fullscreen. */
function phoneLayoutExtras() {
  if (!document.body.classList.contains('is-phone')) return null;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const rows = [
    ['saved-button', 'saved', 'Saved layouts'],
    ['help-button', 'help', 'How it works'],
    ['fullscreen-button', 'expand', 'Fullscreen'],
  ].filter(([id]) => $(id) && !(id === 'fullscreen-button' && ($(id).hidden || standalone)));
  return el('ul', { class: 'more-list layout-extras' }, ...rows.map(([id, iconName, label]) => el('li', {},
    el('button', {
      type: 'button',
      class: 'more-row',
      on: {
        click() {
          closePopovers();
          setTimeout(() => $(id).click(), 0);
        },
      },
    }, el('span', { class: 'more-icon' }, icon(iconName, 20)), el('span', { class: 'more-label', textContent: label }), el('span', { class: 'more-chevron' }, icon('chevron', 16))))));
}

function buildLayoutMenu() {
  const menu = $('layout-menu');
  // Held upright, streams stack, so there are no layouts to pick: just the other things.
  if (grid.isStacked) {
    menu.replaceChildren(...[phoneLayoutExtras()].filter(Boolean));
    return;
  }
  const options = PRESETS.filter((preset) => !preset.liveOnly).map((preset) => el('button', {
    type: 'button',
    class: `layout-option${ws.presetId === preset.id ? ' is-current' : ''}`,
    title: preset.hint || preset.name,
    on: {
      click() {
        closePopovers();
        const note = chooseLayout(preset.id);
        if (note) toast(note);
      },
    },
  }, layoutDiagram(presetDiagram(preset)), el('span', { textContent: preset.name })));
  const custom = el('button', {
    type: 'button',
    class: `layout-custom${ws.presetId === 'custom' ? ' is-current' : ''}`,
    on: {
      click() {
        closePopovers();
        if (ws.presetId === 'custom') return;
        enterCustom(ws);
        commit();
        toast("Drag the lines between tiles, or a tile's corners, to shape it. Drag a top bar to move a tile.");
      },
    },
  }, el('span', { textContent: 'Custom' }), el('small', { textContent: 'Keeps this arrangement and lets you reshape it' }));
  menu.replaceChildren(...[el('div', { class: 'layout-options' }, ...options), custom, phoneLayoutExtras()].filter(Boolean));
}

/** Switches the screen to a layout, from the menu or the phone remote. Returns the "some are hidden" note, if any. */
function chooseLayout(presetId) {
  const preset = presetById(presetId);
  if (!preset) return '';
  const before = hiddenTiles(ws).length;
  forgetPrevious(ws);
  applyPreset(ws, preset.id);
  commit();
  const after = hiddenTiles(ws).length;
  return after > before || (after && !before)
    ? `${preset.name} shows ${preset.fixed}. The other ${after === 1 ? 'stream is' : `${after} are`} under Hidden.`
    : '';
}

$('layout-button').addEventListener('click', () => togglePopover($('layout-button'), $('layout-menu'), buildLayoutMenu));

/* ---------- Hidden streams ---------- */

function buildHiddenMenu() {
  const rows = hiddenTiles(ws).map((tile) => el('li', { class: 'hidden-row' },
    el('button', {
      type: 'button',
      textContent: labelOf(tile),
      title: 'Show this stream',
      on: {
        click() {
          showHidden(ws, tile.id);
          commit();
          if (hiddenTiles(ws).length) buildHiddenMenu();
          else closePopovers();
        },
      },
    }),
    el('span', { class: 'row-actions', style: 'opacity:1' }, iconButton('close', 'Remove stream', () => {
      removeTile(ws, tile.id);
      commit();
      if (hiddenTiles(ws).length) buildHiddenMenu();
      else closePopovers();
    }))));
  $('hidden-menu').replaceChildren(
    el('p', { textContent: "These don't fit this layout and aren't playing. Choose one to swap it in." }),
    el('ul', { class: 'hidden-list' }, ...rows));
}

$('hidden-button').addEventListener('click', () => togglePopover($('hidden-button'), $('hidden-menu'), buildHiddenMenu));

/* ---------- Saved layouts ---------- */

function savedSummary(item) {
  const count = item.workspace.tiles.filter((tile) => tile.input).length;
  return `${count} ${count === 1 ? 'stream' : 'streams'}${item.workspace.room ? ' · Room' : ''}`;
}

function restore(item) {
  const next = openSaved(item);
  if (!next) {
    toast("This saved layout couldn't be read.");
    return;
  }
  const previous = ws;
  roomToken += 1;
  // A layout saved with empty boxes (before saving fitted it) opens with just its streams.
  ws = fitToStreams(next);
  roomReturn = ws.room ? JSON.parse(JSON.stringify(previous)) : null;
  closePopovers();
  // Opened from the Saved layouts tab in Add stream.
  if ($('source-dialog').open) $('source-dialog').close();
  commit();
  if (ws.room) retuneRoom({ silent: true });
  toast(`Opened ${item.name}.`);
}

function buildSavedRow(item) {
  const row = el('li', { class: 'saved-row' });
  const here = sameAsScreen(item);
  const showNormal = () => {
    row.replaceChildren(
      el('button', {
        type: 'button',
        class: 'saved-open',
        title: `Open ${item.name}`,
        on: { click: () => restore(item) },
      }, el('b', {}, item.workspace.room ? el('span', { class: 'saved-room', textContent: 'ROOM' }) : null, item.name), el('small', { textContent: here ? `${savedSummary(item)} · On screen` : savedSummary(item) })),
      el('span', { class: 'row-actions' },
        iconButton('update', 'Replace with what is on screen now', () => {
          saveNamed(item.name, fitToStreams(ws));
          refreshSaved();
          toast(`Updated ${item.name}.`);
        }),
        iconButton('pencil', 'Rename', showRename),
        iconButton('trash', 'Delete', () => {
          deleteSaved(item.name);
          refreshSaved();
          toast(`Deleted ${item.name}.`, { label: 'Undo', run: () => restoreSavedItem(item) });
        })));
  };
  const showRename = () => {
    const input = el('input', { type: 'text', value: item.name, aria: { label: 'New name' } });
    let finished = false;
    const finish = (commitName) => {
      if (finished) return;
      finished = true;
      const name = input.value.trim();
      if (commitName && name && name !== item.name) {
        renameSaved(item.name, name);
        refreshSaved();
      } else {
        showNormal();
      }
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        finish(true);
      } else if (event.key === 'Escape') {
        event.stopPropagation();
        finish(false);
      }
    });
    input.addEventListener('blur', () => finish(true));
    row.replaceChildren(input);
    input.select();
  };
  showNormal();
  return row;
}

/* The MULTIGRID name opens the saved layouts: tap one to open it. */
function sameAsScreen(item) {
  const inputs = (tiles) => tiles.filter((tile) => tile.input && tile.place).map((tile) => tile.input).sort().join('\n');
  return fitToStreams(item.workspace).presetId === fitToStreams(ws).presetId && inputs(item.workspace.tiles) === inputs(ws.tiles) && Boolean(inputs(ws.tiles));
}

/** Moving address: "Copy move link" at the old address, "Paste move link" at the new one. */
function moveRow() {
  if (isOldHome()) {
    // Packed as soon as the menu opens, so the tap itself copies it: Safari (and sometimes Chrome)
    // refuses a copy that happens after waiting on something.
    const packing = moveLink(NEW_HOME);
    const holder = el('div', { class: 'sdrop-save' });
    const shown = (link, copied) => {
      const box = el('textarea', { class: 'sdrop-movebox', readOnly: true, rows: 3, value: link, aria: { label: 'Move link' }, on: { focus() { box.select(); } } });
      holder.replaceChildren(el('p', { class: 'sdrop-movenote', textContent: copied ? 'Copied. Paste it into Notes and keep it until you open it at multigrid.club.' : 'Tap the box, choose Select All, then Copy. Paste it into Notes and keep it.' }), box);
      if (!copied) { box.focus(); box.select(); }
    };
    holder.append(el('button', {
      type: 'button',
      class: 'sdrop-row',
      on: {
        click() {
          let copied = false;
          // A copy started inside the tap, with the link handed over as soon as it's ready.
          const text = packing.then((link) => new Blob([link], { type: 'text/plain' }));
          const attempt = window.ClipboardItem && navigator.clipboard?.write
            ? navigator.clipboard.write([new ClipboardItem({ 'text/plain': text })])
            : packing.then((link) => navigator.clipboard.writeText(link));
          attempt.then(() => { copied = true; }).catch(() => {}).finally(() => packing.then((link) => shown(link, copied)));
        },
      },
    },
    el('span', { class: 'sdrop-shape' }, icon('upload', 18)),
    el('span', { class: 'sdrop-text' }, el('b', { textContent: 'Copy move link' }), el('small', { textContent: 'Everything on this device, for multigrid.club' }))));
    return holder;
  }
  // The move to multigrid.club is done (the old address forwards here), so the menu no longer
  // offers "Paste move link". A move link opened directly (#move=…) still works.
  return null;
}

/** "Clear all streams" in the MULTIGRID drop-down: everything off the screen at once, with Undo. */
function clearAllRow() {
  if (!streamCount(ws)) return null;
  return el('button', {
    type: 'button',
    class: 'sdrop-row is-danger',
    on: {
      click() {
        const previous = ws;
        ws = emptyWorkspace();
        closePopovers();
        commit();
        toast('All streams cleared.', { label: 'Undo', run() { ws = previous; commit(); } });
      },
    },
  },
  el('span', { class: 'sdrop-shape' }, icon('trash', 18)),
  el('span', { class: 'sdrop-text' }, el('b', { textContent: 'Clear all streams' }), el('small', { textContent: streamCount(ws) === 1 ? 'Removes the 1 stream' : `Removes all ${streamCount(ws)} streams` })));
}

/** A phone-only shortcut in the MULTIGRID drop-down. */
function phoneDropRow(iconName, title, note, onClick) {
  return el('button', {
    type: 'button',
    class: 'sdrop-switch',
    on: { click: onClick },
  },
  el('span', { class: 'sdrop-shape' }, icon(iconName, 18)),
  el('span', { class: 'sdrop-text' }, el('b', { textContent: title }), el('small', { textContent: note })),
  el('span', { class: 'sdrop-mark' }, icon('next', 16)));
}

/** The phone's Live note: TikTok doesn't play there, so it doesn't count. */
function phoneLiveNote() {
  const count = savedLiveAccounts()
    .filter((account) => account.platform !== 'tiktok' && liveStatus.get(account.key)?.live)
    .length;
  return count ? `${count} on now · Twitch, Kick, YouTube` : 'Twitch, Kick and YouTube';
}

/** The MULTIGRID drop-down's one layouts row: opens the saved list and the save form. */
function layoutsRow() {
  const count = listSaved().length;
  return el('button', {
    type: 'button',
    class: 'sdrop-row',
    on: { click: openLayoutsMenu },
  },
  el('span', { class: 'sdrop-shape' }, icon('saved', 18)),
  el('span', { class: 'sdrop-text' },
    el('b', { textContent: 'Layouts' }),
    el('small', { textContent: count ? `${count} ${count === 1 ? 'saved layout' : 'saved layouts'}` : 'No saved layouts yet' })),
  el('span', { class: 'sdrop-mark' }, icon('next', 16)));
}

function buildSavedDrop() {
  $('saved-drop').replaceChildren(...[
    layoutsRow(),
    clearAllRow(),
    moveRow(),
    // The phone's top bar keeps the main four; Reels and Sound live in here.
    onPhoneScreen() ? el('div', { class: 'sdrop-sep' }) : null,
    onPhoneScreen() ? phoneDropRow('phone', 'Reels', 'Vertical feeds', () => $('reels-button').click()) : null,
    onPhoneScreen() ? phoneDropRow('live', 'Live', phoneLiveNote(), () => $('live-button').click()) : null,
    onPhoneScreen() ? phoneDropRow('sound', 'Sound', 'Mixer and mute', () => $('mixer-button').click()) : null,
    onPhoneScreen() ? phoneDropRow('remote', 'Remote', 'Control the laptop from here', () => { closePopovers(); $('remote-button').click(); }) : null,
    // Game mode's switch lives here too: live scores beside the streams (in the ticker on a phone).
    el('div', { class: 'sdrop-sep' }),
    el('button', {
      type: 'button',
      class: 'sdrop-switch',
      aria: { pressed: String(isGameOn()) },
      on: { click() { toggleGameMode(); buildSavedDrop(); } },
    },
    el('span', { class: 'sdrop-shape' }, icon('live', 18)),
    el('span', { class: 'sdrop-text' }, el('b', { textContent: 'Game mode' }), el('small', { textContent: grid.isStacked || onPhoneScreen() ? 'Live scores in the ticker' : 'Live scores beside the streams' })),
    el('span', { class: `more-switch${isGameOn() ? ' is-on' : ''}`, aria: { hidden: 'true' } })),
    onPhoneScreen() ? el('button', {
      type: 'button',
      class: 'sdrop-switch',
      aria: { pressed: String(isChannelOverlayOn()) },
      on: { click() { setChannelOverlayOn(!isChannelOverlayOn()); buildSavedDrop(); } },
    },
    el('span', { class: 'sdrop-shape' }, icon('guide', 18)),
    el('span', { class: 'sdrop-text' }, el('b', { textContent: 'Channel overlay' }), el('small', { textContent: 'TV, series and YouTube' })),
    el('span', { class: `more-switch${isChannelOverlayOn() ? ' is-on' : ''}`, aria: { hidden: 'true' } })) : null,
    onPhoneScreen() ? el('button', {
      type: 'button',
      class: 'sdrop-switch',
      aria: { pressed: String(isOpeningLogoOn()) },
      on: { click() { setOpeningLogoOn(!isOpeningLogoOn()); buildSavedDrop(); } },
    },
    el('span', { class: 'sdrop-shape' }, icon('tiles', 18)),
    el('span', { class: 'sdrop-text' }, el('b', { textContent: 'Opening logo' }), el('small', { textContent: 'MULTIGRID animation on launch' })),
    el('span', { class: `more-switch${isOpeningLogoOn() ? ' is-on' : ''}`, aria: { hidden: 'true' } })) : null,
    el('button', {
      type: 'button',
      class: 'sdrop-switch',
      aria: { pressed: String(isStingOn()) },
      on: { click() { setStingOn(!isStingOn()); buildSavedDrop(); } },
    },
    el('span', { class: 'sdrop-shape' }, icon('sound', 18)),
    el('span', { class: 'sdrop-text' }, el('b', { textContent: 'Opening sound' }), el('small', { textContent: onPhoneScreen() ? 'With the opening logo' : 'When the empty screen appears' })),
    el('span', { class: `more-switch${isStingOn() ? ' is-on' : ''}`, aria: { hidden: 'true' } })),
  ].filter(Boolean));
}
$('wordmark').addEventListener('click', () => togglePopover($('wordmark'), $('saved-drop'), buildSavedDrop));

/** Redraws saved layouts wherever they're showing: the menu, or the tab in Add stream. */
function refreshSaved() {
  if (!$('saved-menu').hidden) buildSavedMenu();
  if (!$('layouts-menu').hidden) buildLayoutsMenu();
  if (!$('saved-drop').hidden) buildSavedDrop();
  if ($('source-dialog').open && addFolder === LAYOUTS) fillAddFavorites($('source-favorites'));
}

function buildSavedMenu() {
  $('saved-menu').replaceChildren(...savedParts());
}

/** The name-and-save form shared by the Saved layouts panel and the Layouts panel. */
function layoutSaveForm(onSaved) {
  const input = el('input', { type: 'text', placeholder: 'Name this layout', maxLength: 60, enterKeyHint: 'done', aria: { label: 'Layout name' } });
  const button = el('button', { type: 'submit', class: 'add-button', textContent: 'Save' });
  const message = el('p', { class: 'saved-form-message', hidden: true });
  input.addEventListener('input', () => {
    button.textContent = findSaved(input.value.trim()) ? 'Update' : 'Save';
    message.hidden = true;
  });
  const form = el('form', {
    class: 'saved-form',
    on: {
      submit(event) {
        event.preventDefault();
        const name = input.value.trim();
        if (!name) {
          message.textContent = 'Give this layout a name first.';
          message.hidden = false;
          input.focus();
          return;
        }
        if (!saveNamed(name, fitToStreams(ws))) {
          message.textContent = "Couldn't save. This browser's storage may be full or turned off.";
          message.hidden = false;
          return;
        }
        onSaved(name);
      },
    },
  }, input, button);
  return { form, message, input };
}

/** The saved list shared by the Saved layouts panel and the Layouts panel. */
function savedRows(empty = 'Nothing saved yet. Saved layouts stay in this browser.') {
  const saved = listSaved();
  return saved.length
    ? el('ul', { class: 'saved-list' }, ...saved.map(buildSavedRow))
    : el('p', { class: 'saved-empty', textContent: empty });
}

/** Saving, the saved layouts with their actions, and clearing: the menu and the tab share them. */
function savedParts() {
  const { form, message } = layoutSaveForm((name) => {
    refreshSaved();
    toast(`Saved ${name}.`);
  });
  const clear = (ws.started || streamCount(ws)) ? [
    el('div', { class: 'menu-divider' }),
    el('button', {
      type: 'button',
      class: 'menu-item',
      textContent: 'Clear workspace',
      on: {
        click() {
          const previous = ws;
          ws = emptyWorkspace();
          closePopovers();
          commit();
          toast('Workspace cleared.', {
            label: 'Undo',
            run() {
              ws = previous;
              commit();
            },
          });
        },
      },
    }),
  ] : [];
  return [form, message, savedRows(), ...clear];
}

let layoutsPanelTab = 'saved';

/** The Layouts panel: the saved list, or the form for saving what is on screen. */
function buildLayoutsMenu() {
  const menu = $('layouts-menu');
  const tabs = el('div', { class: 'matches-tabs layouts-tabs', role: 'tablist', aria: { label: 'Layouts' } },
    ...[['saved', 'Saved layouts'], ['save', 'Save this layout']].map(([id, label]) => el('button', {
      type: 'button',
      role: 'tab',
      class: `matches-tab${layoutsPanelTab === id ? ' is-on' : ''}`,
      aria: { selected: String(layoutsPanelTab === id) },
      textContent: label,
      on: {
        click() {
          if (layoutsPanelTab === id) return;
          layoutsPanelTab = id;
          buildLayoutsMenu();
        },
      },
    })));
  let body;
  if (layoutsPanelTab === 'save') {
    const count = streamCount(ws);
    const { form, message } = layoutSaveForm((name) => {
      layoutsPanelTab = 'saved';
      refreshSaved();
      toast(`Saved ${name}.`);
    });
    body = [
      el('p', { class: 'layouts-save-note', textContent: count ? `${count} ${count === 1 ? 'stream' : 'streams'} on screen.` : 'No streams on screen to save.' }),
      form,
      message,
    ];
  } else {
    body = [savedRows('No saved layouts yet. Use Save this layout to make one.')];
  }
  menu.replaceChildren(tabs, ...body);
  if (layoutsPanelTab === 'save' && !menu.hidden) requestAnimationFrame(() => menu.querySelector('.saved-form input')?.focus());
}

/** Opens the Layouts panel from the one layouts row in the MULTIGRID drop-down. */
function openLayoutsMenu() {
  layoutsPanelTab = 'saved';
  togglePopover($('wordmark'), $('layouts-menu'), buildLayoutsMenu);
}

/** In TV mode the cells are not 16:9, so scale the iframe until the 16:9 picture
    covers the cell; the tile's overflow clips the player's black side/top bars.
    Bottom-aligned, so a cropped player keeps its play/pause controls. */
function fitTvTiles() {
  const on = tvMode && !document.body.classList.contains('is-phone');
  for (const frame of document.querySelectorAll('.tile-body iframe, .tile-body video')) {
    if (!on) {
      frame.style.transform = '';
      frame.style.transformOrigin = '';
      if (frame.tagName === 'VIDEO') frame.style.objectFit = '';
      continue;
    }
    if (frame.tagName === 'VIDEO') {
      frame.style.transform = '';
      frame.style.transformOrigin = '';
      frame.style.objectFit = 'cover';
      continue;
    }
    if (frame.matches('.frame-card, .frame-feed, .frame-post, .frame-daddy, .reader-real')) {
      frame.style.transform = '';
      frame.style.transformOrigin = '';
      continue;
    }
    const box = frame.parentElement?.getBoundingClientRect();
    if (!box?.width || !box.height) continue;
    const cell = box.width / box.height;
    const picture = 16 / 9;
    // Round up, so no hairline of the player's black shows beside a seam.
    const scale = Math.ceil((cell > picture ? cell / picture : picture / cell) * 1000) / 1000;
    frame.style.transform = `scale(${scale})`;
    frame.style.transformOrigin = 'center bottom';
  }
}

function setTvMode(on) {
  tvMode = Boolean(on);
  document.body.classList.toggle('is-tv', tvMode);
  try { localStorage.setItem('multigrid.tv.v1', tvMode ? 'on' : 'off'); } catch { /* not remembered */ }
  toast(tvMode ? 'TV mode on: tile bars hidden.' : 'TV mode off.');
  requestAnimationFrame(() => { grid.fit(); fitTvTiles(); });
}
const toggleTvMode = () => setTvMode(!tvMode);

/** The full-screen channel Guide tab and panel. Remembered per device. */
function setChannelOverlayOn(on) {
  channelOverlayOn = writeChannelOverlay(on);
  grid.syncChannelOverlays();
}
const isChannelOverlayOn = () => channelOverlayOn;

/** The overflow: the occasional switches and actions, out of the bar's way. */
function buildMoreMenu() {
  const menu = $('more-menu');
  const then = (action) => () => {
    closePopovers();
    action();
  };
  const row = (label, iconName, onClick, extra = null) => el('button', {
    type: 'button',
    class: 'more-action',
    on: { click: onClick },
  }, icon(iconName, 16), el('span', { class: 'more-label', textContent: label }), extra);
  const switchRow = (label, iconName, on, onClick) => row(label, iconName, onClick, el('span', { class: `more-switch${on ? ' is-on' : ''}`, aria: { hidden: 'true' } }));
  const audible = muteableTiles().some((tile) => !tile.muted) || podcastAssignedSound();
  const canFullscreen = fullscreen.enabled() && !$('fullscreen-button').hidden;
  menu.replaceChildren(...[
    row('Saved layouts', 'saved', then(() => togglePopover($('more-button'), $('saved-menu'), buildSavedMenu))),
    row('Phone remote', 'remote', then(openRemoteDialog)),
    row(isSyncing() ? 'Synced devices' : 'Sync favorites', 'phone', then(openSyncBox)),
    el('div', { class: 'more-sep' }),
    switchRow('One sound', 'sound', isOneSound(), () => { toggleOneSound(); buildMoreMenu(); }),
    switchRow('Ticker', 'live', isTickerOn(), () => { toggleTicker(); buildMoreMenu(); }),
    switchRow('Game mode', 'live', isGameOn(), () => { toggleGameMode(); buildMoreMenu(); }),
    switchRow('TV mode', 'tiles', tvMode, () => { toggleTvMode(); buildMoreMenu(); }),
    switchRow('Channel overlay', 'guide', isChannelOverlayOn(), () => { setChannelOverlayOn(!isChannelOverlayOn()); buildMoreMenu(); }),
    onPhoneScreen() ? null : switchRow('Daypart home', 'today', daypartPreview, () => setDaypartHome(!daypartPreview)),
    onPhoneScreen() ? null : switchRow('Desk', 'desk', deskOn, () => { setDesk(!deskOn); buildMoreMenu(); }),
    onPhoneScreen() ? null : switchRow('RedZone', 'expand', isRedZoneOn(), () => { toggleRedZone(); buildMoreMenu(); }),
    !onPhoneScreen() && canPopOutGrid() && streamCount(ws) ? row(isGridPoppedOut() ? 'Bring grid back' : 'Pop out grid', 'popout', then(popOutWholeGrid)) : null,
    row(audible ? 'Mute all' : 'Unmute all', audible ? 'muted' : 'sound', () => { muteAll(); buildMoreMenu(); }),
    canFullscreen ? el('div', { class: 'more-sep' }) : null,
    canFullscreen ? row(fullscreen.element() ? 'Exit fullscreen' : 'Fullscreen', 'expand', then(() => {
      coverDuringFullscreenChange();
      if (fullscreen.element()) fullscreen.exit();
      else fullscreen.enter(document.documentElement);
    })) : null,
    el('div', { class: 'more-sep' }),
    row('How it works', 'help', then(() => openDialog($('help-dialog')))),
  ].filter(Boolean));
}

/** The YouTube Shorts channel checklist. All channels are ticked unless the device excluded them. */
function openShortsPicker() {
  const all = uniqueYouTubeChannels(listFavorites());
  if (!all.length) {
    toast('Add YouTube channels to the YouTube folder first.');
    return;
  }
  let box = document.getElementById('shorts-box');
  if (!box) {
    box = el('dialog', { id: 'shorts-box', class: 'dialog channel-box shorts-box', aria: { label: 'SHORTS channels' } });
    box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
    document.body.append(box);
  }
  const saved = readShortsSettings();
  const excluded = new Set(saved.excluded || []);
  const picked = new Set(all.filter((channel) => !excluded.has(channel.id)).map((channel) => channel.id));
  const count = el('span', { class: 'shorts-count', textContent: '' });
  const list = el('div', { class: 'shorts-list' });

  const avatar = (channel) => {
    const holder = el('span', { class: 'shorts-avatar' });
    if (!channel.avatar) {
      holder.append(icon('play', 16));
      return holder;
    }
    const image = el('img', { src: channel.avatar, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' });
    image.addEventListener('error', () => {
      image.remove();
      holder.append(icon('play', 16));
    }, { once: true });
    holder.append(image);
    return holder;
  };
  const play = el('button', { type: 'button', class: 'shorts-play', textContent: 'Play' });
  const refresh = () => {
    count.textContent = `${picked.size} of ${all.length} channels`;
    play.disabled = picked.size === 0;
    list.replaceChildren(...all.map((channel) => {
      const input = el('input', { type: 'checkbox', checked: picked.has(channel.id), aria: { label: channel.name } });
      input.addEventListener('change', () => {
        if (input.checked) picked.add(channel.id); else picked.delete(channel.id);
        count.textContent = `${picked.size} of ${all.length} channels`;
        play.disabled = picked.size === 0;
      });
      return el('label', { class: 'shorts-pick' }, input, avatar(channel), el('span', { class: 'shorts-pick-name', textContent: channel.name }));
    }));
  };
  const toggleAll = (on) => {
    picked.clear();
    if (on) for (const channel of all) picked.add(channel.id);
    refresh();
  };
  play.addEventListener('click', () => {
    if (!picked.size) return;
    writeShortsSettings({
      v: 1,
      channels: all,
      excluded: all.filter((channel) => !picked.has(channel.id)).map((channel) => channel.id),
    });
    box.close();
    closePopovers();
    addStream('shorts:feed');
  });
  box.replaceChildren(
    el('div', { class: 'ch-head' },
      el('h2', { textContent: 'SHORTS' }),
      iconButton('close', 'Close', () => box.close())),
    el('p', { class: 'shorts-note', textContent: 'Every channel is ticked by default. Shorts are mixed one per channel in each round.' }),
    el('div', { class: 'shorts-tools' },
      count,
      el('button', { type: 'button', class: 'shorts-all', textContent: 'Select all', on: { click: () => toggleAll(true) } }),
      el('button', { type: 'button', class: 'shorts-all', textContent: 'Clear', on: { click: () => toggleAll(false) } })),
    list,
    el('div', { class: 'shorts-foot' },
      el('button', { type: 'button', class: 'shorts-cancel', textContent: 'Cancel', on: { click: () => box.close() } }),
      play));
  refresh();
  openDialog(box);
}

/* Topic feeds (notes/plans/topic-feeds.md): "Search Shorts…" at the top of Reels — Enter opens a live Shorts search;
   ☆ saves the topic as a Reels row (a favourite in REELS, so it syncs, moves and removes like the others). */
function reelsSearchBox() {
  const input = el('input', { type: 'search', class: 'reels-search-input', placeholder: 'Search Shorts…', autocomplete: 'off', enterkeyhint: 'search', aria: { label: 'Search Shorts for a topic' } });
  const topic = () => input.value.replace(/\s+/g, ' ').trim();
  const open = () => {
    const q = topic();
    if (!q) { input.focus(); return; }
    closePopovers();
    addStream(topicInput(q), { mode: 'add', reels: true }, `SHORTS · ${q}`);
  };
  const save = el('button', {
    type: 'button', class: 'reels-search-save', title: 'Save this topic as a Reels row', aria: { label: 'Save this topic as a Reels row' },
    on: {
      click() {
        const q = topic();
        if (!q) { input.focus(); return; }
        if (!saveFavorite(topicInput(q), q, listFolders().find(isReelsFolder) || REELS_FOLDER)) { toast(STORAGE_FULL); return; }
        refreshFavorites();
        toast(`“${q}” is a Reels row now.`);
        open();
      },
    },
  }, icon('star', 15));
  return el('form', { class: 'reels-search', on: { submit(event) { event.preventDefault(); open(); } } },
    icon('search', 15), input, save);
}

function buildReelsMenu(focusInput = null) {
  const menu = $('reels-menu');
  const opened = !menu.hidden;
  const scroll = opened ? (menu.querySelector('.reels-list')?.scrollTop ?? 0) : 0;
  const reels = reelFavorites();
  const shortChannels = uniqueYouTubeChannels(listFavorites());
  const shortsSettings = readShortsSettings();
  const shortsSelected = selectedShortsChannels(shortsSettings, shortChannels);
  const shortsReady = shortsSettings.channels.length > 0 && shortsSelected.length > 0;
  const host = (input) => {
    if (topicOf(input)) return 'Shorts search · live';
    try { return new URL(input).hostname.replace(/^www\./i, ''); } catch { return 'Website'; }
  };
  const action = (name, label, disabled, onClick, danger = false) => {
    const button = el('button', {
      type: 'button', class: `reels-action${danger ? ' is-danger' : ''}`,
      title: label, aria: { label },
      on: { click: onClick },
    }, icon(name, 15));
    button.disabled = disabled;
    return button;
  };
  const move = (item, delta) => {
    if (!moveFavorite(item.input, delta, item.group)) {
      toast(STORAGE_FULL);
      return;
    }
    refreshFavorites();
    buildReelsMenu(item.input);
  };
  const remove = (item) => {
    const before = listFavorites();
    const at = reels.findIndex((candidate) => candidate.input === item.input);
    if (!removeFavorite(item.input)) {
      toast(STORAGE_FULL);
      return;
    }
    refreshFavorites();
    const left = reelFavorites();
    const next = left[Math.min(at, left.length - 1)];
    buildReelsMenu(next?.input ?? null);
    toast(`Removed ${item.name} from Reels.`, {
      label: 'Undo',
      run() {
        if (!replaceFavorites(before)) toast(STORAGE_FULL);
        refreshFavorites();
        buildReelsMenu(item.input);
      },
    });
  };
  const row = (item, index) => {
    const main = el('button', {
      type: 'button', class: 'reels-row', title: `Open ${item.name} as a reel`,
      on: {
        click() {
          closePopovers();
          addStream(item.input, { mode: 'add', reels: true });
        },
      },
    },
    el('span', { class: 'reels-icon' }, icon('phone', 18)),
    el('span', { class: 'reels-text' }, el('b', { textContent: item.name }), el('small', { textContent: host(item.input) })));
    main.dataset.reelInput = item.input;
    return el('li', { class: 'saved-row reels-item' },
      main,
      el('span', { class: 'row-actions reels-actions' },
        liveWs ? action('plus', `Add ${item.name} beside`, false, () => { closePopovers(); addStream(item.input, { mode: 'add', reels: true, newTile: true }); }) : null,
        action('up', `Move ${item.name} up`, index === 0, () => move(item, -1)),
        action('down', `Move ${item.name} down`, index === reels.length - 1, () => move(item, 1)),
        action('trash', `Remove ${item.name} from Reels`, false, () => remove(item), true)));
  };
  const shortsCount = shortsReady ? shortsSelected.length : shortChannels.length;
  const shortsNote = shortsCount === shortChannels.length
    ? `${shortChannels.length} channels · vertical`
    : `${shortsCount} of ${shortChannels.length} channels · vertical`;
  const shortsRow = shortChannels.length ? el('li', { class: 'saved-row reels-item' }, el('button', {
    type: 'button', class: 'reels-row', title: 'Open SHORTS',
    on: {
      click() {
        closePopovers();
        if (shortsReady) addStream('shorts:feed');
        else openShortsPicker();
      },
    },
  },
  el('span', { class: 'reels-icon reels-youtube' }, el('img', { src: 'assets/youtube-shorts-logo.svg', alt: '' })),
  el('span', { class: 'reels-text' }, el('b', { textContent: 'SHORTS' }), el('small', { textContent: shortsNote }))),
  el('span', { class: 'row-actions reels-actions' },
    // + puts Shorts beside what the Vertical Room is playing (as on the other rows).
    liveWs && shortsReady ? action('plus', 'Add SHORTS beside', false, () => { closePopovers(); addStream('shorts:feed', { mode: 'add', newTile: true }); }) : null,
    action('check', 'Choose SHORTS channels', false, () => {
      closePopovers();
      openShortsPicker();
    }))) : null;
  // TikTok Following at the top of Reels (owner, Nov 29): the same feed as the TikTok menu's Following row.
  // Laid out like the Shorts row, so its + sits on the right of the same line.
  const tiktokFollowingRow = el('li', { class: 'saved-row reels-item' }, el('button', {
    type: 'button', class: 'reels-row', title: 'Open TikTok Following',
    on: { click() { closePopovers(); addStream(FOLLOWING_INPUT, { mode: 'add' }, 'TikTok · Following'); } },
  },
  el('span', { class: 'reels-icon reels-tiktok' }, el('img', { src: 'assets/tiktok-logo.svg', alt: '' })),
  el('span', { class: 'reels-text' }, el('b', { textContent: 'TikTok Following' }), el('small', { textContent: 'Newest from your accounts' }))),
  liveWs ? el('span', { class: 'row-actions reels-actions' },
    action('plus', 'Add TikTok Following beside', false, () => { closePopovers(); addStream(FOLLOWING_INPUT, { mode: 'add', newTile: true }, 'TikTok · Following'); })) : null);
  const blueskyRow = el('li', { class: `${liveWs ? 'saved-row ' : ''}reels-item${liveWs ? '' : ' reels-pick'}` }, el('button', {
    type: 'button', class: 'reels-row', title: 'Open Bluesky',
    on: {
      click() {
        closePopovers();
        addStream('bluesky:trending');
      },
    },
  },
  el('span', { class: 'reels-icon reels-bluesky' }, el('img', { src: 'assets/bluesky-logo.svg', alt: '' })),
  el('span', { class: 'reels-text' }, el('b', { textContent: 'Bluesky' }), el('small', { textContent: 'Trending videos · English' })),
  liveWs ? null : el('span', { class: 'reels-mark' }, icon('next', 14))),
  liveWs ? el('span', { class: 'row-actions reels-actions' },
    action('plus', 'Add Bluesky beside', false, () => { closePopovers(); addStream('bluesky:trending', { mode: 'add', newTile: true }); })) : null);
  menu.replaceChildren(...[
    el('div', { class: 'reels-head' },
      el('span', { textContent: 'Reels' }),
      el('small', { textContent: reels.length ? `${reels.length} ${reels.length === 1 ? 'feed' : 'feeds'}` : 'Vertical feeds' })),
    // The Vertical Room's formats and × while it's open (notes/plans/vertical-room.md).
    liveWs ? liveRoomLayoutRow() : null,
    reelsSearchBox(),
    el('ul', { class: 'reels-list' }, tiktokFollowingRow, shortsRow, blueskyRow, ...reels.map(row)),
    reels.length ? null : el('p', { class: 'reels-empty', textContent: 'Save a website in a folder called REELS to add another reel.' }),
    el('div', { class: 'reels-foot' },
      el('button', {
        type: 'button', class: 'reels-add',
        on: { click() { closePopovers(); $('add-button').click(); } },
      }, icon('plus', 15), el('span', { textContent: 'Add a reel' }))),
  ].filter(Boolean));
  const list = menu.querySelector('.reels-list');
  if (list) list.scrollTop = scroll;
  if (focusInput) {
    const target = [...menu.querySelectorAll('.reels-row')]
      .find((button) => button.dataset.reelInput === focusInput);
    (target ?? menu.querySelector('.reels-add'))?.focus();
  }
}

/** The accounts the Following feed reads: starred ones first (in dock order), then the rest of the menu A–Z. */
function tiktokMenuAccounts() {
  const names = new Map();
  for (const item of listFavorites()) {
    const source = parseSource(item.input);
    if (source.kind === 'tiktok' && source.tiktok?.profile) names.set(source.tiktok.profile.toLocaleLowerCase(), source.tiktok.profile);
  }
  for (const account of tiktokAccounts()) {
    const name = String(account.name || '').replace(/^@/, '').trim();
    if (name && !names.has(name.toLocaleLowerCase())) names.set(name.toLocaleLowerCase(), name);
  }
  const dock = readTikTokDock().map((name) => name.toLocaleLowerCase());
  const starred = dock.filter((key) => names.has(key)).map((key) => ({ handle: names.get(key), starred: true }));
  const rest = [...names].filter(([key]) => !dock.includes(key)).sort((a, b) => a[1].localeCompare(b[1], undefined, { sensitivity: 'base' })).map(([, handle]) => ({ handle, starred: false }));
  return [...starred, ...rest];
}
setFollowingAccounts(tiktokMenuAccounts);

function buildTikTokMenu() {
  const menu = $('tiktok-menu');
  const accounts = new Map();
  for (const item of listFavorites()) {
    const source = parseSource(item.input);
    if (source.kind !== 'tiktok' || !source.tiktok?.profile) continue;
    const username = source.tiktok.profile;
    const key = username.toLocaleLowerCase();
    if (!accounts.has(key)) accounts.set(key, {
      username,
      label: item.name,
      sub: `@${username}`,
      input: item.input,
    });
  }
  for (const account of tiktokAccounts()) {
    const username = String(account.name || '').replace(/^@/, '').trim();
    const key = username.toLocaleLowerCase();
    if (!username || accounts.has(key)) continue;
    accounts.set(key, {
      username,
      label: `@${username}`,
      sub: account.title || (account.videos ? `${account.videos} videos` : 'TikTok'),
      input: `https://www.tiktok.com/@${username}`,
    });
  }
  const list = [...accounts.values()].sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));
  const following = tiktokFollowing();
  const artJobs = new Map();
  // The favourites dock (notes/plans/tiktok-dock.md): starred accounts as avatars under the search box.
  const labelOf = (username) => accounts.get(String(username).toLocaleLowerCase())?.label || `@${username}`;
  const dockHolder = el('div', { class: 'tiktok-dock' });
  const starButtons = new Map();
  const saveDock = (list) => {
    writeTikTokDock(list, undefined, { edited: true });
    window.dispatchEvent(new CustomEvent('multigrid:tiktokdock'));
    drawDock();
    for (const [name, button] of starButtons) paintStar(button, name);
  };
  function paintStar(button, username) {
    const on = isTikTokDocked(readTikTokDock(), username);
    button.classList.toggle('is-on', on);
    button.textContent = on ? '★' : '☆';
    button.title = on ? 'Remove from the dock' : 'Add to the dock';
    button.setAttribute('aria-pressed', String(on));
  }
  function starButton(username, label) {
    const button = el('button', {
      type: 'button', class: 'tiktok-star', aria: { label: `Dock ${label}` },
      on: { click(event) { event.stopPropagation(); saveDock(toggleTikTokDock(readTikTokDock(), username)); } },
    });
    starButtons.set(username, button);
    paintStar(button, username);
    return button;
  }
  function drawDock() {
    const dock = readTikTokDock();
    dockHolder.hidden = !dock.length;
    dockHolder.replaceChildren(...dock.map((username, index) => {
      const status = liveStatus.get(`tiktok:${username.toLocaleLowerCase()}`);
      const art = el('span', { class: 'tiktok-dock-art' }, el('img', {
        class: 'tiktok-dock-logo', src: 'assets/tiktok-logo.svg', alt: '',
      }));
      // Its picture now (the same cached avatar as its row), also for accounts starred after the menu opened.
      avatarFor('tiktok', username).then((url) => {
        if (!url || !art.isConnected) return;
        const img = el('img', { src: url, alt: '', decoding: 'async', draggable: 'false', referrerPolicy: 'no-referrer' });
        img.addEventListener('load', () => { if (art.isConnected) art.replaceChildren(img); }, { once: true });
      }).catch(() => {});
      const item = el('button', {
        type: 'button', class: `tiktok-dock-item${status?.live ? ' is-live' : ''}`, title: `Open ${labelOf(username)}${status?.live ? ' (live)' : ''}`,
        on: {
          click() {
            if (item.dataset.dragged) { delete item.dataset.dragged; return; }
            closePopovers();
            addStream(status?.live ? `tiktoklive:${username}` : `https://www.tiktok.com/@${username}`, { mode: 'add' });
          },
        },
      }, art, status?.live ? el('span', { class: 'tiktok-dock-live', textContent: 'LIVE' }) : null, el('span', { class: 'tiktok-dock-name', textContent: labelOf(username) }));
      item.dataset.index = String(index);
      dockDrag(item, index);
      return item;
    }));
  }
  // Press and hold, then drag sideways to reorder (mouse and touch alike).
  function dockDrag(item, from) {
    let timer = 0;
    let dragging = false;
    item.addEventListener('pointerdown', (event) => {
      timer = setTimeout(() => { dragging = true; item.classList.add('is-dragging'); try { item.setPointerCapture(event.pointerId); } catch { /* fine */ } }, 350);
    });
    const stop = (event) => {
      clearTimeout(timer);
      if (!dragging) return;
      dragging = false;
      item.classList.remove('is-dragging');
      item.dataset.dragged = '1';
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.tiktok-dock-item');
      const to = target ? Number(target.dataset.index) : from;
      if (to !== from) saveDock(moveTikTokDock(readTikTokDock(), from, to));
    };
    item.addEventListener('pointerup', stop);
    // A touch drag gets a pointercancel when the browser thinks it's a scroll; the drag then ends on touchend.
    item.addEventListener('pointercancel', () => { clearTimeout(timer); if (!dragging) item.classList.remove('is-dragging'); });
    item.addEventListener('contextmenu', (event) => event.preventDefault());
    // On a phone, once the hold has started a drag, the finger moves the account instead of scrolling the row.
    item.addEventListener('touchmove', (event) => { if (dragging) event.preventDefault(); }, { passive: false });
    item.addEventListener('touchend', (event) => {
      if (!dragging) return;
      const touch = event.changedTouches[0];
      if (touch) stop({ clientX: touch.clientX, clientY: touch.clientY });
    });
  }
  drawDock();
  // The following export has handles only. Do not print the same @handle twice.
  const handle = (value) => String(value || '').trim().replace(/^@/, '').toLocaleLowerCase();
  const row = (account) => {
    const art = el('span', { class: 'reels-icon tiktok-row-art' }, icon('music', 18));
    artJobs.set(art, account.username);
    const sub = account.sub && !(String(account.sub).trim().startsWith('@') && handle(account.sub) === handle(account.label))
      ? account.sub
      : '';
    const item = el('li', { class: 'tiktok-menu-item' },
      el('button', {
        type: 'button', class: 'reels-row tiktok-row', title: `Open ${account.label}`,
        on: {
          click() {
            closePopovers();
            addStream(account.input, { mode: 'add' });
          },
        },
      },
      art,
      el('span', { class: 'reels-text' }, el('b', { textContent: account.label }), sub ? el('small', { textContent: sub }) : null)),
      // With the Vertical Room open, + puts this account beside what's playing instead of switching it.
      liveWs ? el('button', {
        type: 'button', class: 'tiktok-star tiktok-beside', title: `Add ${account.label} beside`, aria: { label: `Add ${account.label} beside` },
        on: { click(event) { event.stopPropagation(); closePopovers(); addStream(account.input, { mode: 'add', newTile: true }); } },
      }, icon('plus', 14)) : null,
      el('button', {
        type: 'button', class: 'tiktok-profile-action',
        title: `Open ${account.label} profile`,
        aria: { label: `Open ${account.label} profile` },
        on: {
          click() {
            closePopovers();
            openTikTokProfile(account.username);
          },
        },
      }, icon('person', 14), el('span', { textContent: 'Profile' })),
      starButton(account.username, account.label));
    item.dataset.search = `${account.username} ${account.label} ${account.sub}`.toLocaleLowerCase();
    return item;
  };
  const listBox = list.length ? el('ul', { class: 'reels-list' }, ...list.map(row)) : null;
  const noMatches = el('p', { class: 'reels-empty', hidden: true });
  const noAccounts = list.length ? null : el('p', { class: 'reels-empty', textContent: 'No TikTok accounts yet. Add a username above.' });
  const count = el('small', { textContent: list.length ? `${list.length} ${list.length === 1 ? 'account' : 'accounts'}` : 'TikTok feeds' });
  const input = el('input', {
    id: 'tiktok-username', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false,
    placeholder: 'Search saved accounts or add @username', aria: { label: 'Search saved TikTok accounts or add a username' },
  });
  const error = el('p', { class: 'live-add-error', hidden: true });
  const filterRows = () => {
    const query = input.value.trim().replace(/^@/, '').toLocaleLowerCase();
    let shown = 0;
    if (listBox) {
      for (const item of listBox.children) {
        const hit = !query || item.dataset.search.includes(query);
        item.hidden = !hit;
        if (hit) shown += 1;
      }
      listBox.hidden = Boolean(query) && shown === 0;
    }
    if (noMatches) {
      noMatches.hidden = !query || shown > 0;
      noMatches.textContent = query ? `No saved accounts match “${input.value.trim()}”.` : '';
    }
    count.textContent = query ? `${shown} of ${list.length}` : `${list.length} ${list.length === 1 ? 'account' : 'accounts'}`;
  };
  input.addEventListener('input', () => { error.hidden = true; filterRows(); });
  const typedName = () => {
    const name = tiktokUsernameFrom(input.value);
    if (!name) {
      error.textContent = 'Enter a TikTok username or account link.';
      error.hidden = false;
      input.focus();
    }
    return name;
  };
  const openTypedProfile = () => {
    const name = typedName();
    if (!name) return;
    closePopovers();
    openTikTokProfile(name);
  };
  const form = el('form', {
    class: 'live-add-form tiktok-add-form',
    on: {
      submit(event) {
        event.preventDefault();
        const name = typedName();
        if (!name) return;
        const existing = listFavorites().find((item) => {
          const source = parseSource(item.input);
          return source.kind === 'tiktok' && source.tiktok?.profile?.toLocaleLowerCase() === name.toLocaleLowerCase();
        });
        const target = existing?.input || `https://www.tiktok.com/@${name}`;
        if (!existing && !saveFavorite(target, `@${name}`, folderForCategory('TikTok') || 'TikTok')) toast(STORAGE_FULL);
        refreshFavorites();
        closePopovers();
        addStream(target, { mode: 'add' });
      },
    },
  }, input,
  el('button', { type: 'submit', class: 'live-add-button', textContent: 'Add' }),
  el('button', {
    type: 'button', class: 'live-add-button is-profile', textContent: 'Profile',
    title: 'Open this account as a profile tile',
    on: { click: openTypedProfile },
  }));
  menu.replaceChildren(...[
    el('div', { class: 'reels-head' },
      el('span', { textContent: 'TikTok' }),
      count),
    liveWs ? liveRoomLayoutRow() : null,
    el('div', { class: 'tiktok-search' }, form, error),
    // Following (notes/plans/tiktok-following.md): every account's newest video, one account at a time.
    el('button', {
      type: 'button',
      class: 'reels-add tiktok-feed-row',
      title: 'Your accounts\' newest videos, one account at a time',
      on: { click() { closePopovers(); addStream(FOLLOWING_INPUT, { mode: 'add' }, 'TikTok · Following'); } },
    },
    icon('phone', 16),
    el('span', { class: 'reels-text' }, el('b', { textContent: 'Following' }))),
    dockHolder,
    el('button', {
      type: 'button',
      class: 'reels-add tiktok-following',
      on: { click() { closePopovers(); chooseFollowing(); } },
    },
    icon('saved', 16),
    el('span', { class: 'reels-text' },
      el('b', { textContent: following.length ? 'Choose followed accounts…' : 'Import following list…' }),
      following.length ? el('small', { textContent: `(${following.length})` }) : null)),
    listBox,
    noAccounts,
    noMatches,
  ].filter(Boolean));
  tiktokAvatarObserver?.disconnect();
  tiktokAvatarObserver = null;
  const shownList = menu.querySelector('.reels-list');
  if (artJobs.size) {
    const loadAvatar = (art, username) => {
      avatarFor('tiktok', username).then((url) => {
        if (!url || !art.isConnected) return;
        const img = el('img', { src: url, alt: '', decoding: 'async', referrerPolicy: 'no-referrer' });
        img.addEventListener('load', () => { if (art.isConnected) art.replaceChildren(img); }, { once: true });
        img.addEventListener('error', () => forgetAvatar('tiktok', username), { once: true });
      }).catch(() => {});
    };
    if (shownList && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const art = entry.target;
          const username = artJobs.get(art);
          if (!username) continue;
          observer.unobserve(art);
          loadAvatar(art, username);
        }
      }, { root: shownList, rootMargin: '160px' });
      for (const art of artJobs.keys()) observer.observe(art);
      tiktokAvatarObserver = observer;
    } else {
      for (const [art, username] of artJobs) loadAvatar(art, username);
    }
  }
  if (!tiktokMenuFeedsAsked) {
    tiktokMenuFeedsAsked = true;
    loadTikTokFeeds().then(() => {
      if (!$('tiktok-menu').hidden && !$('tiktok-username')?.value) buildTikTokMenu();
    }).catch(() => {});
  }
}

let liveAddBusy = false;

/** Opens a saved live. Main click keeps one tile per platform; + asks for another tile. */
function openLiveAccount(account, another = false) {
  const input = account.liveInput || account.item.input;
  // TikTok lives are watched in the Live Room, never dropped into the main wall.
  if (account.platform === 'tiktok') {
    const add = another || liveRoomAddMode;
    liveRoomAddMode = false;
    if (liveWs) {
      if (add) addLiveToRoom(input, account.item.name);
      else replaceLiveInRoom(input, account.item.name);
    } else {
      openLiveRoom(input, account.item.name);
    }
    return;
  }
  liveRoomAddMode = false;
  closePopovers();
  const same = ws.tiles.find((tile) => isVisible(tile) && isStream(tile) && tile.input === input);
  if (!another && same) {
    toast(`${account.item.name} is already open.`);
    return;
  }
  if (!another && account.platform !== 'tiktok') {
    const last = tileById(liveTileIds[account.platform]);
    const source = last ? parseSource(last.input) : null;
    const rightKind = account.platform === 'twitch'
      ? source?.kind === 'twitch' && source.twitch?.type === 'channel'
      : account.platform === 'kick'
        ? source?.kind === 'kick'
        : source?.kind === 'youtube' && Boolean(source.youtube?.channel);
    if (last && isVisible(last) && isStream(last) && rightKind) {
      addStream(input, { mode: 'replace', id: last.id }, account.item.name, '', null,
        account.item.input !== input ? { favorite: account.item.input } : {});
      return;
    }
  }
  const id = addStream(input, { mode: 'add', newLive: another }, account.item.name, '', null,
    account.item.input !== input ? { favorite: account.item.input } : {});
  if (id && account.platform !== 'tiktok') liveTileIds[account.platform] = id;
}

function buildLiveMenu() {
  const menu = $('live-menu');
  // TikTok live needs laptop Chrome and the Sound extension, so the phone gets the three
  // platforms that can actually play there.
  const tabsFor = onPhoneScreen() ? LIVE_TABS.filter((item) => item.id !== 'tiktok') : LIVE_TABS;
  const tab = tabsFor.find((item) => item.id === liveTab) || tabsFor[0];
  const accounts = savedLiveAccounts(tab.id);
  const liveCount = accounts.filter((account) => liveStatus.get(account.key)?.live).length;
  const ordered = [...accounts].sort((a, b) => Number(Boolean(liveStatus.get(b.key)?.live)) - Number(Boolean(liveStatus.get(a.key)?.live))
    || a.item.name.localeCompare(b.item.name, undefined, { sensitivity: 'base' }));
  const removeLive = (account) => {
    const before = listFavorites();
    if (!removeFavorite(account.item.input)) {
      toast(STORAGE_FULL);
      return;
    }
    const roomInput = account.liveInput || account.item.input;
    const inRoom = Boolean(liveWs && liveWs.tiles.some((tile) => tile.input === roomInput));
    if (inRoom) {
      for (const tile of [...liveWs.tiles.filter((candidate) => candidate.input === roomInput)]) removeLivePanelTile(tile.id);
    }
    liveStatus.delete(account.key);
    refreshFavorites();
    refreshLiveStatuses();
    if (account.platform === 'youtube') refreshYouTubeStatuses();
    buildLiveMenu();
    toast(`Deleted ${account.item.name}.`, {
      label: 'Undo',
      run() {
        if (!replaceFavorites(before)) toast(STORAGE_FULL);
        refreshFavorites();
        if (inRoom && liveWs) addLiveToRoom(roomInput, account.item.name);
        refreshLiveStatuses();
        buildLiveMenu();
      },
    });
  };
  const row = (account) => {
    const status = liveStatus.get(account.key);
    const platform = account.platform;
    const handle = platform === 'tiktok' ? `@${account.username}` : platform === 'youtube' ? 'YouTube' : account.username;
    const sub = status?.live
      ? [handle, status.viewers ? `${viewerCount(status.viewers)} watching` : ''].filter(Boolean).join(' · ')
      : `${handle} · ${status ? 'Offline' : 'Checking…'}`;
    const display = (platform === 'twitch' || platform === 'kick') && status?.name
      && status.name.toLocaleLowerCase() === String(account.handle).toLocaleLowerCase()
      ? status.name : account.item.name;
    const mainTitle = status?.live && status.title
      ? status.title
      : platform === 'tiktok'
        ? (liveWs
          ? (liveRoomAddMode ? `Add ${display} to the Live Room` : `Make ${display} the main live`)
          : `Open ${display} in the Live Room`)
        : `Open ${display}`;
    const plusTitle = platform === 'tiktok'
      ? (liveWs ? `Add ${display} to the Live Room` : `Open ${display} in the Live Room`)
      : `Open ${display} in a new tile`;
    const main = el('button', {
      type: 'button', class: 'reels-row live-row', title: mainTitle,
      on: {
        click() {
          openLiveAccount(account);
        },
      },
    },
    liveArt(status, 'reels-icon live-row-art', platform),
    el('span', { class: 'reels-text' }, el('b', { textContent: display }), el('small', { textContent: sub })),
    liveStatusBadge(status));
    return el('li', { class: 'saved-row live-menu-item' },
      main,
      el('span', { class: 'row-actions live-row-actions' },
        iconButton('plus', plusTitle, () => openLiveAccount(account, true)),
        iconButton('trash', `Delete ${display}`, () => removeLive(account))));
  };
  const hints = {
    tiktok: ['@username or live link', 'TikTok LIVE username or link', 'Enter a TikTok username or live link.'],
    twitch: ['Twitch channel, @name or link', 'Twitch channel, @name or live link', 'Enter a Twitch channel, @name or live link.'],
    kick: ['Kick channel, @name or link', 'Kick channel, @name or live link', 'Enter a Kick channel, @name or live link.'],
    youtube: ['YouTube channel, @handle or live link', 'YouTube channel, @handle or live link', 'Enter a YouTube channel, @handle or live link.'],
  };
  const [placeholder, ariaLabel, emptyError] = hints[tab.id];
  const input = el('input', {
    id: 'live-username', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false,
    placeholder, aria: { label: ariaLabel },
  });
  const error = el('p', { class: 'live-add-error', hidden: true });
  const showError = (message = emptyError) => {
    error.textContent = message;
    error.hidden = false;
    input.focus();
  };
  const form = el('form', {
    class: 'live-add-form',
    on: {
      async submit(event) {
        event.preventDefault();
        if (liveAddBusy) return;
        liveAddBusy = true;
        const addButton = event.currentTarget.querySelector('.live-add-button');
        const buttonText = addButton?.textContent || 'Add';
        if (addButton) {
          addButton.disabled = true;
          addButton.textContent = 'Adding…';
        }
        try {
          let account = parseLiveInput(tab.id, input.value);
          if (!account) {
            showError();
            return;
          }
          if (onPhoneScreen() && account.platform === 'tiktok') {
            showError('TikTok LIVE needs laptop Chrome and the MULTIGRID Sound extension.');
            return;
          }
          if (account.platform === 'youtube') {
            if (addButton) addButton.textContent = 'Finding…';
            const resolved = await resolveYouTubeChannel(account);
            if (!resolved?.channelId) {
              showError("Couldn't find that YouTube channel. Paste its channel link or a live link.");
              return;
            }
            account = {
              ...account,
              channelId: resolved.channelId,
              handle: resolved.handle || resolved.channelId,
              name: resolved.name || resolved.handle || resolved.channelId,
              input: `https://www.youtube.com/channel/${resolved.channelId}/live`,
            };
          }
          const key = liveAccountFor(account.input)?.key || '';
          const existing = listFavorites().find((item) => liveAccountFor(item.input)?.key === key);
          const folder = liveFolderFor(account.platform);
          let openInput = account.input;
          if (existing) {
            saveFavorite(existing.input, existing.name, folder);
            openInput = account.platform === 'youtube' ? account.input : existing.input;
          } else {
            const name = account.platform === 'tiktok' ? account.name : (account.name || account.handle);
            if (!saveFavorite(account.input, name, folder)) toast(STORAGE_FULL);
          }
          liveTab = account.platform;
          refreshFavorites();
          if (account.platform === 'youtube') {
            const statusKey = liveAccountFor(openInput)?.key || key;
            youtubeLiveStatus(account.channelId, account.name, { force: true }).then((status) => {
              if (!status || !statusKey) return;
              liveStatus.set(statusKey, status);
              afterLiveStatuses();
            });
          }
          refreshLiveStatuses();
          const title = existing?.name || account.name || account.handle;
          if (account.platform === 'tiktok') {
            liveRoomAddMode = false;
            if (liveWs) addLiveToRoom(openInput, title);
            else openLiveRoom(openInput, title);
          } else {
            liveRoomAddMode = false;
            closePopovers();
            const favorite = existing && existing.input !== openInput ? existing.input : '';
            const addedId = addStream(openInput, { mode: 'add' }, title, '', null, favorite ? { favorite } : {});
            if (addedId) liveTileIds[account.platform] = addedId;
          }
        } finally {
          liveAddBusy = false;
          if (addButton) {
            addButton.disabled = false;
            addButton.textContent = buttonText;
          }
        }
      },
    },
  }, input, el('button', { type: 'submit', class: 'live-add-button', textContent: 'Add' }));
  const tabs = el('div', { class: 'matches-tabs live-tabs', role: 'tablist', aria: { label: 'Live platform' } },
    ...tabsFor.map((item) => el('button', {
      type: 'button',
      role: 'tab',
      class: `matches-tab${item.id === tab.id ? ' is-on' : ''}`,
      aria: { selected: String(item.id === tab.id) },
      textContent: item.label,
      on: {
        click() {
          if (liveTab === item.id) return;
          liveTab = item.id;
          buildLiveMenu();
        },
      },
    })));
  const empty = {
    tiktok: 'No saved TikTok lives yet. Add a username below.',
    twitch: 'No saved Twitch channels yet. Add one below; it goes in your Twitch folder.',
    kick: 'No saved Kick channels yet. Add one below; it goes in your Kick folder.',
    youtube: 'No YouTube channels yet. Add a channel, @handle or live link below; it goes in your YouTube folder.',
  }[tab.id];
  menu.replaceChildren(...[
    el('div', { class: 'reels-head' },
      el('span', { textContent: 'Live' }),
      el('small', { textContent: accounts.length ? `${liveCount} on now · ${accounts.length} saved` : `${tab.label} channels` })),
    tabs,
    tab.id === 'tiktok' ? liveRoomLayoutRow() : null,
    ordered.length
      ? el('ul', { class: 'reels-list' }, ...ordered.map(row))
      : el('p', { class: 'reels-empty', textContent: empty }),
    el('div', { class: 'reels-foot' }, form, error),
  ].filter(Boolean));
  if (accounts.some((account) => !liveStatus.has(account.key))) {
    if (tab.id === 'youtube') refreshYouTubeStatuses(accounts);
    else refreshLiveStatuses();
  }
}

$('live-button').addEventListener('click', () => {
  liveRoomAddMode = false;
  togglePopover($('live-button'), $('live-menu'), buildLiveMenu);
  // Opening the Live menu checks straight away if the last round is more than 30 seconds old.
  if (!$('live-menu').hidden && Date.now() - lastLiveCheck > 30000) refreshLiveStatuses();
});
new ResizeObserver(() => { if (liveWs) sizeLivePanel(); }).observe($('live-room-stage'));
window.addEventListener('resize', () => { if (liveWs) sizeLivePanel(); });
$('tiktok-button').addEventListener('click', () => togglePopover($('tiktok-button'), $('tiktok-menu'), buildTikTokMenu));
$('music-button').addEventListener('click', () => { togglePopover($('music-button'), $('music-menu'), buildMusicMenu); warmMusicPlayer(); });
setTimeout(() => refreshLiveStatuses(), 2000);
// TikTok, Twitch and Kick every 30 seconds (YouTube keeps its own five-minute answers).
setInterval(() => { if (!document.hidden) refreshLiveStatuses(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshLiveStatuses(); });

$('reels-button').addEventListener('click', () => togglePopover($('reels-button'), $('reels-menu'), buildReelsMenu));
$('surf-prev').addEventListener('click', () => surfChannels(-1));
$('surf-next').addEventListener('click', () => surfChannels(1));
$('more-button').addEventListener('click', () => togglePopover($('more-button'), $('more-menu'), buildMoreMenu));
$('saved-button').addEventListener('click', () => togglePopover($('saved-button'), $('saved-menu'), buildSavedMenu));
$('saved-button').title = 'Saved layouts';
$('saved-button').setAttribute('aria-label', 'Saved layouts');

/* ---------- Workspace fullscreen, help, sound ---------- */

function renderFullscreenButton() {
  const active = fullscreen.element() === document.documentElement;
  document.body.classList.toggle('is-fullscreen', active);
  const label = active ? 'Exit fullscreen' : 'Fullscreen';
  const button = $('fullscreen-button');
  button.title = label;
  button.setAttribute('aria-label', label);
  button.replaceChildren(icon(active ? 'collapse' : 'expand'));
}

$('fullscreen-button').hidden = !fullscreen.enabled();
// A Home Screen app is already full screen, and some phones can't do it at all.
$('source-fullscreen').hidden = !fullscreen.enabled() || window.matchMedia('(display-mode: standalone)').matches || Boolean(navigator.standalone);
// The bar slides across the video on its way out, which is enough to stop Twitch.
function coverDuringFullscreenChange() {
  coverage.add();
  setTimeout(() => coverage.remove(), 800);
}

$('fullscreen-button').addEventListener('click', () => {
  coverDuringFullscreenChange();
  if (fullscreen.element()) fullscreen.exit();
  else fullscreen.enter(document.documentElement);
});
fullscreen.onChange(coverDuringFullscreenChange);
fullscreen.onChange(renderFullscreenButton);

// In fullscreen the bar is out of the way; the very top edge of the screen brings it back.
// With the mixer closed it comes back over the video, which Twitch counts as being covered.
let barCovers = false;
function syncBarCover() {
  const bar = $('topbar');
  const shown = document.body.classList.contains('show-bar') || bar.matches(':hover, :has(:focus-visible)');
  const covers = document.body.classList.contains('is-fullscreen') && $('mixer').hidden && shown;
  if (covers === barCovers) return;
  barCovers = covers;
  if (covers) coverage.add();
  else coverage.remove();
}

$('top-hotzone').addEventListener('pointerenter', () => {
  document.body.classList.add('show-bar');
  syncBarCover();
});
$('topbar').addEventListener('pointerleave', () => {
  document.body.classList.remove('show-bar');
  syncBarCover();
});
$('topbar').addEventListener('pointerenter', syncBarCover);
$('topbar').addEventListener('focusin', syncBarCover);
$('topbar').addEventListener('focusout', () => setTimeout(syncBarCover));
fullscreen.onChange(syncBarCover);

$('phone-bar-prev').addEventListener('click', () => {
  const tile = tunedTile();
  if (tile) surfChannels(-1, tile.id);
});
$('phone-bar-next').addEventListener('click', () => {
  const tile = tunedTile();
  if (tile) surfChannels(1, tile.id);
});
$('phone-bar-play').addEventListener('click', () => {
  const tile = tunedTile();
  if (!tile) return;
  togglePause(tile.id);
  renderPhoneBar();
});
$('phone-bar-mute').addEventListener('click', () => {
  const tile = tunedTile();
  if (tile) toggleMute(tile.id);
});
$('phone-bar-name').addEventListener('click', () => {
  const tile = tunedTile();
  if (!tile) return;
  togglePopover($('phone-bar-name'), $('stream-menu'), () => buildStreamMenu(tile.id));
});
window.addEventListener('resize', renderPhoneBar);

$('mixer-button').addEventListener('click', () => {
  // On a phone, sound gets a sheet of big controls instead of the row.
  if (document.body.classList.contains('is-phone')) {
    togglePopover($('mixer-button'), $('sound-menu'), buildSoundMenu);
    return;
  }
  setMixerOpen(!isMixerOpen());
  renderSound();
  syncBarCover();
});
$('help-button').addEventListener('click', () => openDialog($('help-dialog')));
$('help-close').addEventListener('click', () => $('help-dialog').close());
$('parent-host').textContent = env.hostname;

/* ---------- Desk: the wall and one panel side by side ---------- */

const DESK_KEY = 'multigrid.desk.v1';
const DESK_PANELS = new Set(['today', 'reader', 'sports', 'guide', 'search']);
const DESK_SPORTS = new Set(['games', 'standings', 'transfers', 'team']);
const deskPanels = new Set();

function readDeskState() {
  try {
    const value = JSON.parse(localStorage.getItem(DESK_KEY) || 'null');
    return value && typeof value === 'object' ? value : {};
  } catch { return {}; }
}

function saveDeskState() {
  try {
    localStorage.setItem(DESK_KEY, JSON.stringify({
      on: deskOn,
      width: deskWidth,
      panel: deskPanel,
      sport: deskSport,
    }));
  } catch { /* the choice just isn't remembered */ }
}

function deskMaxWidth() {
  return Math.max(300, Math.min(620, Math.round(window.innerWidth * 0.55), window.innerWidth - 560));
}

function applyDeskWidth(width) {
  deskWidth = Math.max(300, Math.min(deskMaxWidth(), Math.round(Number(width) || 380)));
  const desk = $('desk');
  if (desk) desk.style.width = `${deskWidth}px`;
}

function setDeskTab(panel) {
  for (const tab of document.querySelectorAll('.desk-tab')) {
    const on = tab.dataset.desk === panel;
    tab.classList.toggle('is-on', on);
    tab.setAttribute('aria-selected', String(on));
  }
}

/** Takes the active panel out of Desk and puts it back in the page, ready for a normal popover. */
function clearDeskPanel() {
  deskMoving = true;
  for (const panel of [...deskPanels]) {
    panel.classList.remove('is-desk-panel');
    if (panel.tagName === 'DIALOG') {
      if (panel.open) panel.close();
    } else {
      panel.hidden = true;
    }
    if (panel.parentElement === $('desk-body')) document.body.append(panel);
    deskPanels.delete(panel);
  }
  deskMoving = false;
  $('desk-body').replaceChildren();
}

function mountDeskPopover(menu, build) {
  if (!menu) return;
  build();
  menu.hidden = false;
  menu.classList.add('is-desk-panel');
  $('desk-body').append(menu);
  deskPanels.add(menu);
}

function showDeskPanel(kind, sport = null) {
  if (!deskOn) return;
  const panel = DESK_PANELS.has(kind) ? kind : 'today';
  deskPanel = panel;
  if (panel === 'sports' && DESK_SPORTS.has(sport)) deskSport = sport;
  saveDeskState();
  setDeskTab(panel);
  clearDeskPanel();
  if (panel === 'today') {
    mountDeskPopover($('today-menu'), buildToday);
  } else if (panel === 'reader') {
    mountDeskPopover($('reader-menu'), buildReader);
  } else if (panel === 'sports') {
    const sub = DESK_SPORTS.has(deskSport) ? deskSport : 'games';
    const menu = sub === 'standings' ? $('standings-menu')
      : sub === 'transfers' ? $('transfers-menu')
        : sub === 'team' ? $('team-menu') : $('matches-menu');
    const build = sub === 'standings' ? buildStandings
      : sub === 'transfers' ? buildTransfers
        : sub === 'team' ? buildTeam : buildMatches;
    mountDeskPopover(menu, build);
  } else if (panel === 'guide') {
    openDeskGuide();
  } else if (panel === 'search') {
    openDeskSearch();
  }
  requestAnimationFrame(() => grid.fit());
}

function setDesk(on, options = {}) {
  if (on && onPhoneScreen()) {
    toast('Desk is for the laptop. On the phone, Today, Reader and Sports open as sheets.');
    return;
  }
  if (on && window.innerWidth < 1000) {
    toast('Desk needs a wider window. Make it wider or use Today, Reader and Sports on their own.');
    return;
  }
  const next = Boolean(on);
  if (next === deskOn) {
    if (next && options.panel) showDeskPanel(options.panel, options.sport);
    return;
  }
  deskOn = next;
  document.body.classList.toggle('is-desk', deskOn);
  const desk = $('desk');
  if (desk) desk.hidden = !deskOn;
  if (deskOn) {
    closePopovers();
    if (xr.id) closeXRay();
    syncGameMode();
    paintRoom();
    applyDeskWidth(deskWidth);
    showDeskPanel(options.panel || deskPanel || 'today', options.sport || deskSport);
  } else {
    clearDeskPanel();
    setDeskTab('');
    syncGameMode();
    paintRoom();
    requestAnimationFrame(() => grid.fit());
  }
  saveDeskState();
  if (!$('more-menu').hidden) buildMoreMenu();
}

/** The Guide is a dialog; Desk shows it non-modally so the wall keeps playing behind it. */
async function openDeskGuide() {
  if (!deskOn) return;
  const box = $('guide-dialog');
  if (box.open && !box.classList.contains('is-desk-panel')) box.close();
  box.classList.add('is-desk-panel');
  $('desk-body').append(box);
  deskPanels.add(box);
  guideFolder = '';
  guideQuery = '';
  guideSearchInput.value = '';
  guideSearchClear.hidden = true;
  box.querySelector('.gbody')?.remove();
  renderGuide();
  if (!box.open) box.show();
  clearInterval(guideTimer);
  guideTimer = setInterval(() => {
    if (!deskOn || !box.open || !box.classList.contains('is-desk-panel')) return clearInterval(guideTimer);
    loadGuide().then(renderGuide);
  }, 60 * 1000);
  if (await loadGuide()) {
    if (!deskOn || !box.open || !box.classList.contains('is-desk-panel')) return;
    box.querySelector('.gbody')?.remove();
    renderGuide();
  }
}

/** Search is a dialog too; Desk runs it non-modally in the column. */
function openDeskSearch() {
  if (!deskOn) return;
  const box = $('palette');
  if (box.open && !box.classList.contains('is-desk-panel')) box.close();
  box.classList.add('is-desk-panel');
  $('desk-body').append(box);
  deskPanels.add(box);
  if (box.open) { box.querySelector('.palette-input')?.focus(); return; }
  openPalette({ desk: true });
}

// A closed Guide or Search returns the Desk to Today instead of leaving an empty column.
$('guide-dialog').addEventListener('close', () => {
  if (!deskMoving && deskOn && $('guide-dialog').classList.contains('is-desk-panel')) showDeskPanel('today');
});
$('palette').addEventListener('close', () => {
  if (!deskMoving && deskOn && $('palette').classList.contains('is-desk-panel')) showDeskPanel('today');
});

for (const tab of document.querySelectorAll('.desk-tab')) {
  tab.addEventListener('click', () => showDeskPanel(tab.dataset.desk));
}
$('desk-close').addEventListener('click', () => setDesk(false));

// Drag the left edge to choose how much wall you keep.
let deskDrag = null;
const endDeskDrag = (event) => {
  if (!deskDrag) return;
  deskDrag = null;
  document.body.classList.remove('is-desk-resizing');
  saveDeskState();
  try { $('desk-resize').releasePointerCapture?.(event.pointerId); } catch { /* already released */ }
  grid.fit();
};
$('desk-resize').addEventListener('pointerdown', (event) => {
  if (!deskOn) return;
  event.preventDefault();
  deskDrag = { x: event.clientX, width: $('desk').getBoundingClientRect().width };
  document.body.classList.add('is-desk-resizing');
  try { $('desk-resize').setPointerCapture?.(event.pointerId); } catch { /* not needed */ }
});
$('desk-resize').addEventListener('pointermove', (event) => {
  if (!deskDrag) return;
  applyDeskWidth(deskDrag.width - (event.clientX - deskDrag.x));
});
$('desk-resize').addEventListener('pointerup', endDeskDrag);
$('desk-resize').addEventListener('pointercancel', endDeskDrag);

window.addEventListener('resize', () => {
  if (!deskOn) return;
  applyDeskWidth(deskWidth);
  requestAnimationFrame(() => grid.fit());
});

function initDesk() {
  const saved = readDeskState();
  deskWidth = Number(saved.width) || 380;
  deskPanel = DESK_PANELS.has(saved.panel) ? saved.panel : 'today';
  deskSport = DESK_SPORTS.has(saved.sport) ? saved.sport : 'games';
  applyDeskWidth(deskWidth);
  if (saved.on === true && !onPhoneScreen()) setDesk(true, { panel: deskPanel, sport: deskSport });
  else {
    $('desk').hidden = true;
    document.body.classList.remove('is-desk');
  }
}

hydrateIcons();
restorePodcast();
restoreMusic();
restoreAudioDock();
syncMusicButton();

/* Today's icon: a calendar page showing today's date, redrawn when the day changes. */
function drawTodayIcon() {
  const holder = document.querySelector('#today-button [data-icon="today"]');
  if (!holder) return;
  const day = new Date().getDate();
  if (holder.dataset.day === String(day)) return;
  holder.dataset.day = String(day);
  // Built from fixed shapes and the day's number, nothing from outside.
  holder.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.3" y="3" width="11.4" height="11" rx="2"/><path d="M2.3 6.2h11.4M5.4 1.8v2.4M10.6 1.8v2.4"/><text x="8" y="12.4" text-anchor="middle" font-size="5.6" font-weight="700" fill="currentColor" stroke="none" font-family="-apple-system, system-ui, sans-serif">${day}</text></svg>`;
}
drawTodayIcon();
setInterval(drawTodayIcon, 60 * 1000);
buildStarters();
prepareAutoplaySound();
if (daypartPreview) homeOpen = true;
ensureLiveFolder();
restoreVerticalRoom();
render();
if (liveWs) renderLivePanel();
initDesk();
if (daypartPreview) toast(`Daypart home: ${daypartFor(previewClock()).label}.`);
if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (tvMode) requestAnimationFrame(fitTvTiles); }).observe($('stage'));
if (typeof MutationObserver === 'function') new MutationObserver(() => { if (tvMode) requestAnimationFrame(fitTvTiles); }).observe($('grid'), { childList: true, subtree: true });
// RedZone stays on across a reload.
if (isRedZoneOn()) startRedZone();
// The Dock's opening edge, once the grid is drawn.
setTimeout(placeDockEdge, 500);
// The Top 10 file carries Rotten Tomatoes scores for favorites and X-Ray, so it's read at once.
loadJob('top10.json');
receiveReaderKey();
receiveFavorites();

/* Moving to multigrid.club: a move link opened here puts everything back, then starts fresh. */
async function receiveMove(text) {
  const data = await readMove(text);
  if (!data) return false;
  const count = applyMove(data);
  // Straight to a clean start, so nothing on this page writes over what just arrived.
  location.replace(location.pathname + location.search);
  return count > 0;
}
if (location.hash.startsWith('#move=')) receiveMove(location.href);
receiveSend();
receiveMusicPack();
startSync(syncStore, syncCameIn).catch(() => {});
loadGuide().then(() => {
  syncGuideButton();
  refreshFavoriteLists();
  renderPhoneBar();
  grid.syncChannelOverlays();
});
// A link opened in a tab where MULTIGRID is already open only changes the address after the #.
window.addEventListener('hashchange', receiveFavorites);
window.addEventListener('hashchange', receiveSend);
window.addEventListener('hashchange', receiveMusicPack);
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  const payload = sendPayload(event.data?.multigridSend);
  if (payload) addIncoming(payload);
});
document.documentElement.dataset.multigridSend = '1';

/* ---------- Phone remote: the laptop being controlled ---------- */

// var, not let: render() runs before this part of the file, and asks about the remote.
var remoteHost = null; // eslint-disable-line no-var
var remotePeers = 0; // eslint-disable-line no-var
var remoteSyncTimer = null; // eslint-disable-line no-var
var remoteVolumeTimer = null; // eslint-disable-line no-var
var bigTileId = null; // eslint-disable-line no-var

/** Everything the remote needs to draw: the streams, the switches and the favorites. */
function remoteState() {
  const favoriteList = listFavorites().filter((item) => !isPodcastShowInput(item.input)).sort(byName);
  const surfPool = (tile) => {
    const current = favoriteList.find((item) => item.input === tile.input);
    return current?.group
      ? favoriteList.filter((item) => item.group && item.group.toLocaleLowerCase() === current.group.toLocaleLowerCase())
      : favoriteList;
  };
  return {
    v: 1,
    tiles: ws.tiles.filter((tile) => isVisible(tile) && isStream(tile)).map((tile) => {
      const view = grid.viewFor(tile.id);
      const player = view?.player;
      return {
        id: tile.id,
        canPause: Boolean(player?.canPause),
        paused: Boolean(view?.paused),
        input: tile.input,
        label: labelOf(tile),
        muted: tile.muted,
        volume: tile.volume,
        canMute: Boolean(player?.canMute),
        canVolume: Boolean(player?.canVolume),
        big: bigTileId === tile.id,
        primary: Boolean(tile.primary),
        pipSwap: Boolean(pipOther(tile.id)),
        cinema: Boolean(getCinema(tile.input)),
        surfable: surfPool(tile).length > 1,
      };
    }),
    oneSound: isOneSound(),
    ticker: isTickerOn(),
    layout: ws.presetId,
    full: streamCount(ws) >= MAX_STREAMS,
    favorites: favoriteList.map(({ input, name, group }) => ({ input, name, group })),
    // The phone can reopen a part-watched stream or series here, including a local file: the host
    // still holds its file handle.
    continue: listPlaces(10).map((place) => {
      const favorite = favoriteList.find((item) => item.input === place.input);
      const source = parseSource(place.input);
      const youtube = source.youtube?.id ? `https://i.ytimg.com/vi/${encodeURIComponent(source.youtube.id)}/mqdefault.jpg` : '';
      return {
        key: place.key,
        input: place.input,
        name: place.name,
        from: place.from || '',
        page: place.page || '',
        logo: favorite?.logo || '',
        poster: favorite?.poster || youtube,
        at: place.at,
        length: place.length,
      };
    }),
  };
}

function remoteSync() {
  if (!remoteHost || !remotePeers) return;
  clearTimeout(remoteSyncTimer);
  remoteSyncTimer = setTimeout(() => remoteHost?.sendState(remoteState()), 120);
}

function makeBig(id, on) {
  for (const tile of ws.tiles) grid.viewFor(tile.id)?.root.classList.remove('maximized');
  bigTileId = on && tileById(id) ? id : null;
  if (bigTileId) grid.viewFor(bigTileId)?.root.classList.add('maximized');
  for (const tile of ws.tiles) grid.viewFor(tile.id)?.syncFullscreen();
}

/** What the phone asked for. Anything malformed is ignored: the room is private, but be strict. */
function remoteCommand(cmd) {
  if (!cmd || typeof cmd !== 'object' || typeof cmd.type !== 'string') return;
  const tile = typeof cmd.id === 'string' ? tileById(cmd.id) : null;
  const validInput = (value) => typeof value === 'string' && value.length < 4000 && parseSource(value).ok;
  switch (cmd.type) {
    case 'mute':
      if (tile && Boolean(cmd.value) !== tile.muted) toggleMute(tile.id);
      break;
    case 'pause':
      if (tile && Boolean(cmd.value) !== Boolean(grid.viewFor(tile.id)?.paused)) togglePause(tile.id);
      break;
    case 'volume':
      if (tile && Number.isFinite(cmd.value)) {
        changeVolume(tile.id, Math.min(100, Math.max(0, Math.round(cmd.value))));
        clearTimeout(remoteVolumeTimer);
        remoteVolumeTimer = setTimeout(commit, 500);
        remoteSync();
      }
      break;
    case 'big':
      if (tile) { makeBig(tile.id, Boolean(cmd.value)); remoteSync(); }
      break;
    case 'swapPip':
      if (tile && pipOther(tile.id)) { swapPip(tile.id); remoteSync(); }
      break;
    case 'remove':
      if (tile) { if (bigTileId === tile.id) makeBig(null, false); removeStream(tile.id); }
      break;
    case 'add':
      if (validInput(cmd.input)) {
        const page = typeof cmd.page === 'string' && cmd.page.length < 4000 ? cmd.page : '';
        addStream(cmd.input, { mode: 'add' }, '', page);
      }
      break;
    case 'replace':
      if (tile && validInput(cmd.input)) addStream(cmd.input, { mode: 'replace', id: tile.id });
      break;
    case 'primary':
      if (tile) togglePrimary(tile.id, Boolean(cmd.value));
      break;
    case 'cinema':
      if (tile && Boolean(cmd.value) !== Boolean(getCinema(tile.input))) {
        grid.viewFor(tile.id)?.toggleCinema();
        remoteSync();
      }
      break;
    case 'surf':
      if (tile && (cmd.step === 1 || cmd.step === -1)) {
        surfChannels(cmd.step, tile.id);
        remoteSync();
      }
      break;
    case 'reload':
      if (tile) { grid.viewFor(tile.id)?.reload(); toast(`Reloaded ${labelOf(tile)}.`); }
      break;
    case 'oneSound':
      if (Boolean(cmd.value) !== isOneSound()) toggleOneSound();
      break;
    case 'ticker':
      if (Boolean(cmd.value) !== isTickerOn()) toggleTicker();
      break;
    case 'favorites': {
      // Favorites copied from the phone, in batches: checked like a "Send to phone" link, then only
      // new ones added. Every batch is answered, so the phone knows it landed or what went wrong.
      let added = 0;
      let problem = '';
      try {
        if (!Array.isArray(cmd.items) || cmd.items.length > 500) throw new Error('the list was the wrong shape');
        const items = [];
        for (const entry of cmd.items) {
          if (!entry || typeof entry.input !== 'string' || typeof entry.name !== 'string') continue;
          const group = typeof entry.group === 'string' ? entry.group.trim().slice(0, 40) : '';
          if (!entry.input.trim() || entry.input.length > 4000 || !entry.name.trim() || entry.name.length > 200) continue;
          if (entry.input.startsWith('local:')) continue;
          items.push({ input: entry.input, name: entry.name.trim(), group });
        }
        added = items.length ? importFavorites(items) : 0;
        if (added < 0) problem = "this screen's browser wouldn't save them (its storage may be full or turned off)";
      } catch (error) {
        problem = String(error?.message || error).slice(0, 120);
      }
      try { refreshFavorites(); syncGuideButton(); } catch (error) { if (!problem) problem = String(error?.message || error).slice(0, 120); }
      if (problem) toast(`Couldn't add favorites: ${problem}.`);
      else if (cmd.last && cmd.total) toast(`${cmd.total} favorite${cmd.total === 1 ? '' : 's'} added from your phone.`);
      remoteHost?.sendState({ ...remoteState(), notice: { id: String(cmd.batch ?? ''), added: Math.max(0, added), problem } });
      break;
    }
    case 'layout': {
      if (typeof cmd.id !== 'string' || !presetById(cmd.id)) break;
      const note = chooseLayout(cmd.id);
      if (note) toast(note);
      remoteHost?.sendState({ ...remoteState(), notice: { id: String(cmd.batch ?? ''), text: note } });
      break;
    }
    case 'hello':
      remoteSync();
      break;
    case 'watchingOnPhone':
      // The phone took over a sent stream, so it goes quiet here.
      if (tile) {
        if (!tile.muted) toggleMute(tile.id);
        toast(`${labelOf(tile)} is playing on your phone. Muted here.`);
      }
      break;
    default:
  }
}

var remoteProblem = ''; // eslint-disable-line no-var

async function startRemoteHost() {
  const pairing = hostPairing(false);
  if (!pairing || remoteHost) return;
  // Some TV browsers can't make direct device-to-device connections at all; say so instead of waiting.
  if (typeof window.RTCPeerConnection !== 'function') {
    remoteProblem = "This browser can't make direct connections to your phone, so the remote can't work here.";
    drawRemoteDialog();
    return;
  }
  remoteProblem = '';
  try {
    remoteHost = await connect(pairing, {
      onCommand: remoteCommand,
      onPeers(count, change) {
        remotePeers = count;
        if (change === 'join') {
          if (pendingSend) deliverPending();
          else toast('Your phone is connected as a remote.');
          remoteSync();
        }
        drawRemoteDialog();
      },
    });
  } catch (error) {
    remoteHost = null;
    remoteProblem = `The remote couldn't start in this browser (${String(error?.message || error).slice(0, 80)}).`;
    drawRemoteDialog();
  }
}

/* ---------- Send to phone: the laptop hands one stream to the phone ---------- */

let pendingSend = null; // { payload, until }
const SEND_WAIT = 10 * 60 * 1000;

function deliverPending() {
  if (!pendingSend || !remoteHost || !remotePeers) return;
  if (Date.now() > pendingSend.until) { pendingSend = null; return; }
  const { payload } = pendingSend;
  pendingSend = null;
  remoteHost.sendStream(payload).then((ok) => toast(ok ? `Sent ${payload.name} to your phone.` : `Couldn't reach your phone. Try sending ${payload.name} again.`));
}

function sendToPhone(id) {
  const tile = tileById(id);
  if (!tile || !isStream(tile)) return;
  if (!hostPairing(false)) {
    toast('Pair your phone as a remote first.', { label: 'Set up', run: openRemoteDialog });
    return;
  }
  // YouTube sends the exact video playing; everything that knows its place sends that too.
  let place = null;
  try { place = grid.viewFor(id)?.player?.place?.() ?? null; } catch { place = null; }
  const name = labelOf(tile);
  const payload = {
    v: 1,
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    tileId: tile.id,
    input: place?.input || tile.input,
    name: place?.name || name,
    place: place && Number.isFinite(place.at) && place.key ? { key: place.key, at: place.at, length: place.length } : null,
  };
  pendingSend = { payload, until: Date.now() + SEND_WAIT };
  if (!remoteHost) startRemoteHost();
  if (remotePeers) deliverPending();
  else toast(`Waiting for your phone. Open MULTIGRID on it to get ${name}.`);
}

async function stopRemoteHost() {
  await remoteHost?.leave();
  remoteHost = null;
  remotePeers = 0;
  forgetHost();
}

async function drawRemoteDialog() {
  const box = $('remote-dialog');
  if (!box.open) return;
  const pairing = hostPairing(false);
  const status = remoteProblem
    ? el('p', { class: 'remote-status is-off' }, el('span', { class: 'remote-dot' }), remoteProblem)
    : remotePeers
    ? el('p', { class: 'remote-status is-on' }, el('span', { class: 'remote-dot' }), 'Your phone is connected')
    : el('p', { class: 'remote-status' }, el('span', { class: 'remote-dot' }), 'Waiting for your phone…');
  const qr = el('div', { class: 'remote-qr', aria: { label: 'Pairing code' } });
  box.replaceChildren(
    el('div', { class: 'help-head' }, el('h2', { textContent: 'Phone remote' }), iconButton('close', 'Close', () => box.close())),
    el('p', { class: 'remote-lead', textContent: 'Point your iPhone camera at this code and tap the link. Your phone becomes a remote for this screen, on the same Wi-Fi.' }),
    qr,
    status,
    el('p', { class: 'remote-note', textContent: "Scanning opens Safari. To use the Home Screen app, tap Remote there and paste the copied link. Next time, the phone reconnects by itself while this page is open." }),
    el('div', { class: 'dialog-actions' },
      el('button', { type: 'button', class: 'plain-button', textContent: 'Copy link', on: { click() { navigator.clipboard?.writeText(pairLink(pairing)).then(() => toast('Remote link copied.'), () => toast("Couldn't copy. Scan the code instead.")); } } }),
      el('button', { type: 'button', class: 'plain-button is-danger', textContent: 'Turn off remote', on: { async click() { await stopRemoteHost(); box.close(); toast('Remote turned off. Your phone has been unpaired.'); } } })));
  try {
    qr.innerHTML = await qrSvg(pairLink(pairing));
  } catch {
    qr.replaceChildren(el('p', { class: 'remote-note', textContent: "The code couldn't load. Use Copy link instead." }));
  }
}

/** A phone that is not paired yet: paste the computer's remote link here, once. */
function openRemoteConnect() {
  const box = $('remote-dialog');
  const input = el('input', { type: 'text', class: 'remote-link-input', placeholder: 'Paste the remote link', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, aria: { label: 'Remote link' } });
  const message = el('p', { class: 'remote-connect-note', textContent: 'On the computer: More → Phone remote → Copy link. Send it to this phone, then paste it here.' });
  const paste = el('button', {
    type: 'button', class: 'plain-button', textContent: 'Paste',
    on: {
      async click() {
        try {
          input.value = await navigator.clipboard.readText();
          input.focus();
        } catch {
          toast('Press and hold the box, then tap Paste.');
        }
      },
    },
  });
  const connect = el('button', {
    type: 'button', class: 'add-button', textContent: 'Connect',
    on: {
      click() {
        const text = input.value.trim();
        if (!text) {
          message.textContent = 'Paste the link from the computer first.';
          message.classList.add('is-error');
          input.focus();
          return;
        }
        if (!receiveRemotePairing(text)) {
          message.textContent = "That isn't a remote link. On the computer, open More → Phone remote → Copy link.";
          message.classList.add('is-error');
          input.focus();
          return;
        }
        box.close();
      },
    },
  });
  input.addEventListener('keydown', (event) => { if (event.key === 'Enter') connect.click(); });
  box.replaceChildren(
    el('div', { class: 'help-head' }, el('h2', { textContent: 'Connect remote' }), iconButton('close', 'Close', () => box.close())),
    el('p', { class: 'remote-lead', textContent: 'The link is made on the computer you want to control. Paste it once; this app reconnects by itself next time.' }),
    el('div', { class: 'remote-link-row' }, input, paste),
    message,
    el('div', { class: 'dialog-actions' },
      el('button', { type: 'button', class: 'plain-button', on: { click: () => box.close() } }, 'Cancel'),
      connect));
  openDialog(box);
  input.focus();
}

async function openRemoteDialog() {
  // A phone that's already a remote opens its controls instead.
  if (controllerPairing()) {
    openRemoteScreen();
    return;
  }
  // A phone pairs as the controller; it should never start hosting a remote.
  if (onPhoneScreen()) {
    openRemoteConnect();
    return;
  }
  hostPairing(true);
  openDialog($('remote-dialog'));
  drawRemoteDialog();
  startRemoteHost();
}

$('remote-button').addEventListener('click', openRemoteDialog);
$('remote-dialog').addEventListener('click', (event) => { if (event.target === $('remote-dialog')) $('remote-dialog').close(); });
if (hostPairing(false)) startRemoteHost();

/* ---------- Phone remote: the phone doing the controlling ---------- */

let remoteLink = null;
let remoteView = { state: null, connected: false, sheet: null, everConnected: false };
let remoteVolumeSend = 0;
let remoteWait = null;

function remoteSend(cmd) {
  remoteLink?.sendCommand(cmd);
}

async function openRemoteScreen() {
  const pairing = controllerPairing();
  if (!pairing) return;
  closePopovers();
  $('remote-screen').hidden = false;
  document.body.classList.add('remote-open');
  drawRemoteScreen();
  loadGuide().then(() => drawRemoteScreen());
  if (remoteLink) return;
  clearTimeout(remoteWait);
  remoteWait = setTimeout(() => { remoteView.waited = true; drawRemoteScreen(); }, 15000);
  await ensureRemoteLink();
}

/** The phone's link to the laptop. It's kept up whenever MULTIGRID is open on a paired phone,
    so a stream sent from the laptop arrives even when the remote screen isn't showing. */
let remoteLinking = null;
function ensureRemoteLink() {
  const pairing = controllerPairing();
  if (!pairing || remoteLink) return Promise.resolve();
  remoteLinking ??= linkRemote(pairing).finally(() => { remoteLinking = null; });
  return remoteLinking;
}

async function linkRemote(pairing) {
  try {
    remoteLink = await connect(pairing, {
      onSent: receiveSentStream,
      onState(state) {
        if (!state || state.v !== 1 || !Array.isArray(state.tiles)) return;
        if (state.notice?.id && remoteNotices.has(state.notice.id)) {
          remoteNotices.get(state.notice.id)(state.notice);
          remoteNotices.delete(state.notice.id);
        }
        remoteView.state = state;
        remoteView.connected = true;
        remoteView.everConnected = true;
        drawRemoteScreen();
      },
      onPeers(count, change) {
        remoteView.connected = count > 0;
        if (change === 'join') remoteSend({ type: 'hello' });
        drawRemoteScreen();
      },
    });
  } catch {
    remoteView.failed = true;
    drawRemoteScreen();
  }
}

/* A stream sent from the laptop: a card, and nothing plays until it's tapped. */
function receiveSentStream(payload) {
  if (!payload || payload.v !== 1 || typeof payload.input !== 'string' || payload.input.length > 4000 || !parseSource(payload.input).ok) return;
  const name = typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim().slice(0, 200) : 'A stream';
  document.querySelector('.sent-card')?.remove();
  const card = el('div', { class: 'sent-card', role: 'dialog', aria: { label: `${name} from your computer` } },
    el('span', { class: 'sent-icon' }, icon('phone', 18)),
    el('span', { class: 'sent-text' }, el('small', { textContent: 'From your computer' }), el('b', { textContent: name, title: name })),
    el('button', {
      type: 'button',
      class: 'sent-watch',
      on: {
        click() {
          card.remove();
          // Pick up at the same minute: the place goes in first, so the player starts there.
          const place = payload.place;
          if (place && typeof place.key === 'string' && place.key.length < 4100 && Number.isFinite(place.at) && Number.isFinite(place.length)) {
            notePlace(place.key, place.at, place.length, { input: payload.input, name, from: '' });
          }
          if (!$('remote-screen').hidden) closeRemoteScreen();
          addStream(payload.input);
          if (typeof payload.tileId === 'string') remoteSend({ type: 'watchingOnPhone', id: payload.tileId });
        },
      },
    }, icon('play', 14), el('span', { textContent: 'Watch here' })),
    iconButton('close', 'Dismiss', () => card.remove()));
  document.body.append(card);
}

function closeRemoteScreen() {
  $('remote-screen').hidden = true;
  document.body.classList.remove('remote-open');
}

function remoteSwitch(label, on, onClick) {
  return el('button', { type: 'button', class: `mixer-one${on ? ' is-on' : ''}`, aria: { pressed: String(on) }, on: { click: onClick } },
    el('span', { class: 'mixer-one-track', aria: { hidden: 'true' } }), el('span', { textContent: label }));
}

function remoteTileCard(tile) {
  const source = parseSource(tile.input);
  const volume = tile.canVolume ? el('input', {
    class: 'rm-volume',
    type: 'range',
    min: '0',
    max: '100',
    step: '1',
    value: String(tile.muted ? 0 : tile.volume),
    aria: { label: `${tile.label} volume` },
    on: {
      input(event) {
        const value = Number(event.currentTarget.value);
        tile.volume = value;
        if (Date.now() - remoteVolumeSend > 90) { remoteVolumeSend = Date.now(); remoteSend({ type: 'volume', id: tile.id, value }); }
      },
      change(event) { remoteSend({ type: 'volume', id: tile.id, value: Number(event.currentTarget.value) }); },
    },
  }) : null;
  const action = (name, label, cls, onClick) => {
    const button = iconButton(name, label, onClick);
    button.classList.add('rm-action');
    if (cls) button.classList.add(cls);
    return button;
  };
  return el('li', { class: `rm-tile${tile.big ? ' is-big' : ''}` },
    el('div', { class: 'rm-tile-top' },
      favoriteArt({ name: tile.label, input: tile.input, group: '' }, source),
      el('div', { class: 'rm-tile-text' },
        el('b', { textContent: tile.label }),
        el('small', { textContent: tile.canMute ? (tile.muted ? 'Muted' : `Sound on · ${tile.volume}%`) : 'Sound controlled on the TV' })),
      tile.canPause ? action(tile.paused ? 'play' : 'pause', tile.paused ? 'Play' : 'Pause', '', () => remoteSend({ type: 'pause', id: tile.id, value: !tile.paused })) : null,
      tile.canMute ? action(tile.muted ? 'muted' : 'sound', tile.muted ? 'Unmute' : 'Mute', tile.muted ? '' : 'is-on', () => remoteSend({ type: 'mute', id: tile.id, value: !tile.muted })) : null),
    volume,
    el('div', { class: 'rm-tile-actions' },
      el('button', { type: 'button', class: `rm-pill${tile.primary ? ' is-on' : ''}`, aria: { pressed: String(Boolean(tile.primary)) }, on: { click: () => remoteSend({ type: 'primary', id: tile.id, value: !tile.primary }) } }, icon('crown'), tile.primary ? 'Primary' : 'Make primary'),
      el('button', { type: 'button', class: `rm-pill${tile.big ? ' is-on' : ''}`, on: { click: () => remoteSend({ type: 'big', id: tile.id, value: !tile.big }) } }, icon(tile.big ? 'collapse' : 'expand'), tile.big ? 'Back to grid' : 'Make big'),
      tile.pipSwap ? el('button', { type: 'button', class: 'rm-pill', on: { click: () => remoteSend({ type: 'swapPip', id: tile.id }) } }, icon('pip'), 'Swap screens') : null,
      el('button', { type: 'button', class: `rm-pill${tile.cinema ? ' is-on' : ''}`, aria: { pressed: String(Boolean(tile.cinema)) }, on: { click: () => remoteSend({ type: 'cinema', id: tile.id, value: !tile.cinema }) } }, icon('film'), tile.cinema ? 'Cinema on' : 'Cinema'),
      tile.surfable ? el('span', { class: 'rm-surf-pair' },
        el('button', { type: 'button', class: 'rm-pill', on: { click: () => remoteSend({ type: 'surf', id: tile.id, step: -1 }) } }, icon('back'), 'Prev channel'),
        el('button', { type: 'button', class: 'rm-pill', on: { click: () => remoteSend({ type: 'surf', id: tile.id, step: 1 }) } }, icon('next'), 'Next channel')) : null,
      el('button', { type: 'button', class: 'rm-pill', on: { click() { remoteSend({ type: 'reload', id: tile.id }); toast(`Reloading ${tile.label}.`); } } }, icon('reload'), 'Reload'),
      el('button', { type: 'button', class: 'rm-pill', on: { click: () => openRemoteSheet({ mode: 'replace', id: tile.id, label: tile.label }) } }, icon('replace'), 'Replace'),
      el('button', { type: 'button', class: 'rm-pill is-danger', on: { click: () => remoteSend({ type: 'remove', id: tile.id }) } }, icon('trash'), 'Remove')));
}

/** The screen's TV guide for tonight: now/next on its favorite channels, with Watch. */
async function openRemoteGuide() {
  if (!remoteView.state) return;
  const state = remoteView.state;
  remoteView.sheet?.remove();
  const close = () => { remoteView.sheet?.remove(); remoteView.sheet = null; drawRemoteScreen(); };
  const list = el('div', { class: 'rm-sheet-list' }, el('div', { class: 'matches-loading' }, ...Array.from({ length: 4 }, () => el('span', { class: 'skeleton' }))));
  const sheet = el('div', { class: 'rm-sheet' },
    el('div', { class: 'rm-sheet-head' },
      el('h3', { textContent: 'Guide' }),
      el('button', { type: 'button', class: 'rm-close', on: { click: close } }, 'Close')),
    el('p', { class: 'rm-guide-lead', textContent: 'On now on this screen’s TV channels.' }),
    list);
  remoteView.sheet = sheet;
  drawRemoteScreen();
  try {
    const rows = await guideRowsNow({ favorites: state.favorites });
    if (remoteView.sheet !== sheet) return;
    if (!rows.length) {
      list.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: 'No guide shows right now.' }));
      return;
    }
    const rowsUi = rows.map((row) => {
      const text = el('span', { class: 'rm-guide-text' },
        el('b', { textContent: row.title }),
        el('small', { textContent: `${row.name} · until ${clock(row.end)}` }),
        row.next ? el('small', { textContent: `Next: ${row.next.title}` }) : null);
      const watch = el('button', {
        type: 'button', class: 'rm-guide-watch',
        on: { click() {
          remoteSend({ type: 'add', input: row.input });
          close();
          toast(`${row.name} added on the screen.`);
        } },
      }, icon('play', 14), 'Watch');
      return el('li', { class: 'rm-guide-row' }, text, watch);
    });
    list.replaceChildren(el('ul', { class: 'rm-guide-list' }, ...rowsUi));
  } catch {
    if (remoteView.sheet === sheet) list.replaceChildren(el('p', { class: 'match-quiet is-empty', textContent: 'The guide didn’t load.' }));
  }
}

/** The screen's layouts as small pictures, swiped sideways; the current one is highlighted. */
function remoteLayouts(state) {
  const current = state.layout;
  const pick = (preset) => {
    if (preset.id === current) return;
    const batch = `layout-${Date.now().toString(36)}`;
    remoteNotices.set(batch, (notice) => { if (notice.text) toast(notice.text); });
    setTimeout(() => remoteNotices.delete(batch), 15000);
    remoteSend({ type: 'layout', id: preset.id, batch });
    state.layout = preset.id; // Shown straight away; the screen's answer confirms it.
    drawRemoteScreen();
  };
  const options = (state.liveRoom ? LIVE_ROOM_LAYOUTS : PRESETS.filter((preset) => !preset.liveOnly)).map((preset) => el('button', {
    type: 'button',
    class: `rm-layout${preset.id === current ? ' is-current' : ''}`,
    aria: { pressed: String(preset.id === current) },
    on: { click: () => pick(preset) },
  }, layoutDiagram(presetDiagram(presetById(preset.id)), 46, 28), el('span', { textContent: preset.label || preset.name })));
  if (current === 'custom') {
    options.unshift(el('span', { class: 'rm-layout is-current is-custom', aria: { pressed: 'true' } },
      el('span', { class: 'rm-layout-custom', textContent: 'Custom' }), el('span', { textContent: 'Set on screen' })));
  }
  const row = el('div', { class: 'rm-layouts' }, ...options);
  requestAnimationFrame(() => row.querySelector('.is-current')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
  return el('section', { class: 'rm-section' }, el('h3', { class: 'rm-label', textContent: 'Layout' }), row);
}

/** The screen's main transport: the big stream, else the primary, else the first pausable one. */
function remoteTransport(state) {
  const tiles = state.tiles ?? [];
  if (!tiles.length) return null;
  const focus = tiles.find((tile) => tile.big && tile.canPause)
    ?? tiles.find((tile) => tile.primary && tile.canPause)
    ?? tiles.find((tile) => tile.canPause)
    ?? tiles.find((tile) => tile.big)
    ?? tiles.find((tile) => tile.primary)
    ?? tiles[0];
  if (!focus) return null;
  const canPause = Boolean(focus.canPause);
  const button = el('button', {
    type: 'button',
    class: 'rm-transport-play',
    disabled: !canPause,
    title: canPause ? (focus.paused ? `Play ${focus.label}` : `Pause ${focus.label}`) : `${focus.label} can't pause`,
    aria: { label: canPause ? (focus.paused ? `Play ${focus.label}` : `Pause ${focus.label}`) : `${focus.label} can't pause` },
    on: {
      click() {
        if (!canPause) return;
        remoteSend({ type: 'pause', id: focus.id, value: !focus.paused });
        focus.paused = !focus.paused;
        drawRemoteScreen();
      },
    },
  }, icon(focus.paused ? 'play' : 'pause', 24));
  return el('div', { class: 'rm-transport' },
    button,
    el('div', { class: 'rm-transport-text' },
      el('b', { textContent: focus.label, title: focus.label }),
      el('small', { textContent: canPause ? (focus.paused ? 'Paused · tap play' : 'Playing · tap pause') : 'This stream can’t pause' })));
}

function drawRemoteScreen() {
  const screen = $('remote-screen');
  if (screen.hidden) return;
  const { state, connected, everConnected } = remoteView;
  const status = connected && state
    ? el('span', { class: 'remote-status is-on' }, el('span', { class: 'remote-dot' }), 'Connected to your screen')
    : remoteView.failed
      ? el('span', { class: 'remote-status is-off' }, el('span', { class: 'remote-dot' }), "Couldn't start the remote")
      : everConnected || remoteView.waited
        ? el('span', { class: 'remote-status is-off' }, el('span', { class: 'remote-dot' }), 'Screen not found. Open MULTIGRID on it')
        : el('span', { class: 'remote-status' }, el('span', { class: 'remote-dot' }), 'Looking for your screen…');
  const tiles = state?.tiles ?? [];
  const body = connected && state ? [
    remoteTransport(state),
    el('div', { class: 'rm-switches' },
      remoteSwitch('One sound', state.oneSound, () => remoteSend({ type: 'oneSound', value: !state.oneSound })),
      remoteSwitch('Ticker', state.ticker, () => remoteSend({ type: 'ticker', value: !state.ticker }))),
    remoteLayouts(state),
    tiles.length ? el('ul', { class: 'rm-tiles' }, ...tiles.map(remoteTileCard)) : el('p', { class: 'match-quiet is-empty', textContent: 'Nothing is playing on the screen.' }),
  ] : [el('div', { class: 'matches-loading' }, ...Array.from({ length: 3 }, () => el('span', { class: 'skeleton' })))];
  screen.replaceChildren(...[
    el('header', { class: 'rm-head' },
      el('div', {}, el('h2', { textContent: 'Remote' }), status),
      connected && state ? el('div', { class: 'rm-head-actions' },
        el('button', { type: 'button', class: 'plain-button rm-guide-button', on: { click: openRemoteGuide } }, 'Guide'),
        el('button', { type: 'button', class: 'rm-close', on: { click: closeRemoteScreen } }, 'Done')) : el('button', { type: 'button', class: 'rm-close', on: { click: closeRemoteScreen } }, 'Done')),
    el('div', { class: 'rm-body' }, ...body),
    connected && state ? el('footer', { class: 'rm-foot' },
      el('button', { type: 'button', class: 'add-button rm-add', disabled: state.full, on: { click: () => openRemoteSheet({ mode: 'add' }) } }, icon('plus'), state.full ? 'The grid is full' : 'Add stream'),
      el('button', { type: 'button', class: 'rm-unpair', on: { click() { remoteLink?.leave(); remoteLink = null; forgetController(); remoteView = { state: null, connected: false, sheet: null, everConnected: false }; closeRemoteScreen(); toast('This phone is no longer a remote.'); } } }, 'Unpair')) : null,
  ].filter(Boolean));
  if (remoteView.sheet) screen.append(remoteView.sheet);
}

/** One part-watched item from the screen, used on the remote and in its Add stream sheet. */
function remoteContinueCard(item, state, choose) {
  const source = parseSource(item.input);
  const favorite = state.favorites.find((fav) => fav.input === item.input);
  const art = favoriteArt({
    name: favorite?.name ?? item.name,
    input: item.input,
    group: favorite?.group ?? '',
    logo: item.logo || '',
    poster: item.poster || '',
  }, source);
  const percent = Math.min(100, Math.max(2, (item.at / item.length) * 100));
  const sub = item.from && item.from !== item.name
    ? item.from
    : item.page
      ? 'Saved episode'
      : source.kind === 'audio'
        ? 'Podcast'
        : source.kind === 'file'
          ? 'Local file'
          : 'Continue';
  return el('li', { class: 'cwcard' },
    el('button', {
      type: 'button', class: 'cw-main', title: item.name,
      on: { click: () => choose(item.input, item.page) },
    },
    el('span', { class: 'cw-art' }, art, el('span', { class: 'cw-bar' }, el('span', { style: `width:${percent.toFixed(1)}%` }))),
    el('span', { class: 'cw-text' },
      el('b', { class: 'cw-name', textContent: item.name }),
      el('small', { class: 'cw-sub', textContent: sub }),
      el('small', { class: 'cw-left', textContent: timeLeft(item.length - item.at) }))));
}

function remoteContinueSection(state, choose, { sheet = false, limit = 10 } = {}) {
  const items = (state.continue ?? []).slice(0, limit);
  const heading = sheet ? 'h4' : 'h3';
  const headingClass = sheet ? 'match-day' : 'rm-label';
  if (!items.length) {
    return el('section', { class: sheet ? 'rm-continue is-empty' : 'rm-section rm-continue is-empty' },
      el(heading, { class: headingClass, textContent: 'Continue watching' }),
      el('p', { class: 'match-quiet is-empty', textContent: Array.isArray(state.continue) ? 'Nothing part-watched on the screen.' : 'Reload the screen once to show Continue watching here.' }));
  }
  return el('section', { class: sheet ? 'rm-continue' : 'rm-section rm-continue' },
    el(heading, { class: headingClass, textContent: 'Continue watching' }),
    el('ul', { class: 'cw-row' }, ...items.map((item) => remoteContinueCard(item, state, choose))));
}

/** Add or replace: a paste box and the laptop's favorites. */
function openRemoteSheet(target) {
  const state = remoteView.state;
  if (!state) return;
  const close = () => { remoteView.sheet?.remove(); remoteView.sheet = null; };
  const choose = (input, page = '') => {
    remoteSend(target.mode === 'replace'
      ? { type: 'replace', id: target.id, input }
      : { type: 'add', input, ...(page ? { page } : {}) });
    close();
    toast(target.mode === 'replace' ? 'Replaced on the screen.' : 'Added on the screen.');
  };
  const paste = el('textarea', { rows: 2, placeholder: 'Paste a link or iframe code', autocapitalize: 'off', spellcheck: false });
  const message = el('p', { class: 'rm-message' });
  paste.addEventListener('input', () => {
    const value = paste.value.trim();
    const source = value ? parseSource(value) : null;
    message.textContent = !value ? '' : source.ok ? source.label : source.error;
    message.classList.toggle('is-error', Boolean(source && !source.ok));
  });
  let folder = '';
  const list = el('ul', { class: 'addp-grid' });
  const folders = [...new Set(state.favorites.map((item) => item.group).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const pills = folders.length ? el('div', { class: 'matches-tabs addp-pills' }) : null;
  const fill = () => {
    pills?.replaceChildren(...['', ...folders].map((name) => el('button', {
      type: 'button', class: `matches-tab${folder === name ? ' is-on' : ''}`, textContent: name || 'All', on: { click() { folder = name; fill(); } },
    })));
    const items = state.favorites.filter((item) => !folder || item.group === folder).sort(byName);
    list.replaceChildren(...items.map((item) => el('li', { class: 'fcard' }, el('button', { type: 'button', class: 'fcard-main', on: { click: () => choose(item.input) } },
      favoriteArt(item, parseSource(item.input)),
      el('span', { class: 'fcard-text' }, el('b', { textContent: item.name }))))));
  };
  fill();
  // This phone's own favorites that the screen doesn't have yet.
  const onScreen = new Set(state.favorites.map((item) => item.input));
  const mine = transferableFavorites().items;
  const missing = mine.filter((item) => !onScreen.has(item.input));
  const copy = target.mode === 'add' && mine.length ? el('button', {
    type: 'button',
    class: `rm-copy${missing.length ? '' : ' is-done'}`,
    disabled: !missing.length,
    on: {
      click() {
        close();
        copyFavoritesToScreen(missing.map(({ input, name, group }) => ({ input, name, group })));
      },
    },
  }, icon(missing.length ? 'upload' : 'update'), missing.length
    ? `Copy my ${missing.length} favorite${missing.length === 1 ? '' : 's'} to this screen`
    : 'All your favorites are on this screen') : null;
  remoteView.sheet = el('div', { class: 'rm-sheet' },
    el('div', { class: 'rm-sheet-head' },
      el('h3', { textContent: target.mode === 'replace' ? `Replace ${target.label}` : 'Add stream' }),
      el('button', { type: 'button', class: 'rm-close', on: { click: close } }, 'Cancel')),
    el('div', { class: 'rm-paste' }, paste, el('button', {
      type: 'button',
      class: 'add-button',
      on: { click() { const source = parseSource(paste.value.trim()); if (source.ok) choose(source.input); else { message.textContent = source.error || 'Paste a link first.'; message.classList.add('is-error'); } } },
    }, target.mode === 'replace' ? 'Replace' : 'Add')),
    message,
    remoteContinueSection(state, choose, { sheet: true }),
    copy,
    state.favorites.length ? el('h4', { class: 'match-day', textContent: 'Favorites' }) : null,
    pills,
    el('div', { class: 'rm-sheet-list' }, list));
  drawRemoteScreen();
}

/** Sends favorites 20 at a time and waits for the screen to confirm each batch. */
const remoteNotices = new Map();
async function copyFavoritesToScreen(items) {
  const batches = [];
  for (let i = 0; i < items.length; i += 20) batches.push(items.slice(i, i + 20));
  let added = 0;
  toast(`Copying ${items.length} favorite${items.length === 1 ? '' : 's'} to the screen…`);
  for (const [index, batch] of batches.entries()) {
    const id = `${Date.now()}-${index}`;
    const answer = new Promise((resolve) => {
      remoteNotices.set(id, resolve);
      setTimeout(() => { if (remoteNotices.delete(id)) resolve({ timedOut: true }); }, 12000);
    });
    remoteSend({ type: 'favorites', items: batch, batch: id, last: index === batches.length - 1, total: items.length });
    const result = await answer;
    if (result.timedOut) { toast("The screen didn't answer, so nothing more was copied. Check it's still open and try again."); return; }
    if (result.problem) { toast(`The screen couldn't add them: ${result.problem}.`); return; }
    added += result.added;
  }
  toast(added ? `Copied ${added} favorite${added === 1 ? '' : 's'} to the screen.` : 'Those favorites were already on the screen.');
}

/** A pairing link opened on the phone, or pasted into Add stream. */
function receiveRemotePairing(text = location.hash) {
  const pairing = pairingFromText(text);
  if (!pairing) return false;
  if (text === location.hash) history.replaceState(null, '', location.pathname + location.search);
  saveController(pairing);
  remoteLink?.leave();
  remoteLink = null;
  remoteView = { state: null, connected: false, sheet: null, everConnected: false };
  toast('This phone is now a remote for that screen.');
  openRemoteScreen();
  return true;
}
window.addEventListener('hashchange', () => receiveRemotePairing());
receiveRemotePairing();
// A paired phone stays linked while MULTIGRID is open, so streams sent from the laptop arrive.
if (controllerPairing()) ensureRemoteLink();
