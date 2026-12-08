// drawGlyph: glyphs from the bundle drawn straight onto our own canvas, no TegakiEngine at all
import { drawGlyph, strokeGradientPlugin, taperPlugin, type TegakiGlyphData, type TegakiPlugin, variationPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const glyphs: Record<string, TegakiGlyphData> = caveat.glyphData; // glyph data by character
const ALL = [...'ABCDEFGHIJKLMNOPRSTUVWY'];
const LISTS: Record<string, TegakiPlugin[]> = {
  none: [],
  taper: [taperPlugin({ startLength: 0.3, endLength: 0.4 })],
  strokeGradient: [strokeGradientPlugin()],
  variation: [variationPlugin({ amount: 2 })],
  'taper + gradient': [taperPlugin({ startLength: 0.3, endLength: 0.4 }), strokeGradientPlugin()],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each cell is one drawGlyph call per frame with its own localTime. The plugins run on the strokes exactly as the engine would run them.' });
  const box = stage.pane();
  box.style.padding = stage.preview ? '4px 6px' : '10px 16px';
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  box.append(canvas);
  const g = canvas.getContext('2d')!;

  const LETTERS = stage.preview ? ALL.slice(0, 18) : ALL; // a card has room for three rows
  const fontSize = stage.preview ? 38 : 60;
  const cell = fontSize * 1.1;
  const state = { plugins: stage.preview ? 'taper + gradient' : 'taper' };
  const dpr = window.devicePixelRatio || 1;

  stage.frame((now) => {
    const w = canvas.parentElement!.clientWidth - (stage.preview ? 12 : 32);
    const cols = Math.max(1, Math.floor(w / cell));
    const rows = Math.ceil(LETTERS.length / cols);
    const [cw, ch] = [cols * cell, rows * cell];
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    if (canvas.width !== Math.round(cw * dpr)) [canvas.width, canvas.height] = [Math.round(cw * dpr), Math.round(ch * dpr)];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cw, ch);
    // Every glyph starts a little after the one before, then all hold, then it starts over.
    const loop = LETTERS.length * 0.1 + 2.5;
    const clock = (now / 1000) % loop;
    LETTERS.forEach((letter, i) => {
      const local = clock - i * 0.1;
      if (local < 0) return;
      drawGlyph(
        g,
        glyphs[letter]!,
        { x: (i % cols) * cell, y: Math.floor(i / cols) * cell, fontSize, unitsPerEm: caveat.unitsPerEm, ascender: caveat.ascender, descender: caveat.descender },
        local,
        { color: '#f2ead7', lineCap: caveat.lineCap, plugins: LISTS[state.plugins], seed: i },
      );
    });
  });

  stage.select<string>('plugins', { options: Object.keys(LISTS).map((value) => ({ value, label: value })), value: state.plugins, onChange: (v) => (state.plugins = v) });
  if (stage.preview) stage.every(3000, (i) => (state.plugins = Object.keys(LISTS)[(i + 1) % 5]!));

  stage.say('drawGlyph(ctx, glyphData.A, pos, localTime, { plugins })');
  return stage.dispose;
};

export default mount;
