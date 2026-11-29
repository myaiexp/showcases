// color() reads hex, rgb(), hsl(), oklab() and oklch() strings into Oklab; named colours throw
import { color, cone, createEffect, drag, fade, PartyJSError, range } from 'party-js';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const FORMATS = ['#ff5a5f', 'rgb(255 90 95)', 'hsl(358 100% 68%)', 'oklab(0.69 0.19 0.08)', 'oklch(0.7 0.15 20)', '#ff5a5f80', 'red'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, hint: 'Pick a format or type your own colour. The same red, five ways, then one that throws.' });
  const k = stage.height / 300;
  const input = document.createElement('input');
  input.value = FORMATS[0]!;
  input.style.cssText = 'font:13px ui-monospace,monospace;width:26ch';
  stage.bar?.append(input);

  function show(text: string): void {
    try {
      const c = color(text); // the same call every option makes for a colour string
      stage.say(`l ${c.l.toFixed(2)}  a ${c.a.toFixed(2)}  b ${c.b.toFixed(2)}  alpha ${c.alpha.toFixed(2)}`);
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x: stage.width / 2, y: stage.height / 2 },
          schedule: { bursts: [{ count: 28 }] },
          particleInit: {
            velocity: cone(0, 180, range(80 * k, 200 * k)),
            size: range(10, 22),
            color: c,
            shape: { type: 'circle' },
            lifetime: 2,
          },
          behaviors: [drag(2), fade(0, 1)],
          lighting: null,
        }),
      );
    } catch (err) {
      if (!(err instanceof PartyJSError)) throw err;
      stage.say(err.message, 'warn');
    }
  }
  let n = 0;
  stage.demo(2200, () => show(FORMATS[n++ % FORMATS.length]!));
  select(stage, 'format', FORMATS, (v) => ((input.value = v), show(v)));
  input.addEventListener('input', () => show(input.value));
  return stage.dispose;
};

export default mount;
