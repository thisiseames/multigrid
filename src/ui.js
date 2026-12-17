// Small shared interface helpers: elements, icons, the diagrams, fullscreen, toasts.

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  plus: '<path d="M8 3.5v9M3.5 8h9"/>',
  star: '<path d="m8 2.6 1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 11.2l-3.4 1.9.7-3.8-2.8-2.7 3.8-.5z"/>',
  crown: '<path d="M2.5 5.2 5.4 8l2.6-4.2L10.6 8l2.9-2.8-1 6.3h-9z"/><path d="M3.6 13.5h8.8"/>',
  starFilled: '<path fill="currentColor" d="m8 2.6 1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 11.2l-3.4 1.9.7-3.8-2.8-2.7 3.8-.5z"/>',
  upload: '<path d="M8 10.5V3M5 5.8 8 3l3 2.8M3 10v3h10v-3"/>',
  download: '<path d="M8 3v7.5M5 7.7 8 10.5l3-2.8M3 10v3h10v-3"/>',
  chevron: '<path d="m5 6.5 3 3 3-3"/>',
  up: '<path d="M8 13V3.2M4.2 7 8 3.2 11.8 7"/>',
  down: '<path d="M8 3v9.8M4.2 9 8 12.8 11.8 9"/>',
  help: '<circle cx="8" cy="8" r="5.75"/><path d="M6.3 6.4a1.75 1.75 0 1 1 2.6 1.5c-.6.35-.9.7-.9 1.35"/><path d="M8 11.3v.01"/>',
  info: '<circle cx="8" cy="8" r="5.75"/><path d="M8 7.3v3.5"/><path d="M8 4.9v.01"/>',
  expand: '<path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3"/>',
  collapse: '<path d="M6 3v3H3M13 6h-3V3M10 13v-3h3M3 10h3v3"/>',
  search: '<circle cx="7" cy="7" r="4.25"/><path d="m10.25 10.25 3.25 3.25"/>',
  close: '<path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/>',
  check: '<path d="m3.5 8.4 2.9 2.9 6.1-6.6"/>',
  reload: '<path d="M2.8 6.5a5.3 5.3 0 0 1 9.4-1.6l1 1.3M13.2 3.2v3h-3M13.2 9.5a5.3 5.3 0 0 1-9.4 1.6l-1-1.3M2.8 12.8v-3h3"/>',
  replace: '<path d="M2.5 5.2h10M10.2 2.7l2.5 2.5-2.5 2.5M13.5 10.8h-10M5.8 8.3l-2.5 2.5 2.5 2.5"/>',
  open: '<path d="M6.5 3H3v10h10V9.5M9 3h4v4M13 3 7.5 8.5"/>',
  sound: '<path d="M2.5 6.2v3.6h2.3l3.2 2.7V3.5L4.8 6.2z"/><path d="M10.5 6a2.8 2.8 0 0 1 0 4M12.2 4.3a5.2 5.2 0 0 1 0 7.4"/>',
  muted: '<path d="M2.5 6.2v3.6h2.3l3.2 2.7V3.5L4.8 6.2z"/><path d="m10.6 6.3 3.2 3.4M13.8 6.3l-3.2 3.4"/>',
  grip: '<path d="M6 4v.01M10 4v.01M6 8v.01M10 8v.01M6 12v.01M10 12v.01"/>',
  saved: '<path d="M4 2.8h8v10.6l-4-2.8-4 2.8z"/>',
  guide: '<rect x="2" y="4" width="12" height="8.5" rx="1.3"/><path d="m6 1.8 2 2.2 2-2.2M5 14.2h6"/>',
  pencil: '<path d="m3 13 .7-2.8 7-7a1.4 1.4 0 0 1 2.1 2.1l-7 7z"/>',
  trash: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>',
  update: '<path d="m3.5 8.5 3 3 6-7"/>',
  back: '<path d="M10 3.5 5.5 8l4.5 4.5"/>',
  reader: '<path d="M3 3.5h7.5l2.5 2.5v6.5H3z"/><path d="M5 7h6M5 9.2h6M5 11.4h4"/>',
  calendar: '<rect x="2.5" y="3.5" width="11" height="10" rx="1.3"/><path d="M2.5 6.8h11M5.5 2v3M10.5 2v3"/>',
  sports: '<path d="M5 2.5h6v3.2a3 3 0 0 1-6 0z"/><path d="M5 4H3.2v1.1a2 2 0 0 0 2 2M11 4h1.8v1.1a2 2 0 0 1-2 2M8 8.7v2.8M5.8 13h4.4"/>',
  table: '<rect x="2.5" y="3" width="11" height="10" rx="1.2"/><path d="M2.5 6.3h11M2.5 9.6h11M6 3v10"/>',
  next: '<path d="m6 3.5 4.5 4.5L6 12.5"/>',
  chat: '<path d="M3 3.5h10v7H7l-3 2.5v-2.5H3z"/>',
  phone: '<rect x="4.5" y="2" width="7" height="12" rx="1.5"/><path d="M7.2 12h1.6"/>',
  live: '<circle cx="8" cy="8" r="1.6"/><path d="M5.2 5.2a4 4 0 0 0 0 5.6M10.8 5.2a4 4 0 0 1 0 5.6M3.4 3.4a6.5 6.5 0 0 0 0 9.2M12.6 3.4a6.5 6.5 0 0 1 0 9.2"/>',
  ball: '<circle cx="8" cy="8" r="6.2"/><path d="m8 5.3 2.3 1.7-.9 2.7H6.6l-.9-2.7zM8 5.3V1.8M10.3 7l3.3-1.1M9.4 9.7l2 2.8M6.6 9.7l-2 2.8M5.7 7 2.4 5.9"/>',
  pitch: '<rect x="1.8" y="3" width="12.4" height="10" rx="1.2"/><path d="M8 3v10M1.8 6h2v4h-2M14.2 6h-2v4h2"/><circle cx="8" cy="8" r="1.4"/>',
  plane: '<path d="M2.2 8.2 13.6 2.3 9.5 14l-1.8-4.4-4.3-1.4z"/><path d="M7.7 9.6 11.7 3.4"/>',
  lyrics: '<path d="M2 4h9M2 7.2h9M2 10.4h5.5"/><path d="M13.4 13.2V8.4l1.6-.5"/><circle cx="12.4" cy="13.2" r="1.1"/>',
  music: '<path d="M6 12V3.5l7-1.5v8.5"/><circle cx="4.3" cy="12" r="1.7"/><circle cx="11.3" cy="10.5" r="1.7"/>',
  headphones: '<path d="M3 9V7.2a5 5 0 0 1 10 0V9"/><rect x="1.5" y="8.5" width="3.4" height="5" rx="1.5"/><rect x="11.1" y="8.5" width="3.4" height="5" rx="1.5"/>',
  radio: '<rect x="1.5" y="5.5" width="13" height="8.5" rx="1.6"/><path d="M4 5.5 11.5 2"/><circle cx="10.6" cy="9.75" r="2"/><path d="M3.8 8.3h3M3.8 10.6h3"/>',
  shuffle: '<path d="M1.8 4.2h2.5c1.3 0 2.5.7 3.2 1.8l2.5 3.8c.7 1.1 1.9 1.8 3.2 1.8h1.5"/><path d="m12.8 9.4 2.2 2.2-2.2 2.2"/><path d="M1.8 11.6h2.5c1.3 0 2.5-.7 3.2-1.8l2.5-3.8c.7-1.1 1.9-1.8 3.2-1.8h1.5"/><path d="m12.8 1.8 2.2 2.2-2.2 2.2"/>',
  person: '<circle cx="8" cy="5.2" r="2.6"/><path d="M3.4 13.2a4.6 4.6 0 0 1 9.2 0"/>',
  eye: '<path d="M1.7 8S4.1 4.2 8 4.2 14.3 8 14.3 8 11.9 11.8 8 11.8 1.7 8 1.7 8z"/><circle cx="8" cy="8" r="1.7"/>',
  heart: '<path d="M8 13.2S2.4 9.9 2.4 6.1A2.9 2.9 0 0 1 8 4.9a2.9 2.9 0 0 1 5.6 1.2c0 3.8-5.6 7.1-5.6 7.1z"/>',
  heartFilled: '<path fill="currentColor" d="M8 13.2S2.4 9.9 2.4 6.1A2.9 2.9 0 0 1 8 4.9a2.9 2.9 0 0 1 5.6 1.2c0 3.8-5.6 7.1-5.6 7.1z"/>',
  bell: '<path d="M4 11.2V7.1a4 4 0 0 1 8 0v4.1l1.2 1.3H2.8z"/><path d="M6.6 12.5a1.5 1.5 0 0 0 2.8 0"/>',
  queue: '<path d="M2.5 4h7M2.5 7h7M2.5 10h4"/><path d="M10.2 8.2v5l4-2.5z" fill="currentColor"/>',
  timer: '<circle cx="8" cy="8.6" r="5.4"/><path d="M8 5.8v3l2 1.3M6.2 1.8h3.6"/>',
  tuner: '<path d="M3 4.6h10M3 8h10M3 11.4h10"/><circle cx="5.6" cy="4.6" r="1.4" fill="#000"/><circle cx="10.4" cy="8" r="1.4" fill="#000"/><circle cx="6.8" cy="11.4" r="1.4" fill="#000"/>',
  compass: '<circle cx="8" cy="8" r="6"/><path d="m10.6 5.4-1.5 3.7-3.7 1.5 1.5-3.7z"/>',
  comment: '<path d="M2.8 3.5h10.4v6.8H7l-3.2 2.4v-2.4H2.8z"/>',
  film: '<rect x="2.5" y="3" width="11" height="10" rx="1.3"/><path d="M5 3v10M11 3v10M2.5 6h2.5M2.5 10h2.5M11 6h2.5M11 10h2.5"/>',
  crop: '<path d="M4.5 1.5v10h10M1.5 4.5h10v10"/>',
  today: '<circle cx="8" cy="8" r="2.8"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1"/>',
  history: '<path d="M2.4 8a5.6 5.6 0 1 0 5.6-5.6A6.1 6.1 0 0 0 3.8 4.2L2.4 5.6"/><path d="M2.4 2.4v3.2h3.2"/><path d="M8 4.9v3.2l2.2 1.3"/>',
  remote: '<rect x="5" y="1.8" width="6" height="12.4" rx="1.6"/><circle cx="8" cy="5.2" r="1.2"/><path d="M7 8.6h2M7 10.6h2"/>',
  home: '<path d="M2.5 7.3 8 2.7l5.5 4.6v6.2h-4V9.8h-3v3.7h-4z"/>',
  tiles: '<rect x="2.3" y="2.3" width="5" height="5" rx="1.2"/><rect x="8.7" y="2.3" width="5" height="5" rx="1.2"/><rect x="2.3" y="8.7" width="5" height="5" rx="1.2"/><rect x="8.7" y="8.7" width="5" height="5" rx="1.2"/>',
  desk: '<rect x="1.8" y="3" width="7.2" height="10" rx="1.2"/><rect x="10.2" y="3" width="4" height="10" rx="1.2"/>',
  more: '<path d="M3.5 8h.01M8 8h.01M12.5 8h.01" stroke-width="2.4"/>',
  pip: '<rect x="2" y="2.5" width="8.5" height="6.5" rx="1.2"/><rect x="5.5" y="7" width="8.5" height="6.5" rx="1.2" fill="var(--chrome, #0d0d10)"/>',
  cast: '<path d="M2.5 6V4.5A1.5 1.5 0 0 1 4 3h8a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 12 13H9.5"/><path d="M2.5 8.6a4.4 4.4 0 0 1 4.4 4.4M2.5 10.8a2.2 2.2 0 0 1 2.2 2.2"/><path d="M2.5 13h.01" stroke-width="2"/>',
  popout: '<path d="M13.5 7.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v7A1.5 1.5 0 0 0 4 12.5h3"/><rect x="8.7" y="9" width="5.3" height="4.3" rx="1" fill="currentColor" stroke="none"/>',
  back10: '<path d="M4.2 4.6A5.2 5.2 0 1 1 2.9 9"/><path d="M4.4 1.9v2.9H1.5"/><text x="8.4" y="10.6" font-size="5.4" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">10</text>',
  fwd10: '<path d="M11.8 4.6A5.2 5.2 0 1 0 13.1 9"/><path d="M11.6 1.9v2.9h2.9"/><text x="7.6" y="10.6" font-size="5.4" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">10</text>',
  pause: '<path fill="currentColor" stroke="none" d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z"/>',
  play: '<path fill="currentColor" stroke="none" d="M5 3.3v9.4a.5.5 0 0 0 .76.43l7.4-4.7a.5.5 0 0 0 0-.86l-7.4-4.7A.5.5 0 0 0 5 3.3z"/>',
  youtube: '<rect x="1.7" y="3.3" width="12.6" height="9.4" rx="2.4"/><path d="M6.6 5.9v4.2l4-2.1z" fill="currentColor" stroke="none"/>',
};

