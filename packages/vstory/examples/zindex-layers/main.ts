// Overlapping cards that keep their zIndex stacking however they appear
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];
  // zIndex runs 1..5 left to right, but the cards appear 3, 1, 5, 2, 4
  const order = [2, 0, 4, 1, 3];
  const characters = colors.map((fill, i) => ({
    type: 'Rect',
    id: `card${i}`,
    zIndex: i + 1,
    position: { left: 60 + i * 95, top: 50 + (i % 2) * 40, width: 170, height: 200 },
    options: {
      graphic: {
        fill,
        stroke: '#ffffff',
        lineWidth: 4,
        cornerRadius: 14,
        shadowColor: 'rgba(0,0,0,0.3)',
        shadowBlur: 12,
      },
      text: {
        text: `zIndex ${i + 1}`,
        fontSize: 20,
        fontWeight: 'bold',
        fill: '#fff',
        textAlign: 'center',
        textBaseline: 'middle',
      },
    },
  })) as Config[];

  const dsl = single(
    [...characters, caption('zIndex decides the stacking, not the order of the appears')],
    [
      captionIn,
      ...order.map((card, step) => ({
        characterId: `card${card}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + step * 450,
            payload: { animation: { effect: 'move', duration: 600, easing: 'quadOut', pos: 'bottom' } },
          },
          {
            action: 'disappear',
            startTime: 3800,
            payload: { animation: { effect: 'fade', duration: 500, easing: 'quadOut' } },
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
  stage.play(player, 400);
  return () => stage.dispose();
};

export default mount;
