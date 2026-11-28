// options.series styles the series of a bar-and-line chart by index and by #id
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', 'options.series: "0" and "#avg"'),
      {
        type: 'VChart',
        id: 'combo',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          panel: PANEL,
          spec: {
            type: 'common',
            data: [{ id: 'd', values: SALES.map((row) => ({ ...row, avg: 26 })) }],
            series: [
              { id: 'sales', type: 'bar', dataId: 'd', xField: 'month', yField: 'sales' },
              { id: 'avg', type: 'line', dataId: 'd', xField: 'month', yField: 'avg' },
            ],
            axes: [
              { orient: 'left', label: { style: { fontSize: 16 } } },
              { orient: 'bottom', label: { style: { fontSize: 16 } } },
            ],
          },
          series: {
            // Selector "0": the first entry of spec.series.
            0: { bar: { style: { fill: '#7c3aed', cornerRadius: [8, 8, 0, 0] } } },
            // Selector "#avg": the entry whose id is avg.
            '#avg': {
              line: { style: { stroke: '#e11d48', lineWidth: 4, lineDash: [8, 6] } },
              point: { style: { fill: '#e11d48', size: 10 } },
            },
          },
        },
      },
    ],
    acts: [
      {
        id: 'act',
        scenes: [
          {
            id: 'scene',
            actions: [
              captionIn('title'),
              {
                characterId: 'combo',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1400 } } }],
              },
            ],
          },
        ],
      },
    ],
  } as IStoryDSL;
  const story = new Story(dsl, {
    dom: stage.dom,
    width: 640,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#ebecf0',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player);

  return () => stage.dispose();
};

export default mount;
