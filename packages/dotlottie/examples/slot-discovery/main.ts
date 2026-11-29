// Read a scene's slots back: ids, types and current values
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, width: 340, hint: 'Click a row to read that slot with getSlot(id).' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab(), autoplay: true, loop: true }));
  const label = caption(stage, 'getSlotIds()');

  dotLottie.addEventListener('load', () => {
    const ids = dotLottie.getSlotIds();
    const rows = ids.map((id) => `${id.padEnd(10)} ${dotLottie.getSlotType(id)}`);
    if (stage.preview) {
      let n = 0;
      label.textContent = `${ids.length} slots`;
      stage.repeat(async () => {
        const id = ids[n++ % ids.length]!;
        label.textContent = `getSlotType('${id}') → '${dotLottie.getSlotType(id)}'`;
        await stage.wait(900);
      }, 0);
      return;
    }
    const detail = codeBlock(stage, 'getSlots() has ' + Object.keys(dotLottie.getSlots()).length + ' entries');
    const list = document.createElement('div');
    list.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:640px';
    stage.box.insertBefore(list, detail);
    for (const [i, id] of ids.entries()) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = rows[i]!;
      b.style.fontFamily = 'ui-monospace,monospace';
      b.addEventListener('click', () => {
        label.textContent = `getSlot('${id}')`;
        if (detail) detail.textContent = `getSlot('${id}') →\n${JSON.stringify(dotLottie.getSlot(id), null, 1)}`;
      });
      list.append(b);
    }
  });
  return stage.dispose;
};

export default mount;
