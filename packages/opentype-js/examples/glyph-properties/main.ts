// The properties of a Glyph, drawn where they sit: advanceWidth, bounds, side bearing
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type one character. Cyan: the bounding box (xMin…yMax). Amber: advanceWidth and leftSideBearing, measured from the origin.' });
  const font = opentype.parse(await fontFile('Changa'));
  const panel = stage.panel();
  let char = 'g';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    const size = stage.height * (stage.preview ? 0.62 : 0.6);
    const scale = size / font.unitsPerEm;
    const x = stage.width * (stage.preview ? 0.25 : 0.27) - (glyph.advanceWidth * scale) / 2;
    const y = stage.height * 0.64;
    glyph.getPath(x, y, size, { fill: INK }).draw(c);

    const xMin = glyph.xMin!;
    const xMax = glyph.xMax!;
    const yMin = glyph.yMin!;
    const yMax = glyph.yMax!;
    c.lineWidth = 1;
    c.strokeStyle = GUIDE;
    c.strokeRect(x + xMin * scale, y - yMax * scale, (xMax - xMin) * scale, (yMax - yMin) * scale);
    c.strokeStyle = ACCENT;
    c.setLineDash([4, 4]);
    for (const gx of [0, glyph.advanceWidth]) {
      c.beginPath();
      c.moveTo(x + gx * scale, y - size * 0.8);
      c.lineTo(x + gx * scale, y + size * 0.3);
      c.stroke();
    }
    c.setLineDash([]);
    c.beginPath();
    c.moveTo(x, y + size * 0.25);
    c.lineTo(x + glyph.leftSideBearing * scale, y + size * 0.25);
    c.stroke();

    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'left';
    const rows: [string, unknown][] = [
      ['name', glyph.name],
      ['unicode', stage.preview ? glyph.unicode : `${glyph.unicode} (U+${glyph.unicode!.toString(16).toUpperCase()})`],
      ['index', glyph.index],
      ['advanceWidth', glyph.advanceWidth],
      ['leftSideBearing', glyph.leftSideBearing],
      ['xMin / xMax', `${xMin} / ${xMax}`],
      ['yMin / yMax', `${yMin} / ${yMax}`],
    ];
    if (stage.preview) rows.length = 4;
    const tx = stage.width * (stage.preview ? 0.47 : 0.5);
    rows.forEach(([k, v], i) => {
      c.fillStyle = GUIDE;
      c.fillText(k, tx, 40 + i * (stage.preview ? 20 : 26));
      c.fillStyle = INK;
      c.fillText(String(v), tx + (stage.preview ? 92 : 150), 40 + i * (stage.preview ? 20 : 26));
    });
    if (panel) panel.textContent = `font.charToGlyph('${char}')  // glyph ${glyph.index}, unicodes [${glyph.unicodes.join(', ')}]\nglyph.getBoundingBox() -> ${JSON.stringify(glyph.getBoundingBox())}`;
  };

  render();
  if (stage.preview) stage.every(1300, (i) => ((char = 'gRaty@'[(i + 1) % 6]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'g'), render()) });
  return stage.dispose;
};

export default mount;
