import test from 'node:test';
import assert from 'node:assert/strict';
import { speechSentences } from '../src/reader-speech.js';

test('reader listen: sentences keep abbreviations and initials together', () => {
  assert.deepEqual(speechSentences('Dr. Smith went home. He slept.'), ['Dr. Smith went home.', 'He slept.']);
  assert.deepEqual(speechSentences('The U.S. team won. Next up: Canada.'), ['The U.S. team won.', 'Next up: Canada.']);
  assert.deepEqual(speechSentences('J. Robert Oppenheimer was born in 1904. He died in 1967.'), [
    'J. Robert Oppenheimer was born in 1904.',
    'He died in 1967.',
  ]);
  assert.deepEqual(speechSentences('Use e.g. this one. Then stop.'), ['Use e.g. this one.', 'Then stop.']);
});

test('reader listen: decimals, quotes and new lines do not make false or missing sentences', () => {
  assert.deepEqual(speechSentences('It grew 3.5 percent. That is all.'), ['It grew 3.5 percent.', 'That is all.']);
  assert.deepEqual(speechSentences('He said "Stop." Then left.'), ['He said "Stop."', 'Then left.']);
  assert.deepEqual(speechSentences('First line\n\nSecond line\nThird line'), ['First line', 'Second line', 'Third line']);
  assert.deepEqual(speechSentences(''), []);
  assert.deepEqual(speechSentences(null), []);
});
