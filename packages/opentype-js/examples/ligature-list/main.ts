// substitution.getLigatures(feature) returns { sub: [glyph ids], by: ligature glyph id }
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { type FontName, fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Fira Sans', 'Vibur', 'Changa'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, hint: 'Each row is one substitution from getLigatures: the glyphs on the left are replaced by the single glyph on the right.' });
  const fonts = await Promise.all(NAMES.map(async (n) => opentype.parse(await fontFile(n))));
  let which = 0;
  let feature = 'liga';
  let page = 0;

  const rowH = stage.preview ? 46 : 62;
  const perPage = Math.max(1, Math.floor((stage.height - 34) / rowH));
  const list = () => fonts[which]!.substitution.getLigatures(feature);

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const font = fonts[which]!;
    const subs = list();
    const size = rowH * 0.62;
    const scale = size / font.unitsPerEm;
    subs.slice(page * perPage, (page + 1) * perPage).forEach((s, row) => {
      const y = 14 + row * rowH + rowH * 0.7;
      let x = 20;
      const ids = s.sub as number[];
      ids.forEach((id, i) => {
        const g = font.glyphs.get(id);
        g.draw(c, x, y, size, { fill: INK });
        x += g.advanceWidth * scale + 6;
        if (i < ids.length - 1) {
          c.fillStyle = GUIDE;
          c.font = `${size * 0.5}px system-ui`;
          c.textAlign = 'left';
          c.fillText('+', x, y - size * 0.2);
          x += size * 0.5;
        }
      });
      c.fillStyle = GUIDE;
      c.font = `${size * 0.6}px system-ui`;
      c.textAlign = 'left';
      c.fillText('→', x + 6, y - size * 0.15);
      const lig = font.glyphs.get(s.by as number);
      lig.draw(c, x + size * 0.9, y, size, { fill: ACCENT });
      c.fillStyle = '#7d8799';
      c.font = '10px ui-monospace, monospace';
      c.textAlign = 'right';
      c.fillText(`${ids.join('+')} -> ${s.by}`, stage.width - 10, y - 4);
    });
    c.fillStyle = INK;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'center';
    const pages = `page ${page + 1}/${Math.max(1, Math.ceil(subs.length / perPage))}`;
    c.fillText(stage.preview ? `${NAMES[which]} ${feature}: ${subs.length}, ${pages}` : `${NAMES[which]}  getLigatures('${feature}'): ${subs.length}, ${pages}`, stage.width / 2, stage.height - 10);
  };

  const options = () => (['liga', 'dlig', 'rlig'] as const).filter((f) => fonts[which]!.substitution.getLigatures(f).length > 0);
  const step = () => {
    page++;
    if (page * perPage >= list().length) {
      page = 0;
      const feats = options();
      const next = feats[feats.indexOf(feature as 'liga') + 1];
      if (next) feature = next;
      else {
        which = (which + 1) % fonts.length;
        feature = 'liga';
      }
    }
  };

  render();
  if (stage.preview) stage.every(1700, () => (step(), render()));
  const featureSelect = stage.select('Feature', {
    options: ['liga', 'dlig', 'rlig'].map((f) => ({ value: f, label: f })),
    value: feature,
    onChange: (v) => {
      feature = v;
      page = 0;
      render();
    },
  });
  stage.select('Font', {
    options: NAMES.map((n, i) => ({ value: i, label: n })),
    value: which,
    onChange: (v) => {
      which = v;
      page = 0;
      if (!options().includes(feature as 'liga')) feature = 'liga';
      featureSelect?.set(feature);
      render();
    },
  });
  stage.button('Next page', { onClick: () => ((page = (page + 1) % Math.max(1, Math.ceil(list().length / perPage))), render()) });
  return stage.dispose;
};

export default mount;
