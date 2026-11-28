// Appear, then disappear the bars alone and finally the whole chart
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import { SALES, PANEL, caption, captionIn } from '../../shared/charts-story.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dsl = {
    characters: [
      caption('title', `disappear: selector bar, then *`),
      {
        type: 'VChart',
        id: 'c',
        zIndex: 1,
        position: { top: 56, left: 40, width: 560, height: 324 },
        options: {
          panel: PANEL,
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
                characterActions: [
                  { action: 'appear', startTime: 0, payload: { animation: { duration: 1200 } } },
                ],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'disappear',
                    startTime: 2000,
                    payload: { selector: 'bar', animation: { duration: 1200, effect: 'grow' } },
                  },
                ],
              },
              {
                characterId: 'c',
                characterActions: [
                  {
                    action: 'disappear',
                    startTime: 3600,
                    payload: { selector: ':not(bar)', animation: { duration: 800 } },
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
