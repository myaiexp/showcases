// SDK undo and redo: the built-in history steps edits back and forth; the player follows
import { openComposition } from '@hyperframes/sdk';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const EDITS: [string, (c: Awaited<ReturnType<typeof openComposition>>) => void][] = [
  ['title → "Draft A"', (c) => c.setText('hf-title', 'Draft A')],
  ['disc → teal', (c) => c.setStyle('hf-disc', { backgroundColor: '#14b8a6' })],
  ['title → "Draft B"', (c) => c.setText('hf-title', 'Draft B')],
  ['remove the badge', (c) => c.removeElement('hf-badge')],
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const comp = await openComposition(composition);
  stage.onDispose(() => comp.dispose());
  let next = 0;

  const refresh = async (what: string): Promise<void> => {
    await stage.play(comp.serialize());
    stage.say(`${what} · canUndo ${comp.canUndo()} · canRedo ${comp.canRedo()}`);
  };
  const edit = (): void => {
    const [label, run] = EDITS[next++ % EDITS.length]!;
    run(comp);
    void refresh(label);
  };
  const undo = (): void => {
    if (comp.canUndo()) comp.undo();
    void refresh('undo()');
  };
  const redo = (): void => {
    if (comp.canRedo()) comp.redo();
    void refresh('redo()');
  };
  await refresh('opened');

  button(stage, 'Next edit', edit);
  button(stage, 'Undo', undo);
  button(stage, 'Redo', redo);
  // A card: two edits, two undos, two redos, round and round.
  if (stage.preview) {
    const script = [edit, edit, undo, undo, redo, redo, undo, undo];
    let i = 0;
    stage.every(4000, () => script[i++ % script.length]!());
  }
  return stage.dispose;
};

export default mount;
