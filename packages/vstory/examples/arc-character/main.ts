// Arc characters: a donut ring that grows by angle and a wedge that grows by radius
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const characters: Config[] = [
    {
      type: 'Arc',
      id: 'ring',
      zIndex: 1,
      position: { left: 60, top: 40, width: 240, height: 240 },
      options: {
        graphic: {
          x: 120,
          y: 120,
          innerRadius: 60,
          outerRadius: 110,
          startAngle: 0,
          endAngle: Math.PI * 1.6,
          fill: '#6366f1',
        },
      },
    } as Config,
    {
      type: 'Arc',
      id: 'wedge',
      zIndex: 1,
      position: { left: 340, top: 40, width: 240, height: 240 },
      options: {
        graphic: {
          x: 120,
          y: 120,
          innerRadius: 0,
          outerRadius: 110,
          startAngle: -Math.PI / 2,
          endAngle: Math.PI / 3,
          fill: '#f97316',
        },
      },
    } as Config,
  ];

  const dsl = single(
    [...characters, caption('Arc appear effects: growAngle and growRadius')],
    [
      captionIn,
      {
        characterId: 'ring',
        characterActions: [
          {
            action: 'appear',
            startTime: 300,
            payload: { animation: { effect: 'growAngle', duration: 1600, easing: 'cubicInOut' } },
          },
        ],
      },
      {
        characterId: 'wedge',
        characterActions: [
          {
            action: 'appear',
            startTime: 300,
            payload: { animation: { effect: 'growRadius', duration: 1600, easing: 'backOut' } },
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
  stage.play(player);
  return () => stage.dispose();
};

export default mount;
