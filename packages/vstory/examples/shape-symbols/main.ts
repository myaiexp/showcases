// Shape characters: one per symbolType, scaling in across a grid
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const types = ['circle', 'square', 'diamond', 'triangle', 'star', 'cross', 'wye', 'arrow'];
  const colors = ['#6366f1', '#0ea5e9', '#14b8a6', '#84cc16', '#f59e0b', '#f97316', '#ef4444', '#d946ef'];
  const characters = types.map((symbolType, i) => ({
    type: 'Shape',
    id: symbolType,
    zIndex: 1,
    position: { left: 50 + (i % 4) * 140, top: 50 + Math.floor(i / 4) * 130, width: 100, height: 100 },
    options: { graphic: { symbolType, size: 80, fill: colors[i], stroke: false } },
  })) as Config[];

  const dsl = single(
    [...characters, caption('graphic.symbolType: ' + types.join(', '), 'caption', '#64748b')],
    [
      captionIn,
      ...types.map((t, i) => ({
        characterId: t,
        characterActions: [
          {
            action: 'appear',
            startTime: 200 + i * 250,
            payload: { animation: { effect: 'scale', duration: 600, easing: 'backOut' } },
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
