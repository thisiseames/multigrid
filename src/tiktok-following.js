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
export function followingOrder(accounts, { now = Date.now() / 1000, recentDays = RECENT_DAYS } = {}) {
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
