# Design rules for every product in this workspace

`tokens.css` is the source for color, type and shape. Each project keeps its own copy,
so every folder still stands alone.

- Light only. No dark mode.
- Page on `--ui-bg`, white cards with a 1.5px line and 20px radius. The one key card gets a green-to-blue ring.
- A 3px brand gradient bar along the top of the page.
- Eyebrow: mono, uppercase, wide spacing, with a short gradient rule in front.
- Headlines: Inter 800 or 900, tight tracking, `--ui-grad-head` on the text. No trailing punctuation.
- Body: IBM Plex Sans. Labels and data: IBM Plex Mono.
- Buttons: pill, 48px tall, weight 800. Main CTA uses `--ui-grad-cta` with navy text, once per view.
- Focus: 3px solid `--ui-accent-strong`, 3px offset.
- Paid products use the look only. No personal name, wordmark or domain inside anything a buyer ships.
- WordPress admin screens keep native admin controls and use only the accent color.
