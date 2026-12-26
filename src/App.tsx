import { useState } from 'react';
import { Contrast } from './Contrast.tsx';
import { Prose } from './Prose.tsx';
import { PrintSheet } from './PrintSheet.tsx';
import { parseColor, type RGB } from './lib/color.ts';
import { analyze } from './lib/prose.ts';

export const SAMPLE = `In order to facilitate your project, we utilize a number of robust processes that were designed to make sure every single detail is looked at carefully by our team before anything at all is sent over to you for review and final approval.

Want pricing? [Click here](/pricing). You can also [see our recent work](/work).`;

export function App() {
  const [fg, setFg] = useState<RGB>(parseColor('#36435a')!);
  const [bg, setBg] = useState<RGB>(parseColor('#ffffff')!);
  const [text, setText] = useState(SAMPLE);
  const report = analyze(text);

  return (
    <>
      <div className="screen-only">
        <header className="border-b border-line bg-card">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <a href="https://matthummel.com/" className="headline py-2 font-display text-sm font-black uppercase tracking-[0.06em]">Matt Hummel</a>
            <a href="https://labs.matthummel.com/" className="py-2 font-display text-sm font-bold underline underline-offset-4">Dev hub</a>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
          <p className="eyebrow">Free tool</p>
          <h1 className="headline mt-4 pb-1 text-[clamp(2.1rem,7vw,3.5rem)] font-black leading-[1.04] tracking-[-0.035em]">Is your page tiring to read</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">Check your colors and your copy in one place. Everything runs in your browser, so your text is never sent anywhere.</p>
          <Contrast fg={fg} bg={bg} setFg={setFg} setBg={setBg} />
          <Prose text={text} setText={setText} report={report} />
          <aside className="card mt-10">
            <h2 className="text-lg font-bold">Want a hand with the fixes?</h2>
            <p className="mt-1 text-muted">I build and repair sites for small businesses and agencies. The results are yours either way.</p>
            <a className="mt-2 inline-block py-2 font-bold text-accent underline underline-offset-4" href="https://matthummel.com/" onClick={() => track('cta_click')}>See my work at matthummel.com</a>
          </aside>
        </main>
      </div>
      <PrintSheet fg={fg} bg={bg} report={report} />
    </>
  );
}

/** Analytics hook for GTM. Never sends colors or text. */
export function track(event: string) {
  const w = window as unknown as { dataLayer?: object[] };
  (w.dataLayer ||= []).push({ event });
}
