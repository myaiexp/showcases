// Text characters with options.panel behind them and options.padding around them
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const chips: { id: string; text: string; pad: number; panel: Record<string, unknown> }[] = [
    { id: 'tight', text: 'padding 4', pad: 4, panel: { fill: '#fde68a', cornerRadius: 4 } },
    { id: 'normal', text: 'padding 16', pad: 16, panel: { fill: '#bfdbfe', cornerRadius: 12 } },
    {
      id: 'roomy',
      text: 'padding 32',
      pad: 32,
      panel: { fill: '#bbf7d0', cornerRadius: 28, stroke: '#16a34a', lineWidth: 3 },
    },
  ];
  const characters = chips.map((c, i) => ({
    type: 'Text',
    id: c.id,
    zIndex: 1,
    position: { left: 70, top: 30 + i * 105 },
    options: {
      graphic: {
        text: c.text,
        fontSize: 26,
        fill: '#1f2937',
        textAlign: 'left',
        textBaseline: 'middle',
        fontWeight: 'bold',
      },
      panel: c.panel,
      padding: { left: c.pad, right: c.pad, top: c.pad, bottom: c.pad },
    },
  })) as Config[];

  const dsl = single(
    [...characters, caption('options.panel is a rect; options.padding sizes it around the text')],
    [
      captionIn,
      ...chips.map((c, i) => ({
        characterId: c.id,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 500,
            payload: { animation: { effect: 'fade', duration: 600, easing: 'quadOut' } },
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
