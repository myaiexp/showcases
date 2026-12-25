// Custom conversion strategy: conversions.register() adds a shader-based mode that sources can select by name
import { textmode, type TextmodeTexture } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { animatedCanvas } from '../../shared/images.ts';

// A conversion shader reads the source (u_image) and picks a glyph from the character palette.
// These uniforms come from createBaseUniforms(); u_bands is ours.
const THERMAL = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image;
uniform sampler2D u_charPaletteTexture;
uniform int u_charCount;
uniform ivec2 u_charPaletteDimensions;
uniform float u_bands;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
  float heat = dot(texture(u_image, vec2(v_uv.x, 1.0 - v_uv.y)).rgb, vec3(0.299, 0.587, 0.114));
  // Quantise to a number of bands so the result reads as contour rings.
  float level = floor(heat * u_bands) / u_bands;
  int idx = clamp(int(level * float(u_charCount)), 0, max(u_charCount - 1, 0));
  int cols = max(u_charPaletteDimensions.x, 1);
  o_character = vec4(texelFetch(u_charPaletteTexture, ivec2(idx % cols, idx / cols), 0).rg, 0.0, 0.0);
  o_primaryColor = vec4(mix(vec3(0.1, 0.2, 0.9), vec3(1.0, 0.85, 0.2), level), 1.0);
  o_secondaryColor = vec4(0.0, 0.0, 0.05, 1.0);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Any source can switch to the registered mode with conversionMode("thermal").' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  const art = animatedCanvas({ width: 200, height: 120 });
  let texture: TextmodeTexture | undefined;
  let bands = 6;
  let custom = true;
  stage.slider('Bands', { min: 2, max: 16, step: 1, value: bands, onInput: (v) => (bands = v) });
  stage.toggle('Use the custom mode', { checked: true, onChange: (v) => ((custom = v), texture?.conversionMode(v ? 'thermal' : 'brightness')) });

  t.setup(async () => {
    const shader = await t.createMaterialShader(THERMAL);
    // createShader() runs the first time a source uses the mode; createUniforms() runs every frame.
    t.conversions.register({
      id: 'thermal',
      createShader: () => shader,
      createUniforms: (c) => ({ ...c.createBaseUniforms(), u_bands: bands }),
    });
    texture = t.createTexture(art.canvas).characters(' .:-=+*#%@').conversionMode('thermal');
  });

  t.draw(() => {
    art.paint(t.secs);
    t.background(0);
    if (texture) t.image(texture, texture.width, texture.height);
    stage.say(custom ? 'conversionMode("thermal")' : 'conversionMode("brightness")');
  });

  return stage.dispose;
};

export default mount;
