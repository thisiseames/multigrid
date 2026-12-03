// Home's Shorts & TikTok shelf: which 8 cards to show. Pure helpers; the page supplies the
// already-loaded channel/account data and the player.

import { roundRobinShorts } from './shorts.js';

export const SHELF_CARDS = 8;
export const SHELF_STARRED = 2;

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const handleOf = (account) => clean(account?.handle).replace(/^@/, '');

/** The Shorts tab: round-robin the channels so one cannot fill the shelf, then cap it. */
export function shelfShorts(channels, { limit = SHELF_CARDS } = {}) {
  const cap = Math.max(0, Math.floor(Number(limit) || 0));
  return roundRobinShorts(channels).slice(0, cap).map((item) => ({
    id: String(item.id),
    title: clean(item.title),
    cover: item.cover || '',
    views: clean(item.views),
    url: item.url || `https://www.youtube.com/shorts/${item.id}`,
    channelId: String(item.channel?.id || ''),
    channelName: clean(item.channel?.name) || 'YouTube',
    channelAvatar: item.channel?.avatar || '',
  }));
}

/**
 * The TikTok tab: keep two starred/dock accounts first, then take the next accounts from a
 * rotating cursor so a later Home visit does not show the same first eight. Returns the chosen
 * accounts and the cursor for next time.
 */
export function nextShelfAccounts(accounts, cursor = 0, { limit = SHELF_CARDS, starred = SHELF_STARRED } = {}) {
  const cap = Math.max(0, Math.floor(Number(limit) || 0));
  const seen = new Set();
  const all = (Array.isArray(accounts) ? accounts : [])
    .filter((account) => {
      const handle = handleOf(account).toLocaleLowerCase();
      if (!handle || seen.has(handle)) return false;
      seen.add(handle);
      return true;
    })
    .map((account) => ({ ...account, handle: handleOf(account) }));
  if (!all.length || !cap) return { accounts: [], cursor: 0 };
  const liked = all.filter((account) => account.starred);
  const rest = all.filter((account) => !account.starred);
  const lead = liked.slice(0, Math.min(Math.max(0, Math.floor(Number(starred) || 0)), cap));
  const picked = [...lead];
  let at = rest.length ? ((Math.floor(Number(cursor) || 0) % rest.length) + rest.length) % rest.length : 0;
  const take = Math.max(0, cap - picked.length);
  for (let i = 0; i < take && rest.length; i += 1) {
    picked.push(rest[(at + i) % rest.length]);
  }
  if (rest.length) at = (at + take) % rest.length;
  if (picked.length < cap) {
    for (const account of all) {
      if (picked.length >= cap) break;
      if (!picked.some((item) => item.handle.toLocaleLowerCase() === account.handle.toLocaleLowerCase())) picked.push(account);
    }
  }
  // With no non-starred accounts there is no cursor to advance.
  return { accounts: picked, cursor: rest.length ? at : 0 };
}

/** Each chosen account's newest video, newest first, one card per account. */
export function shelfTikToks(accounts, { limit = SHELF_CARDS } = {}) {
  const cap = Math.max(0, Math.floor(Number(limit) || 0));
  const out = [];
  const seen = new Set();
  for (const account of Array.isArray(accounts) ? accounts : []) {
    const handle = handleOf(account);
    if (!handle) continue;
    const videos = (Array.isArray(account.videos) ? account.videos : [])
      .filter((video) => video?.id && !seen.has(String(video.id)))
      .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    const video = videos[0];
    if (!video) continue;
    seen.add(String(video.id));
    out.push({
      id: String(video.id),
      title: clean(video.title),
      cover: video.cover || '',
      views: clean(video.views),
      createdAt: Number(video.createdAt) || 0,
      url: video.url || `https://www.tiktok.com/@${handle}/video/${video.id}`,
      handle,
      name: clean(account.name) || handle,
      avatar: account.avatar || '',
    });
  }
  return out.sort((a, b) => b.createdAt - a.createdAt).slice(0, cap);
}
