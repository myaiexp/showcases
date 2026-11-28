// scaleTo with scaleX and scaleY: uniform, stretched and squashed
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const targets = [
    { scaleX: 1.4, scaleY: 1.4 },
    { scaleX: 1.5, scaleY: 0.6 },
    { scaleX: 0.5, scaleY: 1.3 },
  ];
  const labels = ['1.4 × 1.4', '1.5 × 0.6', '0.5 × 1.3'];
  const characters = targets.map((_, i) => {
    const r = labelRect(`s${i}`, i, 3, 1, labels[i]!);
    // the rects sit in the middle of their cell so the scaling has room
    Object.assign(r.position, { left: 60 + i * 200, top: 120, width: 120, height: 90 });
    return r;
  });
  const dsl = single(
    [...characters, caption('scaleTo: payload.scale { scaleX, scaleY }')],
    [
      captionIn,
      ...targets.map((scale, i) => ({
        characterId: `s${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 200,
            payload: { animation: { effect: 'fade', duration: 500, easing: 'quadOut' } },
          },
          {
            action: 'scaleTo',
            startTime: 1000,
            payload: { animation: { duration: 800, easing: 'backOut' }, scale },
          },
          {
            action: 'scaleTo',
            startTime: 2400,
            payload: { animation: { duration: 800, easing: 'cubicInOut' }, scale: { scaleX: 1, scaleY: 1 } },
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
