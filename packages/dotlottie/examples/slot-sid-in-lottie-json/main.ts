// Two copies of one animation: slot values inline only, and with a top-level `slots` object
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { button, caption, codeBlock } from '../../shared/controls.ts';
import { animation, ellipse, fill, group, keys, rect, rgb, shapeLayer, stroke, value, EASE } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';

// The property that becomes a slot: `{ a: 0, k: [r, g, b], sid: 'tint' }`.
const tint = { ...value(rgb('#4f6df5')), sid: 'tint' };
const width = { ...value(10), sid: 'edge' };

function scene(withSlots: boolean) {
  return animation({
    w: 300, h: 300, fr: 60, op: 120, nm: withSlots ? 'with slots' : 'inline only',
    // The top-level `slots` object: slot id → { p: property }. Its value overrides the inline one.
    ...(withSlots ? { slots: { tint: { p: value(rgb('#ff7b00')) }, edge: { p: value(26) } } } : {}),
    layers: [
      shapeLayer('dot', [group('dot', [ellipse([90, 90]), fill(tint)])], { p: [150, 150], s: keys([[0, [100, 100]], [60, [130, 130]], [120, [100, 100]]], EASE.inOut) }),
      shapeLayer('frame', [group('frame', [rect([230, 230], [0, 0], 30), stroke(rgb('#ffffff'), width)])], { p: [150, 150] }),
    ],
  });
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { canvases: 2, height: 260, hint: 'Left: values only inline. Right: the same ids, plus a top-level slots object (orange, wider frame).' });
  caption(stage, 'inline only  |  + slots {}');
  const players = [false, true].map((withSlots, i) => {
    const dotLottie = stage.own(new DotLottie({ canvas: stage.canvases[i]!, data: scene(withSlots), autoplay: true, loop: true }));
    dotLottie.addEventListener('load', () => {
      if (!stage.preview && i === 1) stage.box.append(Object.assign(document.createElement('div'), { textContent: `getSlotIds() → ${JSON.stringify(dotLottie.getSlotIds())}`, style: 'font:12px ui-monospace,monospace;color:var(--fg-2)' }));
    });
    return dotLottie;
  });
  button(stage, 'setColorSlot("tint", green) on both', () => players.forEach((p) => p.setColorSlot('tint', [0.02, 0.84, 0.63, 1])));
  button(stage, 'resetSlots()', () => players.forEach((p) => p.resetSlots()));
  codeBlock(stage, `// top-level slots: id → { p: property }\n${JSON.stringify(scene(true).slots, null, 1)}\n\n// on the properties themselves\n${JSON.stringify(tint)}\n${JSON.stringify(width)}`);

  if (stage.preview) {
    let n = 0;
    players[1]!.addEventListener('load', () => stage.repeat(async () => {
      await stage.wait(1800);
      const c = n++ % 2 ? [0.31, 0.43, 0.96, 1] : [0.02, 0.84, 0.63, 1];
      for (const p of players) p.setColorSlot('tint', c as [number, number, number, number]);
    }, 0));
  }
  return stage.dispose;
};

export default mount;
