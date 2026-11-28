// Path characters from SVG path strings: a heart that draws on, then fills
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const heart =
    'M90 160 C20 110 0 70 0 45 C0 18 22 0 48 0 C66 0 82 10 90 26 C98 10 114 0 132 0 C158 0 180 18 180 45 C180 70 160 110 90 160 Z';
  const wave = 'M0 60 C40 0 80 0 120 60 S200 120 240 60 S320 0 360 60';
  const characters: Config[] = [
    {
      type: 'Path',
      id: 'heart',
      zIndex: 1,
      position: { left: 60, top: 70, width: 180, height: 160 },
      options: { graphic: { path: heart, fill: 'rgba(225,29,72,0)', stroke: '#e11d48', lineWidth: 5 } },
    } as Config,
    {
      type: 'Path',
      id: 'wave',
      zIndex: 1,
      position: { left: 250, top: 100, width: 360, height: 120 },
      options: { graphic: { path: wave, fill: false, stroke: '#0ea5e9', lineWidth: 6, lineCap: 'round' } },
    } as Config,
  ];

  const dsl = single(
    [...characters, caption('Path: an SVG path string, appear effect clipRange')],
    [
      captionIn,
      {
        characterId: 'heart',
        characterActions: [
          {
            action: 'appear',
            startTime: 300,
            payload: { animation: { effect: 'clipRange', duration: 1300, easing: 'linear' } },
          },
          {
            action: 'style',
            startTime: 1800,
            payload: { animation: { duration: 700, easing: 'quadOut' }, graphic: { fill: '#e11d48' } },
          },
        ],
      },
      {
        characterId: 'wave',
        characterActions: [
          {
            action: 'appear',
            startTime: 900,
            payload: { animation: { effect: 'clipRange', duration: 1500, easing: 'linear' } },
          },
        ],
      },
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
