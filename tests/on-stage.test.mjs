import test from 'node:test';
import assert from 'node:assert/strict';
import { onStageSearchUrl, pickLivePerformances } from '../src/on-stage.js';

const page = `
[Bad Bunny's Apple Music Super Bowl Halftime Show](https://www.youtube.com/watch?v=aaaaaaaaaaa "Bad Bunny")
[Bad Bunny: Tiny Desk Concert](https://www.youtube.com/watch?v=bbbbbbbbbbb)
[BAD BUNNY FULL CONCERT (LIVE/EN VIVO) FROM PHILADELPHIA](https://www.youtube.com/watch?v=ccccccccccc)
[Bad Bunny - Titi Me Preguntó (Live at Super Bowl Halftime Show)](https://www.youtube.com/watch?v=ddddddddddd)
[Bad Bunny - Efecto (Live from Coachella)](https://www.youtube.com/watch?v=eeeeeeeeeee)
[Bad Bunny live 2026](https://www.youtube.com/watch?v=fffffffffff)
[Bad Bunny in concert, State Farm, Atlanta](https://www.youtube.com/shorts/ggggggggggg)
[Bad Bunny - Official Video](https://www.youtube.com/watch?v=hhhhhhhhhhh)
[Bad Bunny - Reaction to the concert](https://www.youtube.com/watch?v=iiiiiiiiiii)
[Bad Bunny concert trailer](https://www.youtube.com/watch?v=jjjjjjjjjjj)
[Another Artist live concert](https://www.youtube.com/watch?v=kkkkkkkkkkk)
[Bad Bunny: Tiny Desk Concert](https://www.youtube.com/watch?v=lllllllllll)
`;

test('On Stage keeps live performances, drops Shorts, reactions, trailers and other artists', () => {
  const items = pickLivePerformances(page, 'Bad Bunny', 6);
  assert.deepEqual(items.map((item) => item.id), [
    'bbbbbbbbbbb', 'aaaaaaaaaaa', 'ccccccccccc', 'ddddddddddd', 'eeeeeeeeeee', 'fffffffffff',
  ]);
  assert.equal(items[0].title, 'Bad Bunny: Tiny Desk Concert');
});

test('On Stage caps at six and hides when nothing matches', () => {
  assert.equal(pickLivePerformances(page, 'Bad Bunny', 3).length, 3);
  assert.deepEqual(pickLivePerformances(page, 'Nobody Here', 6), []);
  assert.deepEqual(pickLivePerformances('', 'Bad Bunny'), []);
});

test('the search names the artist and asks for live concert session', () => {
  assert.match(onStageSearchUrl('The Weeknd'), /^https:\/\/r\.jina\.ai\/https:\/\/www\.youtube\.com\/results\?search_query=The%20Weeknd%20live%20concert%20session$/);
});
