// Labels appear with grow on the left chart and followGraphic on the right
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const spec = {
    type: 'bar',
    data: [{ id: 'sales', values: SALES }],
    xField: 'month',
    yField: 'sales',
    axes: [
      { orient: 'left', label: { style: { fontSize: 16 } } },
      { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
    ],
    label: { visible: true, style: { fontSize: 16 } },
  };

  const dsl = {
    characters: [
      caption('title', `label: grow | followGraphic`),
      {
        type: 'VChart',
        id: 'grow',
        zIndex: 1,
        position: { top: 56, left: 20, width: 290, height: 324 },
        options: { panel: PANEL, spec },
      },
      {
        type: 'VChart',
        id: 'follow',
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
                characterId: 'grow',
                characterActions: [
                  {
                    action: 'appear',
                    payload: [
                      { selector: ':not(label)', animation: { duration: 1500 } },
                      { selector: 'label', animation: { duration: 1500, effect: 'grow' } },
                    ],
                  },
                ],
              },
              {
                characterId: 'follow',
                characterActions: [
                  {
                    action: 'appear',
                    payload: [
                      { selector: ':not(label)', animation: { duration: 1500 } },
                      { selector: 'label', animation: { duration: 1500, effect: 'followGraphic' } },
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
