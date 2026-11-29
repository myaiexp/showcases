// Shader art in a rect: a GLSL fill turns one rectangle into a fragment shader
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height, dpi } = stage;

  // A cosine palette, as a GLSL function another GLSL function can call by interpolation.
  const palette = cm.glsl`vec3 palette(float t) {
    vec3 a = vec3(0.5, 0.5, 0.5);
    vec3 b = vec3(0.5, 0.5, 0.5);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.263, 0.416, 0.557);
    return a + b * cos(3.1415926 * 2.0 * (c * t + d));
  }`;

  const renderer = stage.own(cm.webgl({ width, height, dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  stage.loop((t) => {
    const time = t * 1.2;
    // fill(coord, color) runs once per pixel; coord is in device pixels, hence the dpi.
    const fill = cm.glsl`vec4 fill(vec2 coord, vec4 color) {
      vec2 uv = (coord - vec2(${(width * dpi) / 2}, ${(height * dpi) / 2})) / ${(height * dpi) / 2};
      vec2 uv0 = uv;
      vec3 rgb = vec3(0.0);
      for (float i = 0.0; i < 4.0; i++) {
        uv = fract(uv * 1.5) - 0.5;
        float d = length(uv) * exp(-length(uv0));
        vec3 col = ${palette}(length(uv0) + i * 0.4 + ${time} * 0.4);
        d = sin(d * 8.0 + ${time}) / 8.0;
        d = abs(d);
        d = pow(0.01 / d, 1.2);
        rgb += col * d;
      }
      return vec4(rgb, 1.0);
    }`;
    root.append(cm.rect, { x: 0, y: 0, width, height, fill });
    root.render();
  });

  return stage.dispose;
};

export default mount;
