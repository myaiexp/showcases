// story.addAction adds actions to a scene after the DSL is loaded
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, labelRect } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const ids = ['r0', 'r1', 'r2', 'r3'];
  const dsl = {
    characters: [
      ...ids.map((id, i) => labelRect(id, i, 4, 1, id)),
      caption('story.addAction(id, { sceneId, actions })'),
    ],
    acts: [
      {
        id: 'act1',
        scenes: [
          {
            id: 'scene1',
            actions: [
              captionIn,
              ...ids.map((id, i) => ({
                characterId: id,
                characterActions: [
                  {
                    action: 'appear',
                    startTime: 200 + i * 200,
                    payload: { animation: { effect: 'scale', duration: 600, easing: 'quadOut' } },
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
  story.addAction('r2', {
    sceneId: 'scene1',
    actions: [
      { action: 'bounce', startTime: 1800, payload: { animation: { duration: 1000, easing: 'linear' } } },
    ] as never,
  });
  story.addAction('r3', {
    sceneId: 'scene1',
    actions: [
      {
        action: 'style',
        startTime: 1800,
        payload: {
          animation: { duration: 1000, easing: 'linear' },
          graphic: { fill: '#111827', cornerRadius: 50 },
        },
      },
    ] as never,
  });
  stage.play(player, 800);
  return () => stage.dispose();
};

export default mount;
