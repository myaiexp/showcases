// Plugin layer output transform: a plugin runs a shader over each layer's resolved output
import { textmode, type TextmodeFramebuffer, type TextmodePlugin, type TextmodeShader } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const VERT = `#version 300 es
in vec4 a_position;
in vec2 a_texCoord;
out vec2 v_uv;
void main() {
  v_uv = a_texCoord;
  gl_Position = vec4(a_position.xy * 2.0, 0.0, 1.0);
}`;
// The layer's finished image comes in as u_texture; the plugin shifts rows sideways in waves.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_texture;
uniform float u_time;
uniform float u_strength;
in vec2 v_uv;
out vec4 fragColor;
void main() {
  vec2 uv = v_uv;
  uv.x += sin(uv.y * 30.0 + u_time * 3.0) * u_strength;
  fragColor = texture(u_texture, uv);
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Only layers that pass through the plugin’s layerOutput hook wave; the base layer is skipped.' });
  let strength = 0.015;
  let time = 0;
  stage.slider('Wave strength', { min: 0, max: 0.05, step: 0.001, value: strength, onInput: (v) => (strength = v) });

  const WavePlugin: TextmodePlugin = {
    name: 'layer-wave',
    install(t, context) {
      let shader: TextmodeShader;
      let output: TextmodeFramebuffer;
      // Resources are created in preSetup because compiling a shader is asynchronous.
      context.on('preSetup', async () => {
        shader = await t.createShader(VERT, FRAG);
        output = t.createFramebuffer({ width: 1, height: 1, attachments: 1, depth: false });
      });
      context.on('layerOutput', ({ layer, phase, output: input }) => {
        // 'resolved' is the converted image before the layer's own postDraw().
        if (phase !== 'resolved' || layer === t.layers.base) return;
        output.resize(input.width, input.height);
        t.push();
        let begun = false;
        try {
          output.begin();
          begun = true;
          t.shader(shader);
          t.setUniforms({ u_texture: input.textures[0]!, u_time: time, u_strength: strength });
          t.rect(output.width, output.height);
        } finally {
          try {
            if (begun) output.end();
          } finally {
            t.pop();
          }
        }
        // Returning a framebuffer replaces the layer's output with it.
        return output;
      });
    },
  };

  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [WavePlugin] }));
  const banner = t.layers.add();

  t.draw(() => {
    t.background(8, 14, 30);
    t.char('.');
    t.charColor(60, 90, 140);
    t.rect(t.grid!.cols, t.grid!.rows);
    time = t.secs;
  });
  banner.draw(() => {
    t.clear();
    t.char('#');
    t.charColor(255, 200, 100);
    t.cellColor(70, 20, 50);
    t.rect(banner.grid!.cols * 0.6, banner.grid!.rows * 0.5);
  });

  return stage.dispose;
};

export default mount;
