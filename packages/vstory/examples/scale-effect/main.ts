// Scale appear and disappear, with the ratio parameter setting the starting size
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const ratios = [0, 0.5, 0.8];
  const characters = ratios.map((r, i) => labelRect(`r${i}`, i, 3, 1, `ratio ${r}`));
  const dsl = single(
    [...characters, caption('effect: scale, ratio sets the size it grows from')],
    [
      captionIn,
      ...ratios.map((r, i) => ({
        characterId: `r${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 300,
            payload: { animation: { effect: 'scale', duration: 1000, ratio: r, easing: 'cubicOut' } },
          },
          {
            action: 'disappear',
            startTime: 2400,
            payload: { animation: { effect: 'scale', duration: 800, easing: 'cubicIn' } },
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
