// Variable kinds: one declaration of seven kinds, bound without script, with a second set of values to pick
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

function logo(fill: string): string {
  const c = document.createElement('canvas');
  c.width = c.height = 200;
  const g = c.getContext('2d')!;
  g.fillStyle = fill;
  g.fillRect(0, 0, 200, 200);
  g.fillStyle = '#0e1020';
  g.beginPath();
  g.arc(100, 100, 56, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = fill;
  g.fillRect(88, 40, 24, 120);
  return c.toDataURL('image/png');
}

const SETS = {
  defaults: {},
  'another set': { title: 'Bonjour', seats: 7, accent: '#2bd9ff', featured: false, layout: 'tall', face: 'Courier New, monospace', logo: logo('#2bd9ff') },
} as const;
type Name = keyof typeof SETS;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const play = (name: Name) => {
    // The runtime also reads window.__hfVariables for a composition that has no host to pass values.
    const values = `<script>window.__hfVariables = ${JSON.stringify(SETS[name])};</script>`;
    return stage.play(composition.replace('<script src', `${values}<script src`), { files: { 'assets/logo.png': logo('#ff6b9a') } });
  };
  select(stage, 'Values', Object.keys(SETS) as Name[], (n) => void play(n));
  if (!ctx.preview) stage.say('string, number, color, boolean, enum, font, image: each tile is one direct binding');
  await play('defaults');
  return stage.dispose;
};

export default mount;
