import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRUNO_FERNANDES, availability, brunoAllTime, brunoBoards, brunoGoalsRank, brunoLeagueRanks, brunoSeasonFromOverview, brunoSeasonLabel, contractSummary, contractText, findSquadPlayer, loansFromTransfers, mergeSquad, parseAllTimeGoals, parseFplRecent, parsePlGoals, parsePlLeaderboard, parseTransfermarktSquad, teamNews, valueInPounds,
} from '../src/team.js';

const tm = `
| 15 | ![Image 23: Leny Yoro](x)[Leny Yoro](https://www.transfermarkt.co.uk/leny-yoro/profil/spieler/923831) Centre-Back | 13/11/2005 (21) | ![Image](x) | 6 ft 3 in | right | 18/07/2024 | [Lille](x) | 30/06/2029 | [€45.00M](x) |
| 20 | ![Image 54: Carlos Baleba](x)[Carlos Baleba](https://www.transfermarkt.co.uk/carlos-baleba/profil/spieler/973085) Defensive Midfield | 03/01/2004 (22) | ![Image](x) | 5 ft 10 in | left | 25/08/2026 | [Brighton](x) | 30/06/2031 | [€65.00M](x) |
| 17 | ![Image 59: Andrey Santos](x)[Andrey Santos](https://www.transfermarkt.co.uk/andrey-santos/profil/spieler/743600) Defensive Midfield | 03/05/2004 (22) | ![Image](x) | 5 ft 11 in | right | 13/07/2026 | [Chelsea](x) | 30/06/2031 | [€45.00M](x) |
| 12 | ![Image 7: Karl Darlow](x)[Karl Darlow](https://www.transfermarkt.co.uk/karl-darlow/profil/spieler/99397) Goalkeeper | 08/10/1990 (36) | ![Image](x) | 6 ft 3 in | right | 14/07/2026 | [Leeds](x) | 30/06/2028 | [€200.0K](x) |
| 19 | ![Image 97: Bryan Mbeumo](x)[Bryan Mbeumo](https://www.transfermarkt.co.uk/bryan-mbeumo/profil/spieler/413039) Right Winger | 07/08/1999 (27) | ![Image](x) | 5 ft 7 in | left | 21/07/2025 | [Brentford](x) | 30/06/2030 | [€75.00M](x) |
`;

const element = (first, second, web, type, extra = {}) => ({
  first_name: first, second_name: second, web_name: web, element_type: type,
  status: 'a', news: '', chance_of_playing_next_round: null,
  minutes: 0, goals_scored: 0, assists: 0, total_points: 0, ...extra,
});

test('the squad page gives position, age, contract and value', () => {
  const rows = parseTransfermarktSquad(tm);
  assert.equal(rows.length, 5);
  assert.deepEqual(rows[1], {
    name: 'Carlos Baleba', shirt: 20, position: 'Defensive Midfield', age: 22,
    contract: '2031-06-30', value: '€65.00M',
  });
  assert.equal(rows[0].contract, '2029-06-30');
  assert.equal(rows[3].value, '€200.0K');
  assert.equal(rows[4].position, 'Right Winger');
});

test('FPL availability and form merge with the contract rows by name', () => {
  const players = mergeSquad([
    element('Carlos', 'Baleba', 'Baleba', 3, { id: 42, squad_number: 18, code: 535301, status: 'i', news: 'Hamstring injury - Unknown return date', minutes: 232, goals_scored: 2, assists: 3, total_points: 8 }),
    element('Andrey', 'Nascimento dos Santos', 'Andrey Santos', 3),
    element('Kobbie', 'Mainoo', 'Mainoo', 3),
    element('Senne', 'Lammens', 'Lammens', 1),
    element('Bryan', 'Mbeumo', 'Mbeumo', 3),
  ], parseTransfermarktSquad(tm));
  const baleba = players.find((player) => player.name === 'Baleba');
  assert.equal(baleba.group, 'MID');
  assert.equal(baleba.position, 'Defensive Midfield');
  assert.equal(baleba.age, 22);
  assert.equal(baleba.contract, '2031-06-30');
  assert.equal(baleba.minutes, 232);
  assert.equal(baleba.goals, 2);
  assert.equal(baleba.assists, 3);
  assert.equal(baleba.id, 42);
  assert.equal(baleba.shirt, 20);
  assert.ok(baleba.photo.endsWith('/p535301.png'));
  assert.equal(players[0].group, 'GK');
  const santos = players.find((player) => player.name === 'Andrey Santos');
  assert.equal(santos.contract, '2031-06-30');
  assert.equal(players.find((player) => player.name === 'Mainoo').contract, '');
  assert.equal(players.find((player) => player.name === 'Mbeumo').group, 'FWD');
});

