// position: left/top with a size, x/y with right/bottom, and a rotating angle
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const label = (text: string) => ({
    text,
    fontSize: 18,
    fontWeight: 'bold',
    fill: '#fff',
    textAlign: 'center',
    textBaseline: 'middle',
  });
  const characters: Config[] = [
    {
      type: 'Rect',
      id: 'box',
      zIndex: 1,
      position: { left: 30, top: 40, width: 160, height: 120 },
      options: { graphic: { fill: '#6366f1', stroke: false, cornerRadius: 8 }, text: label('left top') },
    },
    {
      type: 'Rect',
      id: 'edges',
      zIndex: 1,
      // x and y are the same as left and top
      position: { x: 230, y: 40, width: 170, height: 120 },
      options: {
        graphic: { fill: '#0ea5e9', stroke: false, cornerRadius: 8 },
        text: label('x y width height'),
      },
    },
    {
      type: 'Rect',
      id: 'tilt',
      zIndex: 1,
      position: { left: 230, top: 215, width: 160, height: 90, angle: -Math.PI / 10 },
      options: { graphic: { fill: '#f97316', stroke: false, cornerRadius: 8 }, text: label('angle: -π/10') },
    },
    {
      type: 'Rect',
      id: 'tilt2',
      zIndex: 1,
      position: { left: 440, top: 215, width: 160, height: 90, angle: Math.PI / 6 },
      options: { graphic: { fill: '#10b981', stroke: false, cornerRadius: 8 }, text: label('angle: π/6') },
    },
  ] as Config[];

  const dsl = single(
    [...characters, caption('position: left/top or x/y, size, angle in radians')],
    [
      captionIn,
      ...['box', 'edges', 'tilt', 'tilt2'].map((id, i) => ({
        characterId: id,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 400,
            payload: { animation: { effect: 'scale', duration: 600, easing: 'quadOut' } },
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
  stage.play(player);
  return () => stage.dispose();
};

export default mount;
