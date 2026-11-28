// A pie with growAngle (left) and growRadius (right)
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const spec = {
    type: 'pie',
    data: [{ id: 'sales', values: SALES }],
    valueField: 'sales',
    categoryField: 'month',
    outerRadius: 0.85,
    label: { visible: true, style: { fontSize: 14 } },
  };

  const dsl = {
    characters: [
      caption('title', `pie: growAngle | growRadius`),
      {
        type: 'VChart',
        id: 'angle',
        zIndex: 1,
        position: { top: 56, left: 20, width: 290, height: 324 },
        options: { panel: PANEL, spec },
      },
      {
        type: 'VChart',
        id: 'radius',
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
                characterId: 'angle',
                characterActions: [
                  {
                    action: 'appear',
                    payload: { selector: 'pie', animation: { duration: 2200, effect: 'growAngle' } },
                  },
                ],
              },
              {
                characterId: 'radius',
                characterActions: [
                  {
                    action: 'appear',
                    payload: { selector: 'pie', animation: { duration: 2200, effect: 'growRadius' } },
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
