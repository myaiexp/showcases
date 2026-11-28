// Polygon characters from points arrays, drawn with clipRange and scale
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const hexagon = Array.from({ length: 6 }, (_, i) => ({
    x: 90 + Math.cos((i * Math.PI) / 3) * 80,
    y: 90 + Math.sin((i * Math.PI) / 3) * 80,
  }));
  const shapes: {
    id: string;
    points: { x: number; y: number }[];
    fill: string;
    stroke: string;
    effect: string;
  }[] = [
    {
      id: 'tri',
      points: [
        { x: 90, y: 10 },
        { x: 170, y: 170 },
        { x: 10, y: 170 },
      ],
      fill: '#c7d2fe',
      stroke: '#4f46e5',
      effect: 'clipRange',
    },
    { id: 'hex', points: hexagon, fill: '#fed7aa', stroke: '#ea580c', effect: 'scale' },
    {
      id: 'house',
      points: [
        { x: 10, y: 80 },
        { x: 90, y: 10 },
        { x: 170, y: 80 },
        { x: 140, y: 80 },
        { x: 140, y: 170 },
        { x: 40, y: 170 },
        { x: 40, y: 80 },
      ],
      fill: '#bbf7d0',
      stroke: '#16a34a',
      effect: 'clipRange',
    },
  ];
  const characters = shapes.map((s, i) => ({
    type: 'Polygon',
    id: s.id,
    zIndex: 1,
    position: { left: 30 + i * 200, top: 60, width: 180, height: 180 },
    options: { graphic: { points: s.points, closePath: true, fill: s.fill, stroke: s.stroke, lineWidth: 4 } },
  })) as Config[];

  const dsl = single(
    [...characters, caption('Polygon: points + closePath')],
    [
      captionIn,
      ...shapes.map((s, i) => ({
        characterId: s.id,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 700,
            payload: { animation: { effect: s.effect, duration: 1000, easing: 'linear' } },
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
