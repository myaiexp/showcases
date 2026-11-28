// The clipRange effect on a Shape, a Line, a Polygon and a Path
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, grid, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const cell = (i: number) => ({ ...grid(i, 4, 1, 4), top: 70, height: 170 });
  const stroke = { lineWidth: 6, stroke: '#4f46e5' };
  const characters: Config[] = [
    {
      type: 'Shape',
      id: 'star',
      zIndex: 1,
      position: cell(0),
      options: {
        graphic: {
          symbolType: 'star',
          size: 90,
          x: 62,
          y: 85,
          fill: '#fde68a',
          stroke: '#d97706',
          lineWidth: 5,
        },
      },
    },
    {
      type: 'Line',
      id: 'zig',
      zIndex: 1,
      position: cell(1),
      options: {
        graphic: {
          points: [
            { x: 5, y: 150 },
            { x: 35, y: 20 },
            { x: 68, y: 150 },
            { x: 100, y: 20 },
            { x: 128, y: 150 },
          ],
          ...stroke,
        },
      },
    },
    {
      type: 'Polygon',
      id: 'tri',
      zIndex: 1,
      position: cell(2),
      options: {
        graphic: {
          points: [
            { x: 65, y: 10 },
            { x: 125, y: 150 },
            { x: 5, y: 150 },
          ],
          closePath: true,
          fill: '#c7d2fe',
          ...stroke,
        },
      },
    },
    {
      type: 'Path',
      id: 'loop',
      zIndex: 1,
      position: cell(3),
      options: {
        graphic: {
          path: 'M15 80 C15 15 115 15 115 80 C115 145 15 145 15 80 C15 60 50 60 65 80',
          fill: false,
          ...stroke,
        },
      },
    },
  ] as Config[];

  const dsl = single(
    [...characters, caption('effect: clipRange, params.clipRange sets the start')],
    [
      captionIn,
      ...['star', 'zig', 'tri', 'loop'].map((id, i) => ({
        characterId: id,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 300,
            payload: {
              animation: {
                effect: 'clipRange',
                duration: 1800,
                easing: 'linear',
                clipRange: i === 3 ? 0.3 : 0,
              },
            },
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
