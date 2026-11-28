// A custom PostProcessStage with a GLSL fragment shader
import { CesiumWidget, PostProcessStage } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { city } from '../../shared/b-city.ts';
import { drift } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const towers = await city(stage, widget);
  if (!towers) return () => stage.dispose();

  let time = 0;
  let pixels = 90;
  let scan = 0.35;
  // `colorTexture` is the frame so far and `v_textureCoordinates` the pixel's place in it.
  // A uniform can be a function: it is read again every frame.
  const retro = widget.scene.postProcessStages.add(
    new PostProcessStage({
      name: 'showcase-retro',
      fragmentShader: `
        uniform sampler2D colorTexture;
        in vec2 v_textureCoordinates;
        uniform float u_time;
        uniform float u_pixels;
        uniform float u_scan;
        void main() {
          vec2 grid = vec2(u_pixels, u_pixels * 0.6);
          vec2 uv = (floor(v_textureCoordinates * grid) + 0.5) / grid;
          vec3 c = texture(colorTexture, uv).rgb;
          c = floor(c * 5.0 + 0.5) / 5.0;
          float line = 0.5 + 0.5 * sin(v_textureCoordinates.y * 400.0 - u_time * 6.0);
          c *= 1.0 - u_scan * line;
          out_FragColor = vec4(c, 1.0);
        }`,
      uniforms: { u_time: () => time, u_pixels: () => pixels, u_scan: () => scan },
    }),
  );

  stage.loop((_dt, t) => (time = t));
  drift(stage, widget, 0.15);

  if (stage.bar) {
    toggle(stage.bar, 'Stage enabled', true, (v) => (retro.enabled = v));
    slider(stage.bar, 'Pixels across', [30, 400, 10], pixels, (v) => (pixels = v));
    slider(stage.bar, 'Scanline strength', [0, 0.8, 0.05], scan, (v) => (scan = v));
  }
  return () => stage.dispose();
};

export default mount;
