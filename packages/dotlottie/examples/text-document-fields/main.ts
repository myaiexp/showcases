// A multi-line text slot restyled field by field with setTextSlot
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, codeBlock, color, slider } from '../../shared/controls.ts';
import { registerFonts } from '../../shared/fonts.ts';
import { rgb } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';
import { textScene } from '../../shared/text-scene.ts';

const LINES = 'Stroke, tracking\rline height\rand size';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { width: 600, height: 300, hint: 'Newlines in a text document are carriage returns (\\r), not \\n.' });
  await registerFonts();
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: textScene({ t: LINES, f: 'Kalam', s: 40, lh: 48 }), autoplay: true, loop: true }));
  const label = caption(stage, "setTextSlot('title', …)");
  const code = codeBlock(stage, '');
  const state = { s: 40, lh: 48, tr: 0, sw: 0, fc: '#ffd166', sc: '#ef476f' };
  const send = (): void => {
    const doc = { t: LINES, s: state.s, lh: state.lh, tr: state.tr, sw: state.sw, fc: [...rgb(state.fc), 1] as [number, number, number, number], sc: [...rgb(state.sc), 1] as [number, number, number, number] };
    dotLottie.setTextSlot('title', doc);
    label.textContent = `s ${state.s}  lh ${state.lh}  tr ${state.tr}  sw ${state.sw}`;
    if (code) code.textContent = `setTextSlot('title', ${JSON.stringify(doc)})`;
  };
  slider(stage, 'size s', 20, 70, 1, 40, (v) => { state.s = v; send(); });
  slider(stage, 'line height lh', 20, 100, 1, 48, (v) => { state.lh = v; send(); });
  slider(stage, 'tracking tr', -40, 300, 10, 0, (v) => { state.tr = v; send(); });
  slider(stage, 'stroke sw', 0, 8, 1, 0, (v) => { state.sw = v; send(); });
  color(stage, 'fill fc', state.fc, (v) => { state.fc = v; send(); });
  color(stage, 'stroke sc', state.sc, (v) => { state.sc = v; send(); });

  dotLottie.addEventListener('load', () => {
    send();
    if (!stage.preview) return;
    let t = 0;
    stage.every(60, () => {
      t += 0.05;
      state.tr = Math.round(150 * (0.5 + 0.5 * Math.sin(t)));
      state.sw = Math.round(4 * (0.5 + 0.5 * Math.sin(t * 0.7)));
      state.lh = Math.round(48 + 14 * Math.sin(t * 1.3));
      send();
    });
  });
  return stage.dispose;
};

export default mount;