test('an FPL initial finds the full Transfermarkt name without guessing a shared surname', () => {
  const rows = [
    { name: 'Bruno Fernandes', shirt: 8, position: 'Attacking Midfield', age: 31, contract: '2027-06-30', value: '€70.00M' },
    { name: 'Tyler Fletcher', shirt: 38, position: 'Central Midfield', age: 19, contract: '2028-06-30', value: '€2.00M' },
  ];
  const players = mergeSquad([
    element('Bruno', 'Borges Fernandes', 'B.Fernandes', 3),
    element('Jack', 'Fletcher', 'J.Fletcher', 3),
    element('Tyler', 'Fletcher', 'Fletcher', 3),
  ], rows);
  const bruno = players.find((player) => player.name === 'B.Fernandes');
  assert.equal(bruno.contract, '2027-06-30');
  assert.equal(bruno.shirt, 8);
  assert.equal(bruno.position, 'Attacking Midfield');
  assert.equal(players.find((player) => player.name === 'J.Fletcher').contract, '');
  assert.equal(players.find((player) => player.name === 'Fletcher').contract, '2028-06-30');
});

test('availability labels cover fit, doubt, injury, suspension and loan', () => {
  assert.deepEqual(availability({ status: 'a' }), { label: 'Fit', tone: 'fit' });
  assert.deepEqual(availability({ status: 'd', chance: 75 }), { label: 'Doubt 75%', tone: 'warn' });
  assert.deepEqual(availability({ status: 'i' }), { label: 'Injured', tone: 'out' });
  assert.deepEqual(availability({ status: 's' }), { label: 'Suspended', tone: 'out' });
  assert.deepEqual(availability({ status: 'u', news: 'Has joined Celta Vigo on loan' }), { label: 'Loan', tone: 'muted' });
});

test('contracts group by year and team news puts injuries first', () => {
  const players = [
    { name: 'Bruno Fernandes', contract: '2027-06-30', status: 'a', news: '' },
    { name: 'Harry Maguire', contract: '2027-06-30', status: 'a', news: '' },
    { name: 'Leny Yoro', contract: '2029-06-30', status: 'i', news: 'Injured' },
    { name: 'Karl Darlow', contract: '2028-06-30', status: 'd', chance: 75, news: '' },
  ];
  assert.deepEqual(contractSummary(players), [
    { year: '2027', names: ['Bruno Fernandes', 'Harry Maguire'] },
    { year: '2028', names: ['Karl Darlow'] },
    { year: '2029', names: ['Leny Yoro'] },
  ]);
  assert.deepEqual(teamNews(players).map((player) => player.name), ['Leny Yoro', 'Karl Darlow']);
  assert.equal(contractText('2031-06-30'), 'Jun 2031');
  assert.equal(valueInPounds('€65.00M', 0.83735), '≈£54m');
  assert.equal(valueInPounds('€200.0K', 0.83735), '≈£0.2m');
  assert.equal(valueInPounds('', 0.8), '');
});

test('loans come from the transfer desk and only include loans out', () => {
  assert.deepEqual(loansFromTransfers({ united: [
    { player: 'Dan Gore', direction: 'out', kind: 'Loan out', club: 'Luton', date: 3 },
    { player: 'Radek Vitek', direction: 'out', kind: 'Sold', club: 'Middlesbrough', date: 2 },
    { player: 'Carlos Baleba', direction: 'in', kind: 'Signed', club: 'Brighton', date: 1 },
  ] }), [{ player: 'Dan Gore', club: 'Luton', date: 3, link: undefined }]);
});


