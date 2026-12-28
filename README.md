![Readability + Contrast Fatigue Simulator: Find color contrast and hard-to-read copy problems side by side, with fixes.](docs/img/banner.png)

# Readability + Contrast Fatigue Simulator

Find color contrast and hard-to-read copy problems side by side, with fixes.

**[Try it live](https://readability-contrast-sim.netlify.app/)** · **[Help and support](https://matthummel-pa.github.io/readability-contrast-sim/)** · **[Release notes](https://github.com/matthummel-pa/readability-contrast-sim/releases)**

![License: MIT](https://img.shields.io/badge/license-MIT-1d5fd6) ![Version 1.0.0](https://img.shields.io/badge/version-1.0.0-15803d) ![Free](https://img.shields.io/badge/price-free-0f2a52)

**Who it is for:** Designers, developers and writers who want readable pages.

## How it works

![Four steps: Pick two colors, Get WCAG pass or fail, Paste your page text, Fix long sentences and weak links](docs/img/how-it-works.png)

## What you get

| Feature | What it does |
|---|---|
| **WCAG contrast** | Ratio with AA and AAA pass or fail. |
| **Color nudge** | Suggests the closest color that passes, keeping the hue. |
| **Copy check** | Finds long sentences, walls of text and weak link labels. |
| **Plain English Preview** | Highlights simpler word swaps. |
| **Private** | Everything runs in your browser. Your text is not sent anywhere. |
| **Takeaways** | Copy CSS variables or print a one-page summary. |

## Screenshots

![Contrast checker showing the ratio, four WCAG results and a text preview.](docs/img/result.png)

*Contrast checker showing the ratio, four WCAG results and a text preview.*

![Copy check showing word counts, a long sentence and a weak link label.](docs/img/copy.png)

*Copy check showing word counts, a long sentence and a weak link label.*

<details>
<summary><strong>Start screen, desktop and phone</strong></summary>
<br>
<img src="docs/img/home.png" width="600" alt="Readability + Contrast Fatigue Simulator start screen on a desktop">
<img src="docs/img/mobile.png" width="200" alt="Readability + Contrast Fatigue Simulator start screen on a phone">
</details>

## Run it

Node 22.18 or newer. No backend, no secrets.

```bash
npm install
npm run dev        # local site
npm test           # color and text checks
npm run typecheck
npm run build      # static files in dist/
```

## How the checks work

| Check | Rule |
|---|---|
| Contrast | WCAG 2.2 luminance formula. Ratios are cut, not rounded up |
| Color nudge | Keeps the hue, moves only lightness |
| Long sentence | Over 25 words |
| Wall of text | Over 80 words or 5 sentences |

## Deploy

Deploy to Netlify from the repo root. For a sub-folder: `BASE_PATH=/labs/readability/ npm run build`.

## Known limits

- Text checks are simple rules made for English.
- Lists without periods may count as one long sentence.
- Plain English Preview swaps words. It does not rewrite sentences.
- The tired-eyes preview is an illustration, not a measurement.

## Help and feedback

- [Support page](https://matthummel-pa.github.io/readability-contrast-sim/) has steps and common questions.
- [Open an issue](https://github.com/matthummel-pa/readability-contrast-sim/issues/new) for a bug or an idea.

## Built with

React, Vite, Tailwind CSS v4. Colors and type live in one `tokens.css` file.

## License

[MIT](LICENSE). Made by [Matt Hummel](https://matthummel.com/). More free tools at [labs.matthummel.com](https://labs.matthummel.com/).