export function icon(name, size = 16) {
  const span = document.createElement('span');
  span.style.display = 'inline-flex';
  const stroke = name === 'grip' ? 1.9 : 1.35;
  // Paths are fixed strings from the table above, never user input.
  span.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
  return span;
}

export function hydrateIcons(root = document) {
  for (const holder of root.querySelectorAll('[data-icon]')) {
    holder.replaceChildren(icon(holder.dataset.icon));
  }
}

/** Builds an element. Text always goes in as text, so nothing can become markup. */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'on') for (const [type, handler] of Object.entries(value)) node.addEventListener(type, handler);
    else if (key === 'aria') for (const [name, text] of Object.entries(value)) node.setAttribute(`aria-${name}`, text);
    else node[key] = value;
  }
  node.append(...children.filter((child) => child != null));
  return node;
}

export function iconButton(name, label, onClick) {
  const button = el('button', { type: 'button', title: label, aria: { label }, on: { click: onClick } }, icon(name));
  return button;
}

/** The small picture of a layout, made from the same data the real grid uses. */
export function layoutDiagram({ cols, rows, slots }, width = 30, height = 20) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-hidden', 'true');
  const edges = (tracks, size) => {
    const total = tracks.reduce((a, b) => a + b, 0);
    const out = [0];
    for (const track of tracks) out.push(out[out.length - 1] + (track / total) * size);
    return out;
  };
  const xs = edges(cols, width);
  const ys = edges(rows, height);
  for (const { c, r, cs, rs } of slots) {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', xs[c] + 0.5);
    rect.setAttribute('y', ys[r] + 0.5);
    rect.setAttribute('width', Math.max(xs[c + cs] - xs[c] - 1, 0.5));
    rect.setAttribute('height', Math.max(ys[r + rs] - ys[r] - 1, 0.5));
    rect.setAttribute('rx', 1);
    rect.setAttribute('fill', 'currentColor');
    rect.setAttribute('opacity', '0.75');
    svg.append(rect);
  }
  return svg;
}

