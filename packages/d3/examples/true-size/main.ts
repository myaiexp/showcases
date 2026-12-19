// The True Size: drag countries across a Mercator map and watch their size change; morph between projections
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { world } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { createPanel, currentReadout } from './controls.ts';
import { createModel } from './model.ts';
import type { Land } from './move.ts';
import { createMap } from './view.ts';
import './style.css';

const WIDE = 720;
const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

/** Where the map and the panel go: side by side when wide, the panel under the map when narrow. */
export function arrange(width: number, height: number, withPanel: boolean) {
  if (!withPanel) return { map: { x: 0, y: 0, w: width, h: height }, panel: null, wide: false };
  if (width >= WIDE) {
    const pw = Math.round(clamp(width * 0.3, 280, 340));
    return { map: { x: 0, y: 0, w: width - pw, h: height }, panel: { x: width - pw, y: 0, w: pw, h: height }, wide: true };
  }
  const ph = Math.round(Math.min(clamp(height * 0.38, 170, 300), height - 160));
  return { map: { x: 0, y: 0, w: width, h: height - ph }, panel: { x: 0, y: height - ph, w: width, h: ph }, wide: false };
}

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      void loadFonts();
      const { countries } = await world();
      const model = createModel(countries.features as unknown as Land[]);
      const view = createMap(stage, model);
      const panel = stage.preview ? null : createPanel(stage.root, view);
      let caption: HTMLDivElement | null = null;
      if (stage.preview) {
        caption = document.createElement('div');
        caption.className = 'ts-caption';
        stage.root.append(caption);
      }

      view.onChange(() => {
        panel?.update();
        if (caption) caption.textContent = currentReadout(view)?.short ?? '';
      });

      const place = (node: HTMLElement, r: { x: number; y: number; w: number; h: number }): void => {
        node.style.left = `${r.x}px`;
        node.style.top = `${r.y}px`;
        node.style.width = `${r.w}px`;
        node.style.height = `${r.h}px`;
      };
      const layout = (width: number, height: number): void => {
        const a = arrange(width, height, panel !== null);
        place(view.node as unknown as HTMLElement, a.map);
        if (panel && a.panel) {
          place(panel.node, a.panel);
          panel.node.classList.toggle('wide', a.wide);
          panel.node.classList.toggle('stacked', !a.wide);
          panel.node.classList.toggle('compact', a.panel.h < 400);
        }
        view.resize(a.map.w, a.map.h);
      };
      layout(stage.width, stage.height);
      stage.onResize(layout);

      if (stage.preview) runCard(stage, view);
    },
    { fill: true },
  );

export default mount;
