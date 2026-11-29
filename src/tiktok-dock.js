// TikTok favourites dock: the accounts you star in the TikTok menu, in the order you starred (or dragged) them.
// Stored in the browser; synced with TikTok follows (the "Sync YouTube and TikTok follows" setting).
// Plan and hand-off notes: notes/plans/tiktok-dock.md.

export const DOCK_KEY = 'multigrid.tiktokdock.v1';
const EDITED_KEY = 'multigrid.tiktokdock.edited';
const clean = (name) => String(name || '').trim().replace(/^@/, '');
const same = (a, b) => clean(a).toLocaleLowerCase() === clean(b).toLocaleLowerCase();

/** The docked usernames (no "@"), in order. */
export function readDock(storage = globalThis.localStorage) {
  try {
    const list = JSON.parse(storage?.getItem(DOCK_KEY) || '[]');
    return Array.isArray(list) ? list.map(clean).filter(Boolean) : [];
  } catch { return []; }
}
/** Store the list. `edited` = you starred, unstarred or moved one here (not a list Sync brought in). */
export function writeDock(list, storage = globalThis.localStorage, { edited = false } = {}) {
  const unique = [];
  for (const name of list.map(clean).filter(Boolean)) if (!unique.some((other) => same(other, name))) unique.push(name);
  try {
    storage?.setItem(DOCK_KEY, JSON.stringify(unique));
    if (edited) storage?.setItem(EDITED_KEY, String(Date.now()));
  } catch { /* full: kept for this visit */ }
  return unique;
}

/**
 * What Sync may send: the list, but only from a device that has one — it was starred/moved here, or Sync brought it
 * in. A device that never had a starred row (e.g. one last opened before the row existed) sends nothing, so its empty
 * list can never replace another device's stars (Nov 29: an iPhone wiped the laptop's 10 that way).
 */
export function dockForSync(storage = globalThis.localStorage) {
  const list = readDock(storage);
  let edited = false;
  try { edited = Boolean(storage?.getItem(EDITED_KEY)); } catch { /* not readable */ }
  return edited || list.length ? list : null;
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
