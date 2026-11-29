import test from 'node:test';
import assert from 'node:assert/strict';
import {
  creditAction, onScreenCredits, onScreenKey, parseActingCredits, parseKnownFor, pickArtistPerson, pickTrailer,
} from '../src/on-screen.js';

const page = `
<div id="known_for">
  <div id="known_for_scroller">
    <ul>
      <li>
        <a href="/movie/718930-bullet-train"><img src="https://media.themoviedb.org/t/p/w130_and_h195_face/poster1.jpg" alt="Bullet Train"></a>
        <p><a href="/movie/718930-bullet-train"><bdi>Bullet Train</bdi></a></p>
      </li>
      <li>
        <a href="/movie/385128-f9"><img src="https://media.themoviedb.org/t/p/w130_and_h195_face/poster2.jpg" alt="F9"></a>
        <p><a href="/movie/385128-f9"><bdi>F9</bdi></a></p>
      </li>
      <li>
        <a href="/tv/135251-the-idol"><img src="https://media.themoviedb.org/t/p/w130_and_h195_face/poster3.jpg" alt="The Idol"></a>
        <p><a href="/tv/135251-the-idol"><bdi>The Idol</bdi></a></p>
      </li>
    </ul>
  </div>
</div>
<section class="full_wrapper credits">
  <table class="card credits" data-department="Acting">
    <tr>
      <td>
        <table class="credit_group">
          <tr>
            <td class="year">2022</td>
            <td class="role"><a href="/movie/718930-bullet-train"><bdi>Bullet Train</bdi></a><span class="group">as <span class="character">Wolf</span></span></td>
          </tr>
          <tr>
            <td class="year">2021</td>
            <td class="role"><a href="/movie/385128-f9"><bdi>F9</bdi></a><span class="group">as <span class="character">Self</span></span></td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td>
        <table class="credit_group">
          <tr>
            <td class="year">2023</td>
            <td class="role"><a href="/tv/135251-the-idol"><bdi>The Idol</bdi></a><span class="group">as <span class="character">Tedros</span></span></td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  <table class="card credits" data-department="Sound">
    <tr><td class="year">2022</td><td class="role"><a href="/movie/999-soundtrack"><bdi>Not Acting</bdi></a></td></tr>
  </table>
</section>
`;

test('Known For keeps the poster and the movie/TV type', () => {
  const known = parseKnownFor(page);
  assert.deepEqual(known, [
    { id: 718930, type: 'film', title: 'Bullet Train', poster: 'https://media.themoviedb.org/t/p/w300_and_h450_face/poster1.jpg' },
    { id: 385128, type: 'film', title: 'F9', poster: 'https://media.themoviedb.org/t/p/w300_and_h450_face/poster2.jpg' },
    { id: 135251, type: 'show', title: 'The Idol', poster: 'https://media.themoviedb.org/t/p/w300_and_h450_face/poster3.jpg' },
  ]);
});

test('On Screen merges the year and role from acting credits, not sound credits', () => {
  assert.deepEqual(parseActingCredits(page).get('film:718930'), { year: 2022, role: 'Wolf' });
  assert.equal(parseActingCredits(page).has('film:999'), false);
  assert.deepEqual(onScreenCredits(page).map(({ title, year, role }) => ({ title, year, role })), [
    { title: 'Bullet Train', year: 2022, role: 'Wolf' },
    { title: 'F9', year: 2021, role: 'Self' },
    { title: 'The Idol', year: 2023, role: 'Tedros' },
  ]);
});

test('No Known For means no On Screen section', () => {
  assert.deepEqual(parseKnownFor('<html><body>No credits</body></html>'), []);
  assert.deepEqual(onScreenCredits('<html><body>No credits</body></html>'), []);
});

test('Artist matching is automatic only for one exact name', () => {
  assert.deepEqual(pickArtistPerson([{ id: 1, name: 'Bad Bunny' }], 'Bad Bunny'), { person: { id: 1, name: 'Bad Bunny' } });
  assert.equal(pickArtistPerson([{ id: 2, name: 'Drake' }, { id: 3, name: 'Drake' }], 'Drake').candidates.length, 2);
  assert.equal(pickArtistPerson([{ id: 4, name: 'Abel Tesfaye' }], 'The Weeknd').candidates[0].name, 'Abel Tesfaye');
  assert.equal(pickArtistPerson([], 'Nobody'), null);
  assert.equal(onScreenKey('The Weeknd'), 'weeknd');
});

test('A saved title plays; otherwise Trailer, with Find when no trailer exists', () => {
  assert.equal(creditAction({ saved: true }), 'play');
  assert.equal(creditAction({ saved: false, trailer: null }), 'trailer');
  assert.equal(creditAction({ saved: false, trailer: true }), 'trailer');
  assert.equal(creditAction({ saved: false, trailer: false }), 'find');
});

test('Trailer picking names the title and ignores reviews', () => {
  const search = `
[Bullet Train | Official Trailer](https://www.youtube.com/watch?v=aaaaaaaaaaa)
[Bullet Train Review](https://www.youtube.com/watch?v=bbbbbbbbbbb)
[F9 - Official Trailer](https://www.youtube.com/watch?v=ccccccccccc)
`;
  assert.equal(pickTrailer(search, { title: 'Bullet Train', year: 2022 }), 'aaaaaaaaaaa');
  assert.equal(pickTrailer(search, { title: 'F9', year: 2021 }), 'ccccccccccc');
  assert.equal(pickTrailer(search, { title: 'Cassandro', year: 2023 }), '');
});
