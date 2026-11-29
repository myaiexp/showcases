// CSS variable bindings: var(--accent), --radius and --tilt come from the declared variables
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const SETS = {
  'orange, soft': { accent: '#ff6b2b', radius: 40, tilt: -6 },
  'cyan, sharp': { accent: '#2bd9ff', radius: 0, tilt: 5 },
  'violet, pill': { accent: '#a78bfa', radius: 200, tilt: 0 },
} as const;
type Name = keyof typeof SETS;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const play = (name: Name) => {
    const values = `<script>window.__hfVariables = ${JSON.stringify(SETS[name])};</script>`;
    return stage.play(composition.replace('<script src', `${values}<script src`));
  };
  select(stage, 'Values', Object.keys(SETS) as Name[], (n) => void play(n));
  if (!ctx.preview) stage.say('scalar variables become custom properties on the composition element');
  await play('orange, soft');
  return stage.dispose;
};

export default mount;
