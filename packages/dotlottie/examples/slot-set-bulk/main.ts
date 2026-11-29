// setSlots with a whole scene's overrides in one call: a day and a night look
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { rgb } from '../../shared/lottie.ts';
import { slotsLab } from '../../shared/slots-lab.ts';
import { createStage } from '../../shared/stage.ts';

// Each slot is `{ p: { a, k } }`: the shape of a property in Lottie's own top-level `slots`.
const prop = (k: unknown) => ({ p: { a: 0, k } });
const LOOKS: Record<string, Record<string, unknown>> = {
  night: {
    accent: prop(rgb('#ffe066')), ring: prop(rgb('#9db4ff')), ringWidth: prop(4), blobFill: prop(rgb('#1b263b')),
    dot: prop(rgb('#f1f5f9')), size: prop([80, 80]), spin: prop(15),
  },
  day: {
    accent: prop(rgb('#ff7b00')), ring: prop(rgb('#ffffff')), ringWidth: prop(18), blobFill: prop(rgb('#2a9d8f')),
    dot: prop(rgb('#ffffff')), size: prop([125, 125]), spin: prop(-10),
  },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380, width: 380, hint: 'One setSlots call per button: seven slots, colours, scalars and a vector together.' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: slotsLab({ spin: false }), autoplay: true, loop: true }));
  const label = caption(stage, 'setSlots');
  const code = codeBlock(stage, '');

  const look = (name: string): void => {
    dotLottie.setSlots(LOOKS[name]!);
    label.textContent = `setSlots(${name}: ${Object.keys(LOOKS[name]!).length} slots)`;
    if (code) code.textContent = `setSlots(${JSON.stringify(LOOKS[name], null, 1)})`;
  };
  for (const name of Object.keys(LOOKS)) button(stage, name, () => look(name));
  button(stage, 'plain values (ignored)', () => {
    dotLottie.setSlots({ accent: [0, 0.8, 1, 1], ringWidth: 40 });
    label.textContent = 'plain values: nothing changes';
  });
  button(stage, 'resetSlots()', () => {
    dotLottie.resetSlots();
    label.textContent = 'resetSlots()';
  });

  dotLottie.addEventListener('load', () => {
    if (!stage.preview) return;
    let n = 0;
    stage.repeat(async () => {
      look(n++ % 2 ? 'day' : 'night');
      await stage.wait(1500);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
