// Twitch's live status, from the free public ivr.fi feed. No key or login.
// One request per channel is kept for a minute, and shared by Add stream and the guide.

const ENDPOINT = 'https://api.ivr.fi/v2/twitch/user?login=';
const TTL = 60 * 1000;
const asks = new Map();

const httpsOnly = (value) => (typeof value === 'string' && /^https:\/\//.test(value) ? value : '');

/** Turns the feed's user record into the small shape the cards use. Also used by the tests. */
export function readTwitchStatus(payload, login) {
  const wanted = String(login || '').trim().toLocaleLowerCase();
  if (!wanted) return null;
  const rows = Array.isArray(payload) ? payload : payload ? [payload] : [];
  const user = rows.find((row) => String(row?.login || '').toLocaleLowerCase() === wanted);
  if (!user) return null;
  const stream = user.stream && typeof user.stream === 'object' ? user.stream : null;
  const live = Boolean(stream) && stream.type !== 'error';
  const started = live ? Date.parse(stream.createdAt) : NaN;
  const viewers = live ? Number(stream.viewersCount) : 0;
  return {
    live,
    login: String(user.login || wanted).toLocaleLowerCase(),
    name: String(user.displayName || user.login || login),
    logo: httpsOnly(user.logo),
    title: live ? String(stream.title || '') : '',
    game: live ? String(stream.game?.displayName || '') : '',
    viewers: Number.isFinite(viewers) && viewers > 0 ? Math.round(viewers) : 0,
    startedAt: Number.isFinite(started) ? started : 0,
    bio: String(user.bio || '').trim(),
    banner: httpsOnly(user.banner),
    followers: Number.isFinite(Number(user.followers)) ? Number(user.followers) : 0,
    createdAt: Date.parse(user.createdAt || '') || 0,
    partner: Boolean(user.roles?.isPartner),
    lastStream: user.lastBroadcast?.startedAt ? {
      title: String(user.lastBroadcast.title || ''),
      startedAt: Date.parse(user.lastBroadcast.startedAt) || 0,
    } : null,
  };
}

/** Live/offline details for a channel name, or null if Twitch's feed can't be reached. */
export function twitchStatus(channel) {
  const login = String(channel || '').trim().toLocaleLowerCase();
  if (!login) return Promise.resolve(null);
  const known = asks.get(login);
  if (known && Date.now() - known.at < TTL) return known.ask;
  const ask = fetch(`${ENDPOINT}${encodeURIComponent(login)}`, {
    signal: AbortSignal.timeout?.(6000),
    headers: { accept: 'application/json' },
  })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => readTwitchStatus(data, login))
    .catch(() => null);
  asks.set(login, { at: Date.now(), ask });
  return ask;
}

/** 25,143 -> "25k", 1,250,000 -> "1.3M". */
export function viewerCount(count) {
  const value = Number(count) || 0;
  if (value >= 1000000) return `${(value / 1000000).toFixed(value >= 10000000 ? 0 : 1)}M`;
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(Math.round(value));
}


/* The channel card's identity and clips. Twitch's public web GraphQL answers without a login;
   the client id below is the one the public Twitch page uses, not a personal key. */
const GQL = 'https://gql.twitch.tv/gql';
const GQL_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';
const PROFILE_TTL = 5 * 60 * 1000;
const profiles = new Map();

/** The channel profile and up to six recent clips from Twitch's public GraphQL answer. */
export function readTwitchProfile(answer, channel) {
  const user = answer?.data?.user;
  if (!user) return null;
  const clips = (user.clips?.edges ?? [])
    .map((edge) => edge?.node)
    .filter((clip) => clip && /^https:\/\//.test(String(clip.url || '')))
    .map((clip) => ({
      id: String(clip.id || ''),
      title: String(clip.title || '').trim(),
      url: String(clip.url),
      thumb: httpsOnly(clip.thumbnailURL),
      seconds: Number(clip.durationSeconds) || 0,
      createdAt: Date.parse(clip.createdAt || '') || 0,
    }))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);
  return {
    name: String(user.displayName || channel || ''),
    bio: String(user.description || '').trim(),
    followers: Number(user.followers?.totalCount) || 0,
    banner: httpsOnly(user.bannerImageURL),
    avatar: httpsOnly(user.profileImageURL),
    createdAt: Date.parse(user.createdAt || '') || 0,
    clips,
  };
}

/** Twitch channel profile and clips. Returns null quietly when the public endpoint is busy. */
export function twitchProfile(channel) {
  const login = String(channel || '').trim().toLocaleLowerCase();
  if (!/^\w{2,25}$/.test(login)) return Promise.resolve(null);
  const known = profiles.get(login);
  if (known && Date.now() - known.at < PROFILE_TTL) return known.ask;
  const query = `query{user(login:${JSON.stringify(login)}){displayName description followers{totalCount} bannerImageURL profileImageURL(width:600) createdAt clips(first:6,criteria:{period:LAST_WEEK}){edges{node{id title thumbnailURL(width:320,height:180) durationSeconds createdAt url}}}}}`;
  const ask = fetch(GQL, {
    method: 'POST',
    cache: 'no-store',
    signal: AbortSignal.timeout?.(9000),
    headers: { 'Client-Id': GQL_CLIENT_ID, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ query }),
  })
    .then((response) => (response.ok ? response.json() : null))
    .then((answer) => readTwitchProfile(answer, login))
    .catch(() => null);
  profiles.set(login, { at: Date.now(), ask });
  return ask;
}