test('FPL history becomes the last five finished games', () => {
  const teams = [{ id: 7, short_name: 'EVE' }, { id: 11, short_name: 'MCI' }];
  const history = [
    { round: 10, opponent_team: 7, was_home: true, kickoff_time: '2026-11-01T15:00:00Z', minutes: 92, goals_scored: 1, assists: 0, total_points: 8, bonus: 2, team_h_score: 2, team_a_score: 1 },
    { round: 11, opponent_team: 11, was_home: false, kickoff_time: '2026-11-08T15:00:00Z', minutes: 0, goals_scored: 0, assists: 0, total_points: 0, bonus: 0, team_h_score: 3, team_a_score: 0 },
    { round: 12, opponent_team: 7, was_home: false, kickoff_time: '2099-01-01T15:00:00Z', minutes: 90, goals_scored: 2, assists: 0, total_points: 12, bonus: 3, team_h_score: null, team_a_score: null },
  ];
  const recent = parseFplRecent(history, teams, Date.parse('2026-11-30T00:00:00Z'));
  assert.deepEqual(recent, [
    { round: 10, opponent: 'EVE', home: true, minutes: 92, goals: 1, assists: 0, points: 8, bonus: 2, date: '2026-11-01' },
    { round: 11, opponent: 'MCI', home: false, minutes: 0, goals: 0, assists: 0, points: 0, bonus: 0, date: '2026-11-08' },
  ]);
  assert.deepEqual(parseFplRecent([], teams), []);
});

test('a line-up name finds its United squad row, without guessing between surnames', () => {
  const players = [
    { name: 'B.Fernandes', full: 'Bruno Borges Fernandes' },
    { name: 'Martinez', full: 'Lisandro Martínez' },
    { name: 'Lammens', full: 'Senne Lammens' },
    { name: 'Fletcher', full: 'Tyler Fletcher' },
    { name: 'J.Fletcher', full: 'Jack Fletcher' },
  ];
  assert.equal(findSquadPlayer('Bruno Fernandes', players)?.name, 'B.Fernandes');
  assert.equal(findSquadPlayer('Lisandro Martinez', players)?.name, 'Martinez');
  assert.equal(findSquadPlayer('Senne Lammens', players)?.name, 'Lammens');
  assert.equal(findSquadPlayer('Fletcher', players)?.name, 'Fletcher');
  assert.equal(findSquadPlayer('Jack Fletcher', players)?.name, 'J.Fletcher');
  assert.equal(findSquadPlayer('Callum Wilson', players), null);
  assert.equal(findSquadPlayer('', players), null);
  assert.equal(findSquadPlayer('Smith', [{ name: 'A', full: 'Alex Smith' }, { name: 'B', full: 'Sam Smith' }]), null);
});

const BRUNO_OVERVIEW = {
  statistics: {
    names: ['starts', 'totalGoals', 'goalAssists'],
    splits: [
      { displayName: '2026-27 UEFA Nations League', teamId: '482', leagueSlug: 'uefa.nations', stats: ['6', '1', '2'] },
      { displayName: '2026-27 Champions League', teamId: '360', leagueSlug: 'uefa.champions', stats: ['6', '4', '0'] },
      { displayName: '2026-27 English Premier League', teamId: '360', leagueSlug: 'eng.1', stats: ['15', '7', '4'] },
      { displayName: '2026-27 Carabao Cup', teamId: '360', leagueSlug: 'eng.league_cup', stats: ['0', '0', '0'] },
    ],
  },
};

