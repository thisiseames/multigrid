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
  base: { pl: { goals: 71, assists: 73 }, all: { goals: 107, assists: 111 } },
  assistsAbove: { all: [270, 142, 121], pl: [162, 103, 80] },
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
  const base = rollover
    ? {
      pl: { goals: Number(previous.pl.goals) || 0, assists: Number(previous.pl.assists) || 0 },
      all: { goals: Number(previous.all.goals) || 0, assists: Number(previous.all.assists) || 0 },
    }
    : validBase(previous?.base) ? previous.base : BRUNO_FERNANDES.base;
  const pl = { goals: base.pl.goals + season.pl.goals, assists: base.pl.assists + season.pl.assists };
  const all = { goals: base.all.goals + season.all.goals, assists: base.all.assists + season.all.assists };
  const rank = (total, above) => 1 + above.filter((value) => value > total).length;
  return {
    season: currentSeason,
    base: { pl: { ...base.pl }, all: { ...base.all } },
    pl: {
      ...pl, ga: pl.goals + pl.assists,
      goalsRank: Math.max(1, Number(plGoalsRank) || 9),
      assistsRank: rank(pl.assists, BRUNO_FERNANDES.assistsAbove.pl),
    },
    all: {
      ...all, ga: all.goals + all.assists,
      goalsRank: Math.max(1, Number(allTimeGoalsRank) || 20),
      assistsRank: rank(all.assists, BRUNO_FERNANDES.assistsAbove.all),
    },
  };
}

/** Bruno's place in a mufcinfo goalscorer list (`| 20. | [Fernandes, Bruno]` or `9.[Fernandes, Bruno]`). */
export function brunoGoalsRank(text, fallback = 0) {
  const found = String(text || '').match(/(\d+)\.(?:\s*\|\s*|\s*)\[Fernandes,\s*Bruno\]/i);
  const value = found ? Number(found[1]) : 0;
  return Number.isFinite(value) && value > 0 ? value : fallback;
}
