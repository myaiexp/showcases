// Material shader waves: a GLSL fragment shader chooses the glyph and both colours for a rotating sphere
import { textmode, type TextmodeShader } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const RAMP_CHARS = ' .:-=+*#%@';

// A material shader writes three outputs: glyph data, glyph colour and cell colour.
const WAVE = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform vec3 u_ramp[10];
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
  float wave = sin(v_uv.x * 12.0 + u_time * 2.0) * 0.5 + 0.5;
  // u_ramp holds glyph codes taken from the font (see draw()): red and green carry the glyph index.
  vec3 glyph = u_ramp[int(wave * 9.99)];
  o_character = vec4(glyph.xy, 0.0, 0.0);
  o_primaryColor = vec4(wave, 1.0 - wave, 1.0, 1.0);
  o_secondaryColor = vec4(0.0, 0.0, 0.05 * wave, 1.0);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The sphere is ordinary geometry; only its fragment shader is custom.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let shader: TextmodeShader | undefined;
  let ramp: number[][] = [];
  // createMaterialShader() takes the GLSL source and compiles it asynchronously, so do it in setup().
  t.setup(async () => {
    // A glyph is identified by its colour entry in the active font's characterMap.
    ramp = [...RAMP_CHARS].map((ch) => t.font.characterMap.get(ch)!.color);
    shader = await t.createMaterialShader(WAVE);
  });

  t.draw(() => {
    t.background(4, 6, 14);
    if (!shader) return;
    t.shader(shader);
    t.setUniforms({ u_time: t.secs, u_ramp: ramp });
    t.rotateY(t.frameCount * 0.8);
    t.rotateX(20);
    t.sphere(t.grid!.rows * 0.36);
    // Back to the default pipeline, so later shapes are drawn normally.
    t.resetShader();
  });

  return stage.dispose;
};

export default mount;
