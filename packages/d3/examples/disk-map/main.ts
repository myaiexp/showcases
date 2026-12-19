// Disk Map: a zoomable sunburst and treemap of a fictional laptop's disk, with delete and undo
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { makeDisk } from './fs.ts';
import { arrange, type Rect } from './layout.ts';
import { createMap } from './map.ts';
import { createPanel } from './panel.ts';
import { createState } from './state.ts';
import './style.css';
import './panel.css';
import './rows.css';

const place = (node: HTMLElement, r: Rect): void => {
  node.style.left = `${r.x}px`;
  node.style.top = `${r.y}px`;
  node.style.width = `${r.w}px`;
  node.style.height = `${r.h}px`;
};

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      void loadFonts();
      const preview = stage.preview;
      const state = createState(makeDisk());
      stage.root.dataset.preview = String(preview);
      const mapBox = document.createElement('div');
      mapBox.className = 'dm-map';
      stage.root.append(mapBox);
      const map = createMap(mapBox, state, !preview);
      const panel = createPanel(stage.root, state, preview);
      stage.onCleanup(
        state.on((change) => {
          map.update(change);
          panel.update(change);
        }),
      );

      const layout = (width: number, height: number): void => {
        const a = arrange(width, height, preview);
        stage.root.dataset.mode = a.mode;
        place(mapBox, a.map);
        place(panel.node, a.panel);
        panel.setRows(a.rows);
        map.resize(a.map.w, a.map.h);
      };
      layout(stage.width, stage.height);
      stage.onResize(layout);
      if (preview) runCard(stage, state);
    },
    { fill: true },
  );

export default mount;
