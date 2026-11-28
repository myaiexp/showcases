// An empty Story given its DSL later with story.load()
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect } from '../../shared/comp-kit.ts';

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
  // ... later, once the work is ready:
  story.load({
    characters: [
      labelRect('a', 0, 2, 1, 'loaded'),
      labelRect('b', 1, 2, 1, 'later'),
      caption('new Story(null) ... story.load(dsl)'),
    ],
    acts: [
      {
        id: 'act1',
        scenes: [
          {
            id: 'scene1',
            actions: [
              captionIn,
              {
                characterId: 'a',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 200,
                    payload: { animation: { effect: 'scale', duration: 700, easing: 'quadOut' } },
                  },
                ],
              },
              {
                characterId: 'b',
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 700,
                    payload: { animation: { effect: 'scale', duration: 700, easing: 'quadOut' } },
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  } as IStoryDSL);
  stage.play(player, 1500);
  return () => stage.dispose();
};

export default mount;
