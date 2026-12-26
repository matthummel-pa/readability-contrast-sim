import assert from 'node:assert/strict';
import test from 'node:test';
import { parseColor, ratio, showRatio, suggest, toHex, type RGB } from '../src/lib/color.ts';
import { analyze, plainEnglish, splitSentences, weakLinks } from '../src/lib/prose.ts';

const c = (s: string): RGB => parseColor(s)!;

test('known contrast values', () => {
  assert.equal(showRatio(ratio(c('#000'), c('#fff'))), '21.00');
  assert.equal(showRatio(ratio(c('#777777'), c('#ffffff'))), '4.47'); // just under AA
  assert.equal(showRatio(ratio(c('#767676'), c('#ffffff'))), '4.54');
});

test('color input formats', () => {
  assert.deepEqual(parseColor('#ABC'), [170, 187, 204]);
  assert.deepEqual(parseColor('rgb(10, 20, 30)'), [10, 20, 30]);
  assert.deepEqual(parseColor('10 20 30'), [10, 20, 30]);
  for (const bad of ['', '#12', 'red', 'rgb(300,0,0)', '1,2']) assert.equal(parseColor(bad), null, bad);
});

test('every suggestion passes and stays close', () => {
  const colors = ['#777', '#a3e635', '#22d3ee', '#ff0000', '#000', '#fff', '#808080', '#fde047'].map(c);
  for (const fg of colors) for (const bg of colors) {
    const s = suggest(fg, bg, 4.5);
    // Lightness runs from black to white, and one of those always reaches 4.5:1.
    assert.ok(s, `${toHex(fg)} on ${toHex(bg)}`);
    assert.ok(ratio(s!, bg) >= 4.5);
  }
  assert.ok(ratio(suggest(c('#777'), c('#fff'), 4.5)!, c('#fff')) < 4.7, 'small nudge only');
  assert.equal(suggest(c('#888'), c('#777'), 7), null);
});

test('sentences and walls of text', () => {
  assert.equal(splitSentences('We fix sites, e.g. forms. It costs $4.50 a day. Call us!').length, 3);
  const r = analyze(`${'word '.repeat(90)}.\n\nShort one.`);
  assert.equal(r.walls.length, 1);
  assert.equal(r.longSentences.length, 1);
  assert.equal(analyze('').average, 0);
});

test('weak links', () => {
  const t = '[click here](/a) [Read more →](/b) <a href="/c"><span>here</span></a> [See our prices](/d) Or click here.';
  assert.deepEqual(weakLinks(t).map((l) => l.label), ['click here', 'Read more →', 'here', 'click here']);
});

test('plain English swaps keep the capital', () => {
  const p = plainEnglish('Utilize this in order to win.');
  assert.equal(p.map((x) => x.text).join(''), 'Use this to win.');
  assert.equal(p.filter((x) => x.was).length, 2);
});
