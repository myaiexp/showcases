// startTime choreography: a wave of dots, then a second row delayed by animation.startTime
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, colour, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const characters: Config[] = [];
  const actions = [captionIn];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 12; i++) {
      const id = `d${row}-${i}`;
      characters.push({
        type: 'Shape',
        id,
        zIndex: 1,
        position: { left: 40 + i * 47, top: 110 + row * 100, width: 40, height: 40 },
        options: { graphic: { symbolType: 'circle', size: 36, fill: colour(i), stroke: false } },
      } as Config);
      actions.push({
        characterId: id,
        characterActions: [
          // action.startTime staggers along the row; animation.startTime delays the whole second row
          {
            action: 'appear',
            startTime: 150 * i,
            payload: {
              animation: { duration: 500, effect: 'scale', easing: 'backOut', startTime: row * 900 },
            },
          },
          {
            action: 'disappear',
            startTime: 3000 + 80 * i,
            payload: { animation: { duration: 400, easing: 'quadOut', effect: 'scale' } },
          },
        ],
      });
    }
  }
  const story = new Story(
    single(characters.concat(caption('startTime on the action, plus animation.startTime')), actions),
    { dom: stage.dom, width: 640, height: 400, scaleX: 'auto', scaleY: 'auto', background: '#f4f5f9' },
  );
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 500);
  return () => stage.dispose();
};

export default mount;
