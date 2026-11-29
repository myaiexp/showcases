// What resetSlot(s) and clearSlot(s) each leave behind, shown by the slot count and a follow-up set
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, readout } from '../../shared/controls.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, width: 380, hint: 'Override two slots, then undo them in different ways. The readout tries setColorSlot afterwards.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab({ spin: false }), autoplay: true, loop: true }));
  const label = caption(stage, 'untouched');
  const out = readout(stage);

  const report = (what: string): void => {
    const again = dotLottie.setColorSlot('accent', [0.2, 0.9, 0.4, 1]);
    // Put the probe back so the picture reflects only the call above.
    const text = `${what}\ngetSlotIds().length = ${dotLottie.getSlotIds().length}   setColorSlot('accent') afterwards → ${again}`;
    label.textContent = what;
    if (out) out.textContent = text;
  };
  const override = (): void => {
    dotLottie.setColorSlot('accent', [0.2, 0.9, 0.4, 1]);
    dotLottie.setScalarSlot('ringWidth', 28);
    label.textContent = 'accent and ringWidth overridden';
  };
  const run = (what: string, fn: () => unknown): void => {
    override();
    const ok = fn();
    label.textContent = `${what} → ${ok}`;
    if (out) out.textContent = `${what} → ${ok}\ngetSlotIds().length = ${dotLottie.getSlotIds().length} of 11   getSlot('accent') → ${JSON.stringify(dotLottie.getSlot('accent'))}`;
  };
  button(stage, 'resetSlot("accent")', () => run('resetSlot("accent")', () => dotLottie.resetSlot('accent')));
  button(stage, 'resetSlots()', () => run('resetSlots()', () => dotLottie.resetSlots()));
  button(stage, 'clearSlot("accent")', () => run('clearSlot("accent")', () => dotLottie.clearSlot('accent')));
  button(stage, 'clearSlots()', () => run('clearSlots()', () => dotLottie.clearSlots()));
  button(stage, 'try setColorSlot', () => report('setColorSlot("accent", green)'));
  button(stage, 'resetSlots() to restore', () => run('resetSlots()', () => dotLottie.resetSlots()));

  if (stage.preview) {
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      override();
      await stage.wait(1000);
      dotLottie.resetSlot('accent');
      label.textContent = `resetSlot('accent'): ${dotLottie.getSlotIds().length} slots, still settable`;
      await stage.wait(1400);
      override();
      await stage.wait(1000);
      dotLottie.clearSlot('accent');
      label.textContent = `clearSlot('accent'): ${dotLottie.getSlotIds().length} slots left`;
      await stage.wait(1400);
      label.textContent = `setColorSlot → ${dotLottie.setColorSlot('accent', [0, 1, 0, 1])}`;
      await stage.wait(1200);
      dotLottie.resetSlots();
      dotLottie.setScalarSlot('ringWidth', 8);
      dotLottie.resetSlots();
    }, 0));
  }
  return stage.dispose;
};

export default mount;
