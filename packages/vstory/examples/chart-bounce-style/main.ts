// A chart character bounces and its panel restyles through the common actions
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', `bounce, then style on the character`),
      {
        type: 'VChart',
        id: 'c',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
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
          panel: { fill: '#ffffff', cornerRadius: 8 },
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
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1000 } } }],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'bounce',
                    startTime: 1600,
                    payload: {
                      animation: { duration: 1200, easing: 'quadOut' },
                      type: 'bounce4',
                      flipY: true,
                    },
                  },
                ],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'style',
                    startTime: 3200,
                    payload: {
                      animation: { duration: 800 },
                      graphic: { scaleX: 0.9, scaleY: 0.9 },
                      panel: { fill: '#fef3c7' },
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
