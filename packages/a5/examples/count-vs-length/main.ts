// count() vs a covering's stored length as the resolution rises
import { count, polygonToCells, union } from 'a5-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { countryPolygons } from '../../shared/world.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Log-scale bars. Grey: cells the covering stands for. Gold: values it stores. The gap is what compaction saves.' });
  // France to resolution 14 is half a second of work in total; cards use the smaller Switzerland.
  const country = stage.preview ? 'Switzerland' : 'France';
  const last = stage.preview ? 12 : 14;
  const first = 5;
  const dpr = stage.preview ? 1 : 2;
  const canvas = document.createElement('canvas');
  canvas.width = stage.width * dpr;
  canvas.height = stage.height * dpr;
  canvas.style.cssText = `display:block;width:${stage.width}px;height:${stage.height}px`;
  stage.root.append(canvas);
  const g = canvas.getContext('2d')!;
  g.scale(dpr, dpr);

  const rows: { res: number; cells: bigint; stored: number }[] = [];
  const draw = (): void => {
    const { width: w, height: h } = stage;
    g.clearRect(0, 0, w, h);
    const rowH = (h - 16) / (last - first + 1);
    const left = 54;
    const barMax = w - left - (stage.preview ? 10 : 150);
    const top = Math.log10(Number(rows.at(-1)?.cells ?? 10)) + 0.3;
    g.font = `${Math.min(12, rowH * 0.6)}px ui-monospace, monospace`;
    g.textBaseline = 'middle';
    rows.forEach((r, i) => {
      const y = 8 + i * rowH;
      g.fillStyle = '#8a9bb0';
      g.textAlign = 'right';
      g.fillText(`res ${r.res}`, left - 6, y + rowH / 2);
      const wid = (n: number): number => Math.max(1, (Math.log10(Math.max(1, n)) / top) * barMax);
      g.fillStyle = '#7d93ad';
      g.fillRect(left, y + 1, wid(Number(r.cells)), rowH * 0.42);
      g.fillStyle = '#f2c14e';
      g.fillRect(left, y + 1 + rowH * 0.45, wid(r.stored), rowH * 0.42);
      if (!stage.preview) {
        g.fillStyle = '#cfd8e3';
        g.textAlign = 'left';
        g.fillText(`${r.cells.toLocaleString('en-US')} cells / ${r.stored.toLocaleString('en-US')} stored`, left + wid(Number(r.cells)) + 8, y + rowH * 0.5);
      }
    });
    const r = rows.at(-1);
    if (r) {
      stage.say(`${country}, resolution ${r.res}: count ${r.cells.toLocaleString('en-US')}, array length ${r.stored + 1}`);
      stage.info(
        `${country}: union of polygonToCells per polygon, resolution ${first} to ${r.res}\ncount(covering) = ${r.cells}n   (a bigint: never uncompacted)\ncovering.length = ${r.stored + 1}   (${r.stored} cells + the compaction marker)\n` +
          `stored is ${((r.stored / Number(r.cells)) * 100).toFixed(2)}% of the cells it stands for`,
      );
    }
  };

  // One resolution per tick, so the page stays responsive while the larger coverings are built.
  let res = first;
  const compute = (): void => {
    if (res > last) {
      if (stage.preview) {
        rows.length = 0;
        res = first;
      }
      return;
    }
    const covering = countryPolygons(country).map((p) => polygonToCells(p, res)).reduce((a, b) => union(a, b));
    rows.push({ res, cells: count(covering), stored: covering.length - 1 });
    res++;
    draw();
  };
  stage.every(stage.preview ? 450 : 120, compute);
  stage.button('Again', { onClick: () => {
    rows.length = 0;
    res = first;
  } });
  return stage.dispose;
};

export default mount;
