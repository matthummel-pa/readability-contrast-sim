import { useState } from 'react';
import { parseColor, ratio, showRatio, suggest, toHex, type RGB } from './lib/color.ts';
import { track } from './App.tsx';

export const CHECKS = [
  { name: 'Normal text (AA)', min: 4.5 },
  { name: 'Large text (AA)', min: 3 },
  { name: 'Icons and field borders (AA)', min: 3 },
  { name: 'Normal text (AAA)', min: 7 },
];

export const cssVars = (fg: RGB, bg: RGB) => `:root {\n  --color-text: ${toHex(fg)};\n  --color-background: ${toHex(bg)};\n}`;

function ColorInput({ label, value, onChange }: { label: string; value: RGB; onChange: (c: RGB) => void }) {
  const [draft, setDraft] = useState<string | null>(null); // null means "show the real value"
  const id = label.toLowerCase().replace(/\s+/g, '-');
  const bad = draft !== null && !parseColor(draft);
  return (
    <div>
      <label htmlFor={id} className="font-bold">{label}</label>
      <div className="mt-1 flex gap-2">
        <input type="color" aria-label={`${label} picker`} value={toHex(value)} onChange={(e) => { setDraft(null); onChange(parseColor(e.target.value)!); }} className="h-12 w-14 shrink-0 cursor-pointer rounded-field border border-field bg-card p-1" />
        <input id={id} className="field font-mono" value={draft ?? toHex(value)} spellCheck={false} autoComplete="off" aria-invalid={bad} aria-describedby={`${id}-help`}
          onChange={(e) => { setDraft(e.target.value); const c = parseColor(e.target.value); if (c) onChange(c); }}
          onBlur={() => { if (!bad) setDraft(null); }} />
      </div>
      <p id={`${id}-help`} className={`mt-1 text-sm ${bad ? 'font-bold text-bad' : 'text-muted'}`}>
        {bad ? 'Not a color yet. Try #1d5fd6 or rgb(29, 95, 214).' : `rgb(${value.join(', ')})`}
      </p>
    </div>
  );
}

type Props = { fg: RGB; bg: RGB; setFg: (c: RGB) => void; setBg: (c: RGB) => void };

export function Contrast({ fg, bg, setFg, setBg }: Props) {
  const [target, setTarget] = useState(4.5);
  const [note, setNote] = useState('');
  const [tired, setTired] = useState({ small: false, blur: false, glare: false });
  const [pickers, setPickers] = useState(0); // bumping this clears half-typed drafts
  const r = ratio(fg, bg);

  const apply = (nextFg: RGB, nextBg: RGB, message: string) => {
    setFg(nextFg); setBg(nextBg); setPickers((n) => n + 1); setNote(message);
  };
  const nudge = () => {
    if (r >= target) return setNote(`These colors already reach ${target}:1.`);
    const text = suggest(fg, bg, target);
    if (text) { track('color_suggested'); return apply(text, bg, `Text color changed to ${toHex(text)}.`); }
    const back = suggest(bg, fg, target);
    if (back) return apply(fg, back, `No text shade works, so the background changed to ${toHex(back)}.`);
    setNote(`Neither color alone can reach ${target}:1. Try a much darker or lighter pair.`);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(cssVars(fg, bg)); setNote('CSS copied.'); track('css_copied'); }
    catch { setNote('Copy was blocked. Select the CSS below and copy it.'); }
  };

  return (
    <section aria-labelledby="contrast-h" className="mt-10">
      <h2 id="contrast-h" className="text-2xl font-extrabold">Color contrast</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="card">
          <div key={pickers} className="grid gap-3 sm:grid-cols-2">
            <ColorInput label="Text color" value={fg} onChange={(c) => { setFg(c); setNote(''); }} />
            <ColorInput label="Background color" value={bg} onChange={(c) => { setBg(c); setNote(''); }} />
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <button type="button" className="btn btn-outline" onClick={() => apply(bg, fg, 'Colors swapped.')}>Swap colors</button>
            <button type="button" className="btn btn-outline" onClick={() => apply([138, 148, 166], [255, 255, 255], 'Loaded a pair that fails.')}>Try a failing pair</button>
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="font-bold">Target
              <select className="field mt-1 block" value={target} onChange={(e) => setTarget(Number(e.target.value))}>
                <option value={4.5}>4.5:1 (AA text)</option>
                <option value={3}>3:1 (large text)</option>
                <option value={7}>7:1 (AAA text)</option>
              </select>
            </label>
            <button type="button" className="btn btn-cta" onClick={nudge}>Suggest closest accessible color</button>
          </div>
          <p role="status" className="mt-3 min-h-6 text-muted">{note}</p>
        </div>

        <div className="card card-ring">
          <p role="status" className="font-display text-4xl font-black tracking-tight">{showRatio(r)}:1</p>
          <ul className="mt-3 divide-y divide-line">
            {CHECKS.map((c) => (
              <li key={c.name} className="flex justify-between gap-3 py-2">
                <span>{c.name}, {c.min}:1</span>
                <span className={`font-bold ${r >= c.min ? 'text-ok' : 'text-bad'}`}>{r >= c.min ? '✓ Pass' : '✗ Fail'}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 overflow-hidden rounded-field border border-line p-4" style={{ color: toHex(fg), background: toHex(bg) }}>
            <div style={{ filter: tired.blur ? 'blur(.9px)' : undefined, fontSize: tired.small ? 12 : 17, opacity: tired.glare ? 0.7 : 1 }}>
              <p className="font-display text-[1.4em] font-extrabold">Sample heading</p>
              <p className="mt-1">We answer the phone, show up on time and explain the bill before we send it.</p>
            </div>
          </div>
          <fieldset className="mt-3">
            <legend className="font-bold">Tired-eyes preview</legend>
            <div className="flex flex-wrap gap-x-5">
              {([['small', 'Small text'], ['blur', 'Slight blur'], ['glare', 'Screen glare']] as const).map(([key, name]) => (
                <label key={key} className="flex min-h-11 items-center gap-2">
                  <input type="checkbox" className="size-5" checked={tired[key]} onChange={(e) => setTired({ ...tired, [key]: e.target.checked })} />{name}
                </label>
              ))}
            </div>
            <p className="text-sm text-muted">A rough picture only. It does not change the score.</p>
          </fieldset>
        </div>
      </div>
      <div className="card mt-5">
        <h3 className="font-bold">CSS for these colors</h3>
        <pre tabIndex={0} aria-label="CSS custom properties" className="mt-2 overflow-x-auto rounded-field bg-canvas p-3 font-mono text-sm">{cssVars(fg, bg)}</pre>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className="btn btn-solid" onClick={copy}>Copy CSS</button>
          <button type="button" className="btn btn-outline" onClick={() => { track('summary_printed'); window.print(); }}>Print 1-page summary</button>
        </div>
      </div>
    </section>
  );
}
