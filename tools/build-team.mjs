// The Team desk's data: the current squad with availability/form from FPL and contract
// dates from Transfermarkt. The Reader job runs this about once an hour; it stays quiet
// when nothing has changed.

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { brunoAllTime, brunoBoards, brunoGoalsRank, loansFromTransfers, mergeSquad, parseAllTimeGoals, parseFplRecent, parsePlGoals, parseTransfermarktSquad } from '../src/team.js';

const OUT = new URL('../team.json', import.meta.url);
const TRANSFERS = new URL('../transfers.json', import.meta.url);
const FPL = 'https://fantasy.premierleague.com/api/bootstrap-static/';
const TM = 'https://r.jina.ai/https://www.transfermarkt.co.uk/manchester-united/kader/verein/985/plus/1';
const FX = 'https://api.frankfurter.app/latest?from=EUR&to=GBP';
const BRUNO_ESPN = 'https://site.web.api.espn.com/apis/common/v3/sports/soccer/eng.1/athletes/124091/overview';
const BRUNO_ALL_TIME_GOALS = 'https://r.jina.ai/https://www.mufcinfo.com/manupag/all_players_all_goals/all_players_all_goals.html';
const BRUNO_PL_GOALS = 'https://r.jina.ai/https://www.mufcinfo.com/manupag/complete_all_time_goalscoring_records/domestic_competition/all_premiership_goals.html';
const HOUR = 3600000;
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

const get = (url, asJson = false, timeout = 30000) => fetch(url, {
  headers: { 'user-agent': UA, accept: asJson ? 'application/json' : 'text/plain' },
  signal: AbortSignal.timeout(timeout),
})
  .then((response) => (response.ok ? (asJson ? response.json() : response.text()) : null))
  .catch(() => null);

async function main() {
  const now = Date.now();
  let previous = {};
  try { previous = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch { /* first run */ }
  if (!process.env.FORCE_TEAM && previous.updated && now - previous.updated < HOUR) return;

  const fpl = await get(FPL, true);
  if (!fpl) throw new Error('FPL unavailable');
  const team = (fpl.teams ?? []).find((item) => item.short_name === 'MUN' || /man(?:chester)? utd|manchester united/i.test(item.name));
  if (!team) throw new Error('Man Utd not in FPL');
  const elements = (fpl.elements ?? []).filter((player) => {
    if (player.team !== team.id) return false;
    const news = String(player.news ?? '');
    // FPL keeps departed and loaned-out players in the old club's list.
    if (player.status === 'u' && /permanent|left the club/i.test(news)) return false;
    if (player.status === 'u' && /loan/i.test(news)) return false;
    return true;
  });
  const [transfermarktText, fxAnswer, brunoOverview, allTimeGoalsPage, plGoalsPage] = await Promise.all([
    get(TM, false, 45000),
    get(FX, true, 15000),
    get(BRUNO_ESPN, true, 20000),
    get(BRUNO_ALL_TIME_GOALS, false, 30000),
    get(BRUNO_PL_GOALS, false, 30000),
  ]);
  const transfermarkt = parseTransfermarktSquad(transfermarktText ?? '');
  const fx = Number(fxAnswer?.rates?.GBP) || Number(previous.fx) || 0;
  // Bruno's all-time United card: fixed history + live current-season ESPN splits. A failed read
  // keeps last hour's numbers; failed rank pages keep the last known place.
  const brunoRankAll = brunoGoalsRank(allTimeGoalsPage, previous.bruno?.all?.goalsRank || 20);
  const brunoRankPl = brunoGoalsRank(plGoalsPage, previous.bruno?.pl?.goalsRank || 9);
  const brunoBase = brunoAllTime(brunoOverview, { allTimeGoalsRank: brunoRankAll, plGoalsRank: brunoRankPl, fallback: previous.bruno ?? null });
  const brunoLadders = brunoBase ? brunoBoards(brunoBase, {
    allGoals: parseAllTimeGoals(allTimeGoalsPage ?? ''),
    plGoals: parsePlGoals(plGoalsPage ?? ''),
    previous: previous.bruno?.boards ?? null,
  }) : null;
  const bruno = brunoBase ? { ...brunoBase, ...(brunoLadders ? { boards: brunoLadders } : {}) } : previous.bruno ?? null;
  let transfers = {};
  try { transfers = JSON.parse(fs.readFileSync(TRANSFERS, 'utf8')); } catch { /* the transfer job hasn't run yet */ }

  // A failed Transfermarkt or FX fetch must not wipe the last good contracts and values.
  const before = new Map((previous.players ?? []).map((player) => [player.name.toLowerCase(), player]));
  const fresh = mergeSquad(elements, transfermarkt);
  const players = fresh.map((player) => {
    const old = before.get(player.name.toLowerCase());
    return old ? {
      ...player,
      contract: player.contract || old.contract,
      value: player.value || old.value,
      age: player.age || old.age,
      position: player.position || old.position,
      shirt: player.shirt || old.shirt || 0,
    } : player;
  });

  // Recent league form: one FPL read per player. A failed read keeps last hour's form.
  for (let at = 0; at < players.length; at += 5) {
    await Promise.all(players.slice(at, at + 5).map(async (player) => {
      const old = before.get(player.name.toLowerCase());
      if (!player.id) {
        player.recent = old?.recent ?? [];
        return;
      }
      const answer = await get(`https://fantasy.premierleague.com/api/element-summary/${player.id}/`, true, 20000);
      player.recent = answer?.history?.length
        ? parseFplRecent(answer.history, fpl.teams, now)
        : old?.recent ?? [];
    }));
  }

  const data = {
    updated: now,
    team: team.name,
    fx,
    players,
    loans: loansFromTransfers(transfers),
    ...(bruno ? { bruno } : {}),
  };
  const next = `${JSON.stringify(data, null, 1)}\n`;
  if (JSON.stringify(previous.players) === JSON.stringify(data.players)
    && JSON.stringify(previous.loans) === JSON.stringify(data.loans)
    && JSON.stringify(previous.bruno ?? null) === JSON.stringify(data.bruno ?? null)
    && previous.team === data.team
    && previous.fx === data.fx) return;

  fs.writeFileSync(OUT, next);
  const out = data.players.filter((player) => player.status !== 'a').length;
  console.log(`Team desk: ${data.players.length} players (${out} not fully fit), ${data.loans.length} loans out; ${transfermarkt.length} contract rows.`);
  if (bruno) console.log(`Bruno all-time: PL ${bruno.pl.goals}G ${bruno.pl.assists}A (${bruno.pl.goalsRank}/${bruno.pl.assistsRank}), all comps ${bruno.all.goals}G ${bruno.all.assists}A (${bruno.all.goalsRank}/${bruno.all.assistsRank}).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
