// An effect array: two effects run together on one appear
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const combos: string[][] = [
    ['fade', 'scale'],
    ['wipe', 'move'],
    ['scale', 'move'],
  ];
  const characters = combos.map((c, i) => labelRect(`c${i}`, i, 3, 1, c.join(' + ')));
  const dsl = single(
    [...characters, caption("effect: ['fade', 'scale'] runs both together")],
    [
      captionIn,
      ...combos.map((c, i) => ({
        characterId: `c${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 400,
            payload: {
              animation: {
                effect: c,
                duration: 1100,
                easing: 'cubicOut',
                from: 'right',
                pos: 'bottom',
                ratio: 0.2,
              },
            },
          },
          {
            action: 'disappear',
            startTime: 3100,
            payload: { animation: { effect: c, duration: 800, easing: 'cubicIn', pos: 'top' } },
          },
        ],
      })),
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
  stage.play(player, 600);
  return () => stage.dispose();
};

export default mount;
