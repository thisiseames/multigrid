import test from 'node:test';
import assert from 'node:assert/strict';

const entry = (id, name, stats) => ({ team: { id, displayName: name, shortDisplayName: name.split(' ').pop() }, stats: Object.entries(stats).map(([k, v]) => ({ name: k, value: v, displayValue: String(v) })) });
const leader = (name, team, value) => ({ value, athlete: { id: name, displayName: name, team: { displayName: team, abbreviation: team.slice(0, 3).toUpperCase(), logos: [{ href: `logo-${name}.png` }] } } });
const answers = {
  'soccer/eng.1/standings': { children: [{ name: 'PL', standings: { entries: [entry(2, 'B Town', { rank: 2, points: 10 }), entry(1, 'A City', { rank: 1, points: 12 })] } }] },
  'soccer/eng.1/statistics': { stats: [
    { name: 'goalsLeaders', leaders: [leader('One', 'A City', 12), leader('Two', 'B Town', 10), leader('Three', 'C Town', 9), leader('Four', 'D Town', 8), leader('Five', 'E Town', 7), leader('Six', 'F Town', 6)] },
    { name: 'assistsLeaders', leaders: [leader('Maker One', 'A City', 8), leader('Maker Two', 'B Town', 7), leader('Maker Three', 'C Town', 6), leader('Maker Four', 'D Town', 5), leader('Maker Five', 'E Town', 4), leader('Maker Six', 'F Town', 3)] },
  ] },
  'soccer/ita.1/standings': { children: [{ name: '2026-2027 Italian Serie A', standings: { entries: [entry(2, 'Roma', { rank: 2, points: 33 }), entry(1, 'Lazio', { rank: 1, points: 35 })] } }] },
  'football/nfl/standings': { children: [
    { name: 'American Football Conference', standings: { entries: [entry(9, 'Buffalo Bills', { playoffSeed: 1 })] } },
    { name: 'National Football Conference', standings: { entries: [entry(5, 'Detroit Lions', { playoffSeed: 2 }), entry(4, 'San Francisco 49ers', { playoffSeed: 1 })] } },
  ] },
  'football/nfl/standings?level=3': { children: [{ name: 'NFC West', standings: { entries: [entry(4, 'San Francisco 49ers', {})] } }] },
};
globalThis.fetch = async (url) => {
  const key = url.replace('https://site.api.espn.com/apis/v2/sports/', '').replace('https://site.api.espn.com/apis/site/v2/sports/', '');
  return answers[key] ? { ok: true, json: async () => answers[key] } : { ok: false, status: 404 };
};
const { LEAGUES, loadLeague, loadLeaders, withConference } = await import('../src/standings.js');
const league = (id) => LEAGUES.find((item) => item.id === id);

test('standings include the Bundesliga, Ligue 1 and Serie A tables', () => {
  assert.deepEqual(
    LEAGUES.filter((item) => item.id === 'bundesliga' || item.id === 'ligue1' || item.id === 'seriea').map((item) => [item.name, item.path, item.kind]),
    [['Bundesliga', 'soccer/ger.1', 'soccer'], ['Ligue 1', 'soccer/fra.1', 'soccer'], ['Serie A', 'soccer/ita.1', 'soccer']],
  );
});

test('the Serie A table comes back in league order', async () => {
  const [group] = await loadLeague(league('seriea'));
  assert.deepEqual(group.rows.map((row) => row.name), ['Lazio', 'Roma']);
});

test('league leaders: top five goals and assists with team crests', async () => {
  const leaders = await loadLeaders(league('pl'));
  assert.deepEqual(leaders.goals.map((person) => [person.name, person.team, person.abbr, person.value]), [
    ['One', 'A City', 'A C', 12], ['Two', 'B Town', 'B T', 10], ['Three', 'C Town', 'C T', 9], ['Four', 'D Town', 'D T', 8], ['Five', 'E Town', 'E T', 7],
  ]);
  assert.equal(leaders.goals[0].logo, 'logo-One.png');
  assert.deepEqual(leaders.assists.map((person) => [person.name, person.value]), [
    ['Maker One', 8], ['Maker Two', 7], ['Maker Three', 6], ['Maker Four', 5], ['Maker Five', 4],
  ]);
  assert.deepEqual(await loadLeaders(league('nfl')), { goals: [], assists: [] });
});

test('soccer tables come back in league order', async () => {
  const [group] = await loadLeague(league('pl'));
  assert.deepEqual(group.rows.map((row) => row.name), ['City', 'Town']);
});

test('the NFL tab opens on the NFC, sorted by seed, with the 49ers division marked', async () => {
  const groups = await loadLeague(withConference(league('nfl')));
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].rows.map((row) => [row.name, row.division]), [['49ers', true], ['Lions', false]]);
  assert.equal(groups.divisionName, 'NFC West');
});

test('switching the NFL tab to the AFC shows only the AFC, with no 49ers card', async () => {
  const afc = withConference(league('nfl'), 1);
  assert.equal(afc.highlight, undefined);
  const groups = await loadLeague(afc);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].rows.map((row) => row.name), ['Bills']);
});

test('the NBA tab is one tab with Eastern first and Western second', () => {
  const nba = league('nba');
  assert.deepEqual(nba.conferences.map((item) => item.name), ['Eastern', 'Western']);
  assert.equal(withConference(nba).pick, 'Eastern Conference');
  assert.equal(withConference(nba, 1).pick, 'Western Conference');
  assert.equal(LEAGUES.some((item) => item.id === 'east' || item.id === 'nfc'), false);
});

test('a league ESPN does not answer for fails instead of showing an empty table', async () => {
  await assert.rejects(loadLeague(league('laliga')));
});