test('Bruno all-time: current season United splits add to club history for PL and all competitions', () => {
  assert.deepEqual(brunoSeasonFromOverview(BRUNO_OVERVIEW), { pl: { goals: 7, assists: 4 }, all: { goals: 11, assists: 4 } });
  assert.equal(brunoSeasonFromOverview({ statistics: { names: ['totalGoals', 'goalAssists'], splits: [{ teamId: '482', leagueSlug: 'uefa.nations', stats: ['1', '2'] }] } }), null);
  const allTime = brunoAllTime(BRUNO_OVERVIEW);
  assert.deepEqual(allTime.pl, { goals: 78, assists: 76, ga: 154, goalsRank: 9, assistsRank: 4, gaRank: 4 });
  assert.deepEqual(allTime.all, { goals: 118, assists: 115, ga: 233, goalsRank: 20, assistsRank: 4, gaRank: 4 });
  // A failed current-season read keeps the last good answer instead of wiping the card.
  assert.deepEqual(brunoAllTime(null, { fallback: allTime }), allTime);
  // Passing a rival in the assist thresholds moves the place; custom goal ranks are kept.
  const climbed = brunoAllTime({ statistics: { names: ['totalGoals', 'goalAssists'], splits: [
    { teamId: '360', leagueSlug: 'eng.1', stats: ['1', '8'] },
    { teamId: '360', leagueSlug: 'uefa.champions', stats: ['1', '7'] },
  ] } }, { allTimeGoalsRank: 19, plGoalsRank: 8 });
  assert.equal(climbed.pl.assists, 80);
  assert.equal(climbed.pl.assistsRank, 3);
  assert.equal(climbed.all.assists, 126);
  assert.equal(climbed.all.assistsRank, 3);
  assert.equal(climbed.pl.goalsRank, 8);
  assert.equal(climbed.all.goalsRank, 19);
  assert.equal(BRUNO_FERNANDES.teamId, '360');
  // A saved card from before the base marker gets the corrected 2025-26 history once, not the old 73 assists.
  const legacy = { ...allTime, historyThrough: undefined, base: { pl: { goals: 71, assists: 73 }, all: allTime.base.all } };
  const migrated = brunoAllTime(BRUNO_OVERVIEW, { fallback: legacy });
  assert.deepEqual(migrated.base.pl, { goals: 71, assists: 72 });
  assert.equal(migrated.pl.assists, 76);
  assert.equal(migrated.historyThrough, '2025-26');
  // The next season rolls last season's totals into history instead of adding this season twice.
  const nextSeason = {
    statistics: {
      names: ['totalGoals', 'goalAssists'],
      splits: [
        { displayName: '2027-28 English Premier League', teamId: '360', leagueSlug: 'eng.1', stats: ['5', '2'] },
        { displayName: '2027-28 Champions League', teamId: '360', leagueSlug: 'uefa.champions', stats: ['3', '1'] },
      ],
    },
  };
  assert.equal(brunoSeasonLabel(nextSeason), '2027-28');
  const rolled = brunoAllTime(nextSeason, { fallback: allTime });
  assert.equal(rolled.season, '2027-28');
  assert.deepEqual(rolled.base.pl, { goals: 78, assists: 76 });
  assert.equal(rolled.pl.goals, 83);
  assert.equal(rolled.pl.assists, 78);
  assert.equal(rolled.all.goals, 126);
  assert.equal(rolled.all.assists, 118);
  // Within the same season, the stored base stays fixed (this season's stats are only added once).
  const same = brunoAllTime(nextSeason, { fallback: rolled });
  assert.equal(same.season, '2027-28');
  assert.deepEqual(same.base.pl, { goals: 78, assists: 76 });
  assert.equal(same.pl.goals, 83);
  assert.equal(same.pl.assists, 78);
  assert.equal(same.all.goals, 126);
});

test('Bruno goal-scorer place: reads the club and Premier League record tables', () => {
  assert.equal(brunoGoalsRank('| 20. | [Fernandes, Bruno](https://example.test) | Portugal | 2020-Present | 349 | 118 |'), 20);
  assert.equal(brunoGoalsRank('9.[Fernandes, Bruno](https://example.test)![Image](x) Portugal 2020-Present 245 78'), 9);
  assert.equal(brunoGoalsRank('no row here', 9), 9);
  assert.equal(brunoGoalsRank(null, 0), 0);
});