export const fullscreen = {
  enabled: () => Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  element: () => document.fullscreenElement || document.webkitFullscreenElement || null,
  enter: (node) => (node.requestFullscreen || node.webkitRequestFullscreen).call(node),
  exit: () => (document.exitFullscreen || document.webkitExitFullscreen).call(document),
  onChange(handler) {
    document.addEventListener('fullscreenchange', handler);
    document.addEventListener('webkitfullscreenchange', handler);
  },
};

/**
 * Twitch pauses a player the moment anything overlaps it, and stays paused. So anything
 * that briefly covers the grid (a menu, a dialog, a drag) announces itself here, and the
 * grid restarts whatever it had to interrupt once nothing is covering it.
 */
export const coverage = {
  count: 0,
  onStart: () => {},
  onEnd: () => {},
  add() {
    if (this.count++ === 0) this.onStart();
  },
  remove() {
    if (--this.count === 0) this.onEnd();
  },
};

export function openDialog(dialog) {
  coverage.add();
  dialog.addEventListener('close', () => coverage.remove(), { once: true });
  dialog.showModal();
}

let toastTimer = null;
let toastCovers = false;

function hideToast(box) {
  box.hidden = true;
  if (toastCovers) {
    toastCovers = false;
    coverage.remove();
  }
}

