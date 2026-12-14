// Shared checks for the FAST catalog builders: resolve a provider's short link and prove
// its manifest, first variant and first segment all answer with CORS.

const TIMEOUT = 12000;

const abs = (base, value) => { try { return new URL(value, base).href; } catch { return ''; } };

/** The short link's final manifest address. */
export async function finalUrl(url) {
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.apple.mpegurl,*/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT),
    });
    return response.url || url;
  } catch {
    return url;
  }
}

/** The manifest, its first variant and first segment must answer and allow CORS. */
export async function plays(url) {
  try {
    const headers = { Origin: 'https://multigrid.club', Accept: 'application/vnd.apple.mpegurl,*/*' };
    const first = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT) });
    if (!first.ok || !first.headers.get('access-control-allow-origin')) return false;
    let text = await first.text();
    if (!text.includes('#EXTM3U')) return false;
    let base = first.url || url;
    if (text.includes('#EXT-X-STREAM-INF')) {
      const variant = text.split(/\r?\n/).find((line) => line && !line.startsWith('#'));
      if (!variant) return false;
      const next = await fetch(abs(base, variant.trim()), { headers, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT) });
      if (!next.ok || !next.headers.get('access-control-allow-origin')) return false;
      text = await next.text();
      base = next.url || base;
    }
    const segment = text.split(/\r?\n/).find((line) => line && !line.startsWith('#'));
    if (!segment) return false;
    const media = await fetch(abs(base, segment.trim()), {
      headers: { Origin: 'https://multigrid.club', Range: 'bytes=0-1' },
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT),
    });
    return media.ok && Boolean(media.headers.get('access-control-allow-origin'));
  } catch {
    return false;
  }
}

export async function mapLimit(items, limit, work) {
  const out = new Array(items.length);
  let at = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (at < items.length) {
      const index = at++;
      out[index] = await work(items[index], index);
    }
  });
  await Promise.all(workers);
  return out;
}
