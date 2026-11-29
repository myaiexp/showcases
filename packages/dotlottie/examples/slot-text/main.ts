// setTextSlot with whole and partial text documents, in registered fonts
import { DotLottie, type TextDocument } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, codeBlock, color, select, slider } from '../../shared/controls.ts';
import { registerFonts } from '../../shared/fonts.ts';
import { rgb } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';
import { textScene } from '../../shared/text-scene.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280, width: 560, hint: 'The scene starts as "Hello" in Caveat. Every control sends one field, so the rest keeps its value.' });
  await registerFonts();
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: textScene(), autoplay: true, loop: true }));
  const label = caption(stage, "setTextSlot('title', …)");
  const code = codeBlock(stage, '');

  const send = (doc: TextDocument): void => {
    dotLottie.setTextSlot('title', doc);
    label.textContent = `setTextSlot('title', ${JSON.stringify(doc)})`;
    if (code) code.textContent = `${label.textContent}\ngetSlot('title') → ${JSON.stringify(dotLottie.getSlot('title'))}`;
  };
  const words = ['Hello', 'Slots', 'Partial update'];
  let n = 0;
  button(stage, 'next words ({ t })', () => send({ t: words[++n % words.length]! }));
  select(stage, 'font ({ f })', ['Caveat', 'Kalam', 'Lora', 'Lora Italic'], (f) => send({ f }));
  slider(stage, 'size ({ s })', 30, 190, 1, 110, (s) => send({ s }));
  slider(stage, 'tracking ({ tr })', -50, 400, 10, 0, (tr) => send({ tr }));
  color(stage, 'fill ({ fc })', '#ffd166', (hex) => send({ fc: [...rgb(hex), 1] }));
  select(stage, 'justify ({ j })', ['centre', 'left', 'right'], (v) => send({ j: ({ centre: 2, left: 0, right: 1 } as const)[v] }));

  if (stage.preview) {
    const steps: TextDocument[] = [{ t: 'Slots' }, { fc: [0.4, 0.9, 1, 1] }, { f: 'Lora' }, { s: 90, tr: 120 }, { t: 'Partial', f: 'Kalam', fc: [1, 0.5, 0.6, 1], s: 120, tr: 0 }, { t: 'Hello', f: 'Caveat', fc: [1, 0.82, 0.4, 1], s: 110 }];
    dotLottie.addEventListener('load', () => stage.repeat(async () => {
      for (const doc of steps) {
        if (stage.disposed) return;
        send(doc);
        await stage.wait(1100);
      }
    }, 0));
  }
  return stage.dispose;
};

export default mount;
