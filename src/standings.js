// Live standings from ESPN's public feed, which any page is allowed to read. It needs no
// key, and it's unofficial, so a failure says so instead of showing stale numbers.

import { MY_LEAGUES } from './leagues.js';

const FEED = 'https://site.api.espn.com/apis/v2/sports';
const STATS_FEED = 'https://site.api.espn.com/apis/site/v2/sports';

// How each league's table is drawn. Which leagues there are comes from leagues.js.
const TABLES = {
  pl: { kind: 'soccer', highlight: 'Manchester United', highlightLabel: 'Man United', color: '#da291c' },
  ucl: { kind: 'soccer', highlight: 'Manchester United', highlightLabel: 'Man United', color: '#da291c' },
  unl: { kind: 'soccer', groups: true },
  // Each conference is a switch inside its tab. The first is shown first; only it has my team.
  nfl: {
    kind: 'nfl', division: true,
    lines: [{ after: 7, label: 'Playoff line' }],
    conferences: [
      { id: 'nfc', name: 'NFC', pick: 'National Football Conference', highlight: '49ers', highlightLabel: '49ers', color: '#aa0000' },
      { id: 'afc', name: 'AFC', pick: 'American Football Conference' },
    ],
  },
  nba: {
    kind: 'nba',
    lines: [{ after: 6, label: 'Playoff line' }, { after: 10, label: 'Play-in line' }],
    conferences: [
      { id: 'east', name: 'Eastern', pick: 'Eastern Conference', highlight: 'Raptors', highlightLabel: 'Raptors', color: '#ce1141' },
      { id: 'west', name: 'Western', pick: 'Western Conference' },
    ],
  },
};
const kindOf = (path) => (path.startsWith('soccer/') ? 'soccer' : path.split('/')[1]);

export const LEAGUES = MY_LEAGUES.map(({ id, name, path, cup }) => ({ id, name, path, kind: kindOf(path), ...(cup ? { cup: true } : {}), ...TABLES[id] }));

/** A league with one of its conferences chosen, ready to load and draw. */
export const withConference = (league, index = 0) => (league.conferences ? { ...league, ...league.conferences[index] ?? league.conferences[0], id: league.id, name: league.name } : league);

const getJSON = (url) => fetch(url, { cache: 'no-store', signal: AbortSignal.timeout?.(10000) })
  .then((response) => {
    if (!response.ok) throw new Error(`ESPN answered ${response.status}`);
    return response.json();
  });

/** Every table in the answer, however deep ESPN nests it. */
function tables(node) {
  const out = [];
  if (node?.standings?.entries?.length) out.push({ name: node.name || '', entries: node.standings.entries });
  for (const child of node?.children ?? []) out.push(...tables(child));
  return out;
}

const stat = (entry, name) => entry.stats?.find((item) => item.name === name);
const num = (entry, name) => {
  const value = Number(stat(entry, name)?.value);
  return Number.isFinite(value) ? value : null;
};
const shown = (entry, name) => stat(entry, name)?.displayValue ?? '';

/**
 * ESPN labels each football row's zone, but its wording is uneven ("A, B: Relegation; C: ...")
 * and its colour codes are sometimes broken, so this turns a label into a clean name and a kind.
 */
export function zoneOf(note, letter = 'A') {
  const raw = typeof note?.description === 'string' ? note.description : '';
  if (!raw) return null;
  // Nations League labels cover several leagues at once: "A: Qualifies for QFs; B-D: Promotion".
  const covers = (letters) => letters.split(/,\s*/).some((part) => {
    const [from, to = from] = part.split('-');
    return letter >= from.trim() && letter <= to.trim();
  });
  let text = raw;
  for (const segment of raw.split(';')) {
    const match = segment.trim().match(/^([A-D](?:\s*[-,]\s*[A-D])*):\s*(.+)$/);
    if (!match) continue;
    text = covers(match[1]) ? match[2] : '';
    if (text) break;
  }
  const label = text.replace(/\s+-\s+(un)?seeded$/i, '').trim();
  if (!label) return null;
  const kind = /playoff/i.test(label) ? 'playoff' : /relegat|eliminat/i.test(label) ? 'out' : /conference/i.test(label) ? 'uecl'
    : /europa/i.test(label) ? 'uel' : /champions|round of 16|qualif|promot/i.test(label) ? 'ucl' : 'other';
  return { label: label.replace(/^Qualifies for round of 16$/i, 'Round of 16').replace(/^Qualifies for QFs$/i, 'Quarter-finals').replace(/ or playoffs$/i, '').replace(/^Knockout phase playoffs$/i, 'Knockout playoffs'), kind };
}

