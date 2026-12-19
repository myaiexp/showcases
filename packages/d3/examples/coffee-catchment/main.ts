// Coffee Catchment: drag your coffee shop around a seeded city, see its catchment, and let rivals crowd in
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { createPanel, type Panel } from './controls.ts';
import { PEOPLE, SEED } from './data.ts';
import { createGame } from './game.ts';
import { arrange, place } from './layout.ts';
import { residents } from './market.ts';
import { createMap, type MapView } from './view.ts';
import './style.css';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      void loadFonts();
      const interactive = !stage.preview;
      const res = residents(SEED, PEOPLE);
      let view: MapView | null = null;
      const game = createGame(stage, res, SEED, (i) => (view as MapView).shopNode(i));
      view = createMap(stage, game, interactive);
      const map = view;

      let caption: HTMLDivElement | null = null;
      const panel: Panel = createPanel(
        stage.root,
        game,
        interactive
          ? {
              heat: (on) => map.heat.setOn(on),
              next: () => game.playRound(850),
              reset: () => game.reset(SEED),
            }
          : null,
      );
      panel.node.classList.toggle('card', !interactive);
      if (stage.preview) {
        caption = d3.create('div').attr('class', 'cc-caption').node() as HTMLDivElement;
        stage.root.append(caption);
      }
      map.heat.onBest((best) => panel.setBest(best));
      map.heat.setOn(false);
      game.onSettle(() => map.heat.refresh());

      let dirty = true;
      game.onChange(() => {
        dirty = true;
      });
      stage.own(
        d3.timer(() => {
          if (!dirty) return;
          dirty = false;
          map.draw();
          panel.update();
          if (caption) caption.textContent = `Coffee Catchment \u00b7 round ${game.round}`;
        }),
      );

      const layout = (width: number, height: number): void => {
        const a = arrange(width, height, stage.preview);
        place(map.node, a.map);
        panel.node.style.display = a.panel ? '' : 'none';
        if (a.panel) place(panel.node, a.panel);
        panel.node.classList.toggle('wide', a.wide);
        panel.node.classList.toggle('stacked', !a.wide);
        if (caption) caption.style.display = a.panel ? 'none' : '';
        map.resize(a.map.w, a.map.h);
      };
      layout(stage.width, stage.height);
      stage.onResize(layout);
      map.heat.refresh();

      if (stage.preview) runCard(stage, game);
    },
    { fill: true },
  );

export default mount;
