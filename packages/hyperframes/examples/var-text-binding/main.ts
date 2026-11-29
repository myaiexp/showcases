// Variable text: data-var-text fills the poster, a select passes other values in
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const SETS = {
  'Summer Sale': { headline: 'Summer Sale', subtitle: 'Up to 40% off everything', tag: 'THIS WEEK' },
  'Welcome': { headline: 'Welcome aboard', subtitle: 'Your first week starts here', tag: 'NEW HIRE' },
  'Big news': { headline: 'We are live', subtitle: 'Version 2.0 ships today', tag: 'RELEASE' },
} as const;
type Name = keyof typeof SETS;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const play = (name: Name) => {
    // A top-level composition has no host to carry data-variable-values; the runtime also reads
    // window.__hfVariables, which a script ahead of the timeline can set.
    const values = `<script>window.__hfVariables = ${JSON.stringify(SETS[name])};</script>`;
    if (!ctx.preview) stage.say('data-var-text="headline" is replaced from the variable, no script');
    return stage.play(composition.replace('<script src', `${values}<script src`));
  };
  select(stage, 'Values', Object.keys(SETS) as Name[], (n) => void play(n));
  await play('Summer Sale');
  return stage.dispose;
};

export default mount;