const statByName = (entry, name) => entry.stats?.find((item) => item.name === name || item.type === name.toLowerCase());

function row(entry, letter = 'A') {
  const team = entry.team ?? {};
  return {
    abbr: team.abbreviation || '',
    logo: team.logos?.[0]?.href || '',
    draws: shown(entry, 'ties'),
    pct: shown(entry, 'winPercent'),
    streak: shown(entry, 'streak'),
    last10: statByName(entry, 'Last Ten Games')?.displayValue ?? '',
    move: num(entry, 'rankChange') ?? 0,
    zone: zoneOf(entry.note, letter),
    id: String(team.id ?? ''),
    name: team.shortDisplayName || team.displayName || team.name || '?',
    full: team.displayName || team.name || '',
    rank: num(entry, 'rank'),
    seed: num(entry, 'playoffSeed'),
    played: shown(entry, 'gamesPlayed'),
    gd: shown(entry, 'pointDifferential'),
    points: shown(entry, 'points'),
    wins: shown(entry, 'wins'),
    losses: shown(entry, 'losses'),
    ties: num(entry, 'ties'),
    behind: shown(entry, 'gamesBehind'),
  };
}

const byRank = (key) => (a, b) => (a[key] ?? 999) - (b[key] ?? 999) || a.name.localeCompare(b.name);

/** One league, ready to draw: [{ name, rows }], sorted the way the league ranks itself. */
export async function loadLeague(league) {
  const data = await getJSON(`${FEED}/${league.path}/standings`);
  let groups = tables(data);
  if (league.pick) groups = groups.filter((group) => group.name.includes(league.pick));
  const key = league.kind === 'soccer' ? 'rank' : 'seed';
  const result = groups.map((group) => {
    const letter = group.name.match(/^(?:Group|League)\s+([A-D])/i)?.[1]?.toUpperCase() || 'A';
    return { name: group.name, rows: group.entries.map((entry) => row(entry, letter)).sort(byRank(key)) };
  });
  if (!result.length || !result.some((group) => group.rows.length)) throw new Error('No table in the answer');
  // ESPN gives NFL and NBA tables no zones, so the playoff and play-in places are marked here.
  if (league.lines) {
    const [playoffs, playIn] = league.lines;
    for (const group of result) {
      group.rows.forEach((item, index) => {
        const seed = item.seed ?? index + 1;
        if (seed <= playoffs.after) item.zone = { label: 'Playoffs', kind: 'ucl' };
        else if (playIn && seed <= playIn.after) item.zone = { label: 'Play-in', kind: 'playoff' };
      });
    }
  }
  if (league.division && league.highlight) {
    // Marks the teams that share the 49ers' division, from ESPN's division-level tables.
    try {
      const divisions = tables(await getJSON(`${FEED}/${league.path}/standings?level=3`));
      const mine = divisions.find((group) => group.entries.some((entry) => (entry.team?.displayName ?? '').includes(league.highlight)));
      if (mine) {
        const ids = new Set(mine.entries.map((entry) => String(entry.team?.id ?? '')));
        for (const group of result) for (const item of group.rows) item.division = ids.has(item.id);
        result.divisionName = mine.name;
      }
    } catch {
      // The table still shows; only the division marks are missing.
    }
  }
  return result;
}

/** "M: 14, G: 12: A: 0" → both numbers. ESPN puts them on every leader entry. */
const splitOf = (entry) => {
  const text = String(entry?.shortDisplayValue ?? '');
  const pick = (letter) => {
    const found = text.match(new RegExp(`\\b${letter}:\\s*(\\d+)`));
    return found ? Number(found[1]) : null;
  };
  return { matches: pick('M'), goals: pick('G'), assists: pick('A') };
};

