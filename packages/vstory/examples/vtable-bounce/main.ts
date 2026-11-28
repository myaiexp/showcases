// The table bounces, then restyles through the style action
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { ROWS, COLS, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', `bounce, then style`),
      {
        type: 'VTable',
        id: 't',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          spec: { records: ROWS, columns: COLS, widthMode: 'standard', defaultRowHeight: 38 },
          initOption: {
            interactive: true,
            animation: false,
            disableTriggerEvent: true,
            disableDirtyBounds: true,
          },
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
                characterId: 't',
                characterActions: [{ action: 'appear', payload: { animation: { duration: 1000 } } }],
              },
              {
                characterId: 't',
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
                characterId: 't',
                characterActions: [
                  {
                    action: 'style',
                    startTime: 3200,
                    payload: { animation: { duration: 800 }, graphic: { scaleX: 0.85, scaleY: 0.85 } },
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
