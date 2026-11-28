// options.legends with "*" restyles every legend of the spec at once
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const values = ['north', 'south'].flatMap((region, r) =>
    ['Q1', 'Q2', 'Q3', 'Q4'].map((q, i) => ({ q, region, sales: 12 + r * 5 + i * 4 - (i % 2) * 6 })),
  );
  const dsl = {
    characters: [
      caption('title', 'options.legends: "*"'),
      {
        type: 'VChart',
        id: 'bar',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          panel: PANEL,
          spec: {
            type: 'bar',
            data: [{ id: 'sales', values }],
            xField: ['q', 'region'],
            yField: 'sales',
            seriesField: 'region',
            axes: [
              { orient: 'left', label: { style: { fontSize: 16 } } },
              { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
            ],
            legends: [{ visible: true, orient: 'top' }],
          },
          // "*" merges into every entry of spec.legends.
          legends: {
            '*': {
              orient: 'right',
              item: { label: { style: { fontSize: 18, fill: '#0f766e' } } },
              padding: 12,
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
                characterId: 'bar',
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
