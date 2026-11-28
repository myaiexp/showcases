// Image characters: a rounded landscape and three avatars, all drawn in code
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { avatar, landscape } from '../../shared/images.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const people: [string, string][] = [
    ['AK', '#6366f1'],
    ['MJ', '#f97316'],
    ['LS', '#10b981'],
  ];
  const characters: Config[] = [
    {
      type: 'Image',
      id: 'scene',
      zIndex: 1,
      position: { left: 50, top: 40, width: 320, height: 200 },
      options: { graphic: { image: landscape(200), cornerRadius: 16 } },
    } as Config,
    ...people.map(
      ([initials, color], i) =>
        ({
          type: 'Image',
          id: `p${i}`,
          zIndex: 1,
          position: { left: 420, top: 40 + i * 70, width: 60, height: 60 },
          options: { graphic: { image: avatar(initials, color) } },
        }) as Config,
    ),
  ];

  const dsl = single(
    [...characters, caption('graphic.image takes a URL or an SVG string')],
    [
      captionIn,
      {
        characterId: 'scene',
        characterActions: [
          {
            action: 'appear',
            startTime: 300,
            payload: { animation: { effect: 'wipe', duration: 1200, easing: 'quadOut', from: 'right' } },
          },
        ],
      },
      ...people.map((_, i) => ({
        characterId: `p${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 1500 + i * 300,
            payload: { animation: { effect: 'scale', duration: 500, easing: 'backOut' } },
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
