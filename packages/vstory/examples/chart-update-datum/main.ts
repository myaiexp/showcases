// The update action replaces single rows found by sourceValue
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', `update: id + data [{ sourceValue, targetValue }]`),
      {
        type: 'VChart',
        id: 'c',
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
              { orient: 'left', label: { style: { fontSize: 16 } } },
              { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
            ],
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
                characterId: 'c',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1200 } } }],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'update',
                    startTime: 2400,
                    payload: {
                      id: 'sales',
                      data: [
                        { sourceValue: { month: 'Mon' }, targetValue: { month: 'Mon', sales: 36 } },
                        { sourceValue: { month: 'Fri' }, targetValue: { month: 'Fri', sales: 4 } },
                      ],
                    },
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
