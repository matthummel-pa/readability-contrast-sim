/** WCAG 2.2 color math. Pure functions, no DOM. */
export type RGB = [number, number, number];

/** Accepts #abc, #aabbcc, rgb(1, 2, 3), rgb(1 2 3) or "1, 2, 3". Returns null if unclear. */
export function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
  }
  const rgb = /^(?:rgb\(\s*)?(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/.exec(s);
  if (!rgb) return null;
  const out = [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] as RGB;
  return out.every((n) => n <= 255) ? out : null;
}

export const toHex = (c: RGB): string => '#' + c.map((n) => n.toString(16).padStart(2, '0')).join('');

export function luminance([r, g, b]: RGB): number {
  const [x, y, z] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
}

export function ratio(a: RGB, b: RGB): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Cut, never round up: 4.499 must not read as 4.5. */
export const showRatio = (r: number): string => (Math.floor(r * 100) / 100).toFixed(2);

function toHsl([r, g, b]: RGB): [number, number, number] {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z), min = Math.min(x, y, z), d = max - min;
  const l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return [h * 60, s, l];
}

function fromHsl(h: number, s: number, l: number): RGB {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

/**
 * Closest color with the same hue that reaches the target against `other`.
 * Only lightness moves. Returns null when no shade can get there.
 */
export function suggest(color: RGB, other: RGB, target: number): RGB | null {
  if (ratio(color, other) >= target) return color;
  const [h, s, l] = toHsl(color);
  for (let step = 1; step <= 1000; step++) {
    const hits = [l - step / 1000, l + step / 1000]
      .filter((n) => n >= 0 && n <= 1)
      .map((n) => fromHsl(h, s, n))
      .filter((c) => ratio(c, other) >= target);
    if (hits.length) return hits.sort((a, b) => ratio(a, other) - ratio(b, other))[0];
  }
  return null;
}
