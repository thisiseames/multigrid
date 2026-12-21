// The Team desk: the current squad with contract dates from Transfermarkt and
// availability/form from FPL. Contracts are shown as dates, not guessed lengths.

const GROUPS = { 1: 'GK', 2: 'DEF', 3: 'MID', 4: 'FWD' };
const GROUP_ORDER = { GK: 0, DEF: 1, MID: 2, FWD: 3 };

/** Transfermarkt's detailed position is more useful than FPL's, which calls wingers midfielders. */
const groupFor = (position = '') => {
  if (/goalkeeper/i.test(position)) return 'GK';
  if (/back|defender/i.test(position)) return 'DEF';
  if (/midfield/i.test(position)) return 'MID';
  if (/winger|forward|striker/i.test(position)) return 'FWD';
  return '';
};

const plain = (name) => String(name ?? '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ø/gi, 'o').replace(/ı/g, 'i').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9 ]/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

/** Transfermarkt's detailed squad page, reduced to name, position, age, contract, value. */
export function parseTransfermarktSquad(markdown = '') {
  const rows = [];
  for (const line of String(markdown).split('\n')) {
    if (!line.startsWith('|')) continue;
    const player = line.match(/\[([^\]]+)\]\(https:\/\/www\.transfermarkt\.[^)]*\/profil\/spieler\//);
    if (!player) continue;
    const linkEnd = line.indexOf(')', line.indexOf('/profil/spieler/'));
    const position = linkEnd >= 0 ? line.slice(linkEnd + 1).split('|')[0].trim() : '';
    const dates = [...line.matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)].map((match) => `${match[3]}-${match[2]}-${match[1]}`);
    const value = line.match(/\[€([\d.]+)([MK])\]/);
    rows.push({
      name: player[1],
      shirt: Number(line.match(/^\|\s*(\d+)\s*\|/)?.[1]) || 0,
      position,
      age: Number(line.match(/\((\d+)\)/)?.[1]) || 0,
      contract: dates.at(-1) ?? '',
      value: value ? `€${value[1]}${value[2]}` : '',
    });
  }
  return rows;
}

/**
 * The last five finished FPL games, oldest first. `teams` is FPL's bootstrap teams list;
 * a game without both scores (not finished) is left out.
 */
export function parseFplRecent(history = [], teams = [], now = Date.now()) {
  const names = new Map((Array.isArray(teams) ? teams : []).map((team) => [Number(team.id), team.short_name || team.name || '']));
  return (Array.isArray(history) ? history : [])
    .filter((game) => {
      const at = Date.parse(game?.kickoff_time || '');
      const finished = game?.team_h_score !== null && game?.team_h_score !== undefined
        && game?.team_a_score !== null && game?.team_a_score !== undefined;
      return Number.isFinite(at) && at <= now && finished;
    })
    .sort((a, b) => (Number(a.round) || 0) - (Number(b.round) || 0))
    .slice(-5)
    .map((game) => ({
      round: Number(game.round) || 0,
      opponent: names.get(Number(game.opponent_team)) || '?',
      home: Boolean(game.was_home),
      minutes: Number(game.minutes) || 0,
      goals: Number(game.goals_scored) || 0,
      assists: Number(game.assists) || 0,
      points: Number(game.total_points) || 0,
      bonus: Number(game.bonus) || 0,
      date: String(game.kickoff_time || '').slice(0, 10),
    }));
}

