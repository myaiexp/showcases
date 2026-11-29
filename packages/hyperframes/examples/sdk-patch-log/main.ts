// SDK patches: every committed edit emits a patch event with forward and inverse JSON patches
import { openComposition } from '@hyperframes/sdk';
import type { Mount } from '@/types.ts';
import { button, log } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const COLOURS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const comp = await openComposition(composition);
  stage.onDispose(() => comp.dispose());
  const write = log(stage, 12);

  // The patch stream is what a host would store, sync or send to collaborators.
  const off = comp.on('patch', ({ patches, inversePatches, opTypes }) => {
    write(`${opTypes.join('+')}`);
    for (const p of patches) write(`  → ${p.op} ${p.path} ${JSON.stringify(p.value ?? '')}`);
    for (const p of inversePatches) write(`  ← ${p.op} ${p.path} ${JSON.stringify(p.value ?? '')}`);
    stage.say(`patch: ${opTypes.join('+')} · ${patches.length} op(s)`);
  });
  stage.onDispose(off);

  let n = 0;
  const recolour = async (): Promise<void> => {
    comp.setStyle('hf-disc', { backgroundColor: COLOURS[++n % COLOURS.length]! });
    await stage.play(comp.serialize());
  };
  const retitle = async (): Promise<void> => {
    comp.setText('hf-title', `Take ${++n}`);
    await stage.play(comp.serialize());
  };
  await stage.play(comp.serialize());

  button(stage, 'setStyle (disc colour)', () => void recolour());
  button(stage, 'setText (title)', () => void retitle());
  button(stage, 'undo()', () => {
    comp.undo();
    void stage.play(comp.serialize());
  });
  if (stage.preview) stage.every(3000, () => void (n % 2 ? recolour() : retitle()));
  return stage.dispose;
};

export default mount;
