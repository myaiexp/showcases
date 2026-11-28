// A VChart donut (pie with innerRadius) as a character
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const spec = {
    type: 'pie',
    data: [
      {
        id: 'share',
        values: [
          { kind: 'Rent', value: 38 },
          { kind: 'Food', value: 24 },
          { kind: 'Travel', value: 16 },
          { kind: 'Fun', value: 12 },
          { kind: 'Other', value: 10 },
        ],
      },
    ],
    valueField: 'value',
    categoryField: 'kind',
    innerRadius: 0.55,
    outerRadius: 0.85,
    legends: [{ visible: true, orient: 'right' }],
    label: { visible: true, style: { fontSize: 14 } },
  };

  const dsl = {
    characters: [
      caption('title', 'type: pie with innerRadius'),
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
