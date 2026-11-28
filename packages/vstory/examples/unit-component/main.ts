// Unit character: 250 symbols in a grid, restyled by range with a style action
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const rect = { symbolType: 'square', fill: '#4e8ae0' };
  const unit: Config = {
    type: 'Unit',
    id: 'unit',
    zIndex: 1,
    position: { left: 120, top: 10, width: 400, height: 340 },
    options: {
      graphic: {
        fill: '#ffffff',
        padding: { top: 30, bottom: 30, right: 30, left: 30 },
        count: 250,
        units: [
          { range: [0, 66], style: rect },
          { range: [66], style: { symbolType: 'circle', fill: '#f6c86d' } },
        ],
        gap: [0.5, 0.75],
        aspect: 1,
        direction: 'vertical',
      },
    },
  } as Config;

  const dsl = single(
    [unit, caption('Unit: units[] maps index ranges to symbol styles')],
    [
      captionIn,
      {
        characterId: 'unit',
        characterActions: [
          {
            action: 'appear',
            startTime: 200,
            payload: { animation: { effect: 'default', duration: 1000, easing: 'linear' } },
          },
          {
            action: 'style',
            startTime: 2200,
            payload: {
              animation: { duration: 1400, effect: 'default', easing: 'linear' },
              graphic: {
                units: [
                  { range: [0, 66], style: rect },
                  { range: [66, 150], style: { symbolType: 'circle', fill: '#f6c86d' } },
                  { range: [150], style: { symbolType: 'circle', fill: '#6638f0' } },
                ],
              },
            },
          },
        ],
      },
    ],
  );
  const story = new Story(dsl, {
    dom: stage.dom,
    width: 640,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#f4f5f9',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 1500);
  return () => stage.dispose();
};

export default mount;
