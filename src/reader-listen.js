// Listen to a Reader story with the browser's own voice. The article stays on the device; this only
// turns its blocks into sentences and queues them one at a time. Plan: notes/plans/reader-listen.md.

import { el, icon } from './ui.js';
import { speechSentences } from './reader-speech.js';

let active = null;

const setIcon = (button, name) => button.replaceChildren(icon(name, 14));

/** Stop the one active story, if any. Safe to call when nothing is playing. */
export function stopReaderSpeech() {
  const current = active;
  if (!current) return;
  active = null;
  current.finish();
  try { window.speechSynthesis?.cancel(); } catch { /* unsupported or already gone */ }
}

/**
 * Add a Listen control to a Reader page. Returns the control element, or null when there is no text
 * or the browser has no speech support.
 */
export function readerListen(page, { summary = false } = {}) {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  if (!synth || typeof window.SpeechSynthesisUtterance !== 'function' || !page) return null;
  const title = page.querySelector('h1');
  const root = page.querySelector(summary ? '.reader-summary' : '.reader-body') || page.querySelector('.reader-summary');
  if (!root) return null;

  const blocks = [];
  if (title) blocks.push(title);
  if (root.matches('p, blockquote, li')) blocks.push(root);
  for (const block of root.querySelectorAll('h2, h3, p, blockquote, li')) {
    if (block.closest('figure')) continue;
    if (block.matches('li') && block.querySelector('p, ul, ol')) continue;
    if (block.textContent.trim()) blocks.push(block);
  }

  const items = [];
  const firstAt = new Map();
  for (const block of blocks) {
    const sentences = speechSentences(block.textContent);
    if (!sentences.length) continue;
    firstAt.set(block, items.length);
    for (const sentence of sentences) items.push({ text: sentence, block });
  }
  if (!items.length) return null;

  // Starting a new story replaces any story already speaking.
  stopReaderSpeech();

  const start = el('button', {
    type: 'button', class: 'reader-listen-start', title: 'Listen to this story',
    on: { click: () => begin(0) },
  }, icon('sound', 16), el('span', { textContent: 'Listen' }));
  const play = el('button', { type: 'button', class: 'reader-listen-button', title: 'Pause', aria: { label: 'Pause' } });
  const prev = el('button', { type: 'button', class: 'reader-listen-button', title: 'Previous sentence', aria: { label: 'Previous sentence' } }, icon('back', 14));
  const next = el('button', { type: 'button', class: 'reader-listen-button', title: 'Next sentence', aria: { label: 'Next sentence' } }, icon('next', 14));
  const speed = el('button', { type: 'button', class: 'reader-listen-speed', title: 'Reading speed', textContent: '1×' });
  const stop = el('button', { type: 'button', class: 'reader-listen-button', title: 'Stop', aria: { label: 'Stop' } }, icon('close', 14));
  const now = el('span', { class: 'reader-listen-now' });
  const tag = summary ? el('span', { class: 'reader-listen-tag', textContent: 'Summary' }) : null;
  const player = el('div', { class: 'reader-listen-player', hidden: true }, play, prev, next, speed, tag, stop, now);
  const wrap = el('div', { class: 'reader-listen' }, start, player);

  const speeds = [1, 1.25, 1.5, 2];
  let speedAt = 0;
  let rate = speeds[speedAt];
  let index = 0;
  let run = 0;
  let watchdog = 0;
  let currentBlock = null;
  let playing = false;
  let paused = false;

  const lang = document.documentElement.lang || navigator.language || 'en';
  const pickVoice = () => {
    const voices = synth.getVoices?.() || [];
    const short = String(lang).slice(0, 2).toLowerCase();
    return voices.find((voice) => voice.localService && String(voice.lang || '').toLowerCase().startsWith(short))
      || voices.find((voice) => String(voice.lang || '').toLowerCase().startsWith(short))
      || voices.find((voice) => voice.default)
      || null;
  };

  const highlight = (block) => {
    if (currentBlock === block) return;
    currentBlock?.classList.remove('is-reading');
    currentBlock = block || null;
    currentBlock?.classList.add('is-reading');
  };

  const showPlaying = (on) => {
    setIcon(play, on ? 'pause' : 'play');
    play.title = on ? 'Pause' : 'Play';
    play.setAttribute('aria-label', play.title);
  };

  const finish = () => {
    run += 1;
    playing = false;
    paused = false;
    clearInterval(watchdog);
    watchdog = 0;
    highlight(null);
    wrap.classList.remove('is-on');
    start.hidden = false;
    player.hidden = true;
    now.textContent = '';
  };

  const speak = (at) => {
    if (!items.length) return;
    if (active !== controller) return;
    run += 1;
    const token = run;
    index = Math.max(0, Math.min(at, items.length - 1));
    const item = items[index];
    highlight(item.block);
    now.textContent = item.text;
    showPlaying(true);
    try { synth.cancel(); synth.resume?.(); } catch { /* the next speak still works */ }
    const utterance = new window.SpeechSynthesisUtterance(item.text);
    utterance.lang = lang;
    utterance.rate = rate;
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      if (token !== run || active !== controller) return;
      if (index + 1 < items.length) speak(index + 1);
      else stopReaderSpeech();
    };
    utterance.onerror = (event) => {
      if (token !== run || active !== controller) return;
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      stopReaderSpeech();
    };
    playing = true;
    paused = false;
    try { synth.speak(utterance); } catch { stopReaderSpeech(); }
  };

  const begin = (at) => {
    if (active && active !== controller) stopReaderSpeech();
    active = controller;
    wrap.classList.add('is-on');
    start.hidden = true;
    player.hidden = false;
    if (!watchdog) {
      watchdog = setInterval(() => {
        if (active !== controller) return;
        if (!page.isConnected || !page.getClientRects().length) stopReaderSpeech();
      }, 1000);
    }
    speak(at);
  };

  const togglePause = () => {
    if (!playing && !paused) return;
    if (paused) {
      synth.resume();
      paused = false;
      showPlaying(true);
    } else {
      synth.pause();
      paused = true;
      showPlaying(false);
    }
  };

  play.addEventListener('click', togglePause);
  prev.addEventListener('click', () => { if (playing || paused) speak(index - 1); });
  next.addEventListener('click', () => { if (playing || paused) speak(index + 1); });
  speed.addEventListener('click', () => {
    speedAt = (speedAt + 1) % speeds.length;
    rate = speeds[speedAt];
    speed.textContent = `${rate}×`;
    if (playing || paused) speak(index);
  });
  stop.addEventListener('click', stopReaderSpeech);

  for (const [block, at] of firstAt) {
    block.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      begin(at);
    });
  }

  const controller = { finish };
  return wrap;
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', stopReaderSpeech);
