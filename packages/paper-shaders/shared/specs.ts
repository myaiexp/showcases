// Panel controls for a shader's whole parameter table, bound to a params object
import type { ShaderMount } from '@paper-design/shaders';
import { colour, colourList, select, slider, toggle, type Row } from './panel.ts';

/** One documented parameter and how to edit it (the def tables' type, min, max and options). */
export type Spec = { key: string } & (
  | { kind: 'range'; min: number; max: number; step?: number }
  | { kind: 'select'; options: readonly string[] }
  | { kind: 'toggle' }
  | { kind: 'colour' }
  | { kind: 'colors'; max: number }
);

/** setUniforms() without the textures: ShaderMount re-uploads an image uniform on every call. */
export function live(shader: ShaderMount, uniforms: Record<string, unknown>): void {
  const { u_image: _image, u_noiseTexture: _noise, ...rest } = uniforms;
  shader.setUniforms(rest as Parameters<ShaderMount['setUniforms']>[0]);
}

/**
 * One panel row per spec, reading and writing a copy of `params`; `onChange` gets the whole
 * object after every edit. `set(p)` shows a whole new object (a preset) without firing.
 * Writes nothing in a card (the panel is null there).
 */
export function bindParams<P extends object>(
  panel: HTMLElement | null,
  specs: readonly Spec[],
  params: P,
  onChange: (p: P) => void,
): Row<P> {
  const cur = { ...params } as Record<string, unknown>;
  const rows: Record<string, Row<never>> = {};
  const edit = (key: string) => (v: unknown) => {
    cur[key] = v;
    onChange({ ...cur } as P);
  };
  for (const s of specs) {
    const v = cur[s.key];
    if (s.kind === 'range') {
      rows[s.key] = slider(panel, s.key, { min: s.min, max: s.max, step: s.step, value: v as number }, edit(s.key)) as Row<never>;
    } else if (s.kind === 'select') {
      rows[s.key] = select(panel, s.key, s.options, v as string, edit(s.key)) as Row<never>;
    } else if (s.kind === 'toggle') {
      rows[s.key] = toggle(panel, s.key, v as boolean, edit(s.key)) as Row<never>;
    } else if (s.kind === 'colour') {
      rows[s.key] = colour(panel, s.key, v as string, edit(s.key)) as Row<never>;
    } else {
      rows[s.key] = colourList(panel, s.key, v as string[], { max: s.max }, edit(s.key)) as Row<never>;
    }
  }
  return {
    set(p) {
      Object.assign(cur, p);
      for (const s of specs) (rows[s.key] as Row<unknown>).set(cur[s.key]);
    },
  };
}

export const specOf = (specs: readonly Spec[], key: string): Spec => {
  const s = specs.find((x) => x.key === key);
  if (!s) throw new Error(`no spec for ${key}`);
  return s;
};
