// Fifty Years of Records: a scroll story over the RIAA table, wired to one morphing D3 chart
import type { Mount } from '@/types.ts';
import { riaa } from '../../shared/data.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { runCard } from './card.ts';
import { createChart } from './chart.ts';
import { createStory } from './controls.ts';
import { ACCENT, copyFor } from './data.ts';
import { computeLayout } from './layout.ts';
import { CHAPTERS, facts, series } from './story.ts';
import './chart.css';
import './story.css';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      void loadFonts();
      const s = series(await riaa());
      if (!stage.alive) return;
      const f = facts(s);
      const copy = CHAPTERS.map((c) => copyFor(c.view, f));
      const root = stage.root;
      root.classList.add('rm');
      root.classList.toggle('is-card', stage.preview);
      const chart = createChart(s, f, !stage.preview);
      root.append(chart.el);

      if (stage.preview) {
        const place = (): void => chart.layout(computeLayout(stage.width, stage.height, true));
        place();
        stage.onResize(place);
        runCard(stage, chart, copy, f);
        return;
      }

      const items = CHAPTERS.map((c, i) => ({ ...copy[i]!, kicker: c.kicker, accent: ACCENT[c.view], reset: c.view === 'explore' }));
      const story = createStory(
        items,
        (i) => chart.show(CHAPTERS[i]!.view, true),
        () => chart.zoom(null, true),
      );
      root.append(story.el);
      const place = (): void => {
        const l = computeLayout(stage.width, stage.height, false);
        chart.layout(l);
        story.place(l.story!, l.wide);
      };
      place();
      stage.onResize(place);

      // Keys live on the piece's own focusable root, never the page.
      root.tabIndex = 0;
      root.setAttribute('aria-label', 'Fifty Years of Records: arrow keys step through the chapters');
      root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }));
      root.addEventListener('keydown', (e: KeyboardEvent) => {
        const delta = ['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key) ? -1 : 0;
        if (delta) story.step(delta);
        else if (e.key === 'Home') story.go(0);
        else if (e.key === 'End') story.go(CHAPTERS.length - 1);
        else return;
        e.preventDefault();
      });
    },
    { fill: true },
  );

export default mount;
