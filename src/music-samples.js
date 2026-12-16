// Samples (Music artist pages): 30-second clips of an artist's official music videos in a full-screen
// vertical overlay. These are the pure pieces: which sample is next, how far through its 30 seconds it is,
// and what a swipe, wheel or key means. The player and overlay live in app.js.

export const SAMPLE_SECONDS = 30;
export const SAMPLE_SWIPE_PX = 44;
export const SAMPLE_WHEEL_MS = 450;

/** A valid sample index for a list of `total` videos (always within 0 … total-1; 0 when empty). */
export function sampleAt(index, total) {
  const last = Math.max(0, (Number(total) || 0) - 1);
  const n = Math.round(Number(index) || 0);
  return Math.max(0, Math.min(last, n));
}

export function nextSample(index, total) {
  return sampleAt((Number(index) || 0) + 1, total);
}

export function prevSample(index, total) {
  return sampleAt((Number(index) || 0) - 1, total);
}

/** The length of a sample: 30 seconds, or the whole video when it is shorter. */
export function sampleSpan(length, seconds = SAMPLE_SECONDS) {
  const len = Math.max(0, Number(length) || 0);
  return len > 0 ? Math.min(seconds, len) : seconds;
}

/** How far through its sample a video is, 0 … 1. */
export function sampleFraction(at, length, seconds = SAMPLE_SECONDS) {
  const span = sampleSpan(length, seconds);
  if (!(span > 0)) return 0;
  return Math.max(0, Math.min(1, Math.max(0, Number(at) || 0) / span));
}

/** Whether the 30 seconds are up (or a shorter video reached its end). */
export function sampleDone(at, length, seconds = SAMPLE_SECONDS) {
  const span = sampleSpan(length, seconds);
  return Math.max(0, Number(at) || 0) >= span;
}

/** A swipe or wheel gesture: 'next' (up / forward), 'prev' (down / back), or '' when it's too small. */
export function sampleGesture(deltaY, threshold = SAMPLE_SWIPE_PX) {
  const delta = Number(deltaY) || 0;
  if (Math.abs(delta) < threshold) return '';
  return delta > 0 ? 'next' : 'prev';
}

/** What a key does in the Samples overlay: 'next', 'prev', 'toggle' (play/pause) or '' for anything else. */
export function sampleKey(key) {
  switch (key) {
    case 'ArrowDown': case 'ArrowRight': case 'PageDown': return 'next';
    case 'ArrowUp': case 'ArrowLeft': case 'PageUp': return 'prev';
    case ' ': case 'Spacebar': return 'toggle';
    default: return '';
  }
}
