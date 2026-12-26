import { ratio, showRatio, toHex, type RGB } from './lib/color.ts';
import type { Report } from './lib/prose.ts';
import { CHECKS, cssVars } from './Contrast.tsx';

/** Only seen on paper. Lists are capped so it stays on one page. */
export function PrintSheet({ fg, bg, report }: { fg: RGB; bg: RGB; report: Report }) {
  const r = ratio(fg, bg);
  const list = (title: string, items: string[]) => (
    <>
      <h2 style={{ marginTop: 12, fontWeight: 700 }}>{title} ({items.length})</h2>
      <ul>
        {items.slice(0, 4).map((t, i) => <li key={i}>• {t.length > 110 ? `${t.slice(0, 110)}…` : t}</li>)}
        {items.length > 4 && <li>…and {items.length - 4} more.</li>}
      </ul>
    </>
  );
  return (
    <div className="print-only">
      <h1 style={{ fontSize: '18pt', fontWeight: 800 }}>Contrast and readability summary</h1>
      <p>{new Date().toLocaleDateString()}</p>
      <div className="swatch" style={{ color: toHex(fg), background: toHex(bg), border: '1px solid #6b7a96', padding: 12, marginTop: 8, fontSize: '14pt' }}>
        Sample text: {toHex(fg)} on {toHex(bg)}
      </div>
      <h2 style={{ marginTop: 12, fontWeight: 700 }}>Contrast {showRatio(r)}:1</h2>
      <ul>{CHECKS.map((c) => <li key={c.name}>• {c.name}, {c.min}:1: {r >= c.min ? 'Pass' : 'Fail'}</li>)}</ul>
      <p style={{ marginTop: 12 }}>{report.words} words, {report.sentences} sentences, {report.average} words per sentence.</p>
      {list('Walls of text', report.walls.map((w) => `Paragraph ${w.n}: ${w.words} words`))}
      {list('Long sentences', report.longSentences)}
      {list('Weak link labels', report.weakLinks.map((l) => `"${l.label}": ${l.reason}`))}
      <h2 style={{ marginTop: 12, fontWeight: 700 }}>CSS</h2>
      <pre>{cssVars(fg, bg)}</pre>
    </div>
  );
}
