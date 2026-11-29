// TikTok Following: one feed of all your accounts, newest first, one account at a time — every account's newest
// video (sorted by when it was posted), then every account's second-newest, and so on. Here without the page so it
// can be tested. Plan and hand-off notes: notes/plans/tiktok-following.md.

export const FOLLOWING_INPUT = 'tiktokfeed:following';
export const RECENT_DAYS = 14;
const DAY = 86400;

/** Seconds since 1970 from a TikTok video id (its top 32 bits), for ids saved without a time. */
export const postedAt = (id) => {
  try { return Number(BigInt(String(id)) >> 32n) || 0; } catch { return 0; }
};

/**
 * The feed. `accounts` = [{ handle, videos: [{ id, createdAt?, … }], starred? }]. Round 1 takes each account's newest
 * video if it was posted in the last `recentDays` days (an account with nothing that new starts in round 2), sorted
 * newest first (starred accounts count as a day newer). Each later round takes the next video of every account.
 * The same account never plays twice in a row. Each card is the video plus its `handle`.
 */
export function followingOrder(accounts, { now = Date.now() / 1000, recentDays = RECENT_DAYS, seen = null } = {}) {
  // Videos you've watched come after all the ones you haven't, each part in the same order.
  if (seen?.size) {
    const part = (watched) => followingOrder((accounts || []).map((account) => ({
      ...account,
      videos: (account?.videos || []).filter((video) => seen.has(String(video?.id)) === watched),
    })), { now, recentDays });
    const fresh = part(false);
    const old = part(true);
    if (fresh.length && old.length && fresh[fresh.length - 1].handle === old[0].handle && old.length > 1) [old[0], old[1]] = [old[1], old[0]];
    return [...fresh, ...old];
  }
  const lists = (accounts || []).map((account) => {
    const handle = String(account?.handle || '').replace(/^@/, '');
    const seen = new Set();
    const videos = (account?.videos || [])
      .filter((video) => video?.id && !seen.has(video.id) && seen.add(video.id))
      .map((video) => ({ ...video, handle, createdAt: Number(video.createdAt) || postedAt(video.id) }))
      .sort((a, b) => b.createdAt - a.createdAt);
    const fresh = videos[0] && now - videos[0].createdAt <= recentDays * DAY;
    return { handle, starred: Boolean(account?.starred), videos, offset: fresh ? 0 : 1 };
  }).filter((list) => list.handle && list.videos.length);
  const rounds = Math.max(0, ...lists.map((list) => list.videos.length + list.offset));
  const out = [];
  for (let round = 0; round < rounds; round += 1) {
    const cards = lists
      .map((list) => ({ list, video: list.videos[round - list.offset] }))
      .filter(({ video }) => video)
      // Starred (dock) accounts count as a day newer, so they lead among videos from about the same time.
      .sort((a, b) => (b.video.createdAt + (b.list.starred ? DAY : 0)) - (a.video.createdAt + (a.list.starred ? DAY : 0)))
      .map(({ video }) => video);
    // Where one round meets the next, don't let the same account play twice in a row.
    if (out.length && cards.length > 1 && cards[0].handle === out[out.length - 1].handle) [cards[0], cards[1]] = [cards[1], cards[0]];
    out.push(...cards);
  }
  return out;
}

/**
 * The feed after more accounts have answered: what's already there stays exactly where it is (so nothing moves
 * above the video you're on); the new order's other cards follow, in order.
 */
export function growFollowing(current, next) {
  const have = new Set((current || []).map((card) => card.id));
  const out = [...(current || [])];
  for (const card of next || []) {
    if (have.has(card.id)) continue;
    // Still no account twice in a row where the old feed meets the new cards.
    if (out.length && out[out.length - 1].handle === card.handle) {
      const later = (next || []).find((other) => !have.has(other.id) && other.handle !== card.handle && !out.includes(other));
      if (later) { out.push(later); have.add(later.id); }
    }
    out.push(card);
    have.add(card.id);
  }
  return out;
}

