// Wipe from the right and the top, plus one that starts part revealed
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const wipes: { from: string; extra?: Record<string, unknown> }[] = [
    { from: 'right' },
    { from: 'top' },
    { from: 'right', extra: { fromRatio: 0.4 } },
  ];
  const characters = wipes.map((w, i) => labelRect(`w${i}`, i, 3, 1, w.extra ? 'fromRatio 0.4' : w.from));
  const dsl = single(
    [...characters, caption('effect: wipe, from: right | top, fromRatio')],
    [
      captionIn,
      ...wipes.map((w, i) => ({
        characterId: `w${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 300,
            payload: {
              animation: { effect: 'wipe', duration: 1000, from: w.from, easing: 'linear', ...w.extra },
            },
          },
          {
            action: 'disappear',
            startTime: 2500,
            payload: { animation: { effect: 'wipe', duration: 900, from: w.from, easing: 'linear' } },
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
