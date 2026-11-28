// A VChart funnel chart as a character
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const spec = {
    type: 'funnel',
    data: [
      {
        id: 'steps',
        values: [
          { step: 'Visit', people: 1000 },
          { step: 'Sign up', people: 640 },
          { step: 'Trial', people: 410 },
          { step: 'Pay', people: 180 },
          { step: 'Renew', people: 90 },
        ],
      },
    ],
    categoryField: 'step',
    valueField: 'people',
    isTransform: true,
    label: { visible: true, style: { fontSize: 14 } },
    transformLabel: { visible: true, style: { fontSize: 14 } },
  };

  const dsl = {
    characters: [
      caption('title', 'type: funnel with isTransform'),
      {
        type: 'VChart',
        id: 'chart',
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
                characterId: 'chart',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1500 } } }],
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
