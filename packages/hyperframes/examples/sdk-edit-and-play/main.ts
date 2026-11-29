// SDK edit and play: openComposition, a batch of typed edits, serialize, hand it to the player
import { openComposition } from '@hyperframes/sdk';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const VERSIONS = [
  { title: 'Launch day', subtitle: 'Out now, everywhere', disc: '#6366f1', badge: 'NEW' },
  { title: 'Summer drop', subtitle: 'Twelve colours, one week', disc: '#f43f5e', badge: 'HOT' },
  { title: 'Black Friday', subtitle: 'Everything 40% off', disc: '#eab308', badge: '-40%' },
];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  // The SDK parses the HTML once; every version is an edit of that one session.
  const comp = await openComposition(composition);
  stage.onDispose(() => comp.dispose());

  const show = async (i: number): Promise<void> => {
    const v = VERSIONS[i]!;
    // One batch: one undo entry, one change event.
    comp.batch(() => {
      comp.setText('hf-title', v.title);
      comp.setText('hf-subtitle', v.subtitle);
      comp.setText('hf-badge', v.badge);
      comp.setStyle('hf-disc', { backgroundColor: v.disc });
    });
    await stage.play(comp.serialize());
    stage.say(`version ${i + 1}: setText × 3, setStyle, then serialize()`);
  };
  await show(0);

  VERSIONS.forEach((v, i) => button(stage, v.title, () => void show(i)));
  if (stage.preview) {
    let i = 0;
    stage.every(4000, () => void show(++i % VERSIONS.length));
  }
  return stage.dispose;
};

export default mount;
