// Scatter symbols appear with throwBounce
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const values = Array.from({ length: 14 }, (_, i) => ({
    x: i + 1,
    y: 8 + ((i * 11) % 17),
    size: 8 + (i % 4) * 4,
  }));
  const spec = {
    type: 'scatter',
    data: [{ id: 'dots', values }],
    xField: 'x',
    yField: 'y',
    sizeField: 'size',
    size: [10, 26],
    axes: [
      { orient: 'left', label: { style: { fontSize: 16 } } },
      { orient: 'bottom', label: { style: { fontSize: 16 }, autoHide: false } },
    ].map((a) => ({ ...a, type: 'linear' })),
  };

  const dsl = {
    characters: [
      caption('title', `appear: selector scatter, effect throwBounce`),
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
                    payload: [
                      { selector: ':not(scatter)', animation: { duration: 2500 } },
                      {
                        selector: 'scatter',
                        animation: {
                          duration: 2500,
                          effect: 'throwBounce',
                          oneByOne: true,
                          dimensionCount: 14,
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
