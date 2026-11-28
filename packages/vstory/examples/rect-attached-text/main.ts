// Three Rect characters with options.text labels: plain, rounded and shadowed
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const label = (text: string) => ({
    text,
    fontSize: 20,
    fontWeight: 'bold',
    fill: '#ffffff',
    textAlign: 'center',
    textBaseline: 'middle',
  });
  const rects: { id: string; graphic: Record<string, unknown>; text: string }[] = [
    { id: 'plain', graphic: { fill: '#6366f1', stroke: false }, text: 'plain' },
    {
      id: 'round',
      graphic: { fill: '#f97316', cornerRadius: 36, stroke: '#9a3412', lineWidth: 4 },
      text: 'rounded',
    },
    {
      id: 'shadow',
      graphic: {
        fill: '#10b981',
        cornerRadius: 12,
        stroke: false,
        shadowColor: 'rgba(0,0,0,0.4)',
        shadowBlur: 16,
        shadowOffsetY: 8,
      },
      text: 'shadow',
    },
  ];
  const characters = rects.map((r, i) => ({
    type: 'Rect',
    id: r.id,
    zIndex: 1,
    position: { left: 40 + i * 195, top: 100, width: 170, height: 150 },
    options: { graphic: r.graphic, text: label(r.text) },
  })) as Config[];

  const dsl = single(
    [...characters, caption('options.graphic draws the rect, options.text its label')],
    [
      captionIn,
      ...rects.map((r, i) => ({
        characterId: r.id,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 500,
            payload: { animation: { effect: 'scale', duration: 700, easing: 'quadOut' } },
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
