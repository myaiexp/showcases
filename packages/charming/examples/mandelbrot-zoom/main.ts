// Mandelbrot zoom in GLSL: the escape-time loop runs per pixel in a rect's fill function
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height, dpi } = stage;
  const iterations = stage.preview ? 60 : 160;

  const renderer = stage.own(cm.webgl({ width, height, dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  // A colour for an escape count, as a GLSL function the fill calls through interpolation.
  const shade = cm.glsl`vec3 shade(float n) {
    return 0.5 + 0.5 * cos(6.2831 * (n * 0.02 + vec3(0.0, 0.15, 0.3)));
  }`;

  stage.loop((t) => {
    // Breathe in and out of Seahorse Valley. The fill runs at mediump precision (16-bit floats on
    // many phones), so the zoom stays shallow enough to look smooth everywhere.
    const zoom = 0.7 + 5 * (0.5 - 0.5 * Math.cos(t * 0.35));
    const scale = 2.4 / (height * dpi * zoom);
    const fill = cm.glsl`vec4 fill(vec2 coord, vec4 color) {
      vec2 c = vec2(-0.7453, 0.1) + (coord - vec2(${(width * dpi) / 2}, ${(height * dpi) / 2})) * ${scale};
      vec2 z = vec2(0.0);
      float n = 0.0;
      // A GLSL ES loop needs a constant bound: the interpolated count (a uniform) breaks out early.
      for (float i = 0.0; i < 200.0; i++) {
        if (i >= ${iterations}) break;
        z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
        if (dot(z, z) > 4.0) break;
        n += 1.0;
      }
      if (n >= ${iterations}) return vec4(0.0, 0.0, 0.0, 1.0);
      return vec4(${shade}(n + ${t} * 8.0), 1.0);
    }`;
    root.append(cm.rect, { x: 0, y: 0, width, height, fill });
    root.render();
  });

  return stage.dispose;
};

export default mount;