/** FPL players with the Transfermarkt contract/position where a name matches. */
export function mergeSquad(elements = [], transfermarkt = []) {
  return elements.map((player) => {
    const full = `${player.first_name ?? ''} ${player.second_name ?? ''}`.trim();
    const web = player.web_name ?? full;
    const rows = transfermarkt;
    const wanted = [...new Set([full, web].filter(Boolean))].map((name) => {
      const parts = plain(name).split(' ').filter(Boolean);
      return { whole: parts.join(' '), first: parts[0] || '', last: parts.at(-1) || '' };
    });
    const rowName = (row) => {
      const parts = plain(row.name).split(' ').filter(Boolean);
      return { whole: parts.join(' '), first: parts[0] || '', last: parts.at(-1) || '' };
    };
    const exact = rows.find((row) => wanted.some((name) => rowName(row).whole === name.whole));
    // "B.Fernandes" is "Bruno Fernandes" on Transfermarkt; match the initial and the surname,
    // and only when exactly one row fits, so two Fletchers cannot be confused.
    const samePerson = exact ? [] : rows.filter((row) => {
      const found = rowName(row);
      return wanted.some((name) => name.last === found.last
        && (name.first === found.first || (name.first.length === 1 && found.first.startsWith(name.first))));
    });
    const row = exact ?? rows.find((item) => {
      const a = plain(item.name);
      const b = plain(web);
      return a.includes(b) || b.includes(a);
    }) ?? (samePerson.length === 1 ? samePerson[0] : undefined);
    return {
      name: web || full,
      full,
      id: Number(player.id) || 0,
      shirt: Number(row?.shirt) || Number(player.squad_number) || 0,
      group: groupFor(row?.position) || GROUPS[player.element_type] || 'MID',
      position: row?.position ?? '',
      age: row?.age ?? 0,
      contract: row?.contract ?? '',
      value: row?.value ?? '',
      photo: player.code ? `https://resources.premierleague.com/premierleague/photos/players/110x140/p${player.code}.png` : '',
      status: player.status ?? 'a',
      news: player.news ?? '',
      chance: player.chance_of_playing_next_round ?? null,
      minutes: player.minutes ?? 0,
      goals: player.goals_scored ?? 0,
      assists: player.assists ?? 0,
      points: player.total_points ?? 0,
    };
  }).sort((a, b) => (GROUP_ORDER[a.group] - GROUP_ORDER[b.group])
    || (a.age - b.age)
    || a.name.localeCompare(b.name));
}

/**
 * The United squad row for an ESPN line-up name. Full names match first; a surname matches
 * only when it is unique, so "Fernandes" cannot pull in the wrong player.
 */
export function findSquadPlayer(name, players = []) {
  const wanted = plain(name);
  if (!wanted) return null;
  const exact = players.find((player) => plain(player.full || player.name) === wanted
    || plain(player.name) === wanted);
  if (exact) return exact;
  const last = wanted.split(' ').pop();
  if (!last) return null;
  const matches = players.filter((player) => {
    const full = plain(player.full || player.name);
    const web = plain(player.name);
    return full === last || web === last || full.endsWith(` ${last}`) || web.endsWith(` ${last}`);
  });
  return matches.length === 1 ? matches[0] : null;
}

export function availability(player) {
  const status = String(player?.status ?? 'a').toLowerCase();
  const news = String(player?.news ?? '');
  if (status === 'u' && /loan/i.test(news)) return { label: 'Loan', tone: 'muted' };
  if (status === 'i') return { label: 'Injured', tone: 'out' };
  if (status === 's') return { label: 'Suspended', tone: 'out' };
  if (status === 'd') return { label: player?.chance != null ? `Doubt ${player.chance}%` : 'Doubtful', tone: 'warn' };
  if (status === 'u') return { label: 'Unavailable', tone: 'out' };
  return { label: 'Fit', tone: 'fit' };
}

/** Transfermarkt's euro value, shown in pounds at the day's rate. */
export function valueInPounds(value, rate) {
  const match = String(value ?? '').match(/€([\d.]+)([MK])/);
  const fx = Number(rate);
  if (!match || !Number.isFinite(fx) || fx <= 0) return '';
  const amount = Number(match[1]) * (match[2].toUpperCase() === 'K' ? 0.001 : 1) * fx;
  const rounded = amount >= 10 ? Math.round(amount) : Math.round(amount * 10) / 10;
  return `≈£${rounded}m`;
}

export function contractText(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
}