test('Bruno rankings: goal tables parse, and the ladders show the names either side of him', () => {
  const allTimeMarkdown = [
    '| 1. | [Rooney, Wayne](https://x) | ![Image](x) England | 2004-2017 | forward | 559 | 253 | 0.453 |',
    '| 19. | [Cole, Andrew](https://x) | ![Image](x) England | 1995-2002 | forward | 275 | 121 | 0.440 |',
    '| 20. | [Fernandes, Bruno](https://x) | ![Image](x) Portugal | 2020-Present* | midfielder | 349 | 118 | 0.338 |',
    '| 21. | [Turnbull, Sandy](https://x) | ![Image](x) Scotland | 1906-1915 | forward | 247 | 101 | 0.409 |',
  ].join('\n');
  assert.deepEqual(parseAllTimeGoals(allTimeMarkdown), [
    { name: 'Wayne Rooney', value: 253 },
    { name: 'Andrew Cole', value: 121 },
    { name: 'Bruno Fernandes', value: 118 },
    { name: 'Sandy Turnbull', value: 101 },
  ]);
  const plText = '1.[Rooney, Wayne](https://x)![Image 1: England](x) England 2004-2017 393 183 0.466 9.[Fernandes, Bruno](https://x)![Image 2: Portugal](x) Portugal 2020-Present*245 78 0.318 10.[Cantona, Eric](https://x)![Image 3: France](x) France 1992-1997 143 64 0.448';
  assert.deepEqual(parsePlGoals(plText), [
    { name: 'Wayne Rooney', value: 183 },
    { name: 'Bruno Fernandes', value: 78 },
    { name: 'Eric Cantona', value: 64 },
  ]);
  const allTime = brunoAllTime(BRUNO_OVERVIEW);
  const boards = brunoBoards(allTime, {
    allGoals: parseAllTimeGoals(allTimeMarkdown),
    plGoals: parsePlGoals(plText),
  });
  assert.deepEqual(boards.all.goals, [
    { rank: 1, name: 'Wayne Rooney', value: 253 },
    { rank: 2, name: 'Andrew Cole', value: 121 },
    { rank: 3, name: 'Bruno Fernandes', value: 118 },
    { rank: 4, name: 'Sandy Turnbull', value: 101 },
  ]);
  assert.deepEqual(boards.pl.goals.map((row) => [row.rank, row.name, row.value]), [
    [1, 'Wayne Rooney', 183], [2, 'Bruno Fernandes', 78], [3, 'Eric Cantona', 64],
  ]);
  assert.deepEqual(boards.all.assists.find((row) => row.name === 'Bruno Fernandes'), { rank: 4, name: 'Bruno Fernandes', value: 115 });
  assert.deepEqual(boards.pl.assists.find((row) => row.name === 'Bruno Fernandes'), { rank: 4, name: 'Bruno Fernandes', value: 76 });
  assert.deepEqual(boards.all.ga.find((row) => row.name === 'Bruno Fernandes'), { rank: 4, name: 'Bruno Fernandes', value: 233, detail: '118G 115A' });
  assert.deepEqual(boards.pl.ga.find((row) => row.name === 'Bruno Fernandes'), { rank: 4, name: 'Bruno Fernandes', value: 154, detail: '78G 76A' });
  assert.deepEqual(boards.all.ga.slice(0, 5).map((row) => row.name), ['Ryan Giggs', 'Wayne Rooney', 'Paul Scholes', 'Bruno Fernandes', 'Cristiano Ronaldo']);
  assert.deepEqual(boards.pl.ga.map((row) => row.name), ['Wayne Rooney', 'Ryan Giggs', 'Paul Scholes', 'Bruno Fernandes', 'David Beckham', 'Cristiano Ronaldo']);
  // A failed goals-page read keeps the last saved goal ladders and updates Bruno's place in them.
  const kept = brunoBoards(allTime, { previous: boards });
  assert.deepEqual(kept.all.goals, boards.all.goals);
  assert.deepEqual(kept.pl.goals, boards.pl.goals);
  assert.equal(kept.league, undefined);
  assert.equal(brunoLeagueRanks(boards), null);
});

