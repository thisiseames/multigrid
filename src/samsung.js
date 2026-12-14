// Samsung TV Plus's public playlist, parsed into the channels MULTIGRID can add.
// The playlist uses jmp2.uk short links; the builder resolves each one to a direct HLS URL.

export const SAMSUNG_PLAYLIST = 'https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/samsungtvplus_ca.m3u';

const ATTRIBUTE = /([\w-]+)="([^"]*)"/g;

/** Samsung's group names mapped onto MULTIGRID's guide categories. */
export function samsungCategory(group) {
  const text = String(group || '');
  if (/\bnews\b|opinion/i.test(text)) return 'News';
  if (/\bsports?\b|outdoor|motor/i.test(text)) return 'Sports';
  if (/\bmovies?\b|cinema/i.test(text)) return 'Movies';
  if (/\bkids?\b|child|animation/i.test(text)) return 'Kids';
  if (/documentary|nature|history|science/i.test(text)) return 'Documentary';
  if (/\bmusic\b/i.test(text)) return 'Music';
  if (/entertain|comedy|reality|crime|home|food|lifestyle|game show|sci-fi|horror|anime|gaming/i.test(text)) return 'Entertainment';
  return 'General';
}

/** One entry per Samsung channel, A to Z. */
export function parseSamsungPlaylist(text) {
  const lines = String(text || '').split(/\r?\n/);
  const found = [];
  const seen = new Set();
  for (let index = 0; index < lines.length; index++) {
    if (!lines[index].startsWith('#EXTINF')) continue;
    const info = lines[index].slice(lines[index].indexOf(':') + 1);
    const attributes = {};
    for (const match of info.matchAll(ATTRIBUTE)) attributes[match[1]] = match[2];
    let next = index + 1;
    while (next < lines.length && lines[next].startsWith('#')) next++;
    const url = (lines[next] || '').trim();
    index = next;
    if (!/^https:\/\/jmp2\.uk\/stvp-/i.test(url)) continue;
    const channelId = attributes['channel-id'] || attributes['tvg-id'] || url.split('/').pop();
    if (!channelId || seen.has(channelId)) continue;
    seen.add(channelId);
    const name = (attributes['tvg-name'] || info.split(',').slice(1).join(',') || '').trim();
    if (!name) continue;
    found.push({
      name,
      channelId,
      tvgId: attributes['tvg-id'] || channelId,
      logo: /^https:\/\//i.test(attributes['tvg-logo'] || '') ? attributes['tvg-logo'] : '',
      group: attributes['group-title'] || '',
      category: samsungCategory(attributes['group-title'] || ''),
      country: 'Canada',
      countryCode: 'ca',
      provider: 'samsung',
      url,
    });
  }
  return found.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }));
}
