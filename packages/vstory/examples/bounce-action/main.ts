// bounce: the default curve, bounce2 to bounce4, and dy / flipY
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, single } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const variants: { label: string; payload: Record<string, unknown> }[] = [
    { label: 'default', payload: {} },
    { label: 'bounce2', payload: { type: 'bounce2' } },
    { label: 'bounce3', payload: { type: 'bounce3' } },
    { label: 'bounce4', payload: { type: 'bounce4' } },
    { label: 'dy: 60', payload: { dy: 60 } },
    { label: 'flipY', payload: { flipY: true, dy: 40 } },
  ];
  const characters = variants.map((v, i) => {
    const r = labelRect(`b${i}`, i, 3, 2, v.label);
    (r.position as Record<string, number>).height = 90;
    (r.position as Record<string, number>).top = i < 3 ? 70 : 220;
    return r;
  });
  const dsl = single(
    [...characters, caption('bounce: type, dy and flipY in the payload')],
    [
      captionIn,
      ...variants.map((v, i) => ({
        characterId: `b${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 100,
            payload: { animation: { effect: 'fade', duration: 400, easing: 'quadOut' } },
          },
          {
            action: 'bounce',
            startTime: 800 + (i % 3) * 200,
            payload: { animation: { duration: 1200, easing: 'linear' }, ...v.payload },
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
  stage.play(player, 800);
  return () => stage.dispose();
};

export default mount;