// The accounts to read, best first: [{ handle, starred }]. The page supplies them (the TikTok menu's accounts).
let accountsOf = () => [];
export const setFollowingAccounts = (fn) => { accountsOf = typeof fn === 'function' ? fn : () => []; };
export const followingAccounts = () => { try { return accountsOf() || []; } catch { return []; } };

// Watched TikToks (synced): { id: when }. The newest 1,000 are kept.
export const SEEN_KEY = 'multigrid.tiktokseen.v1';
export const SEEN_MAX = 1000;
const seenStore = (storage = globalThis.localStorage) => { try { return JSON.parse(storage?.getItem(SEEN_KEY) || '{}') || {}; } catch { return {}; } };
export const readSeen = (storage) => new Set(Object.keys(seenStore(storage)));
/** Keeps the newest SEEN_MAX watched ids. */
export function trimSeen(map) {
  return Object.fromEntries(Object.entries(map || {}).filter(([id, at]) => /^\d{15,25}$/.test(id) && Number.isFinite(at)).sort((a, b) => b[1] - a[1]).slice(0, SEEN_MAX));
}
export function writeSeen(map, storage = globalThis.localStorage) {
  try { storage?.setItem(SEEN_KEY, JSON.stringify(trimSeen(map))); } catch { /* full: kept for this visit */ }
}
export function markSeen(id, { storage = globalThis.localStorage, now = Date.now() } = {}) {
  const key = String(id || '');
  if (!/^\d{15,25}$/.test(key)) return;
  const map = seenStore(storage);
  if (map[key]) return;
  map[key] = now;
  writeSeen(map, storage);
  globalThis.dispatchEvent?.(new CustomEvent('multigrid:tiktokseen'));
}
/** Another device's watched list joined with this one's. */
export const mergeSeen = (mine, theirs) => trimSeen({ ...(theirs || {}), ...(mine || {}) });
export const seenMap = (storage) => seenStore(storage);

/* Lives in Following (notes/plans/following-lives.md): which accounts to check for a live, and the live list. */
export const WATCH_COUNT_KEY = 'multigrid.tiktokwatchcount.v1';
const lower = (name) => String(name || '').replace(/^@/, '').trim().toLocaleLowerCase();
export function watchCounts(storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(WATCH_COUNT_KEY) || '{}') || {}; } catch { return {}; }
}
/** One more watched video from this account (ranks "the accounts you watch most"). */
export function noteWatched(handle, storage = globalThis.localStorage) {
  const key = lower(handle);
  if (!key) return;
  const counts = watchCounts(storage);
  counts[key] = (Number(counts[key]) || 0) + 1;
  try { storage?.setItem(WATCH_COUNT_KEY, JSON.stringify(counts)); } catch { /* not kept */ }
}

/** Accounts to check, once each: starred, then the Live folder, then the most watched; at most `max`. */
export function liveCandidates({ starred = [], liveFolder = [], counts = {}, mostWatched = 15, max = 25 } = {}) {
  const out = [];
  const add = (name) => { const key = lower(name); if (key && !out.includes(key) && out.length < max) out.push(key); };
  starred.forEach(add);
  liveFolder.forEach(add);
  Object.entries(counts || {}).sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0)).slice(0, mostWatched).forEach(([name]) => add(name));
  return out;
}

/** The checked accounts' answers → the LIVE cards, most viewers first: [{ id, live, handle, title, viewers, cover }]. */
export function liveCardsFrom(replies) {
  return Object.entries(replies || {})
    .filter(([, reply]) => reply?.live)
    .map(([handle, reply]) => ({
      id: `live:${lower(handle)}`,
      live: true,
      handle: String(reply.username || handle).replace(/^@/, ''),
      title: String(reply.title || ''),
      viewers: Number(reply.viewers) || 0,
      cover: String(reply.avatar || reply.cover || ''),
    }))
    .sort((a, b) => b.viewers - a.viewers);
}

let lives = [];
export const followingLives = () => lives;
export function setFollowingLives(list) {
  lives = Array.isArray(list) ? list : [];
  globalThis.dispatchEvent?.(new CustomEvent('multigrid:followinglives'));
}