/** Players whose deal ends in each year, nearest year first. */
export function contractSummary(players = []) {
  const byYear = new Map();
  for (const player of players) {
    const year = String(player.contract ?? '').slice(0, 4);
    if (!year) continue;
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(player.name);
  }
  return [...byYear.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, names]) => ({ year, names: names.sort((a, b) => a.localeCompare(b)) }));
}

const severity = (label) => (label === 'Injured' || label === 'Suspended' ? 0
  : label.startsWith('Doubt') ? 1
    : label === 'Unavailable' ? 2
      : label === 'Loan' ? 3 : 4);

/** Team news: anyone not fully fit, injuries and suspensions first. */
export function teamNews(players = []) {
  return players
    .map((player) => ({ ...player, state: availability(player) }))
    .filter((player) => player.state.label !== 'Fit')
    .sort((a, b) => severity(a.state.label) - severity(b.state.label) || a.name.localeCompare(b.name));
}

/** The loan-outs already in transfers.json, newest first. */
export function loansFromTransfers(transfers) {
  return (transfers?.united ?? [])
    .filter((deal) => deal.direction === 'out' && /loan/i.test(deal.kind))
    .map((deal) => ({ player: deal.player, club: deal.club, date: deal.date, link: deal.link }))
    .sort((a, b) => b.date - a.date);
}

/* ---------- Bruno Fernandes all-time tracker (Team desk + player card) ---------- */

/**
 * Historical United totals through 2025-26, before the live current season from ESPN is added.
 * `assistsAbove` are the all-time assist totals ahead of him (club, then Premier League), newest
 * list order; a rank is 1 plus how many of those are strictly above his total.
 */
export const BRUNO_FERNANDES = {
  id: '124091',
  teamId: '360',
  historyThrough: '2025-26',
  base: { pl: { goals: 71, assists: 72 }, all: { goals: 107, assists: 111 } },
  assistsAbove: { all: [270, 142, 121], pl: [162, 103, 80] },
};

/**
 * Club leaderboards around Bruno, used by the opened rankings view. Goals are read live from
 * mufcinfo; assists and G+A (Premier League era, where assists are recorded) are the settled
 * lists around him. Each G+A row keeps its goals and assists so the split can be shown.
 */
export const BRUNO_LEADERBOARDS = {
  allAssists: [
    { name: 'Ryan Giggs', value: 270 }, { name: 'Wayne Rooney', value: 142 }, { name: 'David Beckham', value: 121 },
    { name: 'Paul Scholes', value: 82 }, { name: 'Marcus Rashford', value: 78 }, { name: 'Bobby Charlton', value: 77 },
    { name: 'Cristiano Ronaldo', value: 73 }, { name: 'Nani', value: 65 }, { name: 'Eric Cantona', value: 63 },
  ],
  plAssists: [
    { name: 'Ryan Giggs', value: 162 }, { name: 'Wayne Rooney', value: 103 }, { name: 'David Beckham', value: 80 },
    { name: 'Eric Cantona', value: 56 }, { name: 'Paul Scholes', value: 55 },
  ],
  allGa: [
    { name: 'Ryan Giggs', goals: 168, assists: 270 }, { name: 'Wayne Rooney', goals: 253, assists: 142 },
    { name: 'Paul Scholes', goals: 155, assists: 82 }, { name: 'Cristiano Ronaldo', goals: 145, assists: 73 },
    { name: 'Marcus Rashford', goals: 138, assists: 78 }, { name: 'David Beckham', goals: 85, assists: 121 },
  ],
  plGa: [
    { name: 'Wayne Rooney', goals: 183, assists: 103 }, { name: 'Ryan Giggs', goals: 109, assists: 162 },
    { name: 'Paul Scholes', goals: 107, assists: 55 }, { name: 'David Beckham', goals: 62, assists: 80 },
    { name: 'Cristiano Ronaldo', goals: 103, assists: 37 },
  ],
};

