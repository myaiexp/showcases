// position.angle and position.anchor turn a chart about a point of its own box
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
  };
  const dsl = {
    characters: [
      caption('title', 'position.angle and position.anchor'),
      {
        type: 'VChart',
        id: 'tilted',
        zIndex: 1,
        position: { top: 90, left: 320, width: 270, height: 220, angle: 0.2, anchor: [320, 90] },
        options: { panel: PANEL, spec },
      },
      {
        type: 'VChart',
        id: 'level',
        zIndex: 1,
        position: { top: 90, left: 40, width: 280, height: 220 },
        options: { panel: PANEL, spec: { ...spec, bar: { style: { fill: '#94a3b8' } } } },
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
                characterId: 'level',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 900 } } }],
              },
              {
                characterId: 'tilted',
                characterActions: [
                  { action: 'appear', startTime: 400, payload: { animation: { duration: 900 } } },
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
