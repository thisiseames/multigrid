import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bestMatch, cleanTitle, currentLine, getUrl, lyricsFor, parseLrc, retryDelay, searchUrl, LENGTH_SLACK } from '../src/lyrics.js';

// Real LRCLIB answers saved Nov 28.
const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/lyrics-${name}.json`, import.meta.url)));

test('YouTube titles cleaned to the song name', () => {
  assert.equal(cleanTitle('Eminem - Without Me (Official Music Video)', 'Eminem'), 'Without Me');
  assert.equal(cleanTitle('Without Me', 'Eminem'), 'Without Me');
  assert.equal(cleanTitle('Drake - Hotline Bling', 'Drake'), 'Hotline Bling');
  assert.equal(cleanTitle('Lose Yourself (From "8 Mile" Soundtrack)', 'Eminem'), 'Lose Yourself');
  assert.equal(cleanTitle('Eminem - Love The Way You Lie ft. Rihanna', 'Eminem'), 'Love The Way You Lie');
  assert.equal(cleanTitle('Godzilla (feat. Juice WRLD)', 'Eminem'), 'Godzilla');
  assert.equal(cleanTitle('Drake - God\'s Plan | Official Audio', 'Drake'), 'God\'s Plan');
  assert.equal(cleanTitle('Mockingbird [HD]', 'Eminem'), 'Mockingbird');
  // A dash that isn't "Artist - Song" stays.
  assert.equal(cleanTitle('Till I Collapse - Remix', 'Eminem'), 'Till I Collapse - Remix');
});

test('addresses', () => {
  assert.equal(getUrl({ title: 'Without Me', artist: 'Eminem', album: 'The Eminem Show', length: 290.4 }),
    'https://lrclib.net/api/get?track_name=Without+Me&artist_name=Eminem&album_name=The+Eminem+Show&duration=290');
  assert.equal(getUrl({ title: 'X', artist: 'Y', length: 0 }), 'https://lrclib.net/api/get?track_name=X&artist_name=Y');
  assert.equal(searchUrl({ title: 'Lose Yourself', artist: 'Eminem' }), 'https://lrclib.net/api/search?track_name=Lose+Yourself&artist_name=Eminem');
});

test('timed lyrics read from LRC', () => {
  const lines = parseLrc('[ti:x]\n[00:00.46] Obie Trice, real name no gimmicks\n[00:04.52] Two trailer park girls\n[01:02:50]Odd stamp\n[00:10.00][00:20.00]Chorus\n[00:30.00]');
  assert.deepEqual(lines.map((line) => [line.at, line.text]), [[0.46, 'Obie Trice, real name no gimmicks'], [4.52, 'Two trailer park girls'], [10, 'Chorus'], [20, 'Chorus'], [30, ''], [62.5, 'Odd stamp']]);
  assert.equal(parseLrc('[offset:+500]\n[00:01.00]a')[0].at, 0.5);
  const real = parseLrc(fixture('wm').syncedLyrics);
  assert.ok(real.length > 40);
  assert.equal(real[0].text, 'Obie Trice, real name no gimmicks');
});

test('the current line for a time', () => {
  const lines = [{ at: 1, text: 'a' }, { at: 5, text: 'b' }, { at: 9, text: 'c' }];
  assert.equal(currentLine(lines, 0), -1);
  assert.equal(currentLine(lines, 1), 0);
  assert.equal(currentLine(lines, 4.9), 1, 'a line shows a moment early so it lands on the beat');
  assert.equal(currentLine(lines, 8), 1);
  assert.equal(currentLine(lines, 100), 2);
  assert.equal(currentLine([], 3), -1);
});

test('timing only when the playing video is the song (±3 s)', () => {
  const record = fixture('wm'); // 290 s
  assert.equal(lyricsFor(record, { length: 290 }).kind, 'synced');
  assert.equal(lyricsFor(record, { length: 290 + LENGTH_SLACK }).kind, 'synced');
  const video = lyricsFor(record, { length: 330 }); // the music video, with an intro
  assert.equal(video.kind, 'plain');
  assert.match(video.text, /Obie Trice/);
  assert.equal(lyricsFor({ instrumental: true }).kind, 'instrumental');
  assert.equal(lyricsFor({ plainLyrics: 'la la' }).kind, 'plain');
  assert.equal(lyricsFor(null), null);
  assert.equal(lyricsFor({ plainLyrics: '', syncedLyrics: '' }), null);
});

test('search fallback picks the closest length', () => {
  const records = fixture('ly-search');
  assert.ok(records.length > 1);
  assert.equal(bestMatch(records, { length: 321 }).duration, 320);
  assert.equal(bestMatch(records, { length: 316 }).duration, 315);
  assert.ok(bestMatch(records).syncedLyrics);
  assert.equal(bestMatch([]), null);
  assert.equal(bestMatch([{ duration: 3 }]), null);
  assert.equal(fixture('missing').statusCode, 404);
});

test('waiting when LRCLIB is busy', () => {
  assert.equal(retryDelay('10', 0), 10000);
  assert.equal(retryDelay('10', 1), 13000);
  assert.equal(retryDelay(null, 0), 2000);
  assert.equal(retryDelay('nonsense', 0), 2000);
});