/** Sum Bruno's current-season United splits from ESPN's athlete overview: Premier League and all comps. */
export function brunoSeasonFromOverview(overview, teamId = BRUNO_FERNANDES.teamId) {
  const statistics = overview?.statistics;
  const names = Array.isArray(statistics?.names) ? statistics.names : [];
  const splits = Array.isArray(statistics?.splits) ? statistics.splits : [];
  const goalIndex = names.indexOf('totalGoals');
  const assistIndex = names.indexOf('goalAssists');
  if (!splits.length || goalIndex < 0 || assistIndex < 0) return null;
  const out = { pl: { goals: 0, assists: 0 }, all: { goals: 0, assists: 0 } };
  let found = false;
  for (const split of splits) {
    if (String(split?.teamId ?? '') !== String(teamId)) continue;
    found = true;
    const goals = Math.max(0, Math.round(Number(split.stats?.[goalIndex]) || 0));
    const assists = Math.max(0, Math.round(Number(split.stats?.[assistIndex]) || 0));
    out.all.goals += goals;
    out.all.assists += assists;
    if (split.leagueSlug === 'eng.1') {
      out.pl.goals += goals;
      out.pl.assists += assists;
    }
  }
  return found ? out : null;
}

/** The season label on ESPN's splits, e.g. "2026-27". */
export function brunoSeasonLabel(overview) {
  const splits = Array.isArray(overview?.statistics?.splits) ? overview.statistics.splits : [];
  for (const split of splits) {
    const found = String(split?.displayName || '').match(/^(\d{4}-\d{2})\b/);
    if (found) return found[1];
  }
  return '';
}

/**
 * Bruno's all-time United totals: club history through the previous season plus the live current
 * season. In a new season the previous card's totals become the new history, so the job rolls
 * over without a manual edit. Returns `fallback` (last good answer) when ESPN has no United splits.
 */
export function brunoAllTime(overview, { allTimeGoalsRank = 20, plGoalsRank = 9, fallback = null } = {}) {
  const season = brunoSeasonFromOverview(overview);
  if (!season) return fallback;
  const previous = fallback && typeof fallback === 'object' && fallback.pl && fallback.all ? fallback : null;
  const currentSeason = brunoSeasonLabel(overview) || previous?.season || '2026-27';
  const rollover = Boolean(previous?.season && previous.season !== currentSeason);
  const validBase = (value) => value && value.pl && value.all
    && ['goals', 'assists'].every((key) => Number.isFinite(Number(value.pl[key])) && Number.isFinite(Number(value.all[key])));
  // A base saved by the current version of the card is pinned for the rest of the season; older
  // saved cards without the marker fall back to the corrected fixed history once.
  const pinned = validBase(previous?.base) && Boolean(previous?.historyThrough);
  const base = rollover
    ? {
      pl: { goals: Number(previous.pl.goals) || 0, assists: Number(previous.pl.assists) || 0 },
      all: { goals: Number(previous.all.goals) || 0, assists: Number(previous.all.assists) || 0 },
    }
    : pinned ? previous.base : BRUNO_FERNANDES.base;
  const historyThrough = rollover ? previous.season : pinned ? previous.historyThrough : BRUNO_FERNANDES.historyThrough;
  const pl = { goals: base.pl.goals + season.pl.goals, assists: base.pl.assists + season.pl.assists };
  const all = { goals: base.all.goals + season.all.goals, assists: base.all.assists + season.all.assists };
  const rank = (total, above) => 1 + above.filter((value) => value > total).length;
  const gaRank = (rows, goals, assists) => 1 + rows.filter((row) => {
    const ga = row.goals + row.assists;
    return ga > goals + assists || (ga === goals + assists && row.goals > goals);
  }).length;
  return {
    season: currentSeason,
    historyThrough,
    base: { pl: { ...base.pl }, all: { ...base.all } },
    pl: {
      ...pl, ga: pl.goals + pl.assists,
      goalsRank: Math.max(1, Number(plGoalsRank) || 9),
      assistsRank: rank(pl.assists, BRUNO_FERNANDES.assistsAbove.pl),
      gaRank: gaRank(BRUNO_LEADERBOARDS.plGa, pl.goals, pl.assists),
    },
    all: {
      ...all, ga: all.goals + all.assists,
      goalsRank: Math.max(1, Number(allTimeGoalsRank) || 20),
      assistsRank: rank(all.assists, BRUNO_FERNANDES.assistsAbove.all),
      gaRank: gaRank(BRUNO_LEADERBOARDS.allGa, all.goals, all.assists),
    },
  };
}

