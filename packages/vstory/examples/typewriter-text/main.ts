// The typewriter appear effect on Text, in its default, blur and scale looks
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const variants: { label: string; params: Record<string, unknown> }[] = [
    { label: 'default', params: {} },
    { label: 'blur', params: { effect: 'blur', delta: 0.5, characterEasing: 'quadOut' } },
    { label: 'scale', params: { effect: 'scale', delta: 0.4, characterEasing: 'backOut' } },
  ];
  const characters = variants.map((v, i) => ({
    type: 'Text',
    id: `tw${i}`,
    zIndex: 1,
    position: { left: 40, top: 40 + i * 100, width: 560, height: 70 },
    options: {
      graphic: {
        textAlign: 'left',
        textBaseline: 'middle',
        textConfig: [
          { text: `${v.label}: `, fontSize: 26, fontWeight: 'bold', fill: '#6366f1' },
          { text: 'Once upon a time in data', fontSize: 30, fill: '#1f2937' },
        ],
      },
    },
  })) as Config[];

  const dsl = single(
    [...characters, caption('effect: typewriter, params: { effect, delta }')],
    [
      captionIn,
      ...variants.map((v, i) => ({
        characterId: `tw${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 300,
            payload: {
              animation: { effect: 'typewriter', duration: 2400, easing: 'linear', params: v.params },
            },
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
  stage.play(player, 1500);
  return () => stage.dispose();
};

export default mount;
