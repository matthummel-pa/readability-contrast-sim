# Readability + Contrast Fatigue Simulator

- **Project ID:** `free-02`
- **Thesis:** Show color contrast and hard-to-read copy problems side by side, with fixes.
- **Stack:** React, Tailwind CSS v4, Vite, no backend
- **Status:** [~] Built, awaiting review

## Run it

```bash
npm install
npm run dev        # local site
npm test           # color and text checks
npm run typecheck
npm run build      # static files in dist/
```

Deploy to Netlify from the repo root. To serve from a sub-folder,
build with `BASE_PATH=/labs/readability/ npm run build`.

## How the checks work

- Contrast uses the WCAG 2.2 luminance formula. Ratios are cut, not rounded up.
- The color nudge keeps the hue and moves only lightness.
- Long sentence: over 25 words. Wall of text: over 80 words or 5 sentences.

## Known limits

- Text checks are simple rules made for English. Lists without periods may count as one long sentence.
- Plain English Preview swaps words and phrases. It does not rewrite sentences.
- The tired-eyes preview is an illustration, not a measurement.

## Design

Colors, type and shape live in `src/tokens.css`, copied from the brand tokens. Light only.
