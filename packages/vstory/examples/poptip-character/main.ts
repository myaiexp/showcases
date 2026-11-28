// PopTip characters annotating two rects
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { useExternal } from '../../shared/comp-external.ts';
import { caption, captionIn, labelRect, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  useExternal('PopTip');

  // a PopTip points at its own left/top: the tip sits on the `position` side of that point
  const tip = (id: string, left: number, title: string, content: string, position: string): Config =>
    ({
      type: 'PopTip',
      id,
      zIndex: 5,
      position: { left, top: 205, width: 10, height: 10 },
      options: {
        graphic: {
          position,
          title,
          content,
          titleStyle: { fontSize: 18, fontWeight: 'bold', fill: '#ffffff' },
          contentStyle: { fontSize: 14, fill: '#e0e7ff' },
          panel: { fill: '#312e81', cornerRadius: 8 },
          padding: 10,
        },
      },
    }) as Config;

  const rects = [labelRect('a', 0, 2, 1, 'North'), labelRect('b', 1, 2, 1, 'South')];
  rects.forEach((r, i) =>
    Object.assign(r.position, { left: 60 + i * 300, top: 210, width: 220, height: 90 }),
  );
  const dsl = single(
    [
      ...rects,
      tip('tipA', 170, 'North', 'Up 12% on the quarter', 'top'),
      tip('tipB', 470, 'South', 'Flat, but steady', 'top'),
      caption('PopTip: title, content, position'),
    ],
    [
      captionIn,
      ...['a', 'b'].map((id, i) => ({
        characterId: id,
        characterActions: [
          {
            action: 'appear',
            startTime: 100 + i * 100,
            payload: { animation: { effect: 'fade', duration: 400, easing: 'quadOut' } },
          },
        ],
      })),
      {
        characterId: 'tipA',
        characterActions: [
          {
            action: 'appear',
            startTime: 800,
            payload: { animation: { effect: 'default', duration: 600, easing: 'quadOut' } },
          },
        ],
      },
      {
        characterId: 'tipB',
        characterActions: [
          {
            action: 'appear',
            startTime: 1500,
            payload: { animation: { effect: 'default', duration: 600, easing: 'quadOut' } },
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
  stage.play(player, 1200);
  return () => stage.dispose();
};

export default mount;
