// Eight dots race with moveTo, each with a different easing name
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, colour, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const names = [
    'linear',
    'quadIn',
    'cubicOut',
    'backOut',
    'bounceOut',
    'elasticOut',
    'sineInOut',
    'expoInOut',
  ];
  const characters: Config[] = [];
  const actions = [captionIn];
  names.forEach((name, i) => {
    const y = 20 + i * 40;
    characters.push(
      {
        type: 'Text',
        id: `l${i}`,
        zIndex: 1,
        position: { left: 20, top: y, width: 110, height: 30 },
        options: {
          graphic: { text: name, fontSize: 16, fill: '#475569', textAlign: 'left', textBaseline: 'middle' },
        },
      } as Config,
      {
        type: 'Shape',
        id: `d${i}`,
        zIndex: 2,
        position: { left: 140, top: y, width: 30, height: 30 },
        options: { graphic: { symbolType: 'circle', size: 26, fill: colour(i), stroke: false } },
      } as Config,
    );
    actions.push(
      {
        characterId: `l${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 0,
            payload: { animation: { effect: 'fade', duration: 300, easing: 'quadOut' } },
          },
        ],
      },
      {
        characterId: `d${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 0,
            payload: { animation: { effect: 'fade', duration: 300, easing: 'quadOut' } },
          },
          {
            action: 'moveTo',
            startTime: 500,
            payload: { animation: { duration: 1800, easing: name }, destination: { x: 580, y } },
          },
        ],
      },
    );
  });
  const story = new Story(
    single(characters.concat(caption('moveTo with easing: ' + names.length + ' names')), actions),
    { dom: stage.dom, width: 640, height: 400, scaleX: 'auto', scaleY: 'auto', background: '#f4f5f9' },
  );
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 800);
  return () => stage.dispose();
};

export default mount;