/** Bruno's place in a mufcinfo goalscorer list (`| 20. | [Fernandes, Bruno]` or `9.[Fernandes, Bruno]`). */
export function brunoGoalsRank(text, fallback = 0) {
  const found = String(text || '').match(/(\d+)\.(?:\s*\|\s*|\s*)\[Fernandes,\s*Bruno\]/i);
  const value = found ? Number(found[1]) : 0;
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** "Fernandes, Bruno" -> "Bruno Fernandes". */
const naturalName = (value) => {
  const parts = String(value || '').split(',').map((part) => part.trim()).filter(Boolean);
  return parts.length > 1 ? `${parts.slice(1).join(' ')} ${parts[0]}` : parts[0] || '';
};

/** The top of mufcinfo's all-time goalscorers table → [{ name, value }] in its order. */
export function parseAllTimeGoals(markdown, limit = 30) {
  const rows = [];
  const pattern = /\|\s*(\d+)\.\s*\|\s*\[([^\]]+)\]\([^)]+\)[^|]*\|[^|]*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/g;
  for (const found of String(markdown || '').matchAll(pattern)) {
    rows.push({ rank: Number(found[1]), name: naturalName(found[2]), value: Number(found[6]) });
  }
  return rows.sort((a, b) => a.rank - b.rank).slice(0, limit).map(({ name, value }) => ({ name, value }));
}

/** The top of mufcinfo's Premier League goalscorers page (one-line rows) → [{ name, value }]. */
export function parsePlGoals(text, limit = 20) {
  const source = String(text || '');
  const markers = [...source.matchAll(/(\d+)\.\[([^\]]+)\]\([^)]+\)/g)];
  const rows = [];
  const seen = new Set();
  for (let index = 0; index < markers.length; index += 1) {
    const marker = markers[index];
    const rank = Number(marker[1]);
    if (!rank || seen.has(rank)) continue;
    const chunk = source.slice(marker.index + marker[0].length, markers[index + 1]?.index ?? source.length)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
    const tail = chunk.match(/(\d+)\s+(\d+)\s+([\d.]+)\s*$/);
    if (!tail) continue;
    seen.add(rank);
    rows.push({ rank, name: naturalName(marker[2]), value: Number(tail[2]) });
  }
  return rows.sort((a, b) => a.rank - b.rank).slice(0, limit).map(({ name, value }) => ({ name, value }));
}

/** Official Premier League ranked-stats rows from one or more API pages → [{ id, name, value }]. */
export function parsePlLeaderboard(pages) {
  const list = Array.isArray(pages) ? pages : [pages];
  const rows = [];
  const seen = new Set();
  for (const page of list) {
    const content = Array.isArray(page?.stats?.content) ? page.stats.content : [];
    for (const row of content) {
      const id = row?.owner?.playerId != null ? String(row.owner.playerId) : '';
      const name = String(row?.owner?.name?.display || '').trim();
      const value = Number(row?.value);
      if (!name || !Number.isFinite(value)) continue;
      const key = id || name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ id, name, value: Math.max(0, Math.round(value)) });
    }
  }
  return rows;
}

