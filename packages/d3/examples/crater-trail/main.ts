// Crater Trail: plan a walk over Maunga Whau, with its elevation profile
import type { Mount } from '@/types.ts';
import { volcano } from '../../shared/data.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { PRESETS } from './data.ts';
import { createCaptions, createPanel, createStats } from './controls.ts';
import { arrange, type Rect } from './layout.ts';
import { createMap } from './map.ts';
import { createProfile } from './profile.ts';
import { createRoute } from './route.ts';
import './map.css';
import './chart.css';
import './panel.css';

const place = (node: Element, r: Rect): void => {
  const s = (node as HTMLElement).style;
  s.left = `${r.x}px`;
  s.top = `${r.y}px`;
  s.width = `${r.w}px`;
  s.height = `${r.h}px`;
};

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      void loadFonts();
      const v = await volcano();
      if (!stage.alive) return;
      const preview = stage.preview;
      const route = createRoute(v);
      if (!preview) route.set(PRESETS[0]?.points ?? [], PRESETS[0]?.id ?? null);
      const mapBox = document.createElement('div');
      mapBox.className = 'ct-mapbox';
      stage.root.append(mapBox);
      const map = createMap(mapBox, v, route, !preview);
      const captions = createCaptions(mapBox, route, !preview);
      const stats = createStats(stage.root, route);
      stats.node.classList.toggle('compact', preview);
      const profile = createProfile(stage.root, route, !preview);
      const panel = preview
        ? null
        : createPanel(stage.root, route, { onPreset: () => map.zoomTo(map.focus(1, 34, 27), 450) });

      const layout = (width: number, height: number): void => {
        const a = arrange(width, height, preview);
        stage.root.dataset.mode = a.mode;
        place(mapBox, a.map);
        map.resize(a.map.w, a.map.h);
        place(stats.node, a.stats);
        place(profile.node, a.profile);
        profile.resize(a.profile.w, a.profile.h, a.strip, preview);
        if (panel && a.panel) place(panel.node, a.panel);
        captions.caption.hidden = a.mode === 'wide';
        stage.root.dataset.tight = String(a.mode === 'wide' && height < 560);
      };
      layout(stage.width, stage.height);
      stage.onResize(layout);

      if (preview) runCard(stage, route, map, profile);
    },
    { fill: true },
  );

export default mount;
