import test from 'node:test';
import assert from 'node:assert/strict';
import { readTikTokLiveInfo, tiktokLiveInfoUrl } from '../extension/live.js';
import { playableLive } from '../src/live-accounts.js';

const liveRoom = {
  status_code: 0,
  data: {
    status: 2,
    title: 'Lets Go LIVE!',
    user_count: 299,
    owner: {
      nickname: 'Joy',
      avatar_thumb: { url_list: ['https://example.com/joy.jpg'] },
    },
    stats: { id_str: '7717892611356265229' },
    stream_url: {
      flv_pull_url: { HD1: 'https://example.com/joy.flv' },
      hls_pull_url: 'https://example.com/joy.m3u8',
    },
  },
};

test('TikTok LIVE: the webcast URL asks by username, not the blocked www API', () => {
  const url = new URL(tiktokLiveInfoUrl('@Joy'));
  assert.equal(url.hostname, 'webcast.tiktok.com');
  assert.equal(url.pathname, '/webcast/room/info_by_user/');
  assert.equal(url.searchParams.get('unique_id'), 'joy');
  assert.equal(url.searchParams.get('aid'), '1988');
});

test('TikTok LIVE: a live room keeps the owner, viewers and playable streams', () => {
  const info = readTikTokLiveInfo(liveRoom, 'joy');
  assert.equal(info.live, true);
  assert.equal(info.roomStatus, 2);
  assert.equal(info.username, 'joy');
  assert.equal(info.nickname, 'Joy');
  assert.equal(info.avatar, 'https://example.com/joy.jpg');
  assert.equal(info.roomId, '7717892611356265229');
  assert.equal(info.title, 'Lets Go LIVE!');
  assert.equal(info.viewers, 299);
  assert.deepEqual(info.streams, [
    { quality: 'HD1', source: 'webcast', flv: 'https://example.com/joy.flv', hls: '' },
    { quality: 'auto', source: 'webcast', flv: '', hls: 'https://example.com/joy.m3u8' },
  ]);
  assert.equal(playableLive(info), true);
});

test('TikTok LIVE: a finished room is offline, not an error', () => {
  const info = readTikTokLiveInfo({
    status_code: 30003,
    data: { message: 'room has finished', prompts: 'This LIVE has ended' },
  }, 'joy');
  assert.equal(info.live, false);
  assert.equal(info.roomStatus, 0);
  assert.deepEqual(info.streams, []);
  assert.equal(playableLive(info), false);
});

test('TikTok LIVE: an answer with no room is offline', () => {
  const info = readTikTokLiveInfo({ status_code: 0, data: {} }, 'joy');
  assert.equal(info.live, false);
  assert.deepEqual(info.streams, []);
});

test('TikTok LIVE: a room with no playable stream does not count as LIVE', () => {
  const info = readTikTokLiveInfo({
    status_code: 0,
    data: { status: 2, owner: { nickname: 'Joy' }, stream_url: {} },
  }, 'joy');
  assert.equal(info.live, false);
  assert.equal(playableLive(info), false);
});

test('TikTok LIVE: a real request error is not read as offline', () => {
  assert.throws(
    () => readTikTokLiveInfo({ status_code: 10011, data: { message: 'Request params error' } }, 'joy'),
    /Request params error/,
  );
});
