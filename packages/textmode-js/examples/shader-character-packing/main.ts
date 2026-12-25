// Packing glyph data in a shader: glyph code, flip and invert flags and rotation written to o_character
import { textmode, type TextmodeShader } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const GLYPHS = '#@%&*+=?AXO';

// o_character: red/green = glyph index (low, high byte), blue = flag bits (1 invert, 2 flipX,
// 4 flipY) divided by 255, alpha = rotation where 0..1 maps to 0..360 degrees.
const PACK = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform vec3 u_glyph;
uniform int u_flags;
uniform float u_spin;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
  float turn = fract(u_spin * (v_uv.x + v_uv.y) + u_time * 0.2);
  o_character = vec4(u_glyph.xy, float(u_flags) / 255.0, turn);
  o_primaryColor = vec4(1.0, 0.85, 0.4, 1.0);
  o_secondaryColor = vec4(0.05, 0.05, 0.15, 1.0);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each switch sets one bit of the blue channel; the slider turns every glyph by a different angle.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 10 : 16) }));

  let shader: TextmodeShader | undefined;
  let glyph = GLYPHS[0]!;
  let invert = false;
  let flipX = false;
  let flipY = false;
  let spin = 1;
  stage.select('Glyph', { options: [...GLYPHS].map((g) => ({ value: g, label: g })), value: glyph, onChange: (v) => (glyph = v) });
  stage.toggle('invert (bit 0)', { checked: false, onChange: (v) => (invert = v) });
  stage.toggle('flipX (bit 1)', { checked: false, onChange: (v) => (flipX = v) });
  stage.toggle('flipY (bit 2)', { checked: false, onChange: (v) => (flipY = v) });
  stage.slider('Rotation spread', { min: 0, max: 4, step: 0.1, value: spin, onInput: (v) => (spin = v) });

  t.setup(async () => {
    shader = await t.createMaterialShader(PACK);
  });

  t.draw(() => {
    t.background(0);
    if (!shader) return;
    if (stage.preview) {
      glyph = GLYPHS[Math.floor(t.secs * 2) % GLYPHS.length]!;
      invert = Math.floor(t.secs / 2) % 2 === 1;
      flipY = Math.floor(t.secs / 3) % 2 === 1;
    }
    t.shader(shader);
    t.setUniforms({
      u_time: t.secs,
      u_glyph: t.font.characterMap.get(glyph)!.color,
      u_flags: (invert ? 1 : 0) | (flipX ? 2 : 0) | (flipY ? 4 : 0),
      u_spin: spin,
    });
    t.rect(t.grid!.cols, t.grid!.rows);
    t.resetShader();
  });

  return stage.dispose;
};

export default mount;
