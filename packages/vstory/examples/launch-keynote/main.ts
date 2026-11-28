// A three-slide product launch: title, feature cards, growth chart
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { characters } from './characters.ts';

const anim = (duration: number, effect?: string, easing = 'cubicOut') => ({
  animation: { duration, effect, easing },
});
const act = (ids: string | string[], ...characterActions: object[]) => ({
  characterId: ids,
  characterActions,
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const cards = ['card0', 'icon0', 'card1', 'icon1', 'card2', 'icon2'];

  const scenes = [
    {
      // Slide 1: the logo drops in with a bounce, the title types itself, the subtitle fades up.
      id: 'title-slide',
      actions: [
        act('logo', { action: 'appear', payload: anim(700, 'scale', 'backOut') }),
        act('title', { action: 'appear', startTime: 400, payload: anim(1000, 'typewriter', 'linear') }),
        act('subtitle', { action: 'appear', startTime: 1300, payload: anim(700, 'move') }),
        // ...then everything leaves upward: moveTo takes the character's new x/y.
        act('logo', {
          action: 'moveTo',
          startTime: 2800,
          payload: { ...anim(600), destination: { x: 420, y: -160 } },
        }),
        act(['title', 'subtitle'], { action: 'disappear', startTime: 2800, payload: anim(500, 'fade') }),
      ],
    },
    {
      // Slide 2: three cards come in one after another, then shrink away.
      id: 'feature-slide',
      actions: [
        act('features', { action: 'appear', payload: anim(500, 'wipe') }),
        ...[0, 1, 2].map((i) =>
          act([`card${i}`, `icon${i}`], {
            action: 'appear',
            startTime: 300 + i * 350,
            payload: anim(600, 'move'),
          }),
        ),
        act('icon1', {
          action: 'bounce',
          startTime: 1700,
          payload: { animation: { duration: 900 }, type: 'bounce4' },
        }),
        act(cards, {
          action: 'scaleTo',
          startTime: 2900,
          payload: { ...anim(500), scale: { scaleX: 0.2, scaleY: 0.2 } },
        }),
        act([...cards, 'features'], { action: 'disappear', startTime: 2900, payload: anim(500, 'fade') }),
      ],
    },
    {
      // Slide 3: the growth chart draws itself in.
      id: 'growth-slide',
      actions: [
        act('growth', { action: 'appear', payload: anim(500, 'wipe') }),
        act('chart', { action: 'appear', startTime: 200, payload: anim(2000) }),
      ],
    },
  ];

  // The 0.0.26 typings lack some fields the docs use (traps.md), hence the assertion.
  const story = new Story({ characters, acts: [{ id: 'keynote', scenes }] } as IStoryDSL, {
    dom: stage.dom,
    width: 960,
    height: 540,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#0f172a',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 2500);

  return () => stage.dispose();
};

export default mount;
