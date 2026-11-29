// TikTok feed cards: the account's known video order, decorated with the covers and titles
// from its public embed. Kept apart from the page so the merge can be tested.

import { shortTikTokCount } from './tiktok-profile.js';

const clean = (value) => String(value ?? '').trim();
const viewsText = (value) => {
  if (value === null || value === undefined || value === '') return '';
  return typeof value === 'number' ? shortTikTokCount(value) : clean(value);
};

/**
 * Build the ordered cards for a TikTok feed.
 *
 * `ids` is the account's existing order. When it is empty, `videos` supplies the order.
 * Every known id is kept even when the embed did not return a cover; videos the embed knows
 * about but the list does not are added at the end, so a refresh never drops a video.
 */
export function tiktokFeedCards(ids = null, videos = [], handle = '') {
  const src = (Array.isArray(videos) ? videos : []).filter((video) => video?.id);
  const byId = new Map();
  for (const video of src) {
    const id = clean(video.id);
    if (id && !byId.has(id)) byId.set(id, video);
  }
  const order = [];
  const seen = new Set();
  const add = (value) => {
    const id = clean(value);
    if (!id || seen.has(id)) return;
    seen.add(id);
    order.push(id);
  };
  for (const id of Array.isArray(ids) ? ids : []) add(id);
  if (!order.length) for (const video of src) add(video.id);
  for (const video of src) add(video.id);

  const owner = clean(handle).replace(/^@/, '');
  return order.map((id) => {
    const data = byId.get(id) || {};
    return {
      id,
      url: clean(data.url) || (owner ? `https://www.tiktok.com/@${owner}/video/${id}` : `https://www.tiktok.com/video/${id}`),
      title: clean(data.title),
      cover: clean(data.cover),
      views: viewsText(data.views),
      likes: Number(data.likes) || 0,
      comments: Number(data.comments) || 0,
      shares: Number(data.shares) || 0,
      createdAt: Number(data.createdAt) || 0,
    };
  });
}
