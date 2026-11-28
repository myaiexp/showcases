// Scene delay: zero, negative (overlap) and positive (gap)
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const delays = [0, -800, 700];
  const characters: Config[] = delays.map((d, i) => {
    const r = labelRect(`bar${i}`, i, 1, 3, `scene ${i + 1}: delay ${d}`);
    Object.assign(r.position, { left: 60, top: 40 + i * 95, width: 520, height: 70 });
    return r;
  });
  characters.push(caption('scene.delay: positive leaves a gap, negative overlaps'));
  const dsl = {
    characters,
    acts: [
      {
        id: 'act1',
        scenes: delays.map((delay, i) => ({
          id: `scene${i}`,
          ...(i ? { delay } : {}),
          actions: [
            ...(i === 0 ? [captionIn] : []),
            {
              characterId: `bar${i}`,
              characterActions: [
                {
                  action: 'appear',
                  startTime: 0,
                  payload: { animation: { effect: 'move', duration: 1200, pos: 'left', easing: 'cubicOut' } },
                },
              ],
            },
          ],
        })),
      },
    ],
  } as IStoryDSL;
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
  stage.play(player, 1200);
  return () => stage.dispose();
};

export default mount;