/** Notes sit in the top bar, clear of the video. A phone has no room there, so it floats. */
export function toast(message, action) {
  const box = document.getElementById('toast');
  clearTimeout(toastTimer);
  if (!toastCovers && window.matchMedia('(max-width: 640px)').matches) {
    toastCovers = true;
    coverage.add();
  }
  const children = [el('span', { textContent: message })];
  if (action) {
    children.push(el('button', {
      type: 'button',
      textContent: action.label,
      on: {
        click() {
          clearTimeout(toastTimer);
          hideToast(box);
          action.run();
        },
      },
    }));
  }
  box.replaceChildren(...children);
  box.title = message;
  box.hidden = false;
  toastTimer = setTimeout(() => hideToast(box), action ? 7000 : 5000);
}

const openPopovers = new Map();

/** Opens a menu under its button. Clicking away, pressing Esc or clicking a video closes it. */
// Told whenever a panel opens (with it) or every panel closes (with null). The phone layout
// uses this to turn panels into sheets.
const popoverWatchers = new Set();
export const onPopoverChange = (watcher) => popoverWatchers.add(watcher);
const tellWatchers = (popover) => popoverWatchers.forEach((watcher) => watcher(popover));

export function togglePopover(button, popover, build) {
  if (!popover.hidden) {
    closePopovers();
    return;
  }
  closePopovers();
  build();
  coverage.add();
  popover.hidden = false;
  button.setAttribute('aria-expanded', 'true');
  const box = button.getBoundingClientRect();
  const left = Math.max(8, Math.min(box.left, window.innerWidth - popover.offsetWidth - 8));
  popover.style.left = `${left}px`;
  if (popover.classList.contains('is-sheet')) {
    popover.style.top = `${box.bottom + 6}px`;
    popover.style.bottom = '';
    popover.style.maxHeight = '';
  } else {
    // Open above the button when there isn't room below, and stay scrollable inside the window.
    const roomBelow = window.innerHeight - box.bottom - 14;
    const roomAbove = box.top - 14;
    const below = roomBelow >= Math.min(popover.offsetHeight, 280) || roomBelow >= roomAbove;
    popover.style.top = below ? `${box.bottom + 6}px` : 'auto';
    popover.style.bottom = below ? 'auto' : `${window.innerHeight - box.top + 6}px`;
    popover.style.maxHeight = `${Math.max(140, below ? roomBelow : roomAbove)}px`;
  }
  openPopovers.set(popover, button);
  tellWatchers(popover);
}