/** Sort a ladder and give tied values the same place (e.g. 66, 66, 68). */
function tieRanked(rows, { detail = false, order = 'source' } = {}) {
  const sorted = rows.map((row, index) => ({ ...row, order: row.order ?? index }))
    .sort((a, b) => (b.value - a.value)
      || (order === 'goals' ? (b.goals - a.goals) || a.name.localeCompare(b.name) : a.order - b.order));
  let previousValue = null;
  let rank = 0;
  return sorted.map((row, index) => {
    if (row.value !== previousValue) {
      rank = index + 1;
      previousValue = row.value;
    }
    const out = { rank, name: row.name, value: row.value };
    if (detail) out.detail = `${row.goals}G ${row.assists}A`;
    return out;
  });
}

/** League-wide Goals or Assists ladder from official PL rows, with live Bruno totals and tied places. */
function leagueValueBoard(rows, live) {
  const prepared = rows.map((row, index) => ({
    name: row.name,
    value: Number(row.value) || 0,
    order: index,
  }));
  const found = prepared.find((row) => row.name === 'Bruno Fernandes');
  if (found) found.value = live;
  else prepared.push({ name: 'Bruno Fernandes', value: live, order: prepared.length });
  return tieRanked(prepared).slice(0, 100);
}

/** League-wide G+A ladder: combine official PL goals and assists lists (both columns) and rank ties. */
function leagueGaBoard(goalRows, assistRows, liveGoals, liveAssists) {
  const people = new Map();
  for (const row of goalRows) {
    const key = row.name.toLowerCase();
    const person = people.get(key) || { name: row.name, goals: 0, assists: 0 };
    person.goals = Number(row.value) || 0;
    people.set(key, person);
  }
  for (const row of assistRows) {
    const key = row.name.toLowerCase();
    const person = people.get(key) || { name: row.name, goals: 0, assists: 0 };
    person.assists = Number(row.value) || 0;
    people.set(key, person);
  }
  const bruno = people.get('bruno fernandes') || { name: 'Bruno Fernandes', goals: 0, assists: 0 };
  bruno.name = 'Bruno Fernandes';
  bruno.goals = liveGoals;
  bruno.assists = liveAssists;
  people.set('bruno fernandes', bruno);
  const prepared = [...people.values()].map((person) => ({
    ...person, value: person.goals + person.assists,
  }));
  return tieRanked(prepared, { detail: true, order: 'goals' }).slice(0, 100);
}

/** Rebuild the saved league G+A ladder on a failed PL read, updating Bruno's live totals. */
function savedLeagueGaBoard(rows, liveGoals, liveAssists) {
  const prepared = rows.map((row) => {
    const found = String(row.detail || '').match(/^(\d+)G\s+(\d+)A$/);
    return {
      name: row.name,
      goals: found ? Number(found[1]) : 0,
      assists: found ? Number(found[2]) : 0,
      value: Number(row.value) || 0,
    };
  });
  const bruno = prepared.find((row) => row.name === 'Bruno Fernandes');
  if (bruno) {
    bruno.goals = liveGoals;
    bruno.assists = liveAssists;
    bruno.value = liveGoals + liveAssists;
  } else {
    prepared.push({ name: 'Bruno Fernandes', goals: liveGoals, assists: liveAssists, value: liveGoals + liveAssists });
  }
  return tieRanked(prepared, { detail: true, order: 'goals' }).slice(0, 100);
}

/** Bruno's all-time Premier League-wide totals and places from the league ladders. */
export function brunoLeagueRanks(boards) {
  const league = boards?.league;
  if (!league?.goals?.length || !league?.assists?.length || !league?.ga?.length) return null;
  const find = (rows) => rows.find((row) => row.name === 'Bruno Fernandes');
  const goals = find(league.goals);
  const assists = find(league.assists);
  const ga = find(league.ga);
  if (!goals || !assists || !ga) return null;
  return {
    goals: goals.value,
    assists: assists.value,
    ga: ga.value,
    goalsRank: goals.rank,
    assistsRank: assists.rank,
    gaRank: ga.rank,
  };
}

