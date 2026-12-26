import { useState } from 'react';
import { LIMITS, plainEnglish, type Report } from './lib/prose.ts';

export function Prose({ text, setText, report }: { text: string; setText: (t: string) => void; report: Report }) {
  const [plain, setPlain] = useState(false);
  const pieces = plain ? plainEnglish(text) : [];
  const swaps = pieces.filter((p) => p.was).length;
  const stats = [
    ['Words', report.words],
    ['Sentences', report.sentences],
    ['Average words per sentence', report.average],
  ] as const;

  return (
    <section aria-labelledby="prose-h" className="mt-10">
      <h2 id="prose-h" className="text-2xl font-extrabold">Copy check</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="card">
          <label htmlFor="copy" className="font-bold">Paste your page text</label>
          <p id="copy-help" className="text-sm text-muted">Markdown or HTML links work. Leave a blank line between paragraphs. Best for English.</p>
          <textarea id="copy" aria-describedby="copy-help" className="field mt-2 min-h-64" maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} />
          <button type="button" className="btn btn-outline mt-3" aria-pressed={plain} onClick={() => setPlain(!plain)}>Plain English Preview: {plain ? 'on' : 'off'}</button>
          {plain && (
            <div className="mt-3 rounded-field border border-line bg-canvas p-4">
              <p className="text-sm text-muted">{swaps} word swap(s), highlighted. This does not rewrite sentences, so read it before you use it.</p>
              <p className="mt-2 whitespace-pre-wrap">
                {pieces.map((p, i) => (p.was ? <mark key={i} title={`Was: ${p.was}`}>{p.text}</mark> : p.text))}
              </p>
            </div>
          )}
        </div>
        <div className="card">
          <dl className="grid grid-cols-3 gap-3">
            {stats.map(([name, value]) => (
              <div key={name} className="flex flex-col-reverse justify-end">
                <dt className="text-sm text-muted">{name}</dt>
                <dd className="font-display text-3xl font-black">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-muted">Aim for an average under {LIMITS.averageWords} words.{report.average > LIMITS.averageWords && <strong className="text-bad"> Yours is over.</strong>}</p>

          <Issues title="Walls of text" none="No paragraph is too long."
            items={report.walls.map((w) => `Paragraph ${w.n}: ${w.words} words, ${w.sentences} sentence(s). Starts "${w.start}…"`)} />
          <Issues title="Long sentences" none={`No sentence is over ${LIMITS.sentenceWords} words.`} items={report.longSentences} />
          <Issues title="Weak link labels" none="No weak link labels found." items={report.weakLinks.map((l) => `"${l.label}": ${l.reason}`)} />
        </div>
      </div>
    </section>
  );
}

function Issues({ title, items, none }: { title: string; items: string[]; none: string }) {
  return (
    <div className="mt-5">
      <h3 className="font-bold">{title} ({items.length})</h3>
      {items.length ? (
        <ul className="mt-2 space-y-2">{items.map((t, i) => <li key={i} className="border-l-4 border-line pl-3">{t}</li>)}</ul>
      ) : (
        <p className="text-muted">{none}</p>
      )}
    </div>
  );
}