export function closePopovers() {
  for (const [popover, button] of openPopovers) {
    popover.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    coverage.remove();
  }
  const hadAny = openPopovers.size > 0;
  openPopovers.clear();
  if (hadAny) tellWatchers(null);
}

document.addEventListener('pointerdown', (event) => {
  // A sheet's own head (its handle, title and close button) belongs to the panel.
  if (event.target.closest?.('[data-sheet-chrome]')) return;
  // A modal dialog sits above the panel: clicking inside it is not a click away from the panel.
  if (event.target.closest?.('dialog[open]')) return;
  for (const [popover, button] of openPopovers) {
    if (!popover.contains(event.target) && !button.contains(event.target)) closePopovers();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !event.target.closest?.('dialog[open]')) closePopovers();
});
// A click inside a video's own frame never reaches this page, but it does take focus away.
// A player can also take focus by itself, so the menu stays if the mouse is still on it.
// While the browser asks something itself (like "Allow location?"), the page loses focus too,
// and the panel that asked has to stay open.
let blurHolds = 0;
export function holdOpenWhile(promise) {
  blurHolds += 1;
  const release = () => { setTimeout(() => { blurHolds = Math.max(0, blurHolds - 1); }, 300); };
  promise.then(release, release);
  return promise;
}
window.addEventListener('blur', () => {
  if (blurHolds) return;
  for (const [popover, button] of openPopovers) {
    if (!popover.matches(':hover') && !button.matches(':hover')) closePopovers();
  }
});
