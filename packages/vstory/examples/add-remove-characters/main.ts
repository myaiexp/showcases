// addCharacter with staggered appears, then removeCharacter drops every other one
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, colour, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const story = new Story(null, {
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
  story.addCharacterWithAppear(caption('addCharacter x 8, removeCharacter x 4'));

  const ids: string[] = [];
  for (let i = 0; i < 8; i++) {
    const id = `c${i}`;
    ids.push(id);
    story.addCharacter(
      {
        type: 'Shape',
        id,
        zIndex: 1,
        position: { left: 50 + (i % 4) * 140, top: 60 + Math.floor(i / 4) * 130, width: 100, height: 100 },
        options: { graphic: { symbolType: 'circle', size: 100, fill: colour(i), stroke: false } },
      } as Config,
      {
        sceneId: 'defaultScene',
        actions: [
          {
            action: 'appear',
            startTime: 200 + i * 350,
            payload: { animation: { effect: 'scale', duration: 500, easing: 'backOut' } },
          },
        ] as never,
      },
    );
  }
  // the odd ones are taken out again: their characters and their actions go
  ids.filter((_, i) => i % 2).forEach((id) => story.removeCharacter(id));

  stage.play(player, 1500);
  return () => stage.dispose();
};

export default mount;
