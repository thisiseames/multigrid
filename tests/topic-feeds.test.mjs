import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasTopic, readTopics, topicInput, topicOf, topicSearchUrl, topicShorts, viewCount, writeTopics } from '../src/topic-feeds.js';
import { readYouTubeSearchShorts } from '../src/youtube-channel.js';

const lockup = (id, title, secondary) => ({ shortsLockupViewModel: { entityId: `shorts-shelf-item-${id}`, onTap: { innertubeCommand: { reelWatchEndpoint: { videoId: id } } }, overlayMetadata: { primaryText: { content: title }, secondaryText: { content: secondary } } } });
const page = (items) => `<script>var ytInitialData = ${JSON.stringify({ contents: { items } })};</script>`;

test('Shorts read from a search page', () => {
  const shorts = readYouTubeSearchShorts(page([lockup('9oYxOVgH9RE', 'Nate Bittle debut', '12K views · 1d ago'), lockup('XqFb01yWFLY', 'RJ game winner', '426K views'), lockup('9oYxOVgH9RE', 'dup', '1 view')]));
  assert.deepEqual(shorts, [
    { id: '9oYxOVgH9RE', title: 'Nate Bittle debut', views: '12K views', when: '1d ago' },
    { id: 'XqFb01yWFLY', title: 'RJ game winner', views: '426K views', when: '' },
  ]);
});

test('views, filter and order', () => {
  assert.equal(viewCount('12K views'), 12000);
  assert.equal(viewCount('3.3M views'), 3300000);
  assert.equal(viewCount('950 views'), 950);
  assert.equal(viewCount('No views'), 0);
  const items = [
    { id: 'aaaaaaaaaa1', views: '2K views', when: '6mo ago' },
    { id: 'aaaaaaaaaa2', views: '500 views', when: '1h ago' },
    { id: 'aaaaaaaaaa3', views: '9K views', when: '19h ago' },
    { id: 'aaaaaaaaaa4', views: '40K views', when: '3d ago' },
  ];
  // Fewer than 10 fresh ones: keep all, newest first, the low-view one out.
  assert.deepEqual(topicShorts(items).map((item) => item.id), ['aaaaaaaaaa3', 'aaaaaaaaaa4', 'aaaaaaaaaa1']);
  // Plenty of fresh ones: the 6-month-old hit drops out.
  const many = Array.from({ length: 12 }, (_, i) => ({ id: `bbbbbbbbb${String(i).padStart(2, '0')}`, views: '5K views', when: `${i + 1}d ago` }));
  assert.equal(topicShorts([...many, { id: 'oldoldoldol', views: '900K views', when: '6mo ago' }]).some((item) => item.id === 'oldoldoldol'), false);
  // No ages: YouTube's order.
  assert.deepEqual(topicShorts([{ id: 'ccccccccc01', views: '5K' }, { id: 'ccccccccc02', views: '9K' }]).map((item) => item.id), ['ccccccccc01', 'ccccccccc02']);
});

test('topic inputs and saved topics', () => {
  assert.equal(topicInput('  Raptors   highlights '), 'shortsearch:Raptors highlights');
  assert.equal(topicOf('shortsearch:Drake'), 'Drake');
  assert.ok(topicSearchUrl('Man Utd goals').includes('Man%20Utd%20goals%20%23shorts'));
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  writeTopics(['Drake', 'drake', ' Raptors highlights '], storage);
  assert.deepEqual(readTopics(storage), ['Drake', 'Raptors highlights']);
  assert.equal(hasTopic(readTopics(storage), 'DRAKE'), true);
});