test('Bruno Premier League-wide ladders: official tables, shared places and both columns for G+A', () => {
  const page = (...rows) => ({ stats: { content: rows.map(([id, name, value]) => ({ owner: { playerId: id, name: { display: name } }, value })) } });
  assert.deepEqual(parsePlLeaderboard(page([1, 'Alan Shearer', 260], [2, 'Bruno Fernandes', 78], [2, 'Bruno Fernandes', 78])), [
    { id: '1', name: 'Alan Shearer', value: 260 },
    { id: '2', name: 'Bruno Fernandes', value: 78 },
  ]);
  assert.deepEqual(parsePlLeaderboard([page([1, 'A', 2]), page([2, 'B', 1])]), [
    { id: '1', name: 'A', value: 2 }, { id: '2', name: 'B', value: 1 },
  ]);
  assert.deepEqual(parsePlLeaderboard(null), []);
  const goalsPage = page(
    [1, 'Alan Shearer', 260], [2, 'Teddy Sheringham', 146], [3, 'Jermain Defoe', 162], [4, 'Romelu Lukaku', 121],
    [5, 'Dion Dublin', 111], [6, 'Didier Drogba', 104], [7, 'Erling Haaland', 127], [8, 'Bruno Fernandes', 75],
    [9, 'Tony Cottee', 78], [10, 'Daniel Sturridge', 76], [11, 'David Silva', 60], [12, 'Christian Eriksen', 50],
  );
  const assistsPage = page(
    [1, 'Alan Shearer', 64], [2, 'Teddy Sheringham', 76], [3, 'Jermain Defoe', 33], [4, 'Romelu Lukaku', 35],
    [5, 'Dion Dublin', 40], [6, 'Didier Drogba', 55], [7, 'Erling Haaland', 24], [8, 'Bruno Fernandes', 74],
    [9, 'Tony Cottee', 10], [11, 'David Silva', 93], [12, 'Christian Eriksen', 78],
  );
  const allTime = brunoAllTime(BRUNO_OVERVIEW);
  const boards = brunoBoards(allTime, {
    leagueGoals: parsePlLeaderboard(goalsPage),
    leagueAssists: parsePlLeaderboard(assistsPage),
  });
  // Live totals replace the older PL table row; equal values share a place.
  assert.deepEqual(boards.league.goals.slice(0, 4), [
    { rank: 1, name: 'Alan Shearer', value: 260 },
    { rank: 2, name: 'Jermain Defoe', value: 162 },
    { rank: 3, name: 'Teddy Sheringham', value: 146 },
    { rank: 4, name: 'Erling Haaland', value: 127 },
  ]);
  assert.deepEqual(boards.league.goals.find((row) => row.name === 'Bruno Fernandes'), { rank: 8, name: 'Bruno Fernandes', value: 78 });
  assert.deepEqual(boards.league.goals.find((row) => row.name === 'Tony Cottee'), { rank: 8, name: 'Tony Cottee', value: 78 });
  assert.deepEqual(boards.league.goals.find((row) => row.name === 'Daniel Sturridge'), { rank: 10, name: 'Daniel Sturridge', value: 76 });
  assert.deepEqual(boards.league.assists.slice(0, 5).map((row) => [row.rank, row.name, row.value]), [
    [1, 'David Silva', 93], [2, 'Christian Eriksen', 78], [3, 'Teddy Sheringham', 76], [3, 'Bruno Fernandes', 76], [5, 'Alan Shearer', 64],
  ]);
  // Defoe's 33 assists and Owen-style low assist totals stay in the G+A sum; Haaland/Dublin tie on 151.
  const ga = boards.league.ga;
  assert.deepEqual(ga.slice(0, 11), [
    { rank: 1, name: 'Alan Shearer', value: 324, detail: '260G 64A' },
    { rank: 2, name: 'Teddy Sheringham', value: 222, detail: '146G 76A' },
    { rank: 3, name: 'Jermain Defoe', value: 195, detail: '162G 33A' },
    { rank: 4, name: 'Didier Drogba', value: 159, detail: '104G 55A' },
    { rank: 5, name: 'Romelu Lukaku', value: 156, detail: '121G 35A' },
    { rank: 6, name: 'Bruno Fernandes', value: 154, detail: '78G 76A' },
    { rank: 7, name: 'David Silva', value: 153, detail: '60G 93A' },
    { rank: 8, name: 'Erling Haaland', value: 151, detail: '127G 24A' },
    { rank: 8, name: 'Dion Dublin', value: 151, detail: '111G 40A' },
    { rank: 10, name: 'Christian Eriksen', value: 128, detail: '50G 78A' },
    { rank: 11, name: 'Tony Cottee', value: 88, detail: '78G 10A' },
  ]);
  assert.deepEqual(brunoLeagueRanks(boards), { goals: 78, assists: 76, ga: 154, goalsRank: 8, assistsRank: 3, gaRank: 6 });
  // A failed PL read keeps the saved league ladders and moves Bruno with his live totals.
  const scored = { ...allTime, pl: { ...allTime.pl, goals: 79, ga: 155 } };
  const kept = brunoBoards(scored, { previous: boards });
  assert.deepEqual(kept.league.goals.find((row) => row.name === 'Bruno Fernandes'), { rank: 8, name: 'Bruno Fernandes', value: 79 });
  assert.deepEqual(kept.league.assists, boards.league.assists);
  assert.deepEqual(kept.league.ga.find((row) => row.name === 'Bruno Fernandes'), { rank: 6, name: 'Bruno Fernandes', value: 155, detail: '79G 76A' });
});
