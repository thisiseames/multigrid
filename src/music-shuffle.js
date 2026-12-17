// Music Shuffle helpers: a random order of tracks, keeping the current track first when Shuffle is
// turned on mid-song, and stepping through every track once before starting a fresh order. Pure functions.

/** A random order of 0..length-1 (Fisher-Yates). avoidFirst keeps that index from coming first. */
export function shuffledIndices(length, random = Math.random, avoidFirst = -1) {
  const n = Math.max(0, Math.floor(Number(length) || 0));
  const out = Array.from({ length: n }, (_, index) => index);
  const roll = () => {
    const value = Number(random());
    return Number.isFinite(value) ? value : 0;
  };
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.max(0, Math.min(i, Math.floor(roll() * (i + 1))));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (n > 1 && (avoidFirst === 0 || avoidFirst) && out[0] === avoidFirst) {
    const j = 1 + Math.min(n - 2, Math.floor(roll() * (n - 1)));
    [out[0], out[j]] = [out[j], out[0]];
  }
  return out;
}

/** Shuffle turned on while track `current` plays: it stays first, the rest come in random order. */
export function shuffleAround(current, length, random = Math.random) {
  const n = Math.max(0, Math.floor(Number(length) || 0));
  if (n <= 1) return n === 1 ? [0] : [];
  const at = Math.max(0, Math.min(n - 1, Math.floor(Number(current) || 0)));
  const rest = Array.from({ length: n }, (_, index) => index).filter((index) => index !== at);
  const roll = () => {
    const value = Number(random());
    return Number.isFinite(value) ? value : 0;
  };
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.max(0, Math.min(i, Math.floor(roll() * (i + 1))));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [at, ...rest];
}

/** True when `order` is a permutation of 0..length-1. */
export function validShuffleOrder(order, length) {
  const n = Math.max(0, Math.floor(Number(length) || 0));
  if (!Array.isArray(order) || order.length !== n) return false;
  const seen = new Set();
  for (const value of order) {
    if (!Number.isInteger(value) || value < 0 || value >= n || seen.has(value)) return false;
    seen.add(value);
  }
  return true;
}

/** A saved shuffle state made safe: { order, pos } or null when malformed. */
export function readShuffleState(saved, length) {
  if (!saved || !validShuffleOrder(saved.order, length)) return null;
  const pos = Number(saved.pos);
  if (!Number.isInteger(pos) || pos < 0 || pos >= Number(length)) return null;
  return { order: saved.order.slice(), pos };
}

/**
 * The next or previous song in a shuffled collection. Forward from the last song starts a fresh
 * shuffled order of every track (never starting on the song that just played). Previous stops at
 * the start of the order (null).
 */
export function nextShuffleStep(state, length, delta, random = Math.random) {
  const n = Math.max(0, Math.floor(Number(length) || 0));
  const kept = readShuffleState(state, n);
  if (!kept || n <= 1) return null;
  if (delta > 0) {
    if (kept.pos + 1 < n) {
      const pos = kept.pos + 1;
      return { order: kept.order, pos, index: kept.order[pos] };
    }
    const order = shuffledIndices(n, random, kept.order[kept.pos]);
    return { order, pos: 0, index: order[0] };
  }
  if (delta < 0 && kept.pos > 0) {
    const pos = kept.pos - 1;
    return { order: kept.order, pos, index: kept.order[pos] };
  }
  return null;
}
