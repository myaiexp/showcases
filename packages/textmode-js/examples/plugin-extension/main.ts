// Plugin instance extensions: defineExtension() adds a method, an accessor and a layer method to one sketch
import { textmode, type TextmodeLayer, type TextmodePlugin } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// What the plugin adds; TypeScript does not know about it unless the plugin ships declarations.
interface PulseApi {
  pulse(amount: number): void;
  readonly beats: number;
}
interface TintApi {
  setTint(r: number, g: number, b: number): void;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Extensions live on this one sketch only: no prototypes are changed.' });

  let level = 0;
  let beats = 0;
  const tints = new WeakMap<TextmodeLayer, [number, number, number]>();

  const PulsePlugin: TextmodePlugin = {
    name: 'pulse',
    install(_t, context) {
      // A method on the Textmodifier, a read-only accessor, and a method on every layer.
      context.defineExtension('textmodifier', 'pulse', {
        value(amount: number) {
          level = Math.min(1, level + amount);
          beats++;
        },
      });
      context.defineExtension('textmodifier', 'beats', { get: () => beats });
      context.defineExtension('layer', 'setTint', {
        value(this: TextmodeLayer, r: number, g: number, b: number) {
          tints.set(this, [r, g, b]);
        },
      });
      context.on('postDraw', () => (level *= 0.94));
    },
  };

  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [PulsePlugin] }));
  const api = t as unknown as PulseApi;
  const overlay = t.layers.add({ blendMode: t.BLEND_SCREEN });
  (overlay as unknown as TintApi).setTint(255, 120, 60);

  stage.button('t.pulse(1)', { onClick: () => api.pulse(1) });
  if (stage.preview) stage.every(900, () => api.pulse(1));

  t.draw(() => {
    t.background(6, 8, 20);
    t.char('o');
    t.charColor(120, 180, 255);
    const r = t.grid!.rows * (0.2 + 0.25 * level);
    t.ellipse(r * 1.4, r);
    stage.say(`t.beats = ${api.beats}`);
  });
  overlay.draw(() => {
    t.clear();
    const [r, g, b] = tints.get(overlay) ?? [255, 255, 255];
    t.char('*');
    t.charColor(r, g, b);
    const s = overlay.grid!.rows * (0.1 + 0.4 * level);
    t.rotateZ(t.frameCount * 3);
    t.rect(s, s);
  });

  return stage.dispose;
};

export default mount;
