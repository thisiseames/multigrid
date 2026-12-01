// The Reels choices the phone remote offers while the laptop's Vertical Room is open.
// Pure so the order, labels and duplicate rules can be tested without a browser.

export const FOLLOWING_REEL = 'tiktokfeed:following';
export const SHORTS_REEL = 'shorts:feed';
export const BLUESKY_REEL = 'bluesky:trending';

/**
 * TikTok Following, SHORTS, Bluesky, then saved Reels. A feed appears once, by input.
 * The caller decides whether TikTok/Shorts are ready; this only keeps the order and flags.
 */
export function reelChoices({ following = false, shorts = false, bluesky = true, saved = [] } = {}) {
  const out = [];
  const add = (input, name, reels = false) => {
    if (!input || !name || out.some((choice) => choice.input === input)) return;
    out.push({ input, name, ...(reels ? { reels: true } : {}) });
  };
  if (following) add(FOLLOWING_REEL, 'TikTok Following');
  if (shorts) add(SHORTS_REEL, 'SHORTS');
  if (bluesky) add(BLUESKY_REEL, 'Bluesky');
  for (const item of Array.isArray(saved) ? saved : []) add(item?.input, item?.name, true);
  return out;
}
