// A kanji practice sheet: grid squares from each glyph's place, a tracing guide, stroke numbers
import { TegakiEngine, unionBoxes, type Box, type PlacedStroke, type TegakiPlugin } from 'tegaki/core';
import kleeOne from 'tegaki/fonts/klee-one';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** The square a glyph is practised in: its advance wide, from the ascender down, centred on the em. */
function cell(s: PlacedStroke): Box {
  const { x, y, scale, ascender } = s.place;
  const size = s.glyph.w * scale;
  const baseline = y + ascender * scale;
  const top = baseline - size * 0.88; // Klee One's kanji sit a little above the baseline
  return { minX: x, minY: top, maxX: x + size, maxY: top + size };
}

const practiceSheet: TegakiPlugin = {
  name: 'practice-sheet',
  // The squares and numbers reach past the ink, so the canvas grows to hold every cell.
  bounds: ({ strokes, fontSize }) => {
    const box = unionBoxes(strokes.map(cell));
    return box && { minX: box.minX - 2, minY: box.minY - 2, maxX: box.maxX + 2, maxY: box.maxY + fontSize * 0.05 };
  },
  underlay({ ctx, frame, fontSize }) {
    // One square per character, with the dashed cross a practice sheet guides the hand by.
    const seen = new Set<number>();
    for (const s of frame.strokes) {
      if (seen.has(s.entryIndex)) continue;
      seen.add(s.entryIndex);
      const b = cell(s);
      const mx = (b.minX + b.maxX) / 2;
      const my = (b.minY + b.maxY) / 2;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(200, 60, 60, 0.7)';
      ctx.strokeRect(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(200, 60, 60, 0.35)';
      ctx.beginPath();
      ctx.moveTo(mx, b.minY);
      ctx.lineTo(mx, b.maxY);
      ctx.moveTo(b.minX, my);
      ctx.lineTo(b.maxX, my);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // The whole character in light grey to trace over, drawn from every stroke's full path.
    ctx.strokeStyle = 'rgba(31, 42, 68, 0.12)';
    ctx.lineCap = 'round';
    for (const s of frame.strokes) {
      const pts = s.path.points;
      ctx.lineWidth = pts.reduce((w, p) => w + p.width, 0) / pts.length;
      ctx.beginPath();
      for (const p of pts) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    // Each stroke's number at its first point: grey until the pen reaches it, then red.
    ctx.font = `600 ${Math.round(fontSize * 0.11)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const s of frame.strokes) {
      const at = s.path.pointAt(0);
      const dx = Math.cos(at.angle + Math.PI / 2) * fontSize * 0.08;
      const dy = Math.sin(at.angle + Math.PI / 2) * fontSize * 0.08;
      ctx.fillStyle = s.state === 'pending' ? 'rgba(31, 42, 68, 0.35)' : '#c43c3c';
      ctx.fillText(String(s.strokeIndex + 1), at.x - dx - Math.cos(at.angle) * fontSize * 0.06, at.y - dy - Math.sin(at.angle) * fontSize * 0.06);
    }
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Klee One’s bundle orders each kanji’s strokes from a stroke-order reference (KanjiVG).' });
  const container = stage.pane({ paper: true });
  container.style.fontSize = stage.preview ? '92px' : '150px';
  container.style.textAlign = 'center';
  container.style.letterSpacing = '0.15em';

  stage.own(
    new TegakiEngine(container, {
      text: stage.preview ? '花火' : '花火大会',
      font: kleeOne,
      time: { mode: 'uncontrolled', loop: true, loopGap: 1.5, speed: stage.preview ? 1.4 : 1 },
      timing: { glyphGap: 0.4 },
      plugins: [practiceSheet],
    }),
  );

  stage.say('underlay: squares from place, numbers from strokeIndex');
  return stage.dispose;
};

export default mount;
