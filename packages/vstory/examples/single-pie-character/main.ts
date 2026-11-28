// SinglePie in its three templates, each appearing with the angle effect
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { useExternal } from '../../shared/comp-external.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  useExternal('SinglePie');

  const templates = ['default', 'montage', 'contain'];
  const shares = [0.72, 0.45, 0.6];
  const characters = templates.map((template, i) => ({
    type: 'SinglePie',
    id: `pie${i}`,
    zIndex: 1,
    position: { left: 50 + i * 200, top: 30, width: 160, height: 250 },
    options: {
      graphic: {
        template,
        width: 160,
        height: 160,
        trackPie: { fill: '#e2e8f0' },
        pie: {
          fill: ['#6366f1', '#f97316', '#10b981'][i],
          startAngle: 0,
          endAngle: Math.PI * 2 * shares[i]!,
        },
      },
      text: {
        text: `${template}  ${Math.round(shares[i]! * 100)}%`,
        fontSize: 16,
        fontWeight: 'bold',
        fill: '#334155',
        textAlign: 'center',
        textBaseline: 'bottom',
      },
    },
  })) as Config[];

  const dsl = single(
    [...characters, caption('SinglePie: template, trackPie, pie')],
    [
      captionIn,
      ...templates.map((_, i) => ({
        characterId: `pie${i}`,
        characterActions: [
          {
            action: 'appear',
            startTime: 200 + i * 400,
            payload: { animation: { effect: 'angle', duration: 1400, easing: 'cubicOut' } },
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
  stage.play(player, 1200);
  return () => stage.dispose();
};

export default mount;
