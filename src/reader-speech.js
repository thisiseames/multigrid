// Sentence splitting for the Reader's Listen control. Pure, so it can be tested without a page.
// Abbreviations and initials keep their full stop; decimals and quoted stops do not split.

// Common abbreviations that end in a full stop but not a sentence. "J. Robert" is handled separately.
const ABBREV = /(?:^|\s)(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|Mt|vs|etc|e\.g|i\.e|U\.S|U\.K|a\.m|p\.m|No|Vol|Fig|Dept|Inc|Ltd|Co|Corp|Gen|Sen|Rep|Gov|Lt|Col|Sgt|Capt)\.$/i;

/** One block's text as sentences. New lines start new sentences; abbreviations and initials do not. */
export function speechSentences(text) {
  const paragraphs = String(text || '').replace(/\r/g, '').split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out = [];
  for (const paragraph of paragraphs) {
    let start = 0;
    for (let i = 0; i < paragraph.length; i += 1) {
      if (!/[.!?]/.test(paragraph[i])) continue;
      const before = paragraph.slice(0, i + 1);
      if (paragraph[i] === '.' && (ABBREV.test(before) || /(?:^|\s)[A-Z]$/.test(paragraph.slice(0, i)))) continue;
      // Carry closing quotes or brackets with the sentence: He said "Stop." Then left.
      let end = i + 1;
      while (end < paragraph.length && /["'”’)\]]/.test(paragraph[end])) end += 1;
      const next = paragraph[end];
      if (next && !/\s/.test(next)) continue;
      const sentence = paragraph.slice(start, end).trim();
      if (sentence) out.push(sentence);
      start = end;
      i = end - 1;
    }
    const rest = paragraph.slice(start).trim();
    if (rest) out.push(rest);
  }
  return out;
}

