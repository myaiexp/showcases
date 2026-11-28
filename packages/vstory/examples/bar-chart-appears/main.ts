// Getting Started: one VChart bar chart as a character, made to appear in one scene
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const spec = {
    data: [
      {
        id: 'barData',
        values: [
          { month: 'Monday', sales: 22 },
          { month: 'Tuesday', sales: 13 },
          { month: 'Wednesday', sales: 25 },
          { month: 'Thursday', sales: 29 },
          { month: 'Friday', sales: 38 },
        ],
      },
    ],
    type: 'bar',
    xField: 'month',
    yField: 'sales',
  };

  const dsl: IStoryDSL = {
    characters: [
      {
        type: 'VChart',
        id: '0',
        zIndex: 1,
        position: { top: 50, left: 50, width: 300, height: 300 },
        options: {
          panel: {
            fill: '#ffffff',
            shadowColor: 'rgba(0, 0, 0, 0.05)',
            shadowBlur: 10,
            shadowOffsetX: 4,
            shadowOffsetY: 4,
            cornerRadius: 8,
          },
          spec,
        },
      },
    ],
    acts: [
      {
        id: 'default-chapter',
        scenes: [
          {
            id: 'scene0',
            actions: [
              {
                characterId: '0',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1000 } } }],
              },
            ],
          },
        ],
      },
    ],
  };

  const story = new Story(dsl, {
    dom: stage.dom,
    width: 400,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: 'pink',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player);

  return () => stage.dispose();
};

export default mount;
