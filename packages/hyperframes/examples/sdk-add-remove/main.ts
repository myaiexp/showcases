// SDK structure edits: addElement inserts a fragment with a fresh hf-id; removeElement deletes it
import { openComposition } from '@hyperframes/sdk';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const STICKERS = ['★ 4.9', '#1 in Design', 'Free trial', 'v2.0'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const comp = await openComposition(composition);
  stage.onDispose(() => comp.dispose());
  const added: string[] = [];

  const add = async (): Promise<void> => {
    const i = added.length;
    // A single-root fragment, no <script>; the return value is the new element's hf-id.
    const id = comp.addElement(
      'hf-root',
      999,
      `<div style="position:absolute;left:${170 + i * 330}px;top:760px;padding:18px 34px;border-radius:24px;background:#f9fafb;color:#111827;font:700 44px system-ui">${STICKERS[i % STICKERS.length]}</div>`,
    );
    added.push(id);
    await stage.play(comp.serialize());
    stage.say(`addElement → ${id} (${added.length} added)`);
  };
  const remove = async (): Promise<void> => {
    const id = added.pop();
    if (id) comp.removeElement(id);
    await stage.play(comp.serialize());
    stage.say(id ? `removeElement("${id}")` : 'nothing to remove');
  };
  await stage.play(comp.serialize());

  button(stage, 'addElement', () => void add());
  button(stage, 'removeElement (last)', () => void remove());
  if (stage.preview) stage.every(4000, () => void (added.length < 4 ? add() : remove().then(remove).then(remove).then(remove)));
  return stage.dispose;
};

export default mount;
