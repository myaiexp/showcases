// Four rects, each appearing and disappearing with one of the common effects
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const rect = {
    graphic: { stroke: false, fill: 'pink' },
    text: { text: 'This is a rectangle', textBaseline: 'middle', textAlign: 'center', fill: 'white' },
  };
  const characterList = [
    { type: 'Rect', options: rect, effect: 'fade' },
    { type: 'Rect', options: rect, effect: 'scale' },
    { type: 'Rect', options: rect, effect: 'wipe' },
    { type: 'Rect', options: rect, effect: 'move' },
  ];

  const story = new Story(null, {
    dom: stage.dom,
    width: 400,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#ebecf0',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);

  characterList.forEach((item, index) => {
    story.addCharacter(
      {
        type: item.type,
        id: `${item.type}-${index}`,
        zIndex: 1,
        position: {
          top: 50 + Math.floor(index / 2) * 150,
          left: 50 + Math.floor(index % 2) * 150,
          width: 100,
          height: 100,
        },
        options: item.options,
      },
      {
        sceneId: 'defaultScene',
        actions: [
          {
            action: 'appear',
            startTime: 1000,
            payload: [{ animation: { duration: 1000, easing: 'linear', effect: item.effect } }],
          },
          {
            action: 'disappear',
            startTime: 2000,
            payload: [{ animation: { duration: 1000, easing: 'linear', effect: item.effect } }],
          },
        ],
      },
    );
  });
  stage.play(player, 600); // it ends with every rect gone

  return () => stage.dispose();
};

export default mount;
