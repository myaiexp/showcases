// Line characters from points arrays, drawn on with the clipRange effect
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const wave = (amp: number) =>
    Array.from({ length: 13 }, (_, i) => ({ x: i * 45, y: 100 + Math.sin(i * 0.9) * amp + (i % 3) * 8 }));
  const lines: { id: string; graphic: Record<string, unknown>; at: number }[] = [
    {
      id: 'smooth',
      at: 300,
      graphic: { points: wave(60), curveType: 'monotone', stroke: '#2563eb', lineWidth: 5 },
    },
    {
      id: 'dashed',
      at: 1100,
      graphic: { points: wave(35), stroke: '#f97316', lineWidth: 3, lineDash: [10, 8] },
    },
  ];
  const characters = lines.map((l, i) => ({
    type: 'Line',
    id: l.id,
    zIndex: 1,
    position: { left: 50, top: 50 + i * 90, width: 540, height: 200 },
    options: { graphic: l.graphic },
  })) as Config[];

  const dsl = single(
    [...characters, caption('Line: points + curveType, appear effect clipRange')],
    [
      captionIn,
      ...lines.map((l) => ({
        characterId: l.id,
        characterActions: [
          {
            action: 'appear',
            startTime: l.at,
            payload: { animation: { effect: 'clipRange', duration: 1500, easing: 'linear' } },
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
