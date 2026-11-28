// moveTo: a circle visits four corners, one action per leg
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const dot = {
    type: 'Shape',
    id: 'dot',
    zIndex: 2,
    position: { left: 60, top: 40, width: 60, height: 60 },
    options: { graphic: { symbolType: 'circle', size: 60, fill: '#f97316', stroke: false } },
  } as Config;
  const frame = {
    type: 'Rect',
    id: 'frame',
    zIndex: 1,
    position: { left: 60, top: 40, width: 460, height: 240 },
    options: { graphic: { fill: false, stroke: '#cbd5e1', lineWidth: 3, lineDash: [8, 8] } },
  } as Config;
  const corners = [
    { x: 520, y: 40 },
    { x: 520, y: 280 },
    { x: 60, y: 280 },
    { x: 60, y: 40 },
  ];
  const dsl = single(
    [frame, dot, caption('moveTo: payload.destination { x, y }')],
    [
      captionIn,
      {
        characterId: 'frame',
        characterActions: [
          {
            action: 'appear',
            startTime: 0,
            payload: { animation: { effect: 'fade', duration: 400, easing: 'quadOut' } },
          },
        ],
      },
      {
        characterId: 'dot',
        characterActions: [
          {
            action: 'appear',
            startTime: 200,
            payload: { animation: { effect: 'scale', duration: 500, easing: 'quadOut' } },
          },
          ...corners.map((destination, i) => ({
            action: 'moveTo',
            startTime: 800 + i * 1000,
            payload: { animation: { duration: 900, easing: 'cubicInOut' }, destination },
          })),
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
  stage.play(player, 600);
  return () => stage.dispose();
};

export default mount;
