// Film extras for X-Ray: behind the scenes, featurettes and cast interviews for any film, from one
// YouTube search read through r.jina.ai (YouTube's page can't be read by a browser directly).
// Here without the page so it can be tested. Plan: notes/plans/film-xray-parity.md.

export const READER = 'https://r.jina.ai/';
export const extrasSearchUrl = ({ name, year = 0 }) => `${READER}https://www.youtube.com/results?search_query=${encodeURIComponent(`${name}${year ? ` ${year}` : ''} behind the scenes interview`)}`;

const NUM = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', i: '1', ii: '2', iii: '3', iv: '4', v: '5' };
// Words, with "Two" and "II" read as 2, so "Dune 2", "Dune Part 2" and "Dune: Part Two" are one film.
const words = (text) => String(text || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean).map((word) => NUM[word] || word);
const phrase = (list) => ` ${list.join(' ')} `;

const FEATURETTE = /\b(behind the scenes|making of|featurette|bts|creating|becoming|finding|inside|the look of|costumes?|production|ensemble|visual effects|vfx|on set)\b/i;
const INTERVIEW = /\b(interviews?|interviewed|cast|press conference|junket|q ?& ?a|answers|kimmel|fallon|graham norton|colbert|conversation)\b/i;
const NOT = /\b(review|reaction|reacts?|explained|ending|theory|theories|trailer|teaser|recap|full movie|ranking|easter eggs?|breakdown|honest|pitch meeting|parody|fan ?made|edit|tiktok|shorts?)\b/i;

/** Does a title name this film (and not a sequel or another part of it)? */
function namesFilm(label, film) {
  const have = phrase(words(label));
  const want = words(film.name);
  const spellings = [want, want.filter((word) => word !== 'part')];
  if (!spellings.some((list) => list.length && have.includes(phrase(list)))) return false;
  // "Dune: Part Three" under "Dune: Part Two": a different part number next to the film's name.
  const base = want.filter((word) => !/^\d+$/.test(word) && word !== 'part');
  const mine = want.find((word) => /^\d+$/.test(word)) || '';
  const other = new RegExp(`${phrase(base).trim()} (?:part )?(\\d+)\\b`).exec(have.trim());
  return !(other && other[1] !== mine);
}

/**
 * Up to `max` extras from a search page: [{ id, title, kind: 'Featurette' | 'Interview' }]. A video can
 * appear under several labels (its chapters); it counts if one label names the film and says what it is.
 * Studio featurettes first, then interviews.
 */
export function pickFilmExtras(text, film, max = 4) {
  const labels = new Map();
  for (const match of String(text || '').matchAll(/\[([^\]]{3,200})\]\(https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/g)) {
    const list = labels.get(match[2]) ?? [];
    list.push(match[1].replace(/^[\d:.]+\s*/, '').trim());
    labels.set(match[2], list);
  }
  const picked = [];
  for (const [id, list] of labels) {
    // Transcript snippets also come through as link text: real titles start with a capital or a quote.
    const label = list.find((text) => text.length <= 120 && !/^[a-z]/.test(text) && namesFilm(text, film) && !NOT.test(text) && (FEATURETTE.test(text) || INTERVIEW.test(text)));
    if (!label) continue;
    const kind = FEATURETTE.test(label) && !/\binterview/i.test(label) ? 'Featurette' : 'Interview';
    const studio = /warner|universal|paramount|disney|sony|a24|netflix|lionsgate|mgm|amazon|apple|focus features|searchlight|official/i.test(label);
    picked.push({ id, title: label, kind, rank: (kind === 'Featurette' ? 2 : 0) + (studio ? 1 : 0) });
  }
  // A mix: half featurettes, half interviews, filled from the other kind when one runs short.
  const sorted = picked.sort((a, b) => b.rank - a.rank);
  const half = Math.ceil(max / 2);
  const feats = sorted.filter((extra) => extra.kind === 'Featurette');
  const talks = sorted.filter((extra) => extra.kind === 'Interview');
  const chosen = [...feats.slice(0, half), ...talks.slice(0, max - Math.min(half, feats.length))];
  for (const extra of sorted) if (chosen.length < max && !chosen.includes(extra)) chosen.push(extra);
  return chosen.slice(0, max).map(({ rank, ...extra }) => extra);
}
