// Why We Have Seasons: a sunlit globe, the day-length heat map and a pin that says why the day is as long as it is
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { world } from '../../shared/data.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { cardState } from './card.ts';
import { createPanel } from './controls.ts';
import { TITLE, readout } from './data.ts';
import { createGlobe } from './globe.ts';
import { createPlots } from './heat.ts';
import { arrange, type Rect } from './layout.ts';
import { advance, createStore, type State } from './state.ts';
import './style.css';
import './panel.css';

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
    async (stage) => {
      void loadFonts();
      const { land } = await world();
      if (!stage.alive) return;
      const preview = stage.preview;
      const initial: State = { day: 172, hour: preview ? 12 : 16, lat: 62.2, lon: 25.7, mode: 'year', playing: false };
      const store = createStore(initial);
      let dirty = true;
      store.subscribe(() => (dirty = true));

      const canvas = document.createElement('canvas');
      canvas.className = 'dl-globe';
      stage.root.append(canvas);
      const globe = createGlobe(canvas, store, land, { interactive: !preview, // Facing the dusk terminator: the card's noon sun is at 0°, so 80°E puts the line near the middle and
      // its seasonal tilt in view; the full view's 16:00 UTC sun (about 60°W) does the same for 20°E.
      center: preview ? [80, 22] : [20, 28], onTurn: () => (dirty = true) });

      const host = document.createElement('div');
      host.className = 'dl-plots';
      const plots = createPlots(host, store, !preview);
      const panel = preview ? null : createPanel(stage.root, host, store);
      let strip: HTMLDivElement | null = null;
      let caption: HTMLElement | null = null;
      if (preview) {
        strip = document.createElement('div');
        strip.className = 'dl-strip';
        const title = document.createElement('span');
        title.className = 'dl-t';
        title.textContent = TITLE;
        caption = document.createElement('span');
        caption.className = 'dl-c';
        strip.append(title, caption);
        stage.root.append(strip, host);
      } else {
        stage.root.tabIndex = 0;
        stage.root.addEventListener('pointerdown', () => stage.root.focus({ preventScroll: true }));
        stage.root.addEventListener('keydown', (e) => {
          if (e.target !== stage.root) return;
          const s = store.get();
          if (e.key === ' ') store.set({ playing: !s.playing });
          else if (e.key === 'ArrowRight') store.set({ day: Math.min(365, Math.floor(s.day) + 1) });
          else if (e.key === 'ArrowLeft') store.set({ day: Math.max(1, Math.floor(s.day) - 1) });
          else return;
          e.preventDefault();
        });
      }

      const observer = new ResizeObserver(() => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (w < 1 || h < 1) return;
        plots.resize(w, h, !preview && h >= 230);
      });
      observer.observe(host);
      stage.onCleanup(() => observer.disconnect());

      const layout = (width: number, height: number): void => {
        const a = arrange(width, height, preview);
        place(canvas, a.globe);
        globe.resize(a.globe.w, a.globe.h);
        if (panel && a.panel) {
          place(panel.node, a.panel);
          panel.node.classList.toggle('wide', a.wide);
          panel.node.classList.toggle('stacked', !a.wide);
          panel.node.classList.toggle('deck', a.deck);
          panel.node.classList.toggle('say', a.say);
        }
        if (strip && a.strip) {
          place(strip, a.strip);
          strip.classList.toggle('wide', a.wide);
        }
        host.style.display = a.plots || a.panel ? '' : 'none';
        if (a.plots) place(host, a.plots);
        dirty = true;
        globe.draw();
      };
      layout(stage.width, stage.height);
      stage.onResize(layout);

      const t0 = d3.now();
      let last = t0;
      stage.own(
        d3.timer(() => {
          const now = d3.now();
          const dt = Math.min(100, now - last);
          last = now;
          const s = store.get();
          if (preview) store.set(cardState(now - t0));
          else if (s.playing) store.set(advance(s, dt));
          if (!dirty) return;
          dirty = false;
          globe.draw();
          plots.update();
          panel?.update();
          if (caption) {
            const r = readout(store.get());
            caption.textContent = `${r.date} · ${r.utc}`;
          }
        }),
      );
    },
    { fill: true },
  );

export default mount;
