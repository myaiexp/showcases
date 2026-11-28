// characterId as an array: one set of actions for six rects, plus one extra bounce
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const ids = Array.from({ length: 6 }, (_, i) => `r${i}`);
  const characters = ids.map((id, i) => labelRect(id, i, 3, 2, `#${i + 1}`));
  const dsl = single(
    [...characters, caption("characterId: ['r0', 'r1', ...] shares the actions")],
    [
      captionIn,
      {
        characterId: ids,
        characterActions: [
          {
            action: 'appear',
            startTime: 200,
            payload: { animation: { effect: 'scale', duration: 700, easing: 'backOut' } },
          },
          {
            action: 'style',
            startTime: 1500,
            payload: {
              animation: { duration: 800, easing: 'linear' },
              graphic: { fill: '#1e293b', cornerRadius: 40 },
            },
          },
          {
            action: 'disappear',
            startTime: 3300,
            payload: { animation: { effect: 'fade', duration: 600, easing: 'quadOut' } },
          },
        ],
      },
      {
        characterId: 'r4',
        characterActions: [
          { action: 'bounce', startTime: 2500, payload: { animation: { duration: 800, easing: 'linear' } } },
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
  stage.play(player, 500);
  return () => stage.dispose();
};

export default mount;
