// options.axes picks axes by "#id": a titled value axis and a hidden grid-only one
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', 'options.axes: "#value" and "#month"'),
      {
        type: 'VChart',
        id: 'bar',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          panel: PANEL,
          spec: {
            type: 'bar',
            data: [{ id: 'sales', values: SALES }],
            xField: 'month',
            yField: 'sales',
            axes: [
              { id: 'value', orient: 'left', label: { style: { fontSize: 16 } } },
              { id: 'month', orient: 'bottom', label: { style: { fontSize: 16 } } },
            ],
          },
          axes: {
            '#value': {
              max: 50,
              title: { visible: true, text: 'units', style: { fontSize: 16 } },
              grid: { visible: true, style: { lineDash: [4, 4] } },
            },
            '#month': {
              label: { style: { fill: '#be185d', fontWeight: 'bold' } },
              domainLine: { style: { stroke: '#be185d', lineWidth: 3 } },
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
