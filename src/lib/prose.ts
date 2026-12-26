/** Simple, explainable text checks. They guide an editor; they do not grade one. */
export const LIMITS = { sentenceWords: 25, averageWords: 20, paragraphWords: 80, paragraphSentences: 5 };

export type Link = { label: string; reason: string };
export type Report = {
  words: number;
  sentences: number;
  average: number;
  longSentences: string[];
  walls: { n: number; words: number; sentences: number; start: string }[];
  weakLinks: Link[];
};

const WEAK = new Set(['click here', 'here', 'read more', 'learn more', 'more', 'this', 'link', 'this link', 'this page', 'continue', 'details', 'see more', 'go']);
const MD_LINK = /\[([^\]]*)\]\(([^)\s]*)[^)]*\)/g;
const HTML_LINK = /<a\b[^>]*>([\s\S]*?)<\/a>/gi;

/** Turns markdown or HTML links into their labels and drops other tags. */
export const plainText = (t: string): string =>
  t.replace(MD_LINK, '$1').replace(HTML_LINK, '$1').replace(/<[^<>]*>/g, ' ');

const countWords = (t: string): number => t.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;

export function splitSentences(paragraph: string): string[] {
  // Hide the dots in common short forms so they do not end a sentence.
  const safe = paragraph.replace(/\b(e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|St)\./gi, (m) => m.replaceAll('.', '\u0000'));
  return safe
    .split(/(?<=[.!?]["'”’)]?)\s+|\n(?=\s*[-*•]\s)/)
    .map((s) => s.replaceAll('\u0000', '.').trim())
    .filter((s) => countWords(s) > 0);
}

export function weakLinks(text: string): Link[] {
  const found: Link[] = [];
  const labels: string[] = [];
  for (const m of text.matchAll(MD_LINK)) labels.push(m[1]);
  for (const m of text.matchAll(HTML_LINK)) labels.push(m[1].replace(/<[^<>]*>/g, ' '));
  for (const raw of labels) {
    const label = raw.trim().replace(/\s+/g, ' ');
    const key = label.toLowerCase().replace(/[.!:»›→>\s]+$/u, '');
    if (!key) found.push({ label: '(empty)', reason: 'The link has no text.' });
    else if (WEAK.has(key)) found.push({ label, reason: 'It does not say where the link goes.' });
    else if (/^(https?:\/\/|www\.)/.test(key)) found.push({ label, reason: 'A bare web address is hard to hear and scan.' });
  }
  // "Click here" written as plain text, with no link markup.
  const rest = text.replace(MD_LINK, ' ').replace(HTML_LINK, ' ');
  for (const m of rest.matchAll(/\bclick here\b/gi)) found.push({ label: m[0], reason: 'Name the action or the page instead.' });
  return found;
}

export function analyze(text: string): Report {
  const paragraphs = plainText(text).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const all: string[] = [];
  const walls: Report['walls'] = [];
  paragraphs.forEach((p, i) => {
    const s = splitSentences(p);
    const words = countWords(p);
    all.push(...s);
    if (words > LIMITS.paragraphWords || s.length > LIMITS.paragraphSentences)
      walls.push({ n: i + 1, words, sentences: s.length, start: p.split(/\s+/).slice(0, 8).join(' ') });
  });
  const words = all.reduce((n, s) => n + countWords(s), 0);
  return {
    words,
    sentences: all.length,
    average: all.length ? Math.round((words / all.length) * 10) / 10 : 0,
    longSentences: all.filter((s) => countWords(s) > LIMITS.sentenceWords),
    walls,
    weakLinks: weakLinks(text),
  };
}

const SWAPS: [string, string][] = [
  ['in order to', 'to'], ['due to the fact that', 'because'], ['at this point in time', 'now'],
  ['in the event that', 'if'], ['prior to', 'before'], ['subsequent to', 'after'], ['a number of', 'some'],
  ['utilize', 'use'], ['utilizes', 'uses'], ['utilizing', 'using'], ['leverage', 'use'], ['leveraging', 'using'],
  ['facilitate', 'help'], ['commence', 'start'], ['terminate', 'end'], ['endeavor', 'try'],
  ['approximately', 'about'], ['additionally', 'also'], ['furthermore', 'also'], ['assistance', 'help'],
  ['sufficient', 'enough'], ['numerous', 'many'], ['purchase', 'buy'], ['regarding', 'about'],
  ['seamless', 'smooth'], ['robust', 'strong'], ['cutting-edge', 'new'],
];
const SWAP_RE = new RegExp(`\\b(${SWAPS.map(([a]) => a).sort((a, b) => b.length - a.length).join('|')})\\b`, 'gi');

export type Piece = { text: string; was?: string };

/** Swaps wordy phrases for plain ones and keeps track of what changed. */
export function plainEnglish(text: string): Piece[] {
  const map = new Map(SWAPS);
  const out: Piece[] = [];
  let last = 0;
  const source = plainText(text);
  for (const m of source.matchAll(SWAP_RE)) {
    let next = map.get(m[0].toLowerCase()) ?? m[0];
    if (/^\p{Lu}/u.test(m[0])) next = next[0].toUpperCase() + next.slice(1);
    out.push({ text: source.slice(last, m.index) }, { text: next, was: m[0] });
    last = m.index + m[0].length;
  }
  out.push({ text: source.slice(last) });
  return out;
}
