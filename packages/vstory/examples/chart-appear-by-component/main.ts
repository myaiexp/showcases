// Axes, then bars, then labels, then legend, each in its own appear action
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const values = ['a', 'b'].flatMap((g, i) => SALES.map((d) => ({ ...d, g, sales: d.sales + i * 6 })));
  const spec = {
    type: 'bar',
    yField: 'sales',
    axes: [
      { orient: 'left', label: { style: { fontSize: 16 } } },
      { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
    ],
    data: [{ id: 'sales', values }],
    xField: ['month', 'g'],
    seriesField: 'g',
    label: { visible: true, style: { fontSize: 12 } },
    legends: [{ visible: true, orient: 'bottom' }],
  };

  const dsl = {
    characters: [
      caption('title', `one appear action per selector: axes, bar, label, legends`),
      {
        type: 'VChart',
        id: 'c',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: { panel: PANEL, spec },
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
                characterId: 'c',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 0,
                    payload: { selector: 'axes', animation: { duration: 800 } },
                  },
                ],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 800,
                    payload: { selector: 'bar', animation: { duration: 1200, effect: 'grow' } },
                  },
                ],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 2000,
                    payload: { selector: 'label', animation: { duration: 600 } },
                  },
                ],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 2600,
                    payload: { selector: 'legends', animation: { duration: 600 } },
                  },
                ],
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
