// Text with textConfig runs: mixed colours, underline and an inline icon
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { icon } from '../../shared/images.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const text: Config = {
    type: 'Text',
    id: 'story',
    zIndex: 1,
    position: { left: 50, top: 60, width: 540, height: 240 },
    options: {
      graphic: {
        textAlign: 'left',
        textBaseline: 'top',
        textConfig: [
          { text: 'Revenue ', fontSize: 40, fontWeight: 'bold', fill: '#111827' },
          { text: 'grew 24%', fontSize: 40, fontWeight: 'bold', fill: '#16a34a' },
          { text: '\n' },
          { image: icon('chart', '#2563eb'), width: 30, height: 30 },
          { text: ' in the third quarter, ', fontSize: 24, fill: '#4b5563' },
          { text: 'led by EMEA', fontSize: 24, fill: '#2563eb', underline: 2 },
          { text: '\n' },
          { text: 'and a quiet ', fontSize: 24, fill: '#4b5563' },
          { text: 'December', fontSize: 24, fontStyle: 'italic', fill: '#e11d48' },
        ],
      },
    },
  } as Config;

  const dsl = single(
    [text, caption('graphic.textConfig: an array of styled runs')],
    [
      captionIn,
      {
        characterId: 'story',
        characterActions: [
          {
            action: 'appear',
            startTime: 400,
            payload: { animation: { effect: 'typewriter', duration: 2800, easing: 'linear' } },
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
  stage.play(player, 1800);
  return () => stage.dispose();
};

export default mount;
