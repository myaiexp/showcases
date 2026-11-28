// The npm usage page's story: a pie chart of Earth's surface elements fading in
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const spec = {
    type: 'pie',
    data: [
      {
        id: 'id0',
        values: [
          { type: 'oxygen', value: '46.60' },
          { type: 'silicon', value: '27.72' },
          { type: 'aluminum', value: '8.13' },
          { type: 'iron', value: '5' },
          { type: 'calcium', value: '3.63' },
          { type: 'sodium', value: '2.83' },
          { type: 'potassium', value: '2.59' },
          { type: 'others', value: '3.5' },
        ],
      },
    ],
    outerRadius: 0.8,
    valueField: 'value',
    categoryField: 'type',
    title: { visible: true, text: 'Surface element content statistics' },
    legends: { visible: true, orient: 'left' },
    label: { visible: true },
  };

  const dsl = {
    characters: [
      {
        type: 'VChart',
        id: '0',
        position: { top: 40, left: 40, width: 560, height: 320 },
        options: {
          spec,
          panel: {
            fill: '#ffffff',
            shadowColor: 'rgba(0, 0, 0, 0.05)',
            shadowBlur: 10,
            shadowOffsetX: 4,
            shadowOffsetY: 4,
            cornerRadius: 8,
          },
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
                characterActions: [{ action: 'appear', payload: { animation: { duration: 3000 } } }],
              },
            ],
          },
        ],
      },
    ],
  };

  // The docs' DSL leaves out zIndex, which the typings require (traps.md).
  const story = new Story(dsl as IStoryDSL, {
    dom: stage.dom,
    width: 640,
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
