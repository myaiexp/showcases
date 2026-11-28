// Kit helpers: preset buttons, picture switch, side-by-side parameter panes
import type { ShaderMount } from '@paper-design/shaders';
import { heading, presets, select, slider, toggle } from './panel.ts';
import { loadPicture, type PictureName } from './images.ts';
import type { Stage } from './stage.ts';
import { loadBlank } from './noise.ts';
import { bindParams, live, type Spec } from './specs.ts';

type Uniforms = Record<string, unknown>;

/**
 * Preset buttons plus a control per documented parameter, all on one ShaderMount. A card has no
 * buttons: it steps through the presets every `cardMs`. Returns `show(i)`.
 */
export function presetControls<P extends { speed: number }>(
  stage: Stage,
  shader: ShaderMount,
  list: readonly { name: string; params: P }[],
  specs: readonly Spec[],
  toUniforms: (p: P) => Uniforms,
  cardMs = 3500,
): (i: number) => void {
  const apply = (p: P): void => {
    live(shader, toUniforms(p));
    shader.setSpeed(p.speed);
  };
  heading(stage.panel, 'Presets');
  let params!: ReturnType<typeof bindParams<P>>;
  const show = presets(stage.panel, list, (preset) => {
    apply(preset.params);
    params.set(preset.params);
  });
  heading(stage.panel, 'Parameters');
  params = bindParams(stage.panel, specs, list[0]!.params, apply);
  if (stage.preview) {
    let i = 0;
    stage.every(cardMs, () => show((i = (i + 1) % list.length)));
  }
  return show;
}

export type PictureChoice = PictureName | 'none';

/**
 * Loads a painted picture and hands it to `u_image`, unless the stage is gone. 'none' sets the
 * blank image and, for shaders with `u_isImage` (paper texture), turns the flag off.
 */
export function setPicture(stage: Stage, shader: ShaderMount, name: PictureChoice, hasFlag = false): void {
  void (name === 'none' ? loadBlank() : loadPicture(name)).then((img) => {
    if (stage.signal.aborted) return;
    shader.setUniforms(hasFlag ? { u_image: img, u_isImage: name !== 'none' } : { u_image: img });
  });
}

/** A panel select for the picture (full view) or a timed cycle through `names` (card). */
export function pictureSwitch(
  stage: Stage,
  shader: ShaderMount,
  names: readonly PictureChoice[],
  { cardMs = 3000, hasFlag = false } = {},
): void {
  select(stage.panel, 'picture', names, names[0]!, (n) => setPicture(stage, shader, n, hasFlag));
  if (!stage.preview) return;
  let i = 0;
  stage.every(cardMs, () => setPicture(stage, shader, names[(i = (i + 1) % names.length)]!, hasFlag));
}

const show = (v: unknown): string => (typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v));

/**
 * One parameter, one value per pane: each pane's ShaderMount has its own params object, captions
 * name the value, and the panel edits each pane's value. In a card the values drift (numbers
 * sweep between the panes' lowest and highest, others step through their options), so a card of
 * static shaders still moves. `bases[i]` is pane i's full params; `uniformsOf` maps them.
 */
export function compare<P extends object>(
  stage: Stage,
  shaders: readonly ShaderMount[],
  bases: P[],
  spec: Spec,
  uniformsOf: (p: P) => Uniforms,
): void {
  const key = spec.key as keyof P;
  const caption = (i: number): void => {
    const c = stage.panes[i]!.caption;
    if (c) c.textContent = `${spec.key}: ${show(bases[i]![key])}`;
  };
  const set = (i: number, v: unknown): void => {
    bases[i]![key] = v as P[keyof P];
    caption(i);
    live(shaders[i]!, uniformsOf(bases[i]!));
  };
  bases.forEach((_, i) => caption(i));
  heading(stage.panel, `${spec.key} per pane`);
  bases.forEach((b, i) => {
    const label = `${spec.key} ${i + 1}`;
    const v = b[key];
    if (spec.kind === 'range') slider(stage.panel, label, { min: spec.min, max: spec.max, step: spec.step, value: v as number }, (x) => set(i, x));
    else if (spec.kind === 'select') select(stage.panel, label, spec.options, v as string, (x) => set(i, x));
    else if (spec.kind === 'toggle') toggle(stage.panel, label, v as boolean, (x) => set(i, x));
  });
  if (!stage.preview) return;
  if (spec.kind === 'range') {
    const vs = bases.map((b) => b[key] as number);
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const whole = spec.step === 1;
    stage.loop((t) =>
      bases.forEach((_, i) => {
        const v = lo + (hi - lo) * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 2.2));
        set(i, whole ? Math.round(v) : v);
      }),
    );
  } else if (spec.kind === 'select') {
    stage.every(1600, () =>
      bases.forEach((b, i) => set(i, spec.options[(spec.options.indexOf(String(b[key])) + 1) % spec.options.length])),
    );
  } else {
    stage.every(1800, () => bases.forEach((b, i) => set(i, !b[key])));
  }
}
