// SDK tweens: addGsapTween writes a new tween into the composition's script, then it plays
import { openComposition } from '@hyperframes/sdk';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const MOTIONS = {
  'badge pops in': { id: 'hf-badge', spec: { method: 'from', position: 0.8, duration: 0.5, ease: 'back.out(3)', properties: { scale: 0 } } },
  'disc spins': { id: 'hf-disc', spec: { method: 'to', position: 1, duration: 2, ease: 'power2.inOut', properties: { rotation: 180, borderRadius: '20%' } } },
  'title wobbles': { id: 'hf-title', spec: { method: 'to', position: 1.5, duration: 0.25, ease: 'sine.inOut', repeat: 5, yoyo: true, properties: { rotation: 3 } } },
} as const;
type Motion = keyof typeof MOTIONS;
const NAMES = Object.keys(MOTIONS) as Motion[];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const comp = await openComposition(composition);
  stage.onDispose(() => comp.dispose());
  let added: { id: string; anim: string } | null = null;

  const apply = async (name: Motion): Promise<void> => {
    // One tween at a time: remove the last one added, then add the chosen one.
    if (added) comp.removeGsapTween(added.anim);
    const { id, spec } = MOTIONS[name];
    added = { id, anim: comp.addGsapTween(id, { ...spec }) };
    await stage.play(comp.serialize());
    stage.say(`addGsapTween("${id}", …) → ${added.anim}`);
  };
  await apply(NAMES[0]!);

  select(stage, 'Tween', NAMES, (n) => void apply(n));
  if (stage.preview) {
    let i = 0;
    stage.every(4000, () => void apply(NAMES[++i % NAMES.length]!));
  }
  return stage.dispose;
};

export default mount;
