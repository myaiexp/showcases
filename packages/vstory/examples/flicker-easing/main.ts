// A fade appear with the flicker easings VStory registers
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const names = ['flicker1', 'flicker5', 'flicker9'];
  const characters = names.map((n, i) => labelRect(`f${i}`, i, 3, 1, n));
  const dsl = single(
    [...characters, caption('easing: flicker1 ... flicker9 on a fade appear')],
    [
      captionIn,
      ...names.map((n, i) => ({
        characterId: `f${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 300,
            payload: { animation: { effect: 'fade', duration: 1800, easing: n } },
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
  stage.play(player, 1200);
  return () => stage.dispose();
};

export default mount;