/**
 * The nine ladders for the opened Rankings view: all competitions and Man Utd's Premier League
 * record (both club lists), plus the whole Premier League's all-time tables, each for Goals,
 * Assists and G+A. Goal ladders use the mufcinfo rows (or last saved rows if that read failed);
 * assists and G+A use the settled lists around Bruno, with Bruno's live totals inserted.
 * The league ladders come from the official Premier League tables (top scorers + every recorded
 * assist total, so the G+A column is exact for the top of the list). G+A uses the Premier League
 * era because pre-1992 assists weren't recorded.
 */
export function brunoBoards(bruno, { allGoals = [], plGoals = [], leagueGoals = [], leagueAssists = [], previous = null } = {}) {
  if (!bruno?.pl || !bruno?.all) return previous || null;
  const goalBoard = (rows, fallbackRows, live) => {
    const source = rows?.length ? rows : (fallbackRows || []);
    const prepared = source.map((row, index) => ({ name: row.name, value: Number(row.value) || 0, order: index }));
    const found = prepared.find((row) => row.name === 'Bruno Fernandes');
    if (found) found.value = live;
    else prepared.push({ name: 'Bruno Fernandes', value: live, order: prepared.length });
    return prepared.sort((a, b) => (b.value - a.value) || (a.order - b.order))
      .map((row, index) => ({ rank: index + 1, name: row.name, value: row.value }));
  };
  const assistBoard = (rows, live) => {
    const prepared = rows.map((row) => ({ name: row.name, value: row.value }));
    prepared.push({ name: 'Bruno Fernandes', value: live });
    return prepared.sort((a, b) => (b.value - a.value) || a.name.localeCompare(b.name))
      .map((row, index) => ({ rank: index + 1, name: row.name, value: row.value }));
  };
  const gaBoard = (rows, liveGoals, liveAssists) => {
    const prepared = rows.map((row) => ({ name: row.name, goals: row.goals, assists: row.assists }));
    prepared.push({ name: 'Bruno Fernandes', goals: liveGoals, assists: liveAssists });
    return prepared
      .map((row) => ({ ...row, value: row.goals + row.assists }))
      .sort((a, b) => (b.value - a.value) || (b.goals - a.goals) || a.name.localeCompare(b.name))
      .map((row, index) => ({ rank: index + 1, name: row.name, value: row.value, detail: `${row.goals}G ${row.assists}A` }));
  };
  const previousGoals = (scope) => (previous?.[scope]?.goals || []).map((row) => ({ name: row.name, value: row.value }));
  const previousLeague = previous?.league ?? null;
  let league = null;
  if (leagueGoals?.length && leagueAssists?.length) {
    league = {
      goals: leagueValueBoard(leagueGoals, bruno.pl.goals),
      assists: leagueValueBoard(leagueAssists, bruno.pl.assists),
      ga: leagueGaBoard(leagueGoals, leagueAssists, bruno.pl.goals, bruno.pl.assists),
    };
  } else if (previousLeague?.goals?.length && previousLeague?.assists?.length && previousLeague?.ga?.length) {
    league = {
      goals: leagueValueBoard(previousLeague.goals, bruno.pl.goals),
      assists: leagueValueBoard(previousLeague.assists, bruno.pl.assists),
      ga: savedLeagueGaBoard(previousLeague.ga, bruno.pl.goals, bruno.pl.assists),
    };
  }
  return {
    all: {
      goals: goalBoard(allGoals, previousGoals('all'), bruno.all.goals),
      assists: assistBoard(BRUNO_LEADERBOARDS.allAssists, bruno.all.assists),
      ga: gaBoard(BRUNO_LEADERBOARDS.allGa, bruno.all.goals, bruno.all.assists),
    },
    pl: {
      goals: goalBoard(plGoals, previousGoals('pl'), bruno.pl.goals),
      assists: assistBoard(BRUNO_LEADERBOARDS.plAssists, bruno.pl.assists),
      ga: gaBoard(BRUNO_LEADERBOARDS.plGa, bruno.pl.goals, bruno.pl.assists),
    },
    ...(league ? { league } : {}),
  };
}
