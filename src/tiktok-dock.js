// TikTok favourites dock: the accounts you star in the TikTok menu, in the order you starred (or dragged) them.
// Stored in the browser; synced with TikTok follows (the "Sync YouTube and TikTok follows" setting).
// Plan and hand-off notes: notes/plans/tiktok-dock.md.

export const DOCK_KEY = 'multigrid.tiktokdock.v1';
const clean = (name) => String(name || '').trim().replace(/^@/, '');
const same = (a, b) => clean(a).toLocaleLowerCase() === clean(b).toLocaleLowerCase();

/** The docked usernames (no "@"), in order. */
export function readDock(storage = globalThis.localStorage) {
  try {
    const list = JSON.parse(storage?.getItem(DOCK_KEY) || '[]');
    return Array.isArray(list) ? list.map(clean).filter(Boolean) : [];
  } catch { return []; }
}
export function writeDock(list, storage = globalThis.localStorage) {
  const unique = [];
  for (const name of list.map(clean).filter(Boolean)) if (!unique.some((other) => same(other, name))) unique.push(name);
  try { storage?.setItem(DOCK_KEY, JSON.stringify(unique)); } catch { /* full: kept for this visit */ }
  return unique;
}

export const isDocked = (list, name) => list.some((other) => same(other, name));
/** Star or unstar: a new account goes to the end; a docked one leaves. */
export const toggleDock = (list, name) => (isDocked(list, name) ? list.filter((other) => !same(other, name)) : [...list, clean(name)]);
/** Move the account at `from` to `to` (drag to reorder). */
export function moveDock(list, from, to) {
  if (from === to || from < 0 || from >= list.length) return list;
  const out = [...list];
  const [item] = out.splice(from, 1);
  out.splice(Math.max(0, Math.min(to, out.length)), 0, item);
  return out;
}
