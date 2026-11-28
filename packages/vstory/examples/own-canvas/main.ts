// A Story drawn on a canvas element created in code
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const canvas = document.createElement('canvas');
  // the canvas gets the pixel size of its box; scale: 'auto' then fits the 640x400 design in it
  canvas.width = Math.round(stage.dom.clientWidth * devicePixelRatio);
  canvas.height = Math.round(stage.dom.clientHeight * devicePixelRatio);
  canvas.style.cssText = 'width:100%;height:100%';
  stage.dom.append(canvas);

  const dsl = {
    characters: [
      labelRect('a', 0, 3, 1, 'own'),
      labelRect('b', 1, 3, 1, 'canvas'),
      labelRect('c', 2, 3, 1, 'element'),
      caption('new Story(dsl, { canvas })'),
    ],
    acts: [
      {
        id: 'act1',
        scenes: [
          {
            id: 'scene1',
            actions: [
              captionIn,
              ...['a', 'b', 'c'].map((id, i) => ({
                characterId: id,
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 200 + i * 300,
                    payload: { animation: { effect: 'wipe', duration: 700, easing: 'quadOut' } },
                  },
                  {
                    action: 'disappear',
                    startTime: 2200,
                    payload: { animation: { effect: 'fade', duration: 500, easing: 'quadOut' } },
                  },
                ],
              })),
            ],
          },
        ],
      },
    ],
  } as IStoryDSL;
  const story = new Story(dsl, {
    canvas,
    width: 640,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#f4f5f9',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  player.play(1);
  return () => stage.dispose();
};

export default mount;