const leaderPerson = (entry) => {
  const athlete = entry?.athlete ?? {};
  const team = athlete.team ?? {};
  return {
    id: String(athlete.id ?? ''),
    name: athlete.displayName || athlete.shortName || '',
    team: team.displayName || team.name || '',
    abbr: team.abbreviation || '',
    logo: team.logos?.[0]?.href || '',
    value: Number(entry?.value) || 0,
    ...splitOf(entry),
  };
};

export const LEADERS_SHOWN = 20;
const STATS_KEEP = 10 * 60 * 1000;
const statsCache = new Map();

/** One league's statistics answer, kept 10 minutes (the Top 5 table and the league page share it). */
function leagueStats(path) {
  const kept = statsCache.get(path);
  if (kept && Date.now() - kept.at < STATS_KEEP) return kept.ask;
  const ask = getJSON(`${STATS_FEED}/${path}/statistics`);
  statsCache.set(path, { at: Date.now(), ask });
  ask.catch(() => statsCache.delete(path));
  return ask;
}

const categoryOf = (data, name) => {
  const category = Array.isArray(data?.stats) ? data.stats.find((item) => item?.name === name) : null;
  return (Array.isArray(category?.leaders) ? category.leaders : []).map(leaderPerson).filter((person) => person.name);
};

/**
 * Goals + assists, from the scorers and assisters lists joined by player. A player in neither
 * list has fewer goals than the last scorer and fewer assists than the last assister, so only
 * totals above that line are certain; `line` is it, and `rows` holds only certain players.
 */
export function gaRanking(data) {
  const goals = categoryOf(data, 'goalsLeaders');
  const assists = categoryOf(data, 'assistsLeaders');
  const people = new Map();
  for (const person of [...goals, ...assists]) {
    if (person.goals == null || person.assists == null) continue;
    const key = person.id || person.name;
    if (!people.has(key)) people.set(key, { ...person, value: person.goals + person.assists });
  }
  const line = (goals.at(-1)?.value ?? 0) + (assists.at(-1)?.value ?? 0);
  const rows = [...people.values()].filter((person) => person.value > line).sort(gaOrder);
  return { rows, line };
}

/** More G+A first; then more goals; then fewer matches. */
export const gaOrder = (a, b) => (b.value - a.value) || (b.goals - a.goals) || ((a.matches ?? 99) - (b.matches ?? 99)) || a.name.localeCompare(b.name);

/** League top 20 scorers, assist makers and G+A. Soccer only; other sports have no such table. */
export async function loadLeaders(league) {
  if (league?.kind !== 'soccer') return { goals: [], assists: [], ga: [] };
  const data = await leagueStats(league.path);
  return {
    goals: categoryOf(data, 'goalsLeaders').slice(0, LEADERS_SHOWN),
    assists: categoryOf(data, 'assistsLeaders').slice(0, LEADERS_SHOWN),
    ga: gaRanking(data).rows.slice(0, LEADERS_SHOWN),
  };
}

export const TOP_FIVE = ['pl', 'laliga', 'bundesliga', 'seriea', 'ligue1'];

/**
 * The top 20 G+A across the Premier League, LaLiga, Bundesliga, Serie A and Ligue 1. A row is
 * kept only above the highest of the five leagues' certainty lines. A league that fails to load
 * is named in `missing` instead of quietly dropping its players.
 */
export async function loadTopFiveGA() {
  const leagues = TOP_FIVE.map((id) => LEAGUES.find((league) => league.id === id)).filter(Boolean);
  const answers = await Promise.allSettled(leagues.map((league) => leagueStats(league.path)));
  const rows = [];
  const missing = [];
  let line = 0;
  answers.forEach((answer, index) => {
    const league = leagues[index];
    if (answer.status !== 'fulfilled') { missing.push(league.name); return; }
    const ranking = gaRanking(answer.value);
    line = Math.max(line, ranking.line);
    for (const person of ranking.rows) rows.push({ ...person, league: league.name, leagueId: league.id });
  });
  if (missing.length === leagues.length) throw new Error('ESPN did not answer');
  return { rows: rows.filter((person) => person.value > line).sort(gaOrder).slice(0, LEADERS_SHOWN), missing };
}
