// Goal Zone: turn live ESPN goal moments into a short queue for the small PiP screen.
// Pure helpers; the page supplies the scoreboard games and the tiles.

export const GOAL_HOLD_MS = 35 * 1000;

const scoreText = (game) => {
  const home = game?.home?.score;
  const away = game?.away?.score;
  return home === '' || home == null || away === '' || away == null ? '' : `${home}–${away}`;
};

/** A stable key for one goal in one game, including the order of same-minute goals. */
export function liveSoccerGoalEvents(games) {
  const out = [];
  for (const game of Array.isArray(games) ? games : []) {
    if (game?.state !== 'in' || game?.sport !== 'soccer/all') continue;
    let nth = 0;
    for (const moment of Array.isArray(game.moments) ? game.moments : []) {
      if (moment?.kind !== 'goal') continue;
      const key = [game.id, moment.home ? 'h' : 'a', moment.minute, moment.player, moment.note, nth].join('|');
      out.push({ key, game, moment });
      nth += 1;
    }
  }
  return out;
}

/** Goals not seen before. On the first poll the page passes every current key as seen. */
export function newGoalEvents(games, seen = new Set()) {
  return liveSoccerGoalEvents(games).filter((goal) => !seen.has(goal.key));
}

/** "GOAL · 25' AEK Athens 1–0 Galatasaray" for the strip. */
export function goalLine(goal, { full = false } = {}) {
  const game = goal?.game ?? {};
  const home = full ? game.home?.name : game.home?.abbr || game.home?.name;
  const away = full ? game.away?.name : game.away?.abbr || game.away?.name;
  const score = scoreText(game);
  const minute = goal?.moment?.minute ? `${goal.moment.minute} ` : '';
  return `GOAL · ${minute}${home || 'Home'} ${score} ${away || 'Away'}`.replace(/\s+/g, ' ').trim();
}

/** The scorer and full score for a toast. */
export function goalDetail(goal) {
  const game = goal?.game ?? {};
  const player = goal?.moment?.player || '';
  const note = goal?.moment?.note ? ` (${goal.moment.note})` : '';
  const scorer = player ? `${player}${note} · ` : '';
  return `${scorer}${game.home?.name || 'Home'} ${scoreText(game)} ${game.away?.name || 'Away'}`.trim();
}
