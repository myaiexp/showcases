// A line chart appears with growPoints, left to right and bottom up
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const spec = {
    type: 'line',
    data: [{ id: 'sales', values: SALES }],
    xField: 'month',
    yField: 'sales',
    axes: [
      { orient: 'left', label: { style: { fontSize: 16 } } },
      { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
    ],
    point: { visible: false },
  };

  const dsl = {
    characters: [
      caption('title', `appear: selector line, effect growPoints`),
      {
        type: 'VChart',
        id: 'left',
        zIndex: 1,
        position: { top: 56, left: 20, width: 290, height: 324 },
        options: { panel: PANEL, spec },
      },
      {
        type: 'VChart',
        id: 'up',
        zIndex: 1,
        position: { top: 56, left: 330, width: 290, height: 324 },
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
                characterId: 'left',
                characterActions: [
                  {
                    action: 'appear',
                    payload: [
                      { selector: ':not(line)', animation: { duration: 2000 } },
                      {
                        selector: 'line',
                        animation: {
                          duration: 2000,
                          effect: 'growPoints',
                          params: { direction: 'horizontal' },
                        },
                      },
                    ],
                  },
                ],
              },
              {
                characterId: 'up',
                characterActions: [
                  {
                    action: 'appear',
                    payload: [
                      { selector: ':not(line)', animation: { duration: 2000 } },
                      {
                        selector: 'line',
                        animation: {
                          duration: 2000,
                          effect: 'growPoints',
                          params: { direction: 'vertical' },
                        },
                      },
                    ],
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
