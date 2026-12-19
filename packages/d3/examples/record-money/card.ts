// The card's script: the chapters advance every 3 s, with the headline over the chart
import type { Stage } from '../../shared/stage.ts';
import type { Chart } from './chart.ts';
import type { ChapterCopy } from './data.ts';
import { CHAPTERS, type Facts } from './story.ts';

/** Steps through the chapters forever; Explore plays two zooms with the brush. */
export function runCard(stage: Stage, chart: Chart, copy: ChapterCopy[], f: Facts): void {
  let i = 0;
  const step = (): void => {
    const n = i % CHAPTERS.length;
    const chapter = CHAPTERS[n]!;
    chart.caption(chapter.kicker, copy[n]!.title);
    chart.show(chapter.view, i > 0);
    if (chapter.view === 'explore') {
      stage.after(500, () => chart.zoom([f.first + 10, f.peak.year], true));
      stage.after(1750, () => chart.zoom([f.trough.year, f.last], true));
    }
    i++;
  };
  step();
  stage.every(3000, step);
}
