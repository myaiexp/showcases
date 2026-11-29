// Text poured into a heart: Pretext flows a sentence through a beating SVG path
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT =
  'Visualization and generative art are both driven by data. Charming draws shapes from data, ' +
  'and with Pretext it can pour words into any closed shape. ';

/** A heart as [x, y] points around (cx, cy), from the classic parametric heart curve. */
function heart(cx: number, cy: number, size: number): [number, number][] {
  return Array.from({ length: 90 }, (_, i) => {
    const t = (i / 90) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return [cx + (x * size) / 17, cy - (y * size) / 17 - size * 0.08];
  });
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 480 });
  const { width, height } = stage;
  await loadInter(); // Pretext measures with the canvas font: load it first.

  const holder = stage.show(document.createElement('div'));
  const fontSize = stage.preview ? 7 : 11;

  stage.loop((t) => {
    // The heart beats, and the hatching angle turns slowly; the text is re-flowed every frame.
    const beat = 1 + 0.05 * Math.max(0, Math.sin(t * 5)) ** 8;
    const path = cm.pathPolygon(heart(width / 2, height / 2, Math.min(width, height) * 0.46 * beat));
    const layout = cm.layoutTextInPath({
      text: TEXT,
      path,
      fontSize,
      fontFamily: INTER,
      angle: Math.sin(t * 0.4) * 30,
    });
    holder.replaceChildren(cm.svg`<svg ${{ width, height, viewBox: `0 0 ${width} ${height}` }}>
      <path ${{ d: layout.path, fill: '#2a0d18', stroke: '#ff5a7a', stroke_width: 1.5 }}/>
      <text ${{
        data: layout.texts,
        text_anchor: 'middle',
        dominant_baseline: 'central',
        font_size: `${layout.fontSize}px`,
        font_family: layout.fontFamily,
        fill: (_: unknown, i: number) => `hsl(${340 + (i % 7) * 4}, 90%, ${72 + (i % 3) * 6}%)`,
        transform: (d: cm.TextFragment) => `translate(${d.x}, ${d.y}) rotate(${d.angle})`,
        textContent: (d: cm.TextFragment) => d.text,
      }}/>
    </svg>`);
  }, stage.preview ? 12 : 30);

  return stage.dispose;
};

export default mount;
