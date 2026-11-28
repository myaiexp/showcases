// Text characters styled through graphic: size, weight, colour, italic, underline
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const lines: { text: string; style: Record<string, unknown> }[] = [
    { text: 'Plain heading', style: { fontSize: 34, fill: '#1f2937', fontWeight: 'bold' } },
    { text: 'Italic, coloured', style: { fontSize: 28, fill: '#e11d48', fontStyle: 'italic' } },
    { text: 'Underlined text', style: { fontSize: 26, fill: '#2563eb', underline: 2 } },
    { text: 'Struck through', style: { fontSize: 26, fill: '#6b7280', lineThrough: 2 } },
    {
      text: 'Outlined letters',
      style: { fontSize: 34, fill: '#fde68a', stroke: '#b45309', lineWidth: 2, fontWeight: 'bold' },
    },
  ];
  const characters: Config[] = lines.map((l, i) => ({
    type: 'Text',
    id: `t${i}`,
    zIndex: 1,
    position: { left: 60, top: 30 + i * 62, width: 520, height: 50 },
    options: { graphic: { text: l.text, textAlign: 'left', textBaseline: 'top', ...l.style } },
  })) as Config[];

  const dsl = single(
    [...characters, caption('graphic: fontSize, fill, fontStyle, underline, stroke')],
    [
      captionIn,
      ...lines.map((_, i) => ({
        characterId: `t${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 300 + i * 400,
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
