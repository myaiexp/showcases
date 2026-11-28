// A style action animating graphic, text and size changes on one Rect
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const rect = {
    type: 'Rect',
    id: 'card',
    zIndex: 1,
    position: { left: 190, top: 90, width: 260, height: 160 },
    options: {
      graphic: { fill: '#6366f1', cornerRadius: 0, stroke: '#1e1b4b', lineWidth: 0 },
      text: {
        text: 'before',
        fontSize: 30,
        fontWeight: 'bold',
        fill: '#fff',
        textAlign: 'center',
        textBaseline: 'middle',
      },
    },
  } as Config;
  const dsl = single(
    [rect, caption('style: payload.graphic / text / panel are the new values')],
    [
      captionIn,
      {
        characterId: 'card',
        characterActions: [
          {
            action: 'appear',
            startTime: 200,
            payload: { animation: { effect: 'fade', duration: 600, easing: 'quadOut' } },
          },
          {
            action: 'style',
            startTime: 1200,
            payload: {
              animation: { duration: 1000, easing: 'cubicInOut' },
              graphic: { fill: '#f97316', cornerRadius: 60, lineWidth: 8 },
              text: { fill: '#fff7ed', fontSize: 36 },
            },
          },
          {
            action: 'style',
            startTime: 2800,
            payload: {
              animation: { duration: 1000, easing: 'cubicInOut' },
              graphic: { fill: '#10b981', cornerRadius: 10, lineWidth: 0 },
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
  stage.play(player, 800);
  return () => stage.dispose();
};

export default mount;
