// Email field: shakes on an invalid submit (keyframes), glows and draws a check mark on a valid one
import { animate, createTimeline, svg, utils } from 'animejs';
import type { Ctx } from './channels.ts';

const LINE = '#d8d0c2';
const RED = '#e5484d';
const GREEN = '#1f9d6b';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface Field {
  input: HTMLInputElement;
  /** Type `text` into the field one character at a time. */
  type(text: string): void;
  clear(): void;
  submit(): void;
}

export function mountField(root: HTMLElement, ctx: Ctx, signal: AbortSignal): Field {
  const form = root.querySelector<HTMLFormElement>('.mi-form')!;
  const input = form.querySelector<HTMLInputElement>('input')!;
  const box = form.querySelector<HTMLElement>('.mi-input')!;
  const msg = form.querySelector<HTMLElement>('.mi-msg')!;
  const [tick] = svg.createDrawable(form.querySelector<SVGPathElement>('.mi-input-check')!);
  tick!.draw = '0 0';
  utils.set(msg, { opacity: 0 });

  const say = (text: string, color: string): void => {
    msg.textContent = text;
    msg.style.color = color;
    ctx.ch.play(msg, animate(msg, { opacity: [0, 1], translateY: [-4, 0], duration: 280, ease: 'outQuad' }));
  };

  let dirty = false; // a verdict is showing
  const neutral = (): void => {
    dirty = false;
    ctx.ch.play(
      box,
      animate(box, { borderColor: LINE, boxShadow: '0 0 0 0px rgba(31, 157, 107, 0)', duration: 260, ease: 'outQuad' }),
    );
    ctx.ch.play(tick, animate(tick!, { draw: '0 0', duration: 160 }));
    ctx.ch.play(msg, animate(msg, { opacity: 0, duration: 160 }));
  };

  const invalid = (): void => {
    dirty = true;
    input.setAttribute('aria-invalid', 'true');
    say(input.value ? 'That does not look like an email address.' : 'Enter an email address first.', RED);
    ctx.ch.play(
      box,
      createTimeline()
        .add(box, { borderColor: RED, boxShadow: '0 0 0 4px rgba(229, 72, 77, .16)', duration: 120 }, 0)
        .add(box, {
          x: [
            { to: -11, duration: 60 },
            { to: 10, duration: 80 },
            { to: -8, duration: 80 },
            { to: 6, duration: 80 },
            { to: -3, duration: 70 },
            { to: 0, duration: 70 },
          ],
          ease: 'inOutSine',
        }, 0),
    );
  };

  const valid = (): void => {
    dirty = true;
    input.removeAttribute('aria-invalid');
    say('Receipts will go to this address.', GREEN);
    ctx.ch.play(
      box,
      createTimeline()
        .add(box, { borderColor: GREEN, boxShadow: ['0 0 0 0px rgba(31, 157, 107, 0.45)', '0 0 0 7px rgba(31, 157, 107, 0.0)'], duration: 700, ease: 'outQuad' }, 0)
        .add(box, { boxShadow: '0 0 0 3px rgba(31, 157, 107, 0.2)', duration: 400 }, 700),
    );
    ctx.ch.play(tick, animate(tick!, { draw: ['0 0', '0 1'], duration: 420, delay: 120, ease: 'outCubic' }));
    ctx.toast('Receipts set up', input.value);
  };

  const submit = (): void => (EMAIL.test(input.value.trim()) ? valid() : invalid());
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submit();
  }, { signal });
  input.addEventListener('input', () => {
    if (dirty) neutral();
    input.removeAttribute('aria-invalid');
  }, { signal });

  const typing = { n: 0 };
  const retype = (target: string, from: number): void => {
    typing.n = from;
    ctx.ch.play(
      typing,
      animate(typing, {
        n: target.length,
        duration: Math.abs(target.length - from) * 55,
        ease: 'linear',
        modifier: utils.round(0),
        onUpdate: () => (input.value = target.slice(0, typing.n)),
      }),
    );
  };
  return {
    input,
    type: (text) => retype(text, 0),
    clear: () => {
      const cur = input.value;
      typing.n = cur.length;
      ctx.ch.play(
        typing,
        animate(typing, { n: 0, duration: 380, ease: 'inQuad', modifier: utils.round(0), onUpdate: () => (input.value = cur.slice(0, typing.n)) }),
      );
      neutral();
    },
    submit,
  };
}
