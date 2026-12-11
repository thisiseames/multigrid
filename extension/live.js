// TikTok LIVE room lookup, shared by the extension background and the page's reader fallback.
// TikTok's www API now answers 403 to browser and extension requests; the webcast room API
// still answers a username directly and returns the room status, owner and playable streams.

const cleanName = (value) => String(value || '').replace(/^@/, '').trim().toLowerCase();

const avatarUrl = (value) => typeof value === 'string' ? value
  : value?.url_list?.[0] || value?.urlList?.[0] || '';

function liveStreams(streamUrl) {
  if (!streamUrl || typeof streamUrl !== 'object') return [];
  const flvMap = streamUrl.flv_pull_url && typeof streamUrl.flv_pull_url === 'object'
    ? streamUrl.flv_pull_url : {};
  const hlsMap = streamUrl.hls_pull_url_map && typeof streamUrl.hls_pull_url_map === 'object'
    ? streamUrl.hls_pull_url_map : {};
  const hlsSingle = typeof streamUrl.hls_pull_url === 'string' ? streamUrl.hls_pull_url : '';
  const flvSingle = typeof streamUrl.flv_pull_url === 'string' ? streamUrl.flv_pull_url : '';
  const qualities = [...new Set([...Object.keys(flvMap), ...Object.keys(hlsMap)])];
  const streams = [];
  const seen = new Set();
  const add = (quality, flv, hls) => {
    if (!flv && !hls) return;
    const key = `${flv}\n${hls}`;
    if (seen.has(key)) return;
    seen.add(key);
    streams.push({ quality, source: 'webcast', flv, hls });
  };
  for (const quality of qualities) {
    add(quality,
      typeof flvMap[quality] === 'string' ? flvMap[quality] : '',
      typeof hlsMap[quality] === 'string' ? hlsMap[quality] : '');
  }
  if (flvSingle || hlsSingle) add('auto', flvSingle, hlsSingle);
  return streams;
}

/** The webcast lookup URL for one username. No cookie, key or signature is needed. */
export function tiktokLiveInfoUrl(username, options = {}) {
  const params = new URLSearchParams({
    aid: '1988',
    app_name: 'tiktok_web',
    device_platform: 'web',
    browser_language: 'en-US',
    browser_name: 'Mozilla',
    browser_online: 'true',
    browser_platform: 'MacIntel',
    browser_version: '5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    channel: 'tiktok_web',
    cookie_enabled: 'true',
    screen_height: String(options.screenHeight || 900),
    screen_width: String(options.screenWidth || 1440),
    tz_name: options.timeZone || 'America/Toronto',
    unique_id: cleanName(username),
  });
  return `https://webcast.tiktok.com/webcast/room/info_by_user/?${params}`;
}

/**
 * Reads the webcast `room/info_by_user` answer. `live` is only true when the room is open and
 * at least one playable stream came back, so a status badge cannot promise a 403.
 */
export function readTikTokLiveInfo(payload, username) {
  const name = cleanName(username);
  const code = Number(payload?.status_code) || 0;
  const data = payload?.data && typeof payload.data === 'object' ? payload.data : {};
  // 30003 is TikTok's ordinary "room has finished" answer, not a failure.
  if (code && code !== 30003) {
    throw new Error(data.message || `TikTok answered ${code}.`);
  }
  const status = Number(data.status) || 0;
  const owner = data.owner && typeof data.owner === 'object' ? data.owner : {};
  const streams = status === 2 ? liveStreams(data.stream_url) : [];
  return {
    live: status === 2 && streams.length > 0,
    roomStatus: status,
    username: owner.unique_id || owner.uniqueId || name,
    nickname: owner.nickname || '',
    avatar: avatarUrl(owner.avatar_thumb) || avatarUrl(owner.avatarThumb)
      || avatarUrl(owner.avatar_medium) || avatarUrl(owner.avatarMedium)
      || avatarUrl(owner.avatar_large) || avatarUrl(owner.avatarLarger) || '',
    roomId: String(data.stats?.id_str || data.stats?.id || data.id_str || data.room_id || data.roomId || ''),
    title: data.title || '',
    viewers: Number(data.user_count ?? data.stats?.user_count) || 0,
    streams,
  };
}
