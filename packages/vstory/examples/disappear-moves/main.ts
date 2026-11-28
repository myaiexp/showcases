// disappear with the move effect: leaving towards each edge
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const to = ['right', 'left', 'top', 'bottom'];
  const characters = to.map((p, i) => labelRect(`o${i}`, i, 4, 1, p));
  const dsl = single(
    [...characters, caption('disappear: effect move, pos is the edge it leaves by')],
    [
      captionIn,
      ...to.map((p, i) => ({
        characterId: `o${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 200 + i * 150,
            payload: { animation: { effect: 'scale', duration: 500, easing: 'quadOut' } },
          },
          {
            action: 'disappear',
            startTime: 1800 + i * 300,
            payload: { animation: { effect: 'move', duration: 1000, pos: p, easing: 'cubicIn' } },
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
  stage.play(player, 500);
  return () => stage.dispose();
};

export default mount;
