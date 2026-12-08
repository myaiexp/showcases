// createPlugin: a factory whose params, presets, resolve() and changed() build the controls and the readout
import { createPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const shadow = createPlugin({
  name: 'createplugin-params-controls-shadow',
  label: 'Shadow',
  description: 'A tinted copy of each stroke, offset down and to the right.',
  params: {
    offset: { type: 'number', label: 'Offset', default: 4, min: 0, max: 20, step: 1 },
    color: { type: 'color', label: 'Color', default: '#2850c8' },
    under: { type: 'boolean', label: 'Under the ink', default: true },
    cap: { type: 'select', label: 'Line cap', default: 'round', options: ['round', { value: 'butt', label: 'Flat' }] },
  },
  presets: {
    Deep: { offset: 12 },
    Ghost: { offset: 2, color: '#9aa4b8', under: false },
  },
  setup: ({ offset, color, under, cap }) => ({
    paint(s, next) {
      const path = s.stroke.path.map((p) => ({ ...p, x: p.x + offset, y: p.y + offset }));
      const copy = { ...s, style: color, lineCap: cap, stroke: { ...s.stroke, path } };
      if (under) next(copy);
      next(s);
      if (!under) next(copy);
    },
  }),
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No control here was written by hand: each comes from an entry of shadow.params, and the presets from shadow.presets.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '110px';

  let options: Record<string, unknown> = { ...shadow.defaults };
  const engine = stage.own(
    new TegakiEngine(box, { text: 'Shadow', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 }, plugins: [shadow(options)] }),
  );
  const setters: Record<string, (v: never) => void> = {};

  function apply(next: Record<string, unknown>): void {
    options = shadow.resolve(next); // fills defaults, clamps numbers, drops unknown keys
    engine.update({ plugins: [shadow(options)] });
    stage.info(
      `changed(options)  ${JSON.stringify(shadow.changed(options))}\n` +
        `resolve({ offset: 99, color: 7, cap: 'zig', extra: 1 })\n  → ${JSON.stringify(shadow.resolve({ offset: 99, color: 7, cap: 'zig', extra: 1 }))}`,
    );
  }

  for (const [key, param] of Object.entries(shadow.params)) {
    const label = param.label ?? key;
    const set = (v: unknown): void => apply({ ...options, [key]: v });
    if (param.type === 'number') {
      const c = stage.slider(label, { min: param.min ?? 0, max: param.max ?? 1, step: param.step ?? 0.1, value: param.default, onInput: set });
      setters[key] = (v) => c?.set(v as number);
    } else if (param.type === 'color') {
      const c = stage.color(label, { value: param.default, onInput: set });
      setters[key] = (v) => c?.set(v as string);
    } else if (param.type === 'boolean') {
      const c = stage.toggle(label, { checked: param.default, onChange: set });
      setters[key] = (v) => c?.set(v as boolean);
    } else if (param.type === 'select') {
      const choices = param.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
      const c = stage.select<string>(label, { options: choices, value: param.default, onChange: set });
      setters[key] = (v) => c?.set(v as string);
    }
  }

  const usePreset = (name: string): void => {
    apply({ ...shadow.defaults, ...shadow.presets[name] });
    for (const [key, v] of Object.entries(options)) setters[key]?.(v as never);
  };
  stage.select<string>('preset', {
    options: [{ value: '', label: 'defaults' }, ...Object.keys(shadow.presets).map((n) => ({ value: n, label: n }))],
    onChange: (n) => (n ? usePreset(n) : (apply({ ...shadow.defaults }), Object.entries(options).forEach(([k, v]) => setters[k]?.(v as never)))),
  });
  apply(options);
  if (stage.preview) stage.every(2200, (i) => usePreset(['Deep', 'Ghost', 'Deep'][i % 3]!));

  stage.say('createPlugin: name, params, presets, setup');
  return stage.dispose;
};

export default mount;
