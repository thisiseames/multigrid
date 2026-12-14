// Minimal XMLTV reading for the guide builder. No DOM or dependency, so the GitHub job can
// run it before `npm ci`: channel logos and programme rows for the IDs it is asked about.

const decode = (value) => String(value || '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, code) => {
  const key = String(code).toLowerCase();
  if (key === 'amp') return '&';
  if (key === 'lt') return '<';
  if (key === 'gt') return '>';
  if (key === 'quot') return '"';
  if (key === 'apos') return "'";
  const number = key.startsWith('#x') ? Number.parseInt(key.slice(2), 16) : Number.parseInt(key.slice(1), 10);
  return Number.isFinite(number) ? String.fromCodePoint(number) : match;
});

const attribute = (attributes, name) => String(attributes || '')
  .match(new RegExp(`\\b${name}="([^"]*)"`, 'i'))?.[1] || '';

const inner = (block, tag) => String(block || '')
  .match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))?.[1] || '';

/** XMLTV time (`20261214040000 +0000`) as Unix seconds, or NaN. */
export function xmltvTime(value) {
  const match = String(value || '').match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\s*([+-])(\d{2})(\d{2}))?$/);
  if (!match) return NaN;
  const [, year, month, day, hour, minute, second, sign, offsetHour, offsetMinute] = match;
  const utc = Date.UTC(+year, +month - 1, +day, +hour, +minute, +second);
  const offset = sign ? (sign === '-' ? -1 : 1) * (Number(offsetHour) * 60 + Number(offsetMinute)) : 0;
  return Math.floor(utc / 1000) - offset * 60;
}

/**
 * Reads the channels and programmes for `ids` (or all when `ids` is null).
 * Returns { logos: Map<id, url>, programmes: Map<id, [{ start, end, title, about }]> }.
 */
export function readXmltv(text, ids = null) {
  const wanted = ids == null ? null : new Set([...ids].map(String));
  const source = String(text || '');
  const logos = new Map();
  const programmes = new Map();

  for (const match of source.matchAll(/<channel\b([^>]*)>([\s\S]*?)<\/channel>/gi)) {
    const id = attribute(match[1], 'id');
    if (!id || (wanted && !wanted.has(id))) continue;
    const icon = match[2].match(/<icon\b([^>]*)\/?>/i)?.[1] || '';
    const logo = decode(attribute(icon, 'src')).trim();
    if (logo) logos.set(id, logo);
  }

  for (const match of source.matchAll(/<programme\b([^>]*)>([\s\S]*?)<\/programme>/gi)) {
    const id = attribute(match[1], 'channel');
    if (!id || (wanted && !wanted.has(id))) continue;
    const start = xmltvTime(attribute(match[1], 'start'));
    const end = xmltvTime(attribute(match[1], 'stop'));
    const title = decode(inner(match[2], 'title')).trim();
    const about = decode(inner(match[2], 'desc')).trim();
    const iconTag = match[2].match(/<icon\b([^>]*)\/?>/i)?.[1] || '';
    const icon = decode(attribute(iconTag, 'src')).trim();
    if (!title || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    const rows = programmes.get(id) || [];
    rows.push({ start, end, title, about, icon: /^https:\/\//i.test(icon) ? icon : '' });
    programmes.set(id, rows);
  }

  return { logos, programmes };
}
