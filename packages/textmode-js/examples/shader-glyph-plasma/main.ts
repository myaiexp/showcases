// Shader glyph plasma: a GLSL material shader picks every cell's glyph and both its colours on the GPU
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The fragment shader writes three render targets per cell: the glyph index (o_character),
// the glyph colour (o_primaryColor) and the cell colour (o_secondaryColor).
const PLASMA = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform float u_scale;
uniform float u_glyphs[8];
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;

void main() {
  vec2 p = (v_uv - 0.5) * u_scale;
  float v = sin(p.x + u_time)
          + sin((p.y + u_time) * 0.7)
          + sin((p.x + p.y + u_time) * 0.5)
          + sin(length(p + vec2(sin(u_time * 0.3), cos(u_time * 0.4)) * 3.0) - u_time);
  float n = v * 0.125 + 0.5;

  // Eight glyphs from light to dense, looked up by intensity.
  int level = int(clamp(n, 0.0, 0.999) * 8.0);
  int glyph = int(u_glyphs[level]);
  // Glyph index packing from the docs: low byte in red, high byte in green.
  o_character = vec4(float(glyph % 256) / 255.0, float(glyph / 256) / 255.0, 0.0, 0.0);

  vec3 hot = 0.5 + 0.5 * cos(6.2831 * (n + vec3(0.0, 0.33, 0.67) + u_time * 0.05));
  o_primaryColor = vec4(hot, 1.0);
  o_secondaryColor = vec4(hot * 0.18, 1.0);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No JavaScript loop over cells: one rect() call, and the shader decides each cell.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let plasma: Awaited<ReturnType<typeof t.createMaterialShader>> | null = null;
  let glyphs: number[] = [];
  let scale = 10;

  t.setup(async () => {
    // createMaterialShader takes the fragment source (or a file path) and compiles it.
    plasma = await t.createMaterialShader(PLASMA);
    // A glyph index is the character's position in the active font.
    const chars = t.font.characters;
    glyphs = [...' .:-=+*#'].map((c) => Math.max(0, chars.findIndex((g) => g.character === c)));
  });

  t.draw(() => {
    t.background(0);
    if (!plasma) return;
    const { cols, rows } = t.grid!;
    t.shader(plasma);
    t.setUniforms({ u_time: t.secs, u_scale: scale, u_glyphs: glyphs });
    t.rect(cols, rows);
    t.resetShader();
  });

  stage.slider('Scale', { min: 2, max: 30, step: 1, value: scale, onInput: (v) => (scale = v) });

  return stage.dispose;
};

export default mount;
